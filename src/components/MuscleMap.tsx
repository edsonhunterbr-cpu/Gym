import React from 'react';
import { MuscleGroup } from '../types/gym';

interface MuscleMapProps {
  activity: Record<MuscleGroup, number>;
  mode: 'volume' | 'recovery' | 'untrained';
  onSelectMuscle?: (muscle: MuscleGroup) => void;
  selectedMuscle?: MuscleGroup | null;
}

export const MuscleMap: React.FC<MuscleMapProps> = ({
  activity,
  mode,
  onSelectMuscle,
  selectedMuscle,
}) => {
  const getFillColor = (muscle: MuscleGroup) => {
    const value = activity[muscle] || 0;
    const isSelected = selectedMuscle === muscle;

    if (isSelected) {
      return '#22c55e';
    }

    if (mode === 'volume') {
      if (value === 0) return '#27272a';
      if (value < 6) return '#22c55e';
      if (value < 14) return '#eab308';
      return '#ef4444';
    }

    if (mode === 'recovery') {
      if (value === 0) return '#22c55e';
      if (value < 10) return '#eab308';
      return '#ef4444';
    }

    if (mode === 'untrained') {
      return value === 0 ? '#ef4444' : '#27272a';
    }

    return '#27272a';
  };

  return (
    <div className="flex flex-col items-center p-4 bg-zinc-900 rounded-2xl border border-zinc-800/80">
      <div className="w-full flex justify-between items-center mb-3">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          Músculos Trabalhados
        </h3>
        <span className="text-[11px] text-zinc-400 bg-zinc-800 px-2.5 py-0.5 rounded-md">
          {mode === 'volume' ? 'Séries na semana' : mode === 'recovery' ? 'Recuperação' : 'Não treinados'}
        </span>
      </div>

      <div className="relative flex justify-center items-center gap-6 my-1">
        {/* Frente */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-medium text-zinc-500 mb-1">Frente</span>
          <svg
            viewBox="0 0 200 420"
            className="w-32 h-64 select-none"
          >
            <circle cx="100" cy="35" r="22" fill="#3f3f46" />
            <path d="M88,57 L112,57 L116,68 L84,68 Z" fill="#52525b" />

            <path
              d="M58,74 Q70,68 84,68 L82,90 Q65,88 58,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Ombros')}
            />
            <path
              d="M142,74 Q130,68 116,68 L118,90 Q135,88 142,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Ombros')}
            />

            <path
              d="M82,70 L100,74 L118,70 L118,105 Q100,118 82,105 Z"
              fill={getFillColor('Peito')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Peito')}
            />

            <path
              d="M52,94 Q56,92 64,96 L62,135 Q50,130 52,94 Z"
              fill={getFillColor('Bíceps')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Bíceps')}
            />
            <path
              d="M148,94 Q144,92 136,96 L138,135 Q150,130 148,94 Z"
              fill={getFillColor('Bíceps')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Bíceps')}
            />

            <path d="M48,138 L60,138 L56,180 L46,175 Z" fill="#3f3f46" />
            <path d="M152,138 L140,138 L144,180 L154,175 Z" fill="#3f3f46" />

            <path
              d="M82,108 Q100,118 118,108 L115,165 Q100,172 85,165 Z"
              fill={getFillColor('Abdômen')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Abdômen')}
            />

            <path d="M85,166 L115,166 L120,185 L80,185 Z" fill="#3f3f46" />

            <path
              d="M78,188 L98,188 L96,275 Q85,278 72,275 L68,205 Z"
              fill={getFillColor('Quadríceps')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Quadríceps')}
            />
            <path
              d="M122,188 L102,188 L104,275 Q115,278 128,275 L132,205 Z"
              fill={getFillColor('Quadríceps')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Quadríceps')}
            />

            <circle cx="83" cy="284" r="7" fill="#52525b" />
            <circle cx="117" cy="284" r="7" fill="#52525b" />

            <path
              d="M74,293 L92,293 L88,380 L76,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
            <path
              d="M126,293 L108,293 L112,380 L124,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
          </svg>
        </div>

        {/* Costas */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-medium text-zinc-500 mb-1">Costas</span>
          <svg
            viewBox="0 0 200 420"
            className="w-32 h-64 select-none"
          >
            <circle cx="100" cy="35" r="22" fill="#3f3f46" />

            <path
              d="M80,68 L120,68 L130,95 L115,160 L85,160 L70,95 Z"
              fill={getFillColor('Costas')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Costas')}
            />

            <path
              d="M58,74 Q70,68 80,68 L76,92 Q62,88 58,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Ombros')}
            />
            <path
              d="M142,74 Q130,68 120,68 L124,92 Q138,88 142,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Ombros')}
            />

            <path
              d="M52,94 Q56,92 64,96 L62,135 Q50,130 52,94 Z"
              fill={getFillColor('Tríceps')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Tríceps')}
            />
            <path
              d="M148,94 Q144,92 136,96 L138,135 Q150,130 148,94 Z"
              fill={getFillColor('Tríceps')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Tríceps')}
            />

            <path d="M48,138 L60,138 L56,180 L46,175 Z" fill="#3f3f46" />
            <path d="M152,138 L140,138 L144,180 L154,175 Z" fill="#3f3f46" />

            <path
              d="M76,163 Q100,160 124,163 L126,206 Q100,215 74,206 Z"
              fill={getFillColor('Glúteos')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Glúteos')}
            />

            <path
              d="M74,210 L97,210 L95,275 Q85,278 72,275 Z"
              fill={getFillColor('Posterior')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Posterior')}
            />
            <path
              d="M126,210 L103,210 L105,275 Q115,278 128,275 Z"
              fill={getFillColor('Posterior')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Posterior')}
            />

            <path
              d="M73,288 L92,288 L88,380 L74,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
            <path
              d="M127,288 L108,288 L112,380 L126,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
          </svg>
        </div>
      </div>

      <div className="w-full flex items-center justify-around mt-2 pt-2.5 border-t border-zinc-800/80 text-[11px] text-zinc-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-zinc-800 border border-zinc-700"></span>
          <span>0 séries</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-green-500"></span>
          <span>1–5 séries</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-yellow-500"></span>
          <span>6–13 séries</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-red-500"></span>
          <span>14+ séries</span>
        </div>
      </div>
    </div>
  );
};
