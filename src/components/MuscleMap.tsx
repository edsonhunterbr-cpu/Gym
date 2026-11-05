import React from 'react';
import { MuscleGroup } from '../types/gym';

interface MuscleMapProps {
  activity: Record<MuscleGroup, number>; // número de séries na semana ou intensidade (0 a 100)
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
  // Retorna a cor baseada no modo e no valor de atividade
  const getFillColor = (muscle: MuscleGroup) => {
    const value = activity[muscle] || 0;
    const isSelected = selectedMuscle === muscle;

    if (isSelected) {
      return '#38bdf8'; // Sky blue para selecionado
    }

    if (mode === 'volume') {
      if (value === 0) return '#1e293b'; // Slate 800 (não treinado)
      if (value < 6) return '#10b981'; // Verde (baixo volume)
      if (value < 14) return '#f59e0b'; // Laranja / Âmbar (ótimo)
      return '#ef4444'; // Vermelho (alto volume)
    }

    if (mode === 'recovery') {
      // 0 = descansado (verde), > 0 = em recuperação (vermelho/laranja)
      if (value === 0) return '#10b981'; // Recuperado (Verde)
      if (value < 10) return '#f59e0b'; // Parcialmente recuperado
      return '#ef4444'; // Fadigado / Recuperando
    }

    if (mode === 'untrained') {
      // Destaque para o que NÃO foi treinado
      return value === 0 ? '#ef4444' : '#1e293b';
    }

    return '#334155';
  };

  return (
    <div className="flex flex-col items-center p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
      <div className="w-full flex justify-between items-center mb-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Mapa Muscular 3D
        </h3>
        <span className="text-xs text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
          {mode === 'volume' ? '🔥 Volume Semanal' : mode === 'recovery' ? '🔋 Recuperação' : '⚠️ Não Treinados'}
        </span>
      </div>

      <div className="relative flex justify-center items-center gap-6 my-2">
        {/* Vista Frontal */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-medium text-slate-400 mb-1">Frente</span>
          <svg
            viewBox="0 0 200 420"
            className="w-36 h-72 drop-shadow-md select-none transition-all"
          >
            {/* Cabeça */}
            <circle cx="100" cy="35" r="22" fill="#334155" />

            {/* Pescoço / Trapézio Superior */}
            <path d="M88,57 L112,57 L116,68 L84,68 Z" fill="#475569" />

            {/* Ombros Frontais */}
            <path
              d="M58,74 Q70,68 84,68 L82,90 Q65,88 58,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Ombros')}
            />
            <path
              d="M142,74 Q130,68 116,68 L118,90 Q135,88 142,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Ombros')}
            />

            {/* Peito */}
            <path
              d="M82,70 L100,74 L118,70 L118,105 Q100,118 82,105 Z"
              fill={getFillColor('Peito')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Peito')}
            />

            {/* Bíceps */}
            <path
              d="M52,94 Q56,92 64,96 L62,135 Q50,130 52,94 Z"
              fill={getFillColor('Bíceps')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Bíceps')}
            />
            <path
              d="M148,94 Q144,92 136,96 L138,135 Q150,130 148,94 Z"
              fill={getFillColor('Bíceps')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Bíceps')}
            />

            {/* Antebraços */}
            <path d="M48,138 L60,138 L56,180 L46,175 Z" fill="#334155" />
            <path d="M152,138 L140,138 L144,180 L154,175 Z" fill="#334155" />

            {/* Abdômen */}
            <path
              d="M82,108 Q100,118 118,108 L115,165 Q100,172 85,165 Z"
              fill={getFillColor('Abdômen')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Abdômen')}
            />

            {/* Quadril / Pelve */}
            <path d="M85,166 L115,166 L120,185 L80,185 Z" fill="#334155" />

            {/* Quadríceps (Pernas Frente) */}
            <path
              d="M78,188 L98,188 L96,275 Q85,278 72,275 L68,205 Z"
              fill={getFillColor('Quadríceps')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Quadríceps')}
            />
            <path
              d="M122,188 L102,188 L104,275 Q115,278 128,275 L132,205 Z"
              fill={getFillColor('Quadríceps')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Quadríceps')}
            />

            {/* Joelhos */}
            <circle cx="83" cy="284" r="7" fill="#475569" />
            <circle cx="117" cy="284" r="7" fill="#475569" />

            {/* Panturrilhas Frente */}
            <path
              d="M74,293 L92,293 L88,380 L76,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
            <path
              d="M126,293 L108,293 L112,380 L124,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
          </svg>
        </div>

        {/* Vista Traseira */}
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-medium text-slate-400 mb-1">Costas</span>
          <svg
            viewBox="0 0 200 420"
            className="w-36 h-72 drop-shadow-md select-none transition-all"
          >
            {/* Cabeça */}
            <circle cx="100" cy="35" r="22" fill="#334155" />

            {/* Trapézio & Costas Dorsais */}
            <path
              d="M80,68 L120,68 L130,95 L115,160 L85,160 L70,95 Z"
              fill={getFillColor('Costas')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Costas')}
            />

            {/* Ombros Posteriores */}
            <path
              d="M58,74 Q70,68 80,68 L76,92 Q62,88 58,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Ombros')}
            />
            <path
              d="M142,74 Q130,68 120,68 L124,92 Q138,88 142,74 Z"
              fill={getFillColor('Ombros')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Ombros')}
            />

            {/* Tríceps */}
            <path
              d="M52,94 Q56,92 64,96 L62,135 Q50,130 52,94 Z"
              fill={getFillColor('Tríceps')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Tríceps')}
            />
            <path
              d="M148,94 Q144,92 136,96 L138,135 Q150,130 148,94 Z"
              fill={getFillColor('Tríceps')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Tríceps')}
            />

            {/* Antebraços */}
            <path d="M48,138 L60,138 L56,180 L46,175 Z" fill="#334155" />
            <path d="M152,138 L140,138 L144,180 L154,175 Z" fill="#334155" />

            {/* Glúteos */}
            <path
              d="M76,163 Q100,160 124,163 L126,206 Q100,215 74,206 Z"
              fill={getFillColor('Glúteos')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Glúteos')}
            />

            {/* Posterior de Coxa (Isquiotibiais) */}
            <path
              d="M74,210 L97,210 L95,275 Q85,278 72,275 Z"
              fill={getFillColor('Posterior')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Posterior')}
            />
            <path
              d="M126,210 L103,210 L105,275 Q115,278 128,275 Z"
              fill={getFillColor('Posterior')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Posterior')}
            />

            {/* Panturrilha Posterior */}
            <path
              d="M73,288 L92,288 L88,380 L74,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
            <path
              d="M127,288 L108,288 L112,380 L126,375 Z"
              fill={getFillColor('Panturrilha')}
              className="cursor-pointer transition-colors duration-300 hover:opacity-80"
              onClick={() => onSelectMuscle?.('Panturrilha')}
            />
          </svg>
        </div>
      </div>

      {/* Legenda Dinâmica */}
      <div className="w-full flex items-center justify-around mt-2 pt-2 border-t border-slate-800 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#1e293b] border border-slate-700"></span>
          <span>Descanso</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-500"></span>
          <span>Leve</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-500"></span>
          <span>Ideal</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-500"></span>
          <span>Intenso</span>
        </div>
      </div>
    </div>
  );
};
