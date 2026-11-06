import React from 'react';
import { Check, X } from 'lucide-react';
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
    if (confirm(`Mudar sua divisão para ${splitId}?`)) {
      const generatedSheets = getPresetSheets(splitId);
      onApplySplit(splitId, generatedSheets);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white">Divisão de Treino</h3>
            <p className="text-xs text-zinc-400">
              Escolha como prefere organizar sua semana (ABC, ABA/BAB, ABCD...)
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {TRAINING_PRESETS.map((preset) => {
            const isSelected = currentSplit === preset.id;

            return (
              <div
                key={preset.id}
                onClick={() => handleSelect(preset.id)}
                className={`p-3.5 rounded-xl border transition cursor-pointer ${
                  isSelected
                    ? 'bg-green-500/10 border-green-500'
                    : 'bg-zinc-950 hover:bg-zinc-800/70 border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">
                      {preset.title}
                    </h4>
                    <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-medium">
                      {preset.badge}
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="text-xs text-green-500 font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Em uso
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-400 font-medium">Selecionar</span>
                  )}
                </div>

                <div className="text-[11px] text-green-500 font-medium mb-1">
                  {preset.frequency}
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed">
                  {preset.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
