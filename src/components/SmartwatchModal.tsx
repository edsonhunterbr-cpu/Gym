import React, { useState } from 'react';
import {
  Watch,
  Bluetooth,
  Heart,
  Flame,
  Footprints,
  Moon,
  Activity,
  X,
  Battery,
  RotateCcw,
  Check,
} from 'lucide-react';
import {
  SmartwatchBiometrics,
  getHeartRateZone,
} from '../services/smartwatchService';

interface SmartwatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  biometrics: SmartwatchBiometrics;
  isConnecting: boolean;
  connectionError: string | null;
  onConnectBleHeartRate: () => void;
  onConnectBleAllDevices: () => void;
  onConnectPresetWatch: (brandName: string) => void;
  onDisconnect: () => void;
  onUpdateDailyMetrics: (partial: Partial<SmartwatchBiometrics>) => void;
  onResetSessionCalories: () => void;
}

const WATCH_PRESETS = [
  'Apple Watch',
  'Galaxy Watch',
  'Xiaomi Mi Band',
  'Amazfit / Zepp',
  'Garmin / Polar',
];

export const SmartwatchModal: React.FC<SmartwatchModalProps> = ({
  isOpen,
  onClose,
  biometrics,
  isConnecting,
  connectionError,
  onConnectBleHeartRate,
  onConnectBleAllDevices,
  onConnectPresetWatch,
  onDisconnect,
  onUpdateDailyMetrics,
  onResetSessionCalories,
}) => {
  const [stepsInput, setStepsInput] = useState(
    biometrics.stepsToday.toString()
  );
  const [sleepInput, setSleepInput] = useState(
    biometrics.sleepHours.toString()
  );
  const [spo2Input, setSpo2Input] = useState(biometrics.spo2Percent.toString());
  const [savedFeedback, setSavedFeedback] = useState(false);

  if (!isOpen) return null;

  const isConnected = biometrics.connectionType !== 'disconnected';
  const zoneInfo = getHeartRateZone(biometrics.currentBpm);

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateDailyMetrics({
      stepsToday: parseInt(stepsInput, 10) || 0,
      sleepHours: parseFloat(sleepInput) || 0,
      spo2Percent: Math.min(100, Math.max(70, parseInt(spo2Input, 10) || 98)),
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                isConnected
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-zinc-800 border-zinc-700 text-zinc-400'
              }`}
            >
              <Watch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Smartwatch & Sensores
              </h3>
              <p className="text-xs text-zinc-400">
                {isConnected
                  ? `Conectado: ${biometrics.connectedDeviceName}`
                  : 'Desconectado • Pareie seu relógio'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Painel Ao Vivo (BPM + Zona Cardíaca + Calorias) */}
        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isConnected
                    ? 'bg-red-500/15 text-red-400'
                    : 'bg-zinc-900 text-zinc-500'
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${isConnected ? 'animate-pulse fill-red-500/30' : ''}`}
                />
              </div>
              <div>
                <div className="text-[11px] text-zinc-400">
                  Frequência Cardíaca
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold font-mono text-white">
                    {isConnected ? biometrics.currentBpm : '--'}
                  </span>
                  <span className="text-xs font-semibold text-zinc-400">
                    BPM
                  </span>
                </div>
              </div>
            </div>

            {biometrics.batteryPercent !== null && isConnected && (
              <div className="flex items-center gap-1 text-xs font-mono text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800">
                <Battery className="w-3.5 h-3.5 text-green-400" />
                <span>{biometrics.batteryPercent}%</span>
              </div>
            )}
          </div>

          {/* Barra de Zona Cardíaca */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className={`font-semibold ${zoneInfo.colorClass}`}>
                {zoneInfo.label}
              </span>
              <span className="font-mono text-zinc-400">
                {zoneInfo.percentOfMax}% FC Máx
              </span>
            </div>
            <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${zoneInfo.bgClass}`}
                style={{ width: `${zoneInfo.percentOfMax}%` }}
              />
            </div>
          </div>

          {/* Resumo da Sessão: Média, Pico e Calorias */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-900">
            <div className="p-2 rounded-xl bg-zinc-900/70 text-center">
              <div className="text-[10px] text-zinc-400">BPM Médio</div>
              <div className="text-sm font-bold font-mono text-white">
                {biometrics.avgBpm || '--'}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-zinc-900/70 text-center">
              <div className="text-[10px] text-zinc-400">BPM Pico</div>
              <div className="text-sm font-bold font-mono text-red-400">
                {biometrics.maxBpm || '--'}
              </div>
            </div>
            <div className="p-2 rounded-xl bg-zinc-900/70 text-center relative">
              <div className="text-[10px] text-zinc-400 flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-orange-400" />
                <span>Treino</span>
              </div>
              <div className="text-sm font-bold font-mono text-orange-400">
                {Math.round(biometrics.sessionCaloriesKcal)} kcal
              </div>
              {biometrics.sessionCaloriesKcal > 0 && (
                <button
                  type="button"
                  onClick={onResetSessionCalories}
                  title="Zerar calorias da sessão"
                  className="absolute top-1.5 right-1.5 text-zinc-500 hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Conexão Bluetooth & Pareamento Rápido */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300">
              Conectar Aparelho
            </span>
            {isConnected && (
              <button
                type="button"
                onClick={onDisconnect}
                className="text-xs text-red-400 hover:text-red-300 font-semibold"
              >
                Desconectar
              </button>
            )}
          </div>

          {connectionError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 leading-relaxed">
              {connectionError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isConnecting}
              onClick={onConnectBleHeartRate}
              className="py-2.5 px-3 bg-green-500 hover:bg-green-400 text-zinc-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
            >
              <Bluetooth className="w-4 h-4" />
              <span>
                {isConnecting ? 'Buscando...' : 'Bluetooth (Sensor FC)'}
              </span>
            </button>

            <button
              type="button"
              disabled={isConnecting}
              onClick={onConnectBleAllDevices}
              className="py-2.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
            >
              <Bluetooth className="w-4 h-4 text-green-400" />
              <span>Buscar Todos Bluetooth</span>
            </button>
          </div>

          {/* Pareamento rápido por modelo (funciona também no iPhone / iOS) */}
          <div className="pt-1">
            <span className="text-[11px] text-zinc-400 block mb-1.5">
              Ou selecione seu relógio para sincronização rápida:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WATCH_PRESETS.map((brand) => {
                const active = biometrics.connectedDeviceName === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => onConnectPresetWatch(brand)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition ${
                      active
                        ? 'bg-green-500/15 border-green-500 text-green-400 font-bold'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Métricas Diárias do Corpo (Passos, Sono e SpO2) */}
        <form
          onSubmit={handleSaveMetrics}
          className="pt-3 border-t border-zinc-800 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300">
              Métricas do Corpo Hoje (Relógio)
            </span>
            <button
              type="submit"
              className="text-xs font-bold text-green-400 hover:text-green-300 flex items-center gap-1"
            >
              {savedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Atualizado</span>
                </>
              ) : (
                <span>Atualizar</span>
              )}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
              <label className="text-[11px] text-zinc-400 flex items-center gap-1 mb-1">
                <Footprints className="w-3 h-3 text-green-400" />
                <span>Passos</span>
              </label>
              <input
                type="number"
                inputMode="numeric"
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
              <label className="text-[11px] text-zinc-400 flex items-center gap-1 mb-1">
                <Moon className="w-3 h-3 text-sky-400" />
                <span>Sono (h)</span>
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                value={sleepInput}
                onChange={(e) => setSleepInput(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
              <label className="text-[11px] text-zinc-400 flex items-center gap-1 mb-1">
                <Activity className="w-3 h-3 text-red-400" />
                <span>SpO2 (%)</span>
              </label>
              <input
                type="number"
                inputMode="numeric"
                min="70"
                max="100"
                value={spo2Input}
                onChange={(e) => setSpo2Input(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-green-500"
              />
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Dica: No seu relógio (Amazfit, Mi Band, Garmin ou Galaxy Watch),
            ative a opção <strong>Transmitir Frequência Cardíaca (BLE)</strong>{' '}
            nas configurações de treino para enviar os batimentos ao vivo via
            Bluetooth.
          </p>
        </form>
      </div>
    </div>
  );
};
