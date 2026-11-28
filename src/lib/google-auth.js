// Autenticação e vinculação com conta Google via Google Identity Services (OAuth 2.0)
import { api } from './api.js'

const DEFAULT_GOOGLE_CLIENT_ID = '276914255300-qdaql13rerq09jmm20rfa4u78dsvklp1.apps.googleusercontent.com'
const GOOGLE_CLIENT_ID_KEY = 'opengym_google_client_id_v1'
const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

let gsiPromise = null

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

export function loadGoogleGsi () {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Navegador indisponível.'))
  }
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google)
  }
  if (gsiPromise) return gsiPromise

  gsiPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`)
    if (existing) {
      const wait = () => {
        if (window.google?.accounts?.oauth2) resolve(window.google)
        else setTimeout(wait, 60)
      }
      wait()
      return
    }

    const script = document.createElement('script')
    script.src = GSI_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.google?.accounts?.oauth2) resolve(window.google)
      else {
        gsiPromise = null
        reject(new Error('Google Identity Services carregou sem módulo OAuth2.'))
      }
    }
    script.onerror = () => {
      gsiPromise = null
      reject(new Error('Não foi possível carregar o SDK do Google. Verifique sua conexão.'))
    }
    document.head.appendChild(script)
  })

  return gsiPromise
}

export async function requestGoogleProfile () {
  const clientId = getGoogleClientId()
  if (!clientId) {
    const err = new Error('Configure o Client ID do Google primeiro.')
    err.code = 'google-not-configured'
    throw err
  }

  const google = await loadGoogleGsi()

  const token = await new Promise((resolve, reject) => {
    let settled = false
    const client = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: resp => {
        if (settled) return
        settled = true
        if (resp?.error) {
          const msg =
            resp.error === 'popup_closed_by_user' || resp.error === 'access_denied'
              ? 'Login com Google cancelado.'
              : resp.error_description || resp.error
          const err = new Error(msg)
          err.code = resp.error
          reject(err)
          return
        }
        if (!resp?.access_token) {
          reject(new Error('O Google não retornou um token de acesso.'))
          return
        }
        resolve(resp.access_token)
      },
      error_callback: err => {
        if (settled) return
        settled = true
        const msg =
          err?.type === 'popup_closed'
            ? 'Janela do Google fechada antes de concluir.'
            : err?.type === 'popup_failed_to_open'
              ? 'O navegador bloqueou a janela do Google. Permita pop-ups para este site.'
              : 'Falha ao abrir seleção de conta Google.'
        const out = new Error(msg)
        out.code = err?.type || 'google-popup-error'
        reject(out)
      },
    })
    client.requestAccessToken({ prompt: 'select_account' })
  })

  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error('Não foi possível ler os dados da conta Google.')
  }
  const info = await res.json()
  if (!info?.sub || !info?.email) {
    throw new Error('Dados incompletos retornados pela conta Google.')
  }

  return {
    sub: String(info.sub),
    name: String(info.name || info.given_name || info.email.split('@')[0] || 'Atleta').trim(),
    email: String(info.email).trim().toLowerCase(),
    picture: info.picture || null,
    emailVerified: info.email_verified !== false,
  }
}

export async function googleLogin () {
  const profile = await requestGoogleProfile()
  return api('/api/login/google', {
    method: 'POST',
    body: JSON.stringify(profile),
  })
}

export async function googleLinkAccount () {
  const profile = await requestGoogleProfile()
  return api('/api/account/google', {
    method: 'POST',
    body: JSON.stringify(profile),
  })
}

export async function googleUnlinkAccount () {
  return api('/api/account/google', {
    method: 'DELETE',
    body: '{}',
  })
}
