import { uid } from './format.js'
import { EXIDX, canonicalExId } from './exercises.js'
import { defaultConfig } from './history.js'

export const PERSONAL_GOALS = ['Hipertrofia', 'Emagrecimento', 'Força', 'Condicionamento']
export const WEEK_DAYS_PT = [
  { day: 1, short: 'Seg', label: 'Segunda' },
  { day: 2, short: 'Ter', label: 'Terça' },
  { day: 3, short: 'Qua', label: 'Quarta' },
  { day: 4, short: 'Qui', label: 'Quinta' },
  { day: 5, short: 'Sex', label: 'Sexta' },
  { day: 6, short: 'Sáb', label: 'Sábado' },
  { day: 0, short: 'Dom', label: 'Domingo' },
]

const getOrigin = () => {
  if (typeof window === 'undefined' || !window.location?.origin) {
    return 'https://edson-treino.vercel.app'
  }
  const host = window.location.hostname
  if (!host || host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'capacitor:') {
    return 'https://edson-treino.vercel.app'
  }
  return window.location.origin
}

function toBase64Url (obj) {
  const json = JSON.stringify(obj)
  const bytes = new TextEncoder().encode(json)
  let bin = ''
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i])
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url (token) {
  if (!token || typeof token !== 'string') return null
  const clean = token.trim().replace(/-/g, '+').replace(/_/g, '/')
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4)
  const bin = atob(padded)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i)
  }
  const json = new TextDecoder().decode(bytes)
  return JSON.parse(json)
}

export function savePersonalProfile (update, profile) {
  update(s => {
    const prev = s.personalTrainer && typeof s.personalTrainer === 'object' ? s.personalTrainer : {}
    s.personalTrainer = {
      ...prev,
      name: String(profile?.name || '').trim(),
      cref: String(profile?.cref || '').trim(),
      whatsapp: String(profile?.whatsapp || '').trim(),
      goal: String(profile?.goal || 'Hipertrofia').trim() || 'Hipertrofia',
      updatedAt: Date.now(),
    }
  })
}

export function removePersonalProfile (update) {
  update(s => {
    delete s.personalTrainer
  })
}

export function encodePersonalInvite ({ studentName = '', trainerName = '', goal = 'Hipertrofia' } = {}) {
  const token = toBase64Url({
    v: 1,
    s: String(studentName || '').trim(),
    t: String(trainerName || '').trim(),
    g: String(goal || 'Hipertrofia').trim(),
  })
  return `${getOrigin()}/#/personal-builder?invite=${token}`
}

export function decodePersonalInvite (raw) {
  try {
    let token = String(raw || '').trim()
    if (!token) return null
    const m = /[?&#]invite=([A-Za-z0-9_-]+)/.exec(token)
    if (m) token = m[1]
    const parsed = fromBase64Url(token)
    if (!parsed || typeof parsed !== 'object') return null
    return {
      studentName: String(parsed.s ?? parsed.studentName ?? '').trim(),
      trainerName: String(parsed.t ?? parsed.trainerName ?? '').trim(),
      goal: String(parsed.g ?? parsed.goal ?? 'Hipertrofia').trim() || 'Hipertrofia',
    }
  } catch {
    return null
  }
}

export function encodePersonalPlan ({ trainerName = '', note = '', replaceWeek = false, routines = [] } = {}) {
  const cleanRoutines = (Array.isArray(routines) ? routines : []).map(r => ({
    n: String(r.name || 'Treino').trim().slice(0, 60),
    d: [...new Set((Array.isArray(r.days) ? r.days : []).map(Number).filter(n => n >= 0 && n <= 6))],
    ex: (Array.isArray(r.ex) ? r.ex : []).map(e => {
      const id = canonicalExId(e.id)
      if (!EXIDX[id]) return null
      const out = {
        id,
        s: Math.max(1, Math.min(20, Math.round(Number(e.sets) || 3))),
        r: String(e.reps || '10').trim().slice(0, 16),
      }
      if (Number(e.rest) > 0) out.rs = Math.min(600, Math.round(Number(e.rest)))
      if (String(e.note || '').trim()) out.nt = String(e.note).trim().slice(0, 140)
      return out
    }).filter(Boolean),
  })).filter(r => r.ex.length > 0)

  const payload = {
    v: 1,
    t: String(trainerName || 'Personal').trim().slice(0, 60),
    ...(String(note || '').trim() ? { m: String(note).trim().slice(0, 280) } : {}),
    ...(replaceWeek ? { rw: 1 } : {}),
    rt: cleanRoutines,
  }
  const token = toBase64Url(payload)
  return {
    code: `OGP1:${token}`,
    url: `${getOrigin()}/#/personal-import?plan=${token}`,
  }
}

export function decodePersonalPlan (raw) {
  try {
    let input = String(raw || '').trim()
    if (!input) return null

    const urlMatch = /[?&#]plan=([A-Za-z0-9_%-]+)/.exec(input)
    if (urlMatch) {
      input = decodeURIComponent(urlMatch[1])
    } else if (input.toUpperCase().startsWith('OGP1:')) {
      input = input.slice(5).trim()
    }

    const data = fromBase64Url(input)
    if (!data || typeof data !== 'object') return null

    const rawList = Array.isArray(data.rt) ? data.rt : Array.isArray(data.routines) ? data.routines : null
    if (!rawList) return null

    const routines = rawList.map(r => {
      const name = String(r.n ?? r.name ?? 'Treino').trim() || 'Treino'
      const rawDays = Array.isArray(r.d) ? r.d : Array.isArray(r.days) ? r.days : []
      const days = [...new Set(rawDays.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))]
      const rawEx = Array.isArray(r.ex) ? r.ex : []
      const ex = rawEx.map(item => {
        const cid = canonicalExId(item?.id)
        if (!EXIDX[cid]) return null
        return {
          id: cid,
          sets: Math.max(1, Math.min(20, Math.round(Number(item.s ?? item.sets) || 3))),
          reps: String(item.r ?? item.reps ?? '10').trim() || '10',
          rest: Math.max(0, Math.min(600, Math.round(Number(item.rs ?? item.rest) || 90))),
          note: String(item.nt ?? item.note ?? '').trim(),
        }
      }).filter(Boolean)

      return { name, days, ex }
    }).filter(r => r.ex.length > 0)

    if (!routines.length) return null

    return {
      trainerName: String(data.t ?? data.trainerName ?? 'Personal').trim() || 'Personal',
      note: String(data.m ?? data.note ?? '').trim(),
      replaceWeek: !!(data.rw ?? data.replaceWeek),
      routines,
    }
  } catch {
    return null
  }
}

function parseRepsRange (rawReps) {
  const txt = String(rawReps || '').trim()
  const rangeMatch = /^(\d+)\s*[-–a]\s*(\d+)$/i.exec(txt)
  if (rangeMatch) {
    const a = Math.max(1, Math.min(200, parseInt(rangeMatch[1], 10)))
    const b = Math.max(1, Math.min(200, parseInt(rangeMatch[2], 10)))
    const lo = Math.min(a, b)
    const hi = Math.max(a, b)
    return lo < hi ? { repsMin: lo, reps: hi } : { reps: hi }
  }
  const single = Math.max(1, Math.min(200, parseInt(txt, 10) || 10))
  return { reps: single }
}

export function applyPersonalPlan (update, plan) {
  if (!plan || !Array.isArray(plan.routines) || !plan.routines.length) {
    return { routineCount: 0, exerciseCount: 0 }
  }
  const trainerName = String(plan.trainerName || 'Personal').trim() || 'Personal'
  const now = Date.now()
  let routineCount = 0
  let exerciseCount = 0

  update(s => {
    if (!Array.isArray(s.routines)) s.routines = []
    if (!s.week || typeof s.week !== 'object') s.week = {}
    if (plan.replaceWeek) {
      s.week = {}
      s.scheduleMode = 'week'
    }

    for (const r of plan.routines) {
      const exList = (r.ex || []).map(item => {
        const cid = canonicalExId(item.id)
        if (!EXIDX[cid]) return null
        const base = defaultConfig(cid, undefined, s)
        const repCfg = base.mode === 'reps' ? parseRepsRange(item.reps) : {}
        const restSec = Number(item.rest) > 0 ? Math.min(600, Math.round(Number(item.rest))) : undefined
        const note = String(item.note || '').trim()
        return {
          id: cid,
          ...base,
          sets: Math.max(1, Math.min(20, Math.round(Number(item.sets) || base.sets || 3))),
          ...repCfg,
          ...(restSec ? { restSec } : {}),
          ...(note ? { note } : {}),
        }
      }).filter(Boolean)

      if (!exList.length) continue
      const rid = uid()
      s.routines.push({
        id: rid,
        name: String(r.name || 'Treino do Personal').trim(),
        emoji: 'dumbbell',
        ex: exList,
        _by: { kind: 'trainer', name: trainerName, at: now },
      })

      routineCount += 1
      exerciseCount += exList.length

      for (const d of Array.isArray(r.days) ? r.days : []) {
        if (d < 0 || d > 6) continue
        const cur = Array.isArray(s.week[d]) ? s.week[d] : s.week[d] ? [s.week[d]] : []
        if (!cur.includes(rid)) s.week[d] = [...cur, rid]
      }
    }

    if (routineCount > 0) {
      const prev = s.personalTrainer && typeof s.personalTrainer === 'object' ? s.personalTrainer : {}
      const hist = Array.isArray(prev.history) ? prev.history : []
      s.personalTrainer = {
        ...prev,
        name: prev.name || trainerName,
        lastPlanAt: now,
        lastPlanNote: String(plan.note || '').trim(),
        history: [
          {
            at: now,
            trainerName,
            routineCount,
            exerciseCount,
            note: String(plan.note || '').trim(),
          },
          ...hist,
        ].slice(0, 12),
      }
    }
  })

  return { routineCount, exerciseCount }
}

export function whatsappShareUrl (phone, text) {
  const digits = String(phone || '').replace(/\D+/g, '')
  const normalized = digits.length >= 10 && digits.length <= 11 ? `55${digits}` : digits
  const q = encodeURIComponent(String(text || ''))
  return normalized ? `https://wa.me/${normalized}?text=${q}` : `https://wa.me/?text=${q}`
}
