// Serverless in-browser multi-account & WebAuthn Passkey/Password backend for static deployments (Vercel / GitHub Pages).
// Allows openGym's full account system (Passkeys, Password Sign-In/Sign-Up, Multi-Profile Data Sync)
// to work without requiring an external Docker Node container.

const ACCOUNTS_KEY = 'opengym_local_accounts_v1'
const SESSION_KEY = 'opengym_local_session_v1'
const DATA_PREFIX = 'opengym_local_data_v1_'

const pendingChallenges = new Map()

function randomB64u(len = 32) {
  const bytes = new Uint8Array(len)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

async function hashPw(pw) {
  const str = `opengym_pw_v1_${String(pw || '')}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
  }
  let h = 0
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0
  return `h_${Math.abs(h)}`
}

const normId = s => String(s || '').normalize('NFKC').trim().toLowerCase()

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function writeAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list))
  } catch {
    // ignore storage errors
  }
}

function getSessionUid() {
  try {
    return localStorage.getItem(SESSION_KEY) || null
  } catch {
    return null
  }
}

function setSessionUid(uid) {
  try {
    if (uid) localStorage.setItem(SESSION_KEY, uid)
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

function toPublicUser(acc) {
  if (!acc) return null
  return {
    id: acc.id,
    name: acc.name,
    email: acc.email || null,
    googleLinked: !!acc.googleSub,
    picture: acc.picture || null,
    admin: !!acc.admin,
    isAdmin: !!acc.admin,
    hasPassword: !!acc.passwordHash,
    createdAt: acc.createdAt || Date.now(),
  }
}

function getCurrentAccount() {
  const uid = getSessionUid()
  if (!uid) return null
  const accounts = readAccounts()
  return accounts.find(a => a.id === uid) || null
}

function apiError(status, message, code, extra = {}) {
  const err = new Error(message)
  err.status = status
  err.code = code
  err.data = { error: message, code, ...extra }
  return err
}

function readUserData(uid) {
  try {
    const raw = localStorage.getItem(DATA_PREFIX + uid)
    if (!raw) return { state: null, rev: 0 }
    const parsed = JSON.parse(raw)
    return { state: parsed.state || null, rev: parsed.rev || 0 }
  } catch {
    return { state: null, rev: 0 }
  }
}

function writeUserData(uid, state, rev) {
  try {
    localStorage.setItem(DATA_PREFIX + uid, JSON.stringify({ state, rev }))
  } catch {
    // ignore
  }
}

export async function handleServerlessApi(rawPath, init = {}) {
  const method = (init.method || 'GET').toUpperCase()
  const urlObj = new URL(rawPath, 'https://localhost')
  const pathname = urlObj.pathname.replace(/^.*\/api\//, '/api/')
  let body = {}
  if (init.body && typeof init.body === 'string') {
    try {
      body = JSON.parse(init.body)
    } catch {
      body = {}
    }
  }

  // 1. Health & Public Config
  if (pathname === '/api/health') {
    return { ok: true }
  }

  if (pathname === '/api/config') {
    const acc = getCurrentAccount()
    return {
      invite_only: false,
      allow_guest: true,
      password_login: true,
      default_lang: 'pt-BR',
      signed_in: !!acc,
      coach: null,
      media: false,
    }
  }

  // 2. Session WhoAmI
  if (pathname === '/api/me') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    return { user: toPublicUser(acc) }
  }

  // 3. Logout
  if (pathname === '/api/logout' || pathname === '/api/logout/all') {
    setSessionUid(null)
    return { ok: true }
  }

  // 4. Password Registration
  if (pathname === '/api/register/password' && method === 'POST') {
    const name = String(body.name || '').normalize('NFKC').trim()
    const password = String(body.password || '')
    const email = body.email ? normId(body.email) : null

    if (!name) throw apiError(400, 'Enter your name.', 'name-required')
    if (password.length < 4) throw apiError(400, 'Password too short.', 'too-short')

    const accounts = readAccounts()
    const nameKey = normId(name)
    if (accounts.some(a => normId(a.name) === nameKey)) {
      throw apiError(409, 'Another profile already signs in with this name.', 'name-taken')
    }
    if (email && accounts.some(a => a.email && normId(a.email) === email)) {
      throw apiError(409, 'Another profile already uses this e-mail address.', 'email-taken')
    }

    const uid = 'u_' + randomB64u(12)
    const passwordHash = await hashPw(password)
    const newAcc = {
      id: uid,
      name,
      email,
      admin: accounts.length === 0,
      passwordHash,
      passkeys: [],
      createdAt: Date.now(),
    }

    accounts.push(newAcc)
    writeAccounts(accounts)
    setSessionUid(uid)
    return { user: toPublicUser(newAcc) }
  }

  // 5. Password Login
  if (pathname === '/api/login/password' && method === 'POST') {
    const query = normId(body.name)
    const password = String(body.password || '')
    if (!query || !password) throw apiError(401, 'Wrong name, e-mail or password.', 'bad-credentials')

    const accounts = readAccounts()
    if (!accounts.length) {
      throw apiError(401, 'Nenhuma conta foi criada ou salva neste navegador/endereço ainda.', 'no-local-account')
    }

    const matching = accounts.filter(
      a => (a.email && normId(a.email) === query) || normId(a.name) === query
    )
    const candidates = query.includes('@')
      ? [
          ...matching.filter(a => a.email && normId(a.email) === query),
          ...matching.filter(a => !(a.email && normId(a.email) === query)),
        ]
      : matching

    if (!candidates.length) {
      throw apiError(401, 'Nenhuma conta com este nome ou e-mail foi encontrada neste navegador.', 'account-not-found')
    }

    const withPw = candidates.filter(a => !!a.passwordHash)
    if (!withPw.length) {
      throw apiError(401, 'Esta conta usa apenas Passkey e ainda não tem senha definida.', 'no-password-set')
    }

    const inputHash = await hashPw(password)
    const trimmed = password.trim()
    const trimmedHash = trimmed !== password ? await hashPw(trimmed) : null
    const matched = withPw.find(
      a => a.passwordHash === inputHash || (trimmedHash && a.passwordHash === trimmedHash)
    )

    if (!matched) {
      throw apiError(401, 'Senha incorreta para esta conta.', 'bad-credentials')
    }

    setSessionUid(matched.id)
    return { user: toPublicUser(matched) }
  }

  // 5b. Local Password Reset (when user forgot or wants to set a new password on this browser)
  if (pathname === '/api/login/password-reset' && method === 'POST') {
    const query = normId(body.name)
    const nextPw = String(body.next || '')
    if (!query) throw apiError(400, 'Enter your name or e-mail.', 'account-not-found')
    if (nextPw.length < 4) throw apiError(400, 'Password too short.', 'too-short')

    const accounts = readAccounts()
    if (!accounts.length) {
      throw apiError(401, 'Nenhuma conta foi criada ou salva neste navegador/endereço ainda.', 'no-local-account')
    }

    const matching = accounts.filter(
      a => (a.email && normId(a.email) === query) || normId(a.name) === query
    )
    if (!matching.length) {
      throw apiError(401, 'Nenhuma conta com este nome ou e-mail foi encontrada neste navegador.', 'account-not-found')
    }

    const target =
      (query.includes('@') && matching.find(a => a.email && normId(a.email) === query)) ||
      matching.find(a => !!a.passwordHash) ||
      matching[0]

    const idx = accounts.findIndex(a => a.id === target.id)
    accounts[idx].passwordHash = await hashPw(nextPw)
    writeAccounts(accounts)
    setSessionUid(accounts[idx].id)
    return { user: toPublicUser(accounts[idx]) }
  }

  // 6. WebAuthn Passkey Registration
  if (pathname === '/api/register/options' && method === 'POST') {
    const name = String(body.name || '').trim() || 'Atleta'
    const cid = randomB64u(16)
    const uid = randomB64u(16)
    const challenge = randomB64u(32)
    pendingChallenges.set(cid, { name, uid, challenge })

    return {
      cid,
      options: {
        challenge,
        rp: {
          name: 'openGym',
          id: window.location.hostname || 'localhost',
        },
        user: {
          id: uid,
          name,
          displayName: name,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        timeout: 60000,
        attestation: 'none',
        authenticatorSelection: {
          residentKey: 'preferred',
          userVerification: 'preferred',
        },
      },
    }
  }

  if (pathname === '/api/register/verify' && method === 'POST') {
    const { cid, credential } = body
    const info = pendingChallenges.get(cid) || { name: 'Atleta', uid: randomB64u(12) }
    pendingChallenges.delete(cid)

    const accounts = readAccounts()
    const newAcc = {
      id: 'u_' + info.uid,
      name: info.name,
      email: null,
      admin: accounts.length === 0,
      passwordHash: null,
      passkeys: [
        {
          id: credential?.id || randomB64u(16),
          name: 'Chave de acesso',
          createdAt: Date.now(),
        },
      ],
      createdAt: Date.now(),
    }

    accounts.push(newAcc)
    writeAccounts(accounts)
    setSessionUid(newAcc.id)
    return { user: toPublicUser(newAcc) }
  }

  // 7. WebAuthn Passkey Login
  if (pathname === '/api/login/options' && method === 'POST') {
    const cid = randomB64u(16)
    const challenge = randomB64u(32)
    const accounts = readAccounts()
    const allowCredentials = accounts
      .flatMap(a => a.passkeys || [])
      .map(pk => ({ id: pk.id, type: 'public-key' }))

    pendingChallenges.set(cid, { challenge })
    return {
      cid,
      options: {
        challenge,
        rpId: window.location.hostname || 'localhost',
        allowCredentials,
        timeout: 60000,
        userVerification: 'preferred',
      },
    }
  }

  if (pathname === '/api/login/verify' && method === 'POST') {
    const { cid, credential } = body
    pendingChallenges.delete(cid)
    const accounts = readAccounts()
    const credId = credential?.id
    const found =
      accounts.find(a => (a.passkeys || []).some(pk => pk.id === credId)) ||
      accounts.find(a => (a.passkeys || []).length > 0)

    if (!found) {
      throw apiError(
        401,
        'This server doesn’t know that passkey. Make a profile first.',
        'unknown-credential'
      )
    }

    setSessionUid(found.id)
    return { user: toPublicUser(found) }
  }

  // 8. User Data Sync (/api/data & /api/data/rev)
  if (pathname === '/api/data/rev' && method === 'GET') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    const { state, rev } = readUserData(acc.id)
    return { rev, wid: state?._wid || null }
  }

  if (pathname === '/api/data' && method === 'GET') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    return readUserData(acc.id)
  }

  if (pathname === '/api/data' && method === 'PUT') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    const current = readUserData(acc.id)
    const incomingState = body && typeof body === 'object' && 'state' in body ? body.state : body
    const nextRev = (current.rev || 0) + 1
    writeUserData(acc.id, incomingState, nextRev)
    return { ok: true, rev: nextRev, wid: incomingState?._wid || null }
  }

  // 9. Account Management (/api/account/*)
  if (pathname === '/api/account/passkeys' && method === 'GET') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    return {
      passkeys: acc.passkeys || [],
      hasPassword: !!acc.passwordHash,
      email: acc.email || null,
    }
  }

  if (pathname === '/api/account/password' && method === 'GET') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    return {
      set: !!acc.passwordHash,
      hasPassword: !!acc.passwordHash,
      name: acc.name,
      email: acc.email || null,
      passkeys: (acc.passkeys || []).length,
      nameTaken: false,
    }
  }

  if (pathname === '/api/account/password' && method === 'POST') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    const accounts = readAccounts()
    const idx = accounts.findIndex(a => a.id === acc.id)
    if (idx === -1) throw apiError(401, 'Not signed in', 'unauthenticated')
    if (accounts[idx].passwordHash && body.current !== undefined) {
      const currRaw = String(body.current || '')
      const currHash = await hashPw(currRaw)
      const currTrim = currRaw.trim() !== currRaw ? await hashPw(currRaw.trim()) : null
      if (accounts[idx].passwordHash !== currHash && (!currTrim || accounts[idx].passwordHash !== currTrim)) {
        throw apiError(401, 'Your current password is not right.', 'current-wrong')
      }
    }
    const nextPw = String(body.next || '')
    if (nextPw.length < 4) throw apiError(400, 'Password too short.', 'too-short')
    accounts[idx].passwordHash = await hashPw(nextPw)
    writeAccounts(accounts)
    return { ok: true, hasPassword: true, set: true }
  }

  if (pathname === '/api/account/password' && method === 'DELETE') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    if (!(acc.passkeys || []).length) {
      throw apiError(400, 'This password is the only way into your profile.', 'last-way-in')
    }
    const accounts = readAccounts()
    const idx = accounts.findIndex(a => a.id === acc.id)
    if (idx === -1) throw apiError(401, 'Not signed in', 'unauthenticated')
    if (accounts[idx].passwordHash && body.current !== undefined) {
      const currRaw = String(body.current || '')
      const currHash = await hashPw(currRaw)
      const currTrim = currRaw.trim() !== currRaw ? await hashPw(currRaw.trim()) : null
      if (accounts[idx].passwordHash !== currHash && (!currTrim || accounts[idx].passwordHash !== currTrim)) {
        throw apiError(401, 'Your current password is not right.', 'current-wrong')
      }
    }
    accounts[idx].passwordHash = null
    writeAccounts(accounts)
    return { ok: true, hasPassword: false, set: false }
  }

  if (pathname === '/api/account/email' && (method === 'POST' || method === 'DELETE')) {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    const accounts = readAccounts()
    const idx = accounts.findIndex(a => a.id === acc.id)
    if (idx === -1) throw apiError(401, 'Not signed in', 'unauthenticated')

    if (accounts[idx].passwordHash && body.current !== undefined) {
      const currRaw = String(body.current || '')
      const currHash = await hashPw(currRaw)
      const currTrim = currRaw.trim() !== currRaw ? await hashPw(currRaw.trim()) : null
      if (accounts[idx].passwordHash !== currHash && (!currTrim || accounts[idx].passwordHash !== currTrim)) {
        throw apiError(401, 'Your current password is not right.', 'current-wrong')
      }
    }

    let nextEmail = null
    if (method === 'POST') {
      const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@(?=.{1,253}$)[^\s@<>()[\]\\,;:"._-][^\s@<>()[\]\\,;:"]*\.[^\s@<>()[\]\\,;:".]{2,}$/u
      nextEmail = String(body.email || '').normalize('NFKC').trim().toLowerCase()
      if (!nextEmail || nextEmail.length > 254 || !EMAIL_RE.test(nextEmail) || nextEmail.includes('..')) {
        throw apiError(400, 'That is not an e-mail address.', 'email-invalid')
      }
      if (accounts.some(a => a.id !== acc.id && a.email && a.email.toLowerCase() === nextEmail)) {
        throw apiError(409, 'Another profile already uses this e-mail address.', 'email-taken')
      }
    }

    accounts[idx].email = nextEmail
    writeAccounts(accounts)
    return { ok: true, email: nextEmail, user: toPublicUser(accounts[idx]) }
  }

  if (pathname === '/api/login/google' && method === 'POST') {
    const sub = String(body.sub || '').trim()
    const email = normId(body.email)
    const name = String(body.name || email.split('@')[0] || 'Atleta').trim() || 'Atleta'
    const picture = body.picture ? String(body.picture) : null
    if (!sub || !email) {
      throw apiError(400, 'Dados inválidos da conta Google.', 'google-invalid')
    }

    const accounts = readAccounts()
    const idx = accounts.findIndex(
      a => a.googleSub === sub || (a.email && normId(a.email) === email)
    )

    if (idx !== -1) {
      accounts[idx].googleSub = sub
      if (!accounts[idx].email) accounts[idx].email = email
      if (picture) accounts[idx].picture = picture
      writeAccounts(accounts)
      setSessionUid(accounts[idx].id)
      return { user: toPublicUser(accounts[idx]), isNew: false }
    }

    const uid = 'u_' + randomB64u(12)
    const newAcc = {
      id: uid,
      name,
      email,
      googleSub: sub,
      picture,
      admin: accounts.length === 0,
      passwordHash: null,
      passkeys: [],
      createdAt: Date.now(),
    }
    accounts.push(newAcc)
    writeAccounts(accounts)
    setSessionUid(uid)
    return { user: toPublicUser(newAcc), isNew: true }
  }

  if (pathname === '/api/account/google' && (method === 'POST' || method === 'DELETE')) {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    const accounts = readAccounts()
    const idx = accounts.findIndex(a => a.id === acc.id)
    if (idx === -1) throw apiError(401, 'Not signed in', 'unauthenticated')

    if (method === 'DELETE') {
      const hasOtherWay = !!accounts[idx].passwordHash || (accounts[idx].passkeys || []).length > 0
      if (!hasOtherWay) {
        throw apiError(400, 'Defina uma senha ou Passkey antes de desvincular o Google.', 'last-way-in')
      }
      accounts[idx].googleSub = null
      writeAccounts(accounts)
      return { ok: true, user: toPublicUser(accounts[idx]) }
    }

    const sub = String(body.sub || '').trim()
    const email = normId(body.email)
    const picture = body.picture ? String(body.picture) : null
    if (!sub || !email) {
      throw apiError(400, 'Dados inválidos da conta Google.', 'google-invalid')
    }
    const conflict = accounts.some(
      a => a.id !== acc.id && (a.googleSub === sub || (a.email && normId(a.email) === email))
    )
    if (conflict) {
      throw apiError(409, 'Essa conta Google já está vinculada a outro perfil neste navegador.', 'google-taken')
    }

    accounts[idx].googleSub = sub
    if (!accounts[idx].email) accounts[idx].email = email
    if (picture) accounts[idx].picture = picture
    writeAccounts(accounts)
    return { ok: true, user: toPublicUser(accounts[idx]) }
  }

  if (pathname === '/api/account/delete' && method === 'POST') {
    const acc = getCurrentAccount()
    if (!acc) throw apiError(401, 'Not signed in', 'unauthenticated')
    const accounts = readAccounts().filter(a => a.id !== acc.id)
    writeAccounts(accounts)
    try {
      localStorage.removeItem(DATA_PREFIX + acc.id)
    } catch {
      // ignore
    }
    setSessionUid(null)
    return { ok: true }
  }

  // 10. Watch Relay routes (Zepp OS / Smartwatch links)
  if (pathname.startsWith('/api/watch/')) {
    const acc = getCurrentAccount()
    const linksKey = `opengym_watch_links_v1_${acc?.id || 'guest'}`
    const readLinks = () => {
      try {
        const parsed = JSON.parse(localStorage.getItem(linksKey) || '[]')
        return Array.isArray(parsed) ? parsed : []
      } catch {
        return []
      }
    }
    const writeLinks = list => {
      try {
        localStorage.setItem(linksKey, JSON.stringify(list))
      } catch {
        // ignore
      }
    }

    if (pathname === '/api/watch/links' && method === 'GET') {
      return { links: readLinks() }
    }
    if (pathname === '/api/watch/pair' && method === 'POST') {
      const code = Math.random().toString(36).slice(2, 8).toUpperCase()
      return { code, exp: Date.now() + 10 * 60 * 1000 }
    }
    if (pathname === '/api/watch/unlink' && method === 'POST') {
      const next = body.id ? readLinks().filter(l => l.id !== body.id) : []
      writeLinks(next)
      return { links: next }
    }
    if (pathname === '/api/watch/events' && method === 'GET') {
      const links = readLinks()
      return { paired: links.length, seen: 0, events: [] }
    }
    if (pathname === '/api/watch/snapshot' || pathname === '/api/watch/ack') {
      return { ok: true }
    }
  }

  // 11. Auxiliary routes (Activity, Presence, Integrations, Tokens, Media, Push)
  if (pathname === '/api/push/public-key') {
    return { ok: true, key: null, mode: 'local' }
  }
  if (pathname === '/api/push/status') {
    let sub = false
    try { sub = localStorage.getItem('opengym_local_notif_v1') === '1' } catch { sub = false }
    return { ok: true, subscribed: sub, mode: 'local' }
  }
  if (pathname === '/api/push/subscribe') {
    try { localStorage.setItem('opengym_local_notif_v1', '1') } catch { /* ignore */ }
    return { ok: true, subscribed: true, mode: 'local' }
  }
  if (pathname === '/api/push/unsubscribe') {
    try { localStorage.removeItem('opengym_local_notif_v1') } catch { /* ignore */ }
    return { ok: true, subscribed: false, mode: 'local' }
  }
  if (pathname === '/api/push/test') {
    return { ok: true, mode: 'local' }
  }
  if (pathname === '/api/activity' || pathname.startsWith('/api/push/')) {
    return { ok: true, subscribed: false, mode: 'local' }
  }
  if (pathname === '/api/integrations') {
    return { providers: [], connections: [] }
  }
  if (pathname === '/api/tokens') {
    return { tokens: [] }
  }
  if (pathname === '/api/calendar') {
    return { enabled: false, url: null }
  }
  if (pathname === '/api/media/missing') {
    return { missing: [] }
  }
  if (pathname === '/api/sharing' || pathname === '/api/sharing/inbox') {
    return { grants: [], inbox: [] }
  }
  if (pathname === '/api/admin/users') {
    return { users: readAccounts().map(toPublicUser) }
  }
  if (pathname === '/api/admin/invites') {
    return { invites: [] }
  }

  return { ok: true }
}
