// Autenticação e vinculação com conta Google via OAuth 2.0 (redirecionamento na mesma aba)
import { api } from './api.js'

const DEFAULT_GOOGLE_CLIENT_ID = '276914255300-qdaql13rerq09jmm20rfa4u78dsvklp1.apps.googleusercontent.com'
const GOOGLE_CLIENT_ID_KEY = 'opengym_google_client_id_v1'
const GOOGLE_OAUTH_STATE_KEY = 'opengym_google_oauth_state_v1'
const STATE_PREFIX = 'opengym_google_'
const STATE_TTL_MS = 10 * 60 * 1000

let pendingGoogleAuth = null

export function getGoogleClientId () {
  const envId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
  if (envId) return envId
  try {
    const saved = String(localStorage.getItem(GOOGLE_CLIENT_ID_KEY) || '').trim()
    if (saved) return saved
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GOOGLE_CLIENT_ID
}

export function setGoogleClientId (id) {
  const clean = String(id || '').trim()
  if (!clean || !clean.includes('.apps.googleusercontent.com')) {
    throw new Error('Client ID inválido. Ele deve terminar com .apps.googleusercontent.com')
  }
  try {
    localStorage.setItem(GOOGLE_CLIENT_ID_KEY, clean)
  } catch {
    // ignore storage errors
  }
  return clean
}

export function clearGoogleClientId () {
  try {
    localStorage.removeItem(GOOGLE_CLIENT_ID_KEY)
  } catch {
    // ignore
  }
}

export function hasGoogleClientId () {
  return !!getGoogleClientId()
}

function makeOAuthState () {
  try {
    const bytes = new Uint8Array(16)
    crypto.getRandomValues(bytes)
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
    return STATE_PREFIX + hex
  } catch {
    return STATE_PREFIX + Math.random().toString(36).slice(2) + Date.now().toString(36)
  }
}

function saveOAuthState (payload) {
  const serialized = JSON.stringify(payload)
  try {
    sessionStorage.setItem(GOOGLE_OAUTH_STATE_KEY, serialized)
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(GOOGLE_OAUTH_STATE_KEY, serialized)
  } catch {
    // ignore
  }
}

function peekSavedOAuthState () {
  for (const store of [
    () => sessionStorage.getItem(GOOGLE_OAUTH_STATE_KEY),
    () => localStorage.getItem(GOOGLE_OAUTH_STATE_KEY),
  ]) {
    try {
      const raw = store()
      if (!raw) continue
      const parsed = JSON.parse(raw)
      if (parsed?.state && (!parsed.ts || Date.now() - parsed.ts < STATE_TTL_MS)) {
        return parsed
      }
    } catch {
      // ignore
    }
  }
  return null
}

function clearSavedOAuthState () {
  try {
    sessionStorage.removeItem(GOOGLE_OAUTH_STATE_KEY)
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(GOOGLE_OAUTH_STATE_KEY)
  } catch {
    // ignore
  }
}

function isAndroidWebView () {
  if (typeof navigator === 'undefined') return false
  return /;\s*wv\)/i.test(navigator.userAgent || '')
}

export function startGoogleRedirect (mode = 'login') {
  const clientId = getGoogleClientId()
  if (!clientId) {
    const err = new Error('Configure o Client ID do Google primeiro.')
    err.code = 'google-not-configured'
    throw err
  }
  if (typeof window === 'undefined') {
    throw new Error('Navegador indisponível.')
  }
  if (isAndroidWebView()) {
    throw new Error('O Google bloqueia login dentro de WebView Android. Abra o app no navegador (Chrome) para entrar com o Google.')
  }

  const normalizedMode = mode === 'link' ? 'link' : 'login'
  const state = makeOAuthState()
  const returnHash = normalizedMode === 'link' ? '#/settings/account' : '#/home'

  saveOAuthState({
    state,
    mode: normalizedMode,
    returnHash,
    ts: Date.now(),
  })

  const redirectUri = `${window.location.origin}/`
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: 'openid email profile',
    include_granted_scopes: 'true',
    prompt: 'select_account',
    state,
  })

  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
}

export function captureGoogleOAuthReturn () {
  if (typeof window === 'undefined') return false

  const rawHash = window.location.hash || ''
  const rawSearch = window.location.search || ''
  const hashBody = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash
  const searchBody = rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch

  const hashLooksLikeOAuth = !hashBody.startsWith('/') && (
    hashBody.includes('access_token=') ||
    hashBody.includes('error=') ||
    hashBody.includes(`state=${STATE_PREFIX}`)
  )
  const searchLooksLikeOAuth =
    searchBody.includes(`state=${STATE_PREFIX}`) ||
    searchBody.includes('error=')

  if (!hashLooksLikeOAuth && !searchLooksLikeOAuth) return false

  const hashParams = new URLSearchParams(hashLooksLikeOAuth ? hashBody : '')
  const searchParams = new URLSearchParams(searchBody)

  const returnedState = hashParams.get('state') || searchParams.get('state') || ''
  const accessToken = hashParams.get('access_token') || ''
  const oauthError = hashParams.get('error') || searchParams.get('error') || ''
  const oauthErrorDesc = hashParams.get('error_description') || searchParams.get('error_description') || ''

  const saved = peekSavedOAuthState()
  const isGoogleOAuth = returnedState.startsWith(STATE_PREFIX) || (!!saved && (!!accessToken || !!oauthError))
  if (!isGoogleOAuth) return false

  clearSavedOAuthState()
  const mode = saved?.mode === 'link' ? 'link' : 'login'
  const returnHash = saved?.returnHash || (mode === 'link' ? '#/settings/account' : '#/home')

  if (saved && returnedState && saved.state !== returnedState) {
    pendingGoogleAuth = {
      mode,
      error: 'Sessão de login do Google inválida ou expirada. Tente novamente.',
    }
  } else if (!saved && !accessToken && !oauthError) {
    return false
  } else if (!saved && returnedState.startsWith(STATE_PREFIX)) {
    pendingGoogleAuth = {
      mode,
      error: 'Sessão de login do Google expirada. Tente novamente.',
    }
  } else if (oauthError) {
    const msg =
      oauthError === 'access_denied'
        ? 'Login com Google cancelado.'
        : oauthErrorDesc || oauthError
    pendingGoogleAuth = { mode, error: msg }
  } else if (accessToken) {
    pendingGoogleAuth = { mode, accessToken }
  } else {
    pendingGoogleAuth = {
      mode,
      error: 'O Google não retornou um token de acesso.',
    }
  }

  try {
    const cleanUrl = (window.location.pathname || '/') + returnHash
    window.history.replaceState(null, '', cleanUrl)
  } catch {
    // ignore history errors
  }

  return true
}

export async function finishPendingGoogleAuth () {
  const pending = pendingGoogleAuth
  pendingGoogleAuth = null
  if (!pending) return null

  if (pending.error) {
    throw new Error(pending.error)
  }

  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${pending.accessToken}` },
  })
  if (!res.ok) {
    throw new Error('Não foi possível ler os dados da conta Google.')
  }
  const info = await res.json()
  if (!info?.sub || !info?.email) {
    throw new Error('Dados incompletos retornados pela conta Google.')
  }

  const profile = {
    sub: String(info.sub),
    name: String(info.name || info.given_name || info.email.split('@')[0] || 'Atleta').trim(),
    email: String(info.email).trim().toLowerCase(),
    picture: info.picture || null,
    emailVerified: info.email_verified !== false,
  }

  if (pending.mode === 'link') {
    const data = await api('/api/account/google', {
      method: 'POST',
      body: JSON.stringify(profile),
    })
    return { mode: 'link', ...data }
  }

  const data = await api('/api/login/google', {
    method: 'POST',
    body: JSON.stringify(profile),
  })
  return { mode: 'login', ...data }
}

export async function googleUnlinkAccount () {
  return api('/api/account/google', {
    method: 'DELETE',
    body: '{}',
  })
}
