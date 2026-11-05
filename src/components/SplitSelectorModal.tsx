import React from 'react';
import { 
  Check, 
  Layers, 
  Sparkles, 
  ChevronRight, 
  Flame, 
  Dumbbell, 
  Calendar,
  X
} from 'lucide-react';
import { TrainingSplitType, TRAINING_PRESETS } from '../types/splits';
import { WorkoutSheet } from '../types/gym';
import { getPresetSheets } from '../data/splitPresets';

interface SplitSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSplit: TrainingSplitType;
  onApplySplit: (newSplit: TrainingSplitType, newSheets: WorkoutSheet[]) => void;
}

export const SplitSelectorModal: React.FC<SplitSelectorModalProps> = ({
  isOpen,
  onClose,
  currentSplit,
  onApplySplit,
}) => {
  if (!isOpen) return null;

  const handleSelect = (splitId: TrainingSplitType) => {
    const confirmation = confirm(
      `Deseja aplicar a metodologia "${splitId}"?\nIsso irá configurar suas Fichas de Treino com a divisão científica recomendada.`
    );
    if (confirmation) {
      const generatedSheets = getPresetSheets(splitId);
      onApplySplit(splitId, generatedSheets);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Metodologias & Divisões de Treino</h3>
              <p className="text-xs text-slate-400">
                Selecione o modelo que melhor se encaixa nos seus dias disponíveis na semana.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de Metodologias */}
        <div className="grid grid-cols-1 gap-3">
          {TRAINING_PRESETS.map((preset) => {
            const isSelected = currentSplit === preset.id;

            return (
              <div
                key={preset.id}
                onClick={() => handleSelect(preset.id)}
                className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500/50'
                    : 'bg-slate-850 hover:bg-slate-800 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-white group-hover:text-emerald-400 transition">
                        {preset.title}
                      </h4>
                      <span className="text-[10px] bg-slate-800 text-emerald-400 border border-slate-700 font-semibold px-2 py-0.5 rounded-full">
                        {preset.badge}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{preset.frequency}</span>
                    </div>
                  </div>

                  {isSelected ? (
                    <span className="flex items-center gap-1 text-xs text-emerald-400 font-bold bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      <Check className="w-3.5 h-3.5" /> Ativo
                    </span>
                  ) : (
                    <button className="px-3 py-1.5 bg-slate-800 group-hover:bg-emerald-500 group-hover:text-slate-950 text-slate-300 font-bold rounded-xl text-xs transition">
                      Aplicar
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {preset.description}
                </p>

                <div className="text-[11px] text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800/80 flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">Ideal para:</span>
                  <span>{preset.idealFor}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 text-center text-xs text-slate-400">
          Você sempre pode editar, renomear exercícios ou adicionar séries individualmente a qualquer momento em suas fichas.
        </div>
      </div>
    </div>
  );
};
