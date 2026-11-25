// Web Push subscribe/unsubscribe — requires a signed-in profile (subscriptions are stored
// server-side per user, same as everything else under /api).
import { api } from './api.js'

const LOCAL_NOTIF_KEY = 'opengym_local_notif_v1'

// main.jsx registers the service worker on https only, so on any other origin there is no
// worker and `navigator.serviceWorker.ready` never settles — the toggle looked usable and hung.
const secureOrigin = () => typeof location === 'undefined' || location.protocol === 'https:' || location.hostname === 'localhost'
export const pushSupported = () => typeof window !== 'undefined' && 'Notification' in window && secureOrigin()

const urlBase64ToUint8Array = b64 => {
  if (!b64 || typeof b64 !== 'string') return new Uint8Array(0)
  const padded = (b64 + '='.repeat((4 - b64.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(padded)
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)))
}
const bytesToUrlBase64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

// One token per browser profile, made up here and never shown: it tells the server which of
// the account's subscriptions belong to this device, so a rest-timer alert goes to the phone
// that started the rest and not to every tab of the account. Nothing identifying in it.
const DEVICE_KEY = 'gym_device'
// The shape the server keeps, mirrored from deviceIdOf in api/server.js: anything else it treats
// as no id at all. A stored value outside it (set by hand, or left by some other build) went out
// as it was, so the row kept no id, the boot sync saw that and sent it again, on every boot, and
// the rest timer's alert went to every device. Such a value is replaced like a missing one.
const DEVICE_ID_RULE = /^[A-Za-z0-9_-]{8,64}$/
export function deviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY)
    if (!id || !DEVICE_ID_RULE.test(id)) {
      id = (crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')).replace(/-/g, '')
      localStorage.setItem(DEVICE_KEY, id)
    }
    return id
  } catch { return undefined }
}

// The worker re-registers a subscription the push service rotated (public/sw.js,
// pushsubscriptionchange), usually with no page open, and it cannot read localStorage. It finds
// the device id here instead, in a cache of its own that its activate sweep leaves alone. Left
// every time this browser holds a subscription the server should have, so a browser subscribed
// before the worker looked for it has it by its next boot.
const DEVICE_CACHE = 'opengym-device'
const DEVICE_URL = '/opengym-device-id'
async function shareDeviceId() {
  const id = deviceId()
  if (!id) return
  try { await (await caches.open(DEVICE_CACHE)).put(DEVICE_URL, new Response(id)) } catch { /* no Cache API: the worker sends none, as before */ }
}

// The worker is registered at boot; on https it is there within a moment, but a promise that
// never settles must not hang a settings screen or the boot path — give it a bounded wait.
const readyWorker = (ms = 8000) => Promise.race([
  navigator.serviceWorker.ready,
  new Promise((_, reject) => setTimeout(() => reject(new Error('Service worker not ready')), ms))
])

const post = sub => api('/api/push/subscribe', { method: 'POST', body: JSON.stringify({ subscription: sub.toJSON(), deviceId: deviceId() }) })

/* Hands the server this browser's subscription. A 409 means the server has this endpoint filed
   under another account with keys other than the ones sent, and moves it only for a caller that
   holds its keys, so sending it again changes nothing. A fresh subscription (a new endpoint and
   new keys) is this browser's alone, so it is made and sent once more. If that fails too, the
   fresh one is dropped: a subscription the server does not hold only tells the rest timer that
   an alert is on its way (useUI's pushArmed) when none is. A retry the server answered is thrown
   with `refused` set, so Settings shows the switch off with the server's own words. One that
   never reached it (offline, or the browser would not subscribe) is thrown as it is, and
   Settings reads the browser's side, which by then holds nothing: off as well. */
async function register(reg, key, sub) {
  try { return await post(sub) } catch (e) { if (e.status !== 409) throw e }
  try {
    await sub.unsubscribe().catch(() => {})
    const fresh = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) })
    try { return await post(fresh) } catch (e) { await fresh.unsubscribe().catch(() => {}); throw e }
  } catch (e) {
    throw e.status ? Object.assign(e, { refused: true }) : e
  }
}

export async function enablePush() {
  if (!pushSupported()) throw new Error('Notificações não são suportadas neste navegador.')
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw new Error('Permissão de notificações negada no navegador.')

  const res = await api('/api/push/public-key')
  const key = res?.key

  if (key && 'serviceWorker' in navigator && 'PushManager' in window) {
    const reg = await readyWorker()
    const subscription = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) })
    await shareDeviceId()
    await register(reg, key, subscription)
    return
  }

  try { localStorage.setItem(LOCAL_NOTIF_KEY, '1') } catch { /* ignore */ }
  await api('/api/push/subscribe', { method: 'POST', body: JSON.stringify({ mode: 'local' }) }).catch(() => {})
}

export async function disablePush() {
  try { localStorage.removeItem(LOCAL_NOTIF_KEY) } catch { /* ignore */ }
  await api('/api/push/unsubscribe', { method: 'POST', body: JSON.stringify({ mode: 'local' }) }).catch(() => {})
  if (!pushSupported() || !('serviceWorker' in navigator) || !('PushManager' in window)) return
  try {
    const reg = await readyWorker()
    const sub = await reg?.pushManager?.getSubscription?.()
    if (!sub) return
    await sub.unsubscribe()
    await api('/api/push/unsubscribe', { method: 'POST', body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {})
  } catch { /* ignore */ }
}

/* Brings the server's copy of this browser's subscription back in line with the browser's. */
export async function syncPushSubscription() {
  if (!pushSupported() || Notification.permission !== 'granted') return false
  const res = await api('/api/push/public-key')
  const key = res?.key

  if (!key) {
    try { return localStorage.getItem(LOCAL_NOTIF_KEY) === '1' } catch { return false }
  }

  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false
  const reg = await readyWorker()
  let sub = await reg?.pushManager?.getSubscription?.()
  if (!sub) return false
  await shareDeviceId()
  const mine = sub.options?.applicationServerKey
  if (mine && bytesToUrlBase64(mine) !== key.replace(/=+$/, '')) {
    await sub.unsubscribe().catch(() => {})
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) })
    await register(reg, key, sub)
    return true
  }
  const { subscribed, deviceId: storedAs } = await api('/api/push/status?endpoint=' + encodeURIComponent(sub.endpoint))
  const id = deviceId()
  if (!subscribed || (id && storedAs !== undefined && storedAs !== id)) await register(reg, key, sub)
  return true
}

export async function sendTestPush() {
  let local = false
  try { local = localStorage.getItem(LOCAL_NOTIF_KEY) === '1' } catch { local = false }
  if (local) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      if ('serviceWorker' in navigator) {
        try {
          const reg = await readyWorker(2000)
          if (reg?.showNotification) {
            await reg.showNotification('openGym', {
              body: 'Notificações e lembretes ativados com sucesso!',
              icon: '/icon-192.png',
            })
            return { ok: true, mode: 'local' }
          }
        } catch { /* fallback below */ }
      }
      new Notification('openGym', {
        body: 'Notificações e lembretes ativados com sucesso!',
        icon: '/icon-192.png',
      })
    }
    return { ok: true, mode: 'local' }
  }
  return api('/api/push/test', { method: 'POST', body: '{}' })
}
