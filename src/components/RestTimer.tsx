import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, X, Vibrate } from 'lucide-react';
import {
  formatTime,
  playBeepSound,
  playRestCompleteAlert,
  triggerVibration,
} from '../utils/calculations';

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
            playRestCompleteAlert();
            if (onTimerComplete) onTimerComplete();
            return 0;
          }
          if (prev <= 4) {
            triggerVibration(70);
            playBeepSound(784, 0.15);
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

  const progressPercent =
    totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 100;

  const addTime = (seconds: number) => {
    triggerVibration(40);
    setTimeLeft((prev) => Math.max(0, prev + seconds));
    setTotalTime((prev) => Math.max(prev, timeLeft + seconds));
  };

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-md bg-zinc-900 border border-zinc-800 shadow-2xl rounded-2xl p-3.5 text-white">
      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mb-3">
        <div
          className="bg-green-500 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
            <Vibrate className="w-3 h-3 text-green-400" />
            <span>
              {timeLeft === 0 ? 'Descanso concluído!' : 'Descanso (Vibra no 0s)'}
            </span>
          </div>
          <div
            className={`text-2xl font-bold font-mono tracking-tight ${
              timeLeft === 0 ? 'text-green-400 animate-pulse' : 'text-white'
            }`}
          >
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => addTime(-15)}
            className="px-2.5 py-2 text-xs font-semibold bg-zinc-800 text-zinc-300 rounded-xl active:bg-zinc-700"
          >
            -15s
          </button>
          <button
            onClick={() => addTime(15)}
            className="px-2.5 py-2 text-xs font-semibold bg-zinc-800 text-zinc-300 rounded-xl active:bg-zinc-700"
          >
            +15s
          </button>
          <button
            onClick={() => setIsActive(!isActive)}
            className="p-2.5 bg-green-500 text-zinc-950 font-bold rounded-xl active:scale-95 transition mx-0.5"
          >
            {isActive ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => {
              setTimeLeft(totalTime);
              setIsActive(true);
            }}
            className="p-2 bg-zinc-800 text-zinc-300 rounded-xl active:bg-zinc-700"
            title="Reiniciar"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-xl"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
