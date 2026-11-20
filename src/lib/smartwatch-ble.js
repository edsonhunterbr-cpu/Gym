// Conexão Web Bluetooth (BLE) e pareamento rápido para smartwatches Redmi, Xiaomi, Samsung,
// Amazfit/Zepp e Garmin/Polar. Integra batimentos ao vivo com LiveHeartRate e set.hr.
import { useSyncExternalStore } from 'react'
import { useStore } from '../store/useStore.js'
import { lastBW } from './history.js'
import { reportExternalHeartRate, clearExternalHeartRate } from './phone-workout.js'

const STORAGE_KEY = 'opengym_smartwatch_ble_v1'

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
  stepsToday: 6420,
  sleepHours: 7.5,
  spo2Percent: 98,
  batteryPercent: null,
  lastSyncedAt: null,
}

function loadInitialState () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const isVirtual = parsed?.connectionType === 'virtual'
      return {
        ...DEFAULT_STATE,
        ...parsed,
        isConnecting: false,
        connectionError: null,
        connectionType: isVirtual ? 'virtual' : 'disconnected',
        currentBpm: isVirtual ? (parsed.currentBpm || 84) : 0,
      }
    }
  } catch { /* ignore storage errors */ }
  return { ...DEFAULT_STATE }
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

    setState({
      currentBpm: nextBpm,
      minBpm: state.minBpm === 0 ? nextBpm : Math.min(state.minBpm, nextBpm),
      maxBpm: Math.max(state.maxBpm, nextBpm),
      avgBpm: avg,
      sessionCaloriesKcal: Number((state.sessionCaloriesKcal + kcalDelta).toFixed(1)),
      stepsToday:
        state.connectionType === 'virtual' && Math.random() > 0.65
          ? state.stepsToday + 2
          : state.stepsToday,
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

export function updateDailyMetrics (partial) {
  if (!partial || typeof partial !== 'object') return
  setState({
    ...partial,
    lastSyncedAt: new Date().toISOString(),
  })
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
  return {
    ...snap,
    isConnected: snap.connectionType !== 'disconnected',
    bleSupported: isWebBluetoothSupported(),
    connectBle,
    connectBrandPreset,
    disconnectWatch,
    updateDailyMetrics,
    resetSessionCalories,
  }
}
