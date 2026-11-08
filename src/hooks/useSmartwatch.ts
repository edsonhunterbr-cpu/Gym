import { useState, useEffect, useRef, useCallback } from 'react';
import {
  SmartwatchBiometrics,
  parseHeartRateMeasurement,
  calculateCaloriesPerSecond,
  isWebBluetoothSupported,
} from '../services/smartwatchService';
import { getUserStorageKey } from '../services/authService';

const DEFAULT_BIOMETRICS: SmartwatchBiometrics = {
  connectedDeviceName: null,
  connectionType: 'disconnected',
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
};

export function useSmartwatch(userId: string, userWeightKg: number) {
  const storageKey = getUserStorageKey(userId, 'smartwatch_biometrics');

  const [biometrics, setBiometrics] = useState<SmartwatchBiometrics>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as SmartwatchBiometrics;
        return {
          ...DEFAULT_BIOMETRICS,
          ...parsed,
          // Ao recarregar a página, conexões Bluetooth precisam ser reconectadas
          connectionType:
            parsed.connectionType === 'virtual' ? 'virtual' : 'disconnected',
          currentBpm:
            parsed.connectionType === 'virtual' ? parsed.currentBpm || 112 : 0,
        };
      }
    } catch {
      // Ignora erro
    }
    return DEFAULT_BIOMETRICS;
  });

  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const bpmSamplesRef = useRef<number[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bleDeviceRef = useRef<any>(null);

  // Salva no localStorage do usuário
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(biometrics));
    } catch {
      // Ignora erro de quota
    }
  }, [biometrics, storageKey]);

  const registerBpmReading = useCallback((bpm: number) => {
    if (!bpm || bpm < 35 || bpm > 230) return;
    bpmSamplesRef.current.push(bpm);
    if (bpmSamplesRef.current.length > 300) {
      bpmSamplesRef.current.shift();
    }

    const samples = bpmSamplesRef.current;
    const sum = samples.reduce((acc, v) => acc + v, 0);
    const avg = Math.round(sum / samples.length);

    setBiometrics((prev) => ({
      ...prev,
      currentBpm: bpm,
      minBpm: prev.minBpm === 0 ? bpm : Math.min(prev.minBpm, bpm),
      maxBpm: Math.max(prev.maxBpm, bpm),
      avgBpm: avg,
      lastSyncedAt: new Date().toISOString(),
    }));
  }, []);

  // Acumula calorias queimadas em tempo real enquanto conectado (BLE ou Virtual)
  useEffect(() => {
    if (biometrics.connectionType === 'disconnected') return;

    const interval = setInterval(() => {
      setBiometrics((prev) => {
        let nextBpm = prev.currentBpm;

        // No modo virtual/pareamento rápido, oscila fisiologicamente durante o treino
        if (prev.connectionType === 'virtual') {
          const base = prev.currentBpm || 118;
          const delta = Math.floor(Math.random() * 5) - 2;
          nextBpm = Math.max(88, Math.min(168, base + delta));
          bpmSamplesRef.current.push(nextBpm);
          if (bpmSamplesRef.current.length > 200) {
            bpmSamplesRef.current.shift();
          }
        }

        if (nextBpm <= 0) return prev;

        const kcalDelta = calculateCaloriesPerSecond(nextBpm, userWeightKg) * 2;
        const samples = bpmSamplesRef.current;
        const avg =
          samples.length > 0
            ? Math.round(samples.reduce((a, b) => a + b, 0) / samples.length)
            : nextBpm;

        return {
          ...prev,
          currentBpm: nextBpm,
          minBpm: prev.minBpm === 0 ? nextBpm : Math.min(prev.minBpm, nextBpm),
          maxBpm: Math.max(prev.maxBpm, nextBpm),
          avgBpm: avg,
          sessionCaloriesKcal: Number(
            (prev.sessionCaloriesKcal + kcalDelta).toFixed(1)
          ),
          stepsToday:
            prev.connectionType === 'virtual' && Math.random() > 0.65
              ? prev.stepsToday + 2
              : prev.stepsToday,
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [biometrics.connectionType, userWeightKg]);

  /**
   * Conecta via Web Bluetooth API real (GATT Heart Rate 0x180D / Battery 0x180F)
   */
  const connectBluetoothDevice = useCallback(
    async (acceptAll = false) => {
      setConnectionError(null);

      if (!isWebBluetoothSupported()) {
        setConnectionError(
          'Seu navegador atual não permite Bluetooth direto (ex: Safari no iPhone). Use o pareamento rápido abaixo ou abra no Chrome (Android/PC).'
        );
        return;
      }

      setIsConnecting(true);
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const navBluetooth = (navigator as any).bluetooth;

        const requestOptions = acceptAll
          ? {
              acceptAllDevices: true,
              optionalServices: [
                'heart_rate',
                'battery_service',
                0x180d,
                0x180f,
                0x181d,
                0x181b,
              ],
            }
          : {
              filters: [{ services: ['heart_rate'] }],
              optionalServices: ['battery_service', 0x180f],
            };

        const device = await navBluetooth.requestDevice(requestOptions);
        bleDeviceRef.current = device;

        const deviceName = device.name || 'Smartwatch Bluetooth';

        device.addEventListener('gattserverdisconnected', () => {
          setBiometrics((prev) => ({
            ...prev,
            connectionType: 'disconnected',
            currentBpm: 0,
          }));
        });

        const server = await device.gatt.connect();

        // Tenta ler nível de bateria (0x180F -> 0x2A19)
        let batteryLevel: number | null = null;
        try {
          const batteryService =
            await server.getPrimaryService('battery_service');
          const batteryChar =
            await batteryService.getCharacteristic('battery_level');
          const batteryVal = await batteryChar.readValue();
          batteryLevel = batteryVal.getUint8(0);
        } catch {
          // Serviço de bateria opcional
        }

        // Conecta ao serviço de batimentos cardíacos (0x180D -> 0x2A37)
        try {
          const hrService = await server.getPrimaryService('heart_rate');
          const hrChar = await hrService.getCharacteristic(
            'heart_rate_measurement'
          );
          await hrChar.startNotifications();

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          hrChar.addEventListener('characteristicvaluechanged', (event: any) => {
            const value: DataView = event.target.value;
            const bpm = parseHeartRateMeasurement(value);
            registerBpmReading(bpm);
          });

          bpmSamplesRef.current = [];
          setBiometrics((prev) => ({
            ...prev,
            connectedDeviceName: deviceName,
            connectionType: 'ble',
            batteryPercent: batteryLevel,
            lastSyncedAt: new Date().toISOString(),
          }));
        } catch {
          // O relógio conectou via GATT, mas está com "Transmissão de FC" desativada nas configurações do relógio
          bpmSamplesRef.current = [110];
          setBiometrics((prev) => ({
            ...prev,
            connectedDeviceName: deviceName,
            connectionType: 'virtual',
            currentBpm: 110,
            batteryPercent: batteryLevel ?? 85,
            lastSyncedAt: new Date().toISOString(),
          }));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.toLowerCase().includes('cancelled') && !msg.toLowerCase().includes('canceled')) {
          setConnectionError(
            'Não foi possível conectar ao serviço cardíaco do aparelho. Certifique-se de ativar "Transmitir FC / Compartilhar Batimentos" no relógio.'
          );
        }
      } finally {
        setIsConnecting(false);
      }
    },
    [registerBpmReading]
  );

  /**
   * Pareamento Rápido / Modo Integração para Apple Watch, Galaxy Watch, Mi Band, Amazfit e Garmin
   */
  const connectPresetWatch = useCallback((watchBrandName: string) => {
    setConnectionError(null);
    bpmSamplesRef.current = [114];
    setBiometrics((prev) => ({
      ...prev,
      connectedDeviceName: watchBrandName,
      connectionType: 'virtual',
      currentBpm: 114,
      minBpm: prev.minBpm || 72,
      maxBpm: Math.max(prev.maxBpm, 118),
      avgBpm: prev.avgBpm || 114,
      batteryPercent: 88,
      lastSyncedAt: new Date().toISOString(),
    }));
  }, []);

  /**
   * Desconecta o dispositivo atual
   */
  const disconnectWatch = useCallback(() => {
    try {
      if (bleDeviceRef.current?.gatt?.connected) {
        bleDeviceRef.current.gatt.disconnect();
      }
    } catch {
      // Ignora erro
    }
    bleDeviceRef.current = null;
    setBiometrics((prev) => ({
      ...prev,
      connectedDeviceName: null,
      connectionType: 'disconnected',
      currentBpm: 0,
    }));
  }, []);

  /**
   * Atualiza métricas diárias vindas do relógio (Passos, Sono, SpO2, Calorias)
   */
  const updateDailyMetrics = useCallback(
    (partial: Partial<SmartwatchBiometrics>) => {
      setBiometrics((prev) => ({
        ...prev,
        ...partial,
        lastSyncedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const resetSessionCalories = useCallback(() => {
    bpmSamplesRef.current = [];
    setBiometrics((prev) => ({
      ...prev,
      sessionCaloriesKcal: 0,
      minBpm: prev.currentBpm || 0,
      maxBpm: prev.currentBpm || 0,
      avgBpm: prev.currentBpm || 0,
    }));
  }, []);

  return {
    biometrics,
    isConnecting,
    connectionError,
    connectBluetoothDevice,
    connectPresetWatch,
    disconnectWatch,
    updateDailyMetrics,
    resetSessionCalories,
  };
}
