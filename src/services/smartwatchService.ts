export interface SmartwatchBiometrics {
  connectedDeviceName: string | null;
  connectionType: 'ble' | 'virtual' | 'disconnected';
  currentBpm: number;
  minBpm: number;
  maxBpm: number;
  avgBpm: number;
  sessionCaloriesKcal: number;
  stepsToday: number;
  sleepHours: number;
  spo2Percent: number;
  batteryPercent: number | null;
  lastSyncedAt: string | null;
}

export interface HeartRateZoneInfo {
  zone: 1 | 2 | 3 | 4 | 5;
  label: string;
  colorClass: string;
  bgClass: string;
  percentOfMax: number;
}

/**
 * Interpreta os bytes do pacote GATT 0x2A37 (Heart Rate Measurement) segundo a especificação Bluetooth SIG
 */
export function parseHeartRateMeasurement(value: DataView): number {
  const flags = value.getUint8(0);
  const is16Bit = (flags & 0x01) !== 0;
  if (is16Bit) {
    return value.getUint16(1, true);
  }
  return value.getUint8(1);
}

/**
 * Calcula a Zona Cardíaca com base nos batimentos atuais (BPM)
 */
export function getHeartRateZone(bpm: number, maxHr = 190): HeartRateZoneInfo {
  if (!bpm || bpm <= 0) {
    return {
      zone: 1,
      label: 'Sem leitura',
      colorClass: 'text-zinc-400',
      bgClass: 'bg-zinc-800',
      percentOfMax: 0,
    };
  }

  const pct = Math.min(100, Math.round((bpm / maxHr) * 100));

  if (pct < 60) {
    return {
      zone: 1,
      label: 'Z1 • Leve / Aquecimento',
      colorClass: 'text-sky-400',
      bgClass: 'bg-sky-500',
      percentOfMax: pct,
    };
  }
  if (pct < 70) {
    return {
      zone: 2,
      label: 'Z2 • Queima de Gordura',
      colorClass: 'text-green-400',
      bgClass: 'bg-green-500',
      percentOfMax: pct,
    };
  }
  if (pct < 80) {
    return {
      zone: 3,
      label: 'Z3 • Cardio / Aeróbico',
      colorClass: 'text-yellow-400',
      bgClass: 'bg-yellow-500',
      percentOfMax: pct,
    };
  }
  if (pct < 90) {
    return {
      zone: 4,
      label: 'Z4 • Intenso / Hipertrofia',
      colorClass: 'text-orange-400',
      bgClass: 'bg-orange-500',
      percentOfMax: pct,
    };
  }
  return {
    zone: 5,
    label: 'Z5 • Esforço Máximo',
    colorClass: 'text-red-400',
    bgClass: 'bg-red-500',
    percentOfMax: pct,
  };
}

/**
 * Calcula calorias queimadas por segundo baseado no BPM atual e no peso corporal (kg)
 * Fórmula fisiológica adaptada para treino de força/cardio.
 */
export function calculateCaloriesPerSecond(
  bpm: number,
  weightKg: number
): number {
  if (bpm < 60) return 0.02;
  // kcal/min aproximado = ((-55.0969 + (0.6309 * bpm) + (0.1988 * weightKg) + (0.2017 * 28)) / 4.184)
  const kcalPerMin = Math.max(
    1.2,
    (-55.0969 + 0.6309 * bpm + 0.1988 * (weightKg || 75) + 5.6476) / 4.184
  );
  return kcalPerMin / 60;
}

/**
 * Verifica se o navegador suporta Web Bluetooth API
 */
export function isWebBluetoothSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'bluetooth' in navigator &&
    typeof (navigator as unknown as { bluetooth?: { requestDevice?: unknown } })
      .bluetooth?.requestDevice === 'function'
  );
}
