// Conexão Web Bluetooth (BLE) real e sincronização fiel com o visor para smartwatches
// Redmi, Xiaomi, Samsung, Amazfit/Zepp e Garmin/Polar (zero valores simulados).
import { useMemo, useSyncExternalStore } from 'react'
import { useStore } from '../store/useStore.js'
import { lastBW } from './history.js'
import { dateLocale } from './i18n.js'
import { reportExternalHeartRate, clearExternalHeartRate } from './phone-workout.js'

const STORAGE_KEY = 'opengym_smartwatch_ble_v2'
const LEGACY_STORAGE_KEY = 'opengym_smartwatch_ble_v1'
const MI_SERVICE_UUID = 0xfee0
const MI_STEPS_CHAR_UUID = '00000007-0000-3512-2118-0009af100700'
const PULSE_OX_SERVICE_UUID = 0x1822
const PLX_SPOT_CHAR_UUID = 0x2a5e
const PLX_CONT_CHAR_UUID = 0x2a5f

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
  connectionType: 'disconnected', // 'ble' | 'manual' | 'disconnected'
  isConnecting: false,
  connectionError: null,
  statusNote: null,
  currentBpm: 0,
  minBpm: 0,
  maxBpm: 0,
  avgBpm: 0,
  sessionCaloriesKcal: 0,
  dailyCaloriesKcal: 0,
  activeCaloriesKcal: 0,
  stepsToday: 0,
  distanceKm: 0,
  sleepHours: 0,
  restingBpm: 0,
  spo2Percent: 0,
  activeMinutes: 0,
  caloriesGoal: 2400,
  stepsGoal: 8000,
  sleepGoal: 8,
  batteryPercent: null,
  lastSyncedAt: null,
  bleHardwareCalories: false,
  dailyHistory: {},
}

function buildEmptyDay () {
  return {
    caloriesKcal: 0,
    activeCaloriesKcal: 0,
    sleepHours: 0,
    steps: 0,
    distanceKm: 0,
    restingBpm: 0,
    maxBpm: 0,
    spo2Percent: 0,
    activeMinutes: 0,
  }
}

export function ensureDailyHistory (rawHistory, baseState = DEFAULT_STATE) {
  const today = localIso()
  const next = rawHistory && typeof rawHistory === 'object' ? { ...rawHistory } : {}

  for (let offset = 6; offset >= 0; offset--) {
    const iso = isoDaysBack(today, offset)
    if (!next[iso]) {
      next[iso] = buildEmptyDay()
    }
  }

  const syncedToday =
    baseState.lastSyncedAt && localIso(new Date(baseState.lastSyncedAt)) === today

  if (syncedToday) {
    const prevToday = next[today] || buildEmptyDay()
    next[today] = {
      ...prevToday,
      caloriesKcal: Math.max(0, Number(baseState.dailyCaloriesKcal ?? prevToday.caloriesKcal) || 0),
      activeCaloriesKcal: Math.max(0, Number(baseState.activeCaloriesKcal ?? prevToday.activeCaloriesKcal) || 0),
      sleepHours: Math.max(0, Number(baseState.sleepHours ?? prevToday.sleepHours) || 0),
      steps: Math.max(0, Math.round(Number(baseState.stepsToday ?? prevToday.steps) || 0)),
      distanceKm: Math.max(0, Number(baseState.distanceKm ?? prevToday.distanceKm) || 0),
      restingBpm: Math.max(0, Math.round(Number(baseState.restingBpm ?? prevToday.restingBpm) || 0)),
      maxBpm: Math.max(0, Math.round(Number(baseState.maxBpm ?? prevToday.maxBpm) || 0)),
      spo2Percent: Math.max(0, Math.round(Number(baseState.spo2Percent ?? prevToday.spo2Percent) || 0)),
      activeMinutes: Math.max(0, Math.round(Number(baseState.activeMinutes ?? prevToday.activeMinutes) || 0)),
    }
  }

  return next
}

function loadInitialState () {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY)
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const isManual = parsed?.connectionType === 'manual'
      const today = localIso()
      const syncedToday =
        parsed?.lastSyncedAt && localIso(new Date(parsed.lastSyncedAt)) === today
      const merged = {
        ...DEFAULT_STATE,
        ...parsed,
        isConnecting: false,
        connectionError: null,
        connectionType: isManual ? 'manual' : 'disconnected',
        currentBpm: 0,
        bleHardwareCalories: false,
        ...(syncedToday
          ? {}
          : {
              dailyCaloriesKcal: 0,
              activeCaloriesKcal: 0,
              stepsToday: 0,
              distanceKm: 0,
              sleepHours: 0,
              restingBpm: 0,
              spo2Percent: 0,
              activeMinutes: 0,
              sessionCaloriesKcal: 0,
              minBpm: 0,
              maxBpm: 0,
              avgBpm: 0,
            }),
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
let lastHrEnergyKcal = null

function persistState (next) {
  try {
    const {
      isConnecting: _ic,
      connectionError: _ce,
      bleHardwareCalories: _bhc,
      ...persistable
    } = next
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

export function isWebBluetoothSupported () {
  return (
    typeof navigator !== 'undefined' &&
    'bluetooth' in navigator &&
    typeof navigator.bluetooth?.requestDevice === 'function'
  )
}

/**
 * Interpreta o pacote Bluetooth SIG 0x2A37 (Heart Rate Measurement),
 * incluindo BPM (8 ou 16 bits) e Energy Expended (kJ -> kcal) quando presente.
 */
export function parseHeartRatePacket (value) {
  if (!value || typeof value.getUint8 !== 'function' || value.byteLength < 2) {
    return { bpm: 0, energyKcal: null }
  }
  const flags = value.getUint8(0)
  const is16Bit = (flags & 0x01) !== 0
  const energyPresent = (flags & 0x08) !== 0

  let offset = 1
  const bpm = is16Bit && value.byteLength >= 3
    ? value.getUint16(offset, true)
    : value.getUint8(offset)
  offset += is16Bit ? 2 : 1

  let energyKcal = null
  if (energyPresent && value.byteLength >= offset + 2) {
    const energyKj = value.getUint16(offset, true)
    energyKcal = Math.round(energyKj * 0.239006)
  }

  return { bpm, energyKcal }
}

export function parseHeartRateMeasurement (value) {
  return parseHeartRatePacket(value).bpm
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
    return { zone: 1, label: 'Aguardando leitura', percentOfMax: 0, color: 'var(--label-3)' }
  }
  const pct = Math.min(100, Math.round((bpm / maxHr) * 100))
  if (pct < 60) return { zone: 1, label: 'Z1 · Aquecimento', percentOfMax: pct, color: 'var(--teal)' }
  if (pct < 70) return { zone: 2, label: 'Z2 · Queima de gordura', percentOfMax: pct, color: 'var(--green)' }
  if (pct < 80) return { zone: 3, label: 'Z3 · Aeróbico', percentOfMax: pct, color: 'var(--yellow)' }
  if (pct < 90) return { zone: 4, label: 'Z4 · Intenso / Hipertrofia', percentOfMax: pct, color: 'var(--orange)' }
  return { zone: 5, label: 'Z5 · Esforço máximo', percentOfMax: pct, color: 'var(--red)' }
}

function registerHeartRatePacket ({ bpm, energyKcal }) {
  const cleanBpm = Math.round(Number(bpm))
  const validBpm = Number.isFinite(cleanBpm) && cleanBpm >= 35 && cleanBpm <= 235
  const today = localIso()
  const baseHistory = ensureDailyHistory(state.dailyHistory, state)
  const prevToday = baseHistory[today] || buildEmptyDay()

  const nextPatch = {
    lastSyncedAt: new Date().toISOString(),
  }

  let updatedToday = { ...prevToday }

  if (validBpm) {
    bpmSamples.push(cleanBpm)
    if (bpmSamples.length > 300) bpmSamples.shift()
    const avg = Math.round(bpmSamples.reduce((acc, v) => acc + v, 0) / bpmSamples.length)
    const nextMax = Math.max(state.maxBpm || 0, cleanBpm)

    nextPatch.currentBpm = cleanBpm
    nextPatch.minBpm = state.minBpm === 0 ? cleanBpm : Math.min(state.minBpm, cleanBpm)
    nextPatch.maxBpm = nextMax
    nextPatch.avgBpm = avg
    updatedToday.maxBpm = Math.max(prevToday.maxBpm || 0, nextMax)
    reportExternalHeartRate(cleanBpm, useStore)
  }

  if (energyKcal != null && Number.isFinite(energyKcal) && energyKcal >= 0) {
    const delta =
      lastHrEnergyKcal != null && energyKcal >= lastHrEnergyKcal
        ? energyKcal - lastHrEnergyKcal
        : energyKcal
    lastHrEnergyKcal = energyKcal
    nextPatch.sessionCaloriesKcal = energyKcal
    nextPatch.bleHardwareCalories = true
    nextPatch.activeCaloriesKcal = Math.round((state.activeCaloriesKcal || 0) + delta)
    nextPatch.dailyCaloriesKcal = Math.round((state.dailyCaloriesKcal || 0) + delta)
    updatedToday.activeCaloriesKcal = nextPatch.activeCaloriesKcal
    updatedToday.caloriesKcal = nextPatch.dailyCaloriesKcal
  }

  nextPatch.dailyHistory = {
    ...baseHistory,
    [today]: updatedToday,
  }

  setState(nextPatch)
}

function parseSfloatSpO2 (raw) {
  if (!Number.isFinite(raw)) return null
  const mantissa = raw & 0x0fff
  const signedMantissa = mantissa >= 0x0800 ? mantissa - 0x1000 : mantissa
  let exp = (raw >> 12) & 0x0f
  if (exp >= 0x08) exp -= 0x10
  const val = Math.round(signedMantissa * Math.pow(10, exp))
  return val >= 70 && val <= 100 ? val : null
}

function applyMiActivityData (val) {
  if (!val || typeof val.getUint32 !== 'function' || val.byteLength < 5) return false
  const steps = val.getUint32(1, true)
  if (steps > 200000) return false

  const distMeters = val.byteLength >= 9 ? val.getUint32(5, true) : null
  const distanceKm =
    distMeters != null && distMeters <= 250000
      ? Number((distMeters / 1000).toFixed(2))
      : undefined
  const kcalRaw = val.byteLength >= 13 ? val.getUint32(9, true) : null
  const hasKcal = kcalRaw != null && kcalRaw <= 15000

  const today = localIso()
  const baseHistory = ensureDailyHistory(state.dailyHistory, state)
  const prevToday = baseHistory[today] || buildEmptyDay()

  const nextPatch = {
    stepsToday: steps,
    lastSyncedAt: new Date().toISOString(),
  }
  const nextToday = {
    ...prevToday,
    steps,
  }

  if (distanceKm !== undefined) {
    nextPatch.distanceKm = distanceKm
    nextToday.distanceKm = distanceKm
  }

  if (hasKcal) {
    nextPatch.dailyCaloriesKcal = kcalRaw
    nextPatch.activeCaloriesKcal = kcalRaw
    nextPatch.bleHardwareCalories = true
    nextToday.caloriesKcal = kcalRaw
    nextToday.activeCaloriesKcal = kcalRaw
  }

  nextPatch.dailyHistory = {
    ...baseHistory,
    [today]: nextToday,
  }

  setState(nextPatch)
  return true
}

function ensureTicker () {
  if (tickerId) return
  tickerId = setInterval(() => {
    if (
      state.connectionType !== 'ble' ||
      !(state.currentBpm > 0) ||
      state.bleHardwareCalories
    ) {
      if (state.connectionType !== 'ble') stopTicker()
      return
    }

    const weightKg = getUserWeightKg()
    const kcalDelta = calculateCaloriesPerSecond(state.currentBpm, weightKg) * 2
    const today = localIso()
    const nextSessionKcal = Number(((state.sessionCaloriesKcal || 0) + kcalDelta).toFixed(1))
    const nextDailyKcal = Number(((state.dailyCaloriesKcal || 0) + kcalDelta).toFixed(1))
    const nextActiveKcal = Number(((state.activeCaloriesKcal || 0) + kcalDelta).toFixed(1))

    const baseHistory = ensureDailyHistory(state.dailyHistory, state)
    const prevToday = baseHistory[today] || buildEmptyDay()

    setState({
      sessionCaloriesKcal: nextSessionKcal,
      dailyCaloriesKcal: nextDailyKcal,
      activeCaloriesKcal: nextActiveKcal,
      dailyHistory: {
        ...baseHistory,
        [today]: {
          ...prevToday,
          caloriesKcal: nextDailyKcal,
          activeCaloriesKcal: nextActiveKcal,
          maxBpm: Math.max(prevToday.maxBpm || 0, state.maxBpm || 0),
        },
      },
    })
  }, 2000)
}

function stopTicker () {
  if (tickerId) {
    clearInterval(tickerId)
    tickerId = null
  }
}

/**
 * Conecta a um smartwatch Redmi, Xiaomi, Samsung ou sensor cardíaco via Web Bluetooth.
 * @param {boolean} acceptAll true lista todos aparelhos BLE próximos; false filtra serviço 0x180D.
 * @param {string|null} preferredBrand nome de fallback caso o dispositivo não anuncie nome.
 */
export async function connectBle (acceptAll = true, preferredBrand = null) {
  setState({ connectionError: null, statusNote: null })

  if (!isWebBluetoothSupported()) {
    setState({
      connectionError:
        'Bluetooth direto pelo navegador não é suportado aqui (ex.: Safari no iPhone). Use o Chrome no Android/PC ou preencha os dados iguais ao visor do seu relógio abaixo.',
    })
    return false
  }

  setState({ isConnecting: true })
  try {
    const optionalServices = [
      'heart_rate',
      'battery_service',
      'device_information',
      0x180d,
      0x180f,
      0x180a,
      0x181d,
      0x181b,
      PULSE_OX_SERVICE_UUID,
      MI_SERVICE_UUID,
      0xfee1,
    ]

    const requestOptions = acceptAll
      ? { acceptAllDevices: true, optionalServices }
      : { filters: [{ services: ['heart_rate'] }], optionalServices }

    const device = await navigator.bluetooth.requestDevice(requestOptions)
    bleDevice = device
    const deviceName = device.name || preferredBrand || 'Smartwatch Bluetooth'

    device.addEventListener('gattserverdisconnected', () => {
      stopTicker()
      lastHrEnergyKcal = null
      clearExternalHeartRate()
      setState({
        connectionType: 'disconnected',
        currentBpm: 0,
        bleHardwareCalories: false,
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

    let miSynced = false
    try {
      const miService = await server.getPrimaryService(MI_SERVICE_UUID)
      const miChar = await miService.getCharacteristic(MI_STEPS_CHAR_UUID)
      try {
        const initVal = await miChar.readValue()
        if (applyMiActivityData(initVal)) miSynced = true
      } catch { /* leitura inicial opcional */ }
      try {
        await miChar.startNotifications()
        miChar.addEventListener('characteristicvaluechanged', event => {
          applyMiActivityData(event.target.value)
        })
      } catch { /* notificações 0xFEE0 opcionais */ }
    } catch { /* serviço 0xFEE0 não exposto por este modelo */ }

    try {
      const poxService = await server.getPrimaryService(PULSE_OX_SERVICE_UUID)
      const charUuid = await poxService.getCharacteristic(PLX_SPOT_CHAR_UUID).catch(() =>
        poxService.getCharacteristic(PLX_CONT_CHAR_UUID)
      )
      if (charUuid) {
        try {
          const val = await charUuid.readValue()
          if (val.byteLength >= 3) {
            const spo2 = parseSfloatSpO2(val.getUint16(1, true))
            if (spo2) updateDayMetrics(localIso(), { spo2Percent: spo2 })
          }
        } catch { /* leitura única opcional */ }
        try {
          await charUuid.startNotifications()
          charUuid.addEventListener('characteristicvaluechanged', event => {
            const v = event.target.value
            if (v && v.byteLength >= 3) {
              const spo2 = parseSfloatSpO2(v.getUint16(1, true))
              if (spo2) updateDayMetrics(localIso(), { spo2Percent: spo2 })
            }
          })
        } catch { /* notificação SpO2 opcional */ }
      }
    } catch { /* SpO2 opcional */ }

    let hrSubscribed = false
    try {
      const hrService = await server.getPrimaryService('heart_rate')
      const hrChar = await hrService.getCharacteristic('heart_rate_measurement')
      await hrChar.startNotifications()

      hrChar.addEventListener('characteristicvaluechanged', event => {
        registerHeartRatePacket(parseHeartRatePacket(event.target.value))
      })
      hrSubscribed = true
    } catch { /* sem transmissão 0x180D no momento */ }

    bpmSamples.length = 0
    lastHrEnergyKcal = null

    if (hrSubscribed) {
      setState({
        connectedDeviceName: deviceName,
        connectionType: 'ble',
        isConnecting: false,
        batteryPercent: batteryLevel,
        currentBpm: 0,
        statusNote: miSynced
          ? 'Sincronizado via Bluetooth (batimentos, passos e calorias do relógio).'
          : 'Conectado via Bluetooth. Aguardando próximo pulso do sensor de batimentos.',
        lastSyncedAt: new Date().toISOString(),
      })
      ensureTicker()
      return true
    }

    setState({
      connectedDeviceName: deviceName,
      connectionType: 'ble',
      isConnecting: false,
      currentBpm: 0,
      batteryPercent: batteryLevel,
      statusNote: miSynced
        ? 'Passos e calorias sincronizados via Bluetooth. Ative "Transmitir FC" no relógio para BPM ao vivo.'
        : 'Conectado via Bluetooth. Para BPM ao vivo, ative "Transmitir FC" no relógio ou sincronize os números do visor abaixo.',
      lastSyncedAt: new Date().toISOString(),
    })
    return true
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
  stopTicker()
  bpmSamples.length = 0
  lastHrEnergyKcal = null
  clearExternalHeartRate()

  setState({
    connectedDeviceName: name,
    connectionType: 'manual',
    isConnecting: false,
    connectionError: null,
    statusNote:
      'Modelo selecionado. Toque em "Buscar via Bluetooth" para leitura direta ou insira os valores do visor abaixo.',
    currentBpm: 0,
    bleHardwareCalories: false,
    lastSyncedAt: new Date().toISOString(),
  })
}

export function disconnectWatch () {
  stopTicker()
  lastHrEnergyKcal = null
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
    bleHardwareCalories: false,
  })
}

export function updateDayMetrics (isoDate, partial) {
  if (!isoDate || !partial || typeof partial !== 'object') return
  const today = localIso()
  const baseHistory = ensureDailyHistory(state.dailyHistory, state)
  const existing = baseHistory[isoDate] || buildEmptyDay()

  const patchDay = {}
  if (partial.caloriesKcal !== undefined) {
    patchDay.caloriesKcal = Math.max(0, Number(partial.caloriesKcal) || 0)
  } else if (partial.dailyCaloriesKcal !== undefined) {
    patchDay.caloriesKcal = Math.max(0, Number(partial.dailyCaloriesKcal) || 0)
  }

  if (partial.activeCaloriesKcal !== undefined) {
    patchDay.activeCaloriesKcal = Math.max(0, Number(partial.activeCaloriesKcal) || 0)
  }
  if (partial.sleepHours !== undefined) {
    patchDay.sleepHours = Math.max(0, Math.min(24, Number(partial.sleepHours) || 0))
  }
  if (partial.steps !== undefined) {
    patchDay.steps = Math.max(0, Math.round(Number(partial.steps) || 0))
  } else if (partial.stepsToday !== undefined) {
    patchDay.steps = Math.max(0, Math.round(Number(partial.stepsToday) || 0))
  }
  if (partial.distanceKm !== undefined) {
    patchDay.distanceKm = Math.max(0, Number(partial.distanceKm) || 0)
  }
  if (partial.restingBpm !== undefined) {
    const clean = Math.round(Number(partial.restingBpm) || 0)
    patchDay.restingBpm = clean > 0 ? Math.max(30, Math.min(220, clean)) : 0
  }
  if (partial.maxBpm !== undefined) {
    const clean = Math.round(Number(partial.maxBpm) || 0)
    patchDay.maxBpm = clean > 0 ? Math.max(40, Math.min(230, clean)) : 0
  }
  if (partial.spo2Percent !== undefined) {
    const clean = Math.round(Number(partial.spo2Percent) || 0)
    patchDay.spo2Percent = clean > 0 ? Math.max(70, Math.min(100, clean)) : 0
  }
  if (partial.activeMinutes !== undefined) {
    patchDay.activeMinutes = Math.max(0, Math.min(1440, Math.round(Number(partial.activeMinutes) || 0)))
  }

  const mergedDay = { ...existing, ...patchDay }
  const nextHistory = { ...baseHistory, [isoDate]: mergedDay }

  const topPatch = {
    dailyHistory: nextHistory,
    lastSyncedAt: new Date().toISOString(),
  }

  if (partial.caloriesGoal !== undefined) {
    topPatch.caloriesGoal = Math.max(500, Math.round(Number(partial.caloriesGoal) || 2400))
  }
  if (partial.stepsGoal !== undefined) {
    topPatch.stepsGoal = Math.max(1000, Math.round(Number(partial.stepsGoal) || 8000))
  }
  if (partial.sleepGoal !== undefined) {
    topPatch.sleepGoal = Math.max(4, Math.min(14, Number(partial.sleepGoal) || 8))
  }

  if (isoDate === today) {
    topPatch.dailyCaloriesKcal = mergedDay.caloriesKcal
    topPatch.activeCaloriesKcal = mergedDay.activeCaloriesKcal
    topPatch.sleepHours = mergedDay.sleepHours
    topPatch.stepsToday = mergedDay.steps
    topPatch.distanceKm = mergedDay.distanceKm
    topPatch.restingBpm = mergedDay.restingBpm
    topPatch.maxBpm = mergedDay.maxBpm
    topPatch.spo2Percent = mergedDay.spo2Percent
    topPatch.activeMinutes = mergedDay.activeMinutes
    if (partial.currentBpm !== undefined) {
      const cleanCurr = Math.round(Number(partial.currentBpm) || 0)
      topPatch.currentBpm = cleanCurr > 0 ? Math.max(30, Math.min(235, cleanCurr)) : 0
      if (topPatch.currentBpm > 0) {
        reportExternalHeartRate(topPatch.currentBpm, useStore)
      }
    }
  }

  setState(topPatch)
}

export function updateDailyMetrics (partial) {
  if (!partial || typeof partial !== 'object') return
  updateDayMetrics(localIso(), partial)
}

export function resetAllWatchData () {
  stopTicker()
  bpmSamples.length = 0
  lastHrEnergyKcal = null
  clearExternalHeartRate()
  try {
    if (bleDevice?.gatt?.connected) {
      bleDevice.gatt.disconnect()
    }
  } catch { /* ignore */ }
  bleDevice = null
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY)
    localStorage.removeItem(STORAGE_KEY)
  } catch { /* ignore */ }

  state = {
    ...DEFAULT_STATE,
    dailyHistory: ensureDailyHistory({}, DEFAULT_STATE),
  }
  persistState(state)
  for (const fn of listeners) {
    try { fn() } catch { /* ignore */ }
  }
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
    const row = history[iso] || buildEmptyDay()
    const steps = Number(row.steps) || 0
    const rawDist = Number(row.distanceKm) || 0
    const distanceKm = rawDist > 0 ? rawDist : steps > 0 ? Number(((steps * 0.74) / 1000).toFixed(1)) : 0
    out.push({
      iso,
      weekdayShort: capFirst(d.toLocaleDateString(locale, { weekday: 'short' })),
      dayNum: String(d.getDate()).padStart(2, '0'),
      monthShort: d.toLocaleDateString(locale, { month: 'short' }).replace(/\.$/, ''),
      isToday: iso === today,
      caloriesKcal: Number(row.caloriesKcal) || 0,
      activeCaloriesKcal: Number(row.activeCaloriesKcal) || 0,
      sleepHours: Number(row.sleepHours) || 0,
      steps,
      distanceKm,
      restingBpm: Number(row.restingBpm) || 0,
      maxBpm: Number(row.maxBpm) || 0,
      spo2Percent: Number(row.spo2Percent) || 0,
      activeMinutes: Number(row.activeMinutes) || 0,
    })
  }

  return out
}

export function resetSessionCalories () {
  bpmSamples.length = 0
  lastHrEnergyKcal = null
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
    resetAllWatchData,
  }
}
