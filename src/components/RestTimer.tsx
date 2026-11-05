import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, X, Plus, Minus, Volume2 } from 'lucide-react';
import { formatTime, playBeepSound } from '../utils/calculations';

interface RestTimerProps {
  initialSeconds: number;
  isOpen: boolean;
  onClose: () => void;
  onTimerComplete?: () => void;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  initialSeconds,
  isOpen,
  onClose,
  onTimerComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(true);
  const [totalTime, setTotalTime] = useState(initialSeconds);

  useEffect(() => {
    setTimeLeft(initialSeconds);
    setTotalTime(initialSeconds);
    setIsActive(true);
  }, [initialSeconds, isOpen]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            playBeepSound();
            if (onTimerComplete) onTimerComplete();
            return 0;
          }
          if (prev <= 4) {
            playBeepSound();
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, onTimerComplete]);

  if (!isOpen) return null;

  const progressPercent = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 100;

  const addTime = (seconds: number) => {
    setTimeLeft((prev) => Math.max(0, prev + seconds));
    setTotalTime((prev) => Math.max(prev, timeLeft + seconds));
  };

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-md bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-2xl rounded-2xl p-4 text-white animate-in slide-in-from-bottom duration-300">
      {/* Barra de Progresso Superior */}
      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-3">
        <div
          className="bg-emerald-500 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Volume2 className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Descanso entre séries
            </div>
            <div className={`text-2xl font-black tracking-tight ${timeLeft === 0 ? 'text-emerald-400 animate-bounce' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        {/* Controles de Tempo */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => addTime(-15)}
            className="p-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg active:scale-95 transition"
            title="Reduzir 15s"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => addTime(15)}
            className="p-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg active:scale-95 transition"
            title="Adicionar 15s"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsActive(!isActive)}
            className="p-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg active:scale-95 transition mx-1"
          >
            {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              setTimeLeft(totalTime);
              setIsActive(true);
            }}
            className="p-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg active:scale-95 transition"
            title="Reiniciar"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg ml-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
