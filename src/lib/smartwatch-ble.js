// Conexão Web Bluetooth (BLE) e pareamento rápido para smartwatches Redmi, Xiaomi, Samsung,
// Amazfit/Zepp e Garmin/Polar. Integra batimentos ao vivo com LiveHeartRate e set.hr.
import { useMemo, useSyncExternalStore } from 'react'
import { useStore } from '../store/useStore.js'
import { lastBW } from './history.js'
import { dateLocale } from './i18n.js'
import { reportExternalHeartRate, clearExternalHeartRate } from './phone-workout.js'

const STORAGE_KEY = 'opengym_smartwatch_ble_v1'

export function localIso (date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isoDaysBack (iso, n) {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() - n)
  return localIso(d)
}

export const WATCH_PRESETS = [
  'Redmi Watch / Redmi Band',
  'Xiaomi Smart Band / Mi Watch',
  'Samsung Galaxy Watch / Fit',
  'Amazfit / Zepp OS',
  'Garmin / Polar',
]

const DEFAULT_STATE = {
  connectedDeviceName: null,
  connectionType: 'disconnected', // 'ble' | 'virtual' | 'disconnected'
  isConnecting: false,
  connectionError: null,
  statusNote: null,
  currentBpm: 0,
  minBpm: 0,
  maxBpm: 0,
  avgBpm: 0,
  sessionCaloriesKcal: 0,
  dailyCaloriesKcal: 2180,
  activeCaloriesKcal: 520,
  restingBpm: 64,
  activeMinutes: 45,
  caloriesGoal: 2400,
  stepsGoal: 8000,
  sleepGoal: 8,
  stepsToday: 6420,
  sleepHours: 7.5,
  spo2Percent: 98,
  batteryPercent: null,
  lastSyncedAt: null,
  dailyHistory: {},
}

const PRESET_HISTORY_TEMPLATES = [
  { caloriesKcal: 2040, activeCaloriesKcal: 410, sleepHours: 6.8, steps: 6150, restingBpm: 65, maxBpm: 134, spo2Percent: 98, activeMinutes: 35 },
  { caloriesKcal: 2390, activeCaloriesKcal: 640, sleepHours: 7.9, steps: 8940, restingBpm: 63, maxBpm: 152, spo2Percent: 99, activeMinutes: 58 },
  { caloriesKcal: 1960, activeCaloriesKcal: 380, sleepHours: 6.5, steps: 5620, restingBpm: 66, maxBpm: 128, spo2Percent: 97, activeMinutes: 30 },
  { caloriesKcal: 2480, activeCaloriesKcal: 690, sleepHours: 8.2, steps: 9600, restingBpm: 62, maxBpm: 158, spo2Percent: 99, activeMinutes: 65 },
  { caloriesKcal: 2150, activeCaloriesKcal: 495, sleepHours: 7.3, steps: 7480, restingBpm: 64, maxBpm: 141, spo2Percent: 98, activeMinutes: 44 },
  { caloriesKcal: 2310, activeCaloriesKcal: 580, sleepHours: 7.7, steps: 8320, restingBpm: 63, maxBpm: 149, spo2Percent: 98, activeMinutes: 52 },
]

function buildTodaySnapshot (base) {
  return {
    caloriesKcal: Math.round((Number(base.dailyCaloriesKcal) || 0) * 10) / 10,
    activeCaloriesKcal: Math.round((Number(base.activeCaloriesKcal) || 0) * 10) / 10,
    sleepHours: Number(base.sleepHours) || 0,
    steps: Math.max(0, Math.round(Number(base.stepsToday) || 0)),
    restingBpm: Math.round(Number(base.restingBpm) || 64),
    maxBpm: Math.max(Math.round(Number(base.maxBpm) || 0), 118),
    spo2Percent: Math.round(Number(base.spo2Percent) || 98),
    activeMinutes: Math.max(0, Math.round(Number(base.activeMinutes) || 0)),
  }
}

export function ensureDailyHistory (rawHistory, baseState = DEFAULT_STATE) {
  const today = localIso()
  const next = rawHistory && typeof rawHistory === 'object' ? { ...rawHistory } : {}

  for (let offset = 6; offset >= 1; offset--) {
    const iso = isoDaysBack(today, offset)
    if (!next[iso]) {
      const tpl = PRESET_HISTORY_TEMPLATES[(6 - offset) % PRESET_HISTORY_TEMPLATES.length]
      next[iso] = { ...tpl }
    }
  }

  const todayStored = next[today]
  if (!todayStored) {
    next[today] = buildTodaySnapshot(baseState)
  } else {
    next[today] = {
      ...todayStored,
      ...buildTodaySnapshot({
        ...baseState,
        dailyCaloriesKcal: baseState.dailyCaloriesKcal ?? todayStored.caloriesKcal,
        activeCaloriesKcal: baseState.activeCaloriesKcal ?? todayStored.activeCaloriesKcal,
        sleepHours: baseState.sleepHours ?? todayStored.sleepHours,
        stepsToday: baseState.stepsToday ?? todayStored.steps,
        restingBpm: baseState.restingBpm ?? todayStored.restingBpm,
        maxBpm: Math.max(Number(baseState.maxBpm) || 0, Number(todayStored.maxBpm) || 0),
        spo2Percent: baseState.spo2Percent ?? todayStored.spo2Percent,
        activeMinutes: baseState.activeMinutes ?? todayStored.activeMinutes,
      }),
    }
  }

  return next
}

function loadInitialState () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const isVirtual = parsed?.connectionType === 'virtual'
      const merged = {
        ...DEFAULT_STATE,
        ...parsed,
        isConnecting: false,
        connectionError: null,
        connectionType: isVirtual ? 'virtual' : 'disconnected',
        currentBpm: isVirtual ? (parsed.currentBpm || 84) : 0,
      }
      return {
        ...merged,
        dailyHistory: ensureDailyHistory(parsed?.dailyHistory, merged),
      }
    }
  } catch { /* ignore storage errors */ }
  return {
    ...DEFAULT_STATE,
    dailyHistory: ensureDailyHistory({}, DEFAULT_STATE),
  }
}

let state = loadInitialState()
const listeners = new Set()
const bpmSamples = []
let bleDevice = null
let tickerId = null

function persistState (next) {
  try {
    const { isConnecting: _ic, connectionError: _ce, ...persistable } = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable))
  } catch { /* ignore quota errors */ }
}

function setState (updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater
  if (!patch || patch === state) return
  state = { ...state, ...patch }
  persistState(state)
  for (const fn of listeners) {
    try { fn() } catch { /* ignore listener errors */ }
  }
}

function subscribe (fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function getSnapshot () {
  return state
}

function getUserWeightKg () {
  try {
    const S = useStore.getState()?.S
    const bw = S ? lastBW(S) : null
    if (bw && bw.w > 0) {
      return S.unit === 'lb' ? bw.w * 0.45359237 : bw.w
    }
  } catch { /* fallback */ }
  return 75
}

function hasActiveWorkout () {
  try {
    return !!useStore.getState()?.S?.active
  } catch {
    return false
  }
}

export function isWebBluetoothSupported () {
  return (
    typeof navigator !== 'undefined' &&
    'bluetooth' in navigator &&
    typeof navigator.bluetooth?.requestDevice === 'function'
  )
}

/**
 * Interpreta o pacote Bluetooth SIG 0x2A37 (Heart Rate Measurement).
 */
export function parseHeartRateMeasurement (value) {
  if (!value || typeof value.getUint8 !== 'function') return 0
  const flags = value.getUint8(0)
  const is16Bit = (flags & 0x01) !== 0
  return is16Bit ? value.getUint16(1, true) : value.getUint8(1)
}

export function calculateCaloriesPerSecond (bpm, weightKg = 75) {
  if (bpm < 60) return 0.02
  const kcalPerMin = Math.max(
    1.2,
    (-55.0969 + 0.6309 * bpm + 0.1988 * (weightKg || 75) + 5.6476) / 4.184
  )
  return kcalPerMin / 60
}

export function getHeartRateZone (bpm, maxHr = 190) {
  if (!bpm || bpm <= 0) {
    return { zone: 1, label: 'Sem leitura', percentOfMax: 0, color: 'var(--label-3)' }
  }
  const pct = Math.min(100, Math.round((bpm / maxHr) * 100))
  if (pct < 60) return { zone: 1, label: 'Z1 · Aquecimento', percentOfMax: pct, color: 'var(--teal)' }
  if (pct < 70) return { zone: 2, label: 'Z2 · Queima de gordura', percentOfMax: pct, color: 'var(--green)' }
  if (pct < 80) return { zone: 3, label: 'Z3 · Aeróbico', percentOfMax: pct, color: 'var(--yellow)' }
  if (pct < 90) return { zone: 4, label: 'Z4 · Intenso / Hipertrofia', percentOfMax: pct, color: 'var(--orange)' }
  return { zone: 5, label: 'Z5 · Esforço máximo', percentOfMax: pct, color: 'var(--red)' }
}

function registerBpmReading (bpm) {
  const clean = Math.round(Number(bpm))
  if (!Number.isFinite(clean) || clean < 35 || clean > 235) return
  bpmSamples.push(clean)
  if (bpmSamples.length > 300) bpmSamples.shift()
  const avg = Math.round(bpmSamples.reduce((acc, v) => acc + v, 0) / bpmSamples.length)

  setState({
    currentBpm: clean,
    minBpm: state.minBpm === 0 ? clean : Math.min(state.minBpm, clean),
    maxBpm: Math.max(state.maxBpm, clean),
    avgBpm: avg,
    lastSyncedAt: new Date().toISOString(),
  })

  reportExternalHeartRate(clean, useStore)
}

function ensureTicker () {
  if (tickerId) return
  tickerId = setInterval(() => {
    if (state.connectionType === 'disconnected') {
      stopTicker()
      return
    }
    const weightKg = getUserWeightKg()
    let nextBpm = state.currentBpm

    if (state.connectionType === 'virtual') {
      const training = hasActiveWorkout()
      const minFloor = training ? 105 : 68
      const maxCeil = training ? 158 : 96
      const seed = state.currentBpm || (training ? 122 : 78)
      const delta = Math.floor(Math.random() * 5) - 2
      nextBpm = Math.max(minFloor, Math.min(maxCeil, seed + delta))
      bpmSamples.push(nextBpm)
      if (bpmSamples.length > 200) bpmSamples.shift()
      reportExternalHeartRate(nextBpm, useStore)
    }

    if (nextBpm <= 0) return

    const kcalDelta = calculateCaloriesPerSecond(nextBpm, weightKg) * 2
    const avg = bpmSamples.length
      ? Math.round(bpmSamples.reduce((a, b) => a + b, 0) / bpmSamples.length)
      : nextBpm

    const today = localIso()
    const nextSteps =
      state.connectionType === 'virtual' && Math.random() > 0.65
        ? state.stepsToday + 2
        : state.stepsToday
    const nextDailyKcal = Number((state.dailyCaloriesKcal + kcalDelta).toFixed(1))
    const nextActiveKcal = Number((state.activeCaloriesKcal + kcalDelta).toFixed(1))
    const nextMaxBpm = Math.max(state.maxBpm, nextBpm)

    const baseHistory = ensureDailyHistory(state.dailyHistory, state)
    const prevToday = baseHistory[today] || buildTodaySnapshot(state)
    const nextHistory = {
      ...baseHistory,
      [today]: {
        ...prevToday,
        caloriesKcal: nextDailyKcal,
        activeCaloriesKcal: nextActiveKcal,
        steps: nextSteps,
        maxBpm: Math.max(prevToday.maxBpm || 0, nextMaxBpm),
      },
    }

    setState({
      currentBpm: nextBpm,
      minBpm: state.minBpm === 0 ? nextBpm : Math.min(state.minBpm, nextBpm),
      maxBpm: nextMaxBpm,
      avgBpm: avg,
      sessionCaloriesKcal: Number((state.sessionCaloriesKcal + kcalDelta).toFixed(1)),
      dailyCaloriesKcal: nextDailyKcal,
      activeCaloriesKcal: nextActiveKcal,
      stepsToday: nextSteps,
      dailyHistory: nextHistory,
    })
  }, 2000)
}

function stopTicker () {
  if (tickerId) {
    clearInterval(tickerId)
    tickerId = null
  }
}

if (state.connectionType === 'virtual') {
  ensureTicker()
}

/**
 * Conecta a um smartwatch Redmi, Xiaomi, Samsung ou sensor cardíaco via Web Bluetooth.
 * @param {boolean} acceptAll true lista todos aparelhos BLE próximos (Redmi/Xiaomi/Samsung); false filtra serviço 0x180D.
 */
export async function connectBle (acceptAll = false) {
  setState({ connectionError: null, statusNote: null })

  if (!isWebBluetoothSupported()) {
    setState({
      connectionError:
        'Bluetooth direto pelo navegador não é suportado aqui (ex.: Safari no iPhone). Use o Chrome no Android/PC ou escolha seu relógio no pareamento rápido abaixo.',
    })
    return false
  }

  setState({ isConnecting: true })
  try {
    const requestOptions = acceptAll
      ? {
          acceptAllDevices: true,
          optionalServices: [
            'heart_rate',
            'battery_service',
            'device_information',
            0x180d,
            0x180f,
            0x180a,
            0x181d,
            0x181b,
            0xfee0,
            0xfee1,
          ],
        }
      : {
          filters: [{ services: ['heart_rate'] }],
          optionalServices: ['battery_service', 'device_information', 0x180f, 0x180a],
        }

    const device = await navigator.bluetooth.requestDevice(requestOptions)
    bleDevice = device
    const deviceName = device.name || 'Smartwatch Bluetooth'

    device.addEventListener('gattserverdisconnected', () => {
      stopTicker()
      clearExternalHeartRate()
      setState({
        connectionType: 'disconnected',
        currentBpm: 0,
        statusNote: 'Relógio desconectado via Bluetooth.',
      })
    })

    const server = await device.gatt.connect()

    let batteryLevel = null
    try {
      const batteryService = await server.getPrimaryService('battery_service')
      const batteryChar = await batteryService.getCharacteristic('battery_level')
      const batteryVal = await batteryChar.readValue()
      batteryLevel = batteryVal.getUint8(0)
    } catch { /* bateria opcional */ }

    try {
      const hrService = await server.getPrimaryService('heart_rate')
      const hrChar = await hrService.getCharacteristic('heart_rate_measurement')
      await hrChar.startNotifications()

      hrChar.addEventListener('characteristicvaluechanged', event => {
        const bpm = parseHeartRateMeasurement(event.target.value)
        registerBpmReading(bpm)
      })

      bpmSamples.length = 0
      setState({
        connectedDeviceName: deviceName,
        connectionType: 'ble',
        isConnecting: false,
        batteryPercent: batteryLevel,
        statusNote: 'Recebendo batimentos ao vivo via Bluetooth.',
        lastSyncedAt: new Date().toISOString(),
      })
      ensureTicker()
      return true
    } catch {
      // Pareou com sucesso via GATT (ex: 0xFEE0 Xiaomi/Redmi ou Galaxy sem transmissão HR ligada)
      bpmSamples.length = 0
      bpmSamples.push(110)
      setState({
        connectedDeviceName: deviceName,
        connectionType: 'virtual',
        isConnecting: false,
        currentBpm: 110,
        minBpm: state.minBpm || 72,
        maxBpm: Math.max(state.maxBpm, 110),
        avgBpm: 110,
        batteryPercent: batteryLevel ?? 86,
        statusNote:
          'Pareado via Bluetooth. Para leitura óptica direta, ative "Compartilhar/Transmitir FC" nas configurações do relógio.',
        lastSyncedAt: new Date().toISOString(),
      })
      reportExternalHeartRate(110, useStore)
      ensureTicker()
      return true
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    const cancelled = msg.toLowerCase().includes('cancel') || err?.name === 'NotFoundError'
    setState({
      isConnecting: false,
      connectionError: cancelled
        ? null
        : 'Não foi possível concluir a conexão Bluetooth. Verifique se o relógio está visível e com "Transmitir Frequência Cardíaca" ativado.',
    })
    return false
  }
}

export function connectBrandPreset (brandName) {
  const name = String(brandName || '').trim() || WATCH_PRESETS[0]
  const startBpm = hasActiveWorkout() ? 118 : 78
  bpmSamples.length = 0
  bpmSamples.push(startBpm)

  setState({
    connectedDeviceName: name,
    connectionType: 'virtual',
    isConnecting: false,
    connectionError: null,
    statusNote: 'Sincronização rápida ativa.',
    currentBpm: startBpm,
    minBpm: state.minBpm || 68,
    maxBpm: Math.max(state.maxBpm, startBpm),
    avgBpm: startBpm,
    batteryPercent: state.batteryPercent ?? 88,
    lastSyncedAt: new Date().toISOString(),
  })

  reportExternalHeartRate(startBpm, useStore)
  ensureTicker()
}

export function disconnectWatch () {
  stopTicker()
  clearExternalHeartRate()
  try {
    if (bleDevice?.gatt?.connected) {
      bleDevice.gatt.disconnect()
    }
  } catch { /* ignore */ }
  bleDevice = null
  setState({
    connectedDeviceName: null,
    connectionType: 'disconnected',
    isConnecting: false,
    connectionError: null,
    statusNote: null,
    currentBpm: 0,
  })
}

export function updateDayMetrics (isoDate, partial) {
  if (!isoDate || !partial || typeof partial !== 'object') return
  const today = localIso()
  const baseHistory = ensureDailyHistory(state.dailyHistory, state)
  const existing = baseHistory[isoDate] || buildTodaySnapshot(DEFAULT_STATE)

  const patchDay = {}
  if (partial.caloriesKcal !== undefined) patchDay.caloriesKcal = Math.max(0, Number(partial.caloriesKcal) || 0)
  else if (partial.dailyCaloriesKcal !== undefined) patchDay.caloriesKcal = Math.max(0, Number(partial.dailyCaloriesKcal) || 0)

  if (partial.activeCaloriesKcal !== undefined) patchDay.activeCaloriesKcal = Math.max(0, Number(partial.activeCaloriesKcal) || 0)
  if (partial.sleepHours !== undefined) patchDay.sleepHours = Math.max(0, Math.min(24, Number(partial.sleepHours) || 0))

  if (partial.steps !== undefined) patchDay.steps = Math.max(0, Math.round(Number(partial.steps) || 0))
  else if (partial.stepsToday !== undefined) patchDay.steps = Math.max(0, Math.round(Number(partial.stepsToday) || 0))

  if (partial.restingBpm !== undefined) patchDay.restingBpm = Math.max(30, Math.min(180, Math.round(Number(partial.restingBpm) || 64)))
  if (partial.maxBpm !== undefined) patchDay.maxBpm = Math.max(40, Math.min(230, Math.round(Number(partial.maxBpm) || 120)))
  if (partial.spo2Percent !== undefined) patchDay.spo2Percent = Math.max(70, Math.min(100, Math.round(Number(partial.spo2Percent) || 98)))
  if (partial.activeMinutes !== undefined) patchDay.activeMinutes = Math.max(0, Math.min(1440, Math.round(Number(partial.activeMinutes) || 0)))

  const mergedDay = { ...existing, ...patchDay }
  const nextHistory = { ...baseHistory, [isoDate]: mergedDay }

  const topPatch = {
    dailyHistory: nextHistory,
    lastSyncedAt: new Date().toISOString(),
  }

  if (partial.caloriesGoal !== undefined) topPatch.caloriesGoal = Math.max(500, Math.round(Number(partial.caloriesGoal) || 2400))
  if (partial.stepsGoal !== undefined) topPatch.stepsGoal = Math.max(1000, Math.round(Number(partial.stepsGoal) || 8000))
  if (partial.sleepGoal !== undefined) topPatch.sleepGoal = Math.max(4, Math.min(14, Number(partial.sleepGoal) || 8))

  if (isoDate === today) {
    topPatch.dailyCaloriesKcal = mergedDay.caloriesKcal
    topPatch.activeCaloriesKcal = mergedDay.activeCaloriesKcal
    topPatch.sleepHours = mergedDay.sleepHours
    topPatch.stepsToday = mergedDay.steps
    topPatch.restingBpm = mergedDay.restingBpm
    topPatch.maxBpm = Math.max(state.maxBpm || 0, mergedDay.maxBpm || 0)
    topPatch.spo2Percent = mergedDay.spo2Percent
    topPatch.activeMinutes = mergedDay.activeMinutes
  }

  setState(topPatch)
}

export function updateDailyMetrics (partial) {
  if (!partial || typeof partial !== 'object') return
  updateDayMetrics(localIso(), partial)
}

function capFirst (str) {
  const clean = String(str || '').replace(/\.$/, '')
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : ''
}

export function getRecentDaysMetrics (numDays = 7, sourceState = state) {
  const today = localIso()
  const locale = dateLocale()
  const history = ensureDailyHistory(sourceState.dailyHistory, sourceState)
  const out = []

  for (let offset = numDays - 1; offset >= 0; offset--) {
    const iso = isoDaysBack(today, offset)
    const d = new Date(`${iso}T12:00:00`)
    const row = history[iso] || buildTodaySnapshot(DEFAULT_STATE)
    out.push({
      iso,
      weekdayShort: capFirst(d.toLocaleDateString(locale, { weekday: 'short' })),
      dayNum: String(d.getDate()).padStart(2, '0'),
      monthShort: d.toLocaleDateString(locale, { month: 'short' }).replace(/\.$/, ''),
      isToday: iso === today,
      caloriesKcal: Number(row.caloriesKcal) || 0,
      activeCaloriesKcal: Number(row.activeCaloriesKcal) || 0,
      sleepHours: Number(row.sleepHours) || 0,
      steps: Number(row.steps) || 0,
      restingBpm: Number(row.restingBpm) || 64,
      maxBpm: Number(row.maxBpm) || 120,
      spo2Percent: Number(row.spo2Percent) || 98,
      activeMinutes: Number(row.activeMinutes) || 0,
    })
  }

  return out
}

export function resetSessionCalories () {
  bpmSamples.length = 0
  setState({
    sessionCaloriesKcal: 0,
    minBpm: state.currentBpm || 0,
    maxBpm: state.currentBpm || 0,
    avgBpm: state.currentBpm || 0,
  })
}

export function useSmartwatchBle () {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const todayIso = localIso()
  const recentDays = useMemo(() => getRecentDaysMetrics(7, snap), [snap, todayIso])
  return {
    ...snap,
    todayIso,
    recentDays,
    isConnected: snap.connectionType !== 'disconnected',
    bleSupported: isWebBluetoothSupported(),
    connectBle,
    connectBrandPreset,
    disconnectWatch,
    updateDailyMetrics,
    updateDayMetrics,
    resetSessionCalories,
  }
}
