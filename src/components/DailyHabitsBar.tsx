import React, { useState, useEffect } from 'react';
import { Droplets, Beef, Sparkles, Check, Plus, Minus } from 'lucide-react';
import { getUserStorageKey } from '../services/authService';
import { triggerVibration } from '../utils/calculations';

interface DailyHabitsState {
  date: string; // YYYY-MM-DD
  waterMl: number;
  proteinGrams: number;
  creatineTaken: boolean;
  creatineStreakDays: number;
  lastCreatineDate?: string;
}

interface DailyHabitsBarProps {
  userId: string;
  weightKg: number;
}

function getTodayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export const DailyHabitsBar: React.FC<DailyHabitsBarProps> = ({
  userId,
  weightKg,
}) => {
  const storageKey = getUserStorageKey(userId, 'daily_habits_v1');
  const today = getTodayDateStr();

  const waterTargetMl = Math.round((weightKg || 75) * 35);
  const proteinTargetGrams = Math.round((weightKg || 75) * 2);

  const [habits, setHabits] = useState<DailyHabitsState>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as DailyHabitsState;
        if (parsed.date === today) {
          return parsed;
        }
        // Novo dia: zera água, proteína e check do dia, mas preserva a sequência de creatina
        return {
          date: today,
          waterMl: 0,
          proteinGrams: 0,
          creatineTaken: false,
          creatineStreakDays: parsed.creatineStreakDays || 0,
          lastCreatineDate: parsed.lastCreatineDate,
        };
      }
    } catch {
      // Ignora erro
    }
    return {
      date: today,
      waterMl: 0,
      proteinGrams: 0,
      creatineTaken: false,
      creatineStreakDays: 0,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(habits));
    } catch {
      // Ignora erro
    }
  }, [habits, storageKey]);

  const addWater = (deltaMl: number) => {
    triggerVibration(40);
    setHabits((prev) => ({
      ...prev,
      waterMl: Math.max(0, prev.waterMl + deltaMl),
    }));
  };

  const addProtein = (deltaGrams: number) => {
    triggerVibration(40);
    setHabits((prev) => ({
      ...prev,
      proteinGrams: Math.max(0, prev.proteinGrams + deltaGrams),
    }));
  };

  const toggleCreatine = () => {
    triggerVibration([60, 40, 80]);
    setHabits((prev) => {
      const nextTaken = !prev.creatineTaken;
      const nextStreak = nextTaken
        ? (prev.creatineStreakDays || 0) + 1
        : Math.max(0, (prev.creatineStreakDays || 1) - 1);
      return {
        ...prev,
        creatineTaken: nextTaken,
        creatineStreakDays: nextStreak,
        lastCreatineDate: nextTaken ? today : prev.lastCreatineDate,
      };
    });
  };

  const waterPct = Math.min(
    100,
    Math.round((habits.waterMl / waterTargetMl) * 100)
  );
  const proteinPct = Math.min(
    100,
    Math.round((habits.proteinGrams / proteinTargetGrams) * 100)
  );

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">
          Metas do Dia (Hidratação & Suplementação)
        </span>
        <button
          type="button"
          onClick={toggleCreatine}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 ${
            habits.creatineTaken
              ? 'bg-green-500 text-zinc-950'
              : 'bg-zinc-950 border border-zinc-800 text-zinc-300 hover:border-green-500/40'
          }`}
        >
          {habits.creatineTaken ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Creatina 5g OK</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-green-400" />
              <span>Tomar Creatina</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Card de Água */}
        <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              <span>Água</span>
            </span>
            <span className="font-mono text-xs text-zinc-300">
              <strong className="text-sky-400">{habits.waterMl}</strong> /{' '}
              {waterTargetMl} ml
            </span>
          </div>

          <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${waterPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => addWater(-250)}
              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 active:bg-zinc-800"
              title="Remover 250ml"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => addWater(250)}
              className="flex-1 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-bold text-sky-400 active:scale-95 transition"
            >
              +250ml
            </button>
            <button
              type="button"
              onClick={() => addWater(500)}
              className="flex-1 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-[11px] font-bold text-sky-300 active:scale-95 transition"
            >
              +500ml
            </button>
          </div>
        </div>

        {/* Card de Proteína */}
        <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
              <Beef className="w-3.5 h-3.5 text-orange-400" />
              <span>Proteína</span>
            </span>
            <span className="font-mono text-xs text-zinc-300">
              <strong className="text-orange-400">
                {habits.proteinGrams}g
              </strong>{' '}
              / {proteinTargetGrams}g
            </span>
          </div>

          <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-orange-500 transition-all duration-300"
              style={{ width: `${proteinPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => addProtein(-15)}
              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 active:bg-zinc-800"
              title="Remover 15g"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => addProtein(15)}
              className="flex-1 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] font-bold text-orange-400 active:scale-95 transition"
            >
              +15g
            </button>
            <button
              type="button"
              onClick={() => addProtein(30)}
              className="flex-1 py-1.5 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 text-[11px] font-bold text-orange-300 active:scale-95 transition flex items-center justify-center gap-0.5"
            >
              <Plus className="w-3 h-3" />
              <span>30g (Whey/Ref.)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
