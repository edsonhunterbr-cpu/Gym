import React, { useState, useEffect } from 'react';
import { RefreshCw, Search, X, Dumbbell } from 'lucide-react';
import { MuscleGroup, WorkoutExercise } from '../types/gym';
import { INITIAL_EXERCISES } from '../data/initialData';
import { ExerciseAnimator } from './ExerciseAnimator';
import {
  fetchExercisesDataset,
  formatExerciseName,
  resolveDatasetMediaUrl,
} from '../services/exerciseDatasetService';
import { DatasetExercise, EQUIPMENT_LABELS_PT } from '../types/exerciseDataset';

interface ExerciseSwapModalProps {
  isOpen: boolean;
  currentExercise: WorkoutExercise | null;
  onClose: () => void;
  onConfirmSwap: (newExercise: {
    exerciseId: string;
    exerciseName: string;
    targetMuscle: MuscleGroup;
  }) => void;
}

const MUSCLE_TO_DATASET_TARGETS: Record<MuscleGroup, string[]> = {
  Peito: ['pectorals'],
  Costas: ['lats', 'upper back', 'traps'],
  Quadríceps: ['quads'],
  Posterior: ['hamstrings'],
  Glúteos: ['glutes'],
  Ombros: ['delts'],
  Bíceps: ['biceps'],
  Tríceps: ['triceps'],
  Panturrilha: ['calves'],
  Abdômen: ['abs'],
};

export const ExerciseSwapModal: React.FC<ExerciseSwapModalProps> = ({
  isOpen,
  currentExercise,
  onClose,
  onConfirmSwap,
}) => {
  const [search, setSearch] = useState('');
  const [datasetAlternatives, setDatasetAlternatives] = useState<
    DatasetExercise[]
  >([]);

  useEffect(() => {
    if (!isOpen || !currentExercise) return;
    setSearch('');

    const targetList =
      MUSCLE_TO_DATASET_TARGETS[currentExercise.targetMuscle] || [];

    fetchExercisesDataset()
      .then((all) => {
        const matches = all.filter((ex) => targetList.includes(ex.target));
        setDatasetAlternatives(matches.slice(0, 30));
      })
      .catch(() => {});
  }, [isOpen, currentExercise]);

  if (!isOpen || !currentExercise) return null;

  // Exercícios equivalentes locais do mesmo grupo muscular
  const localEquivalents = INITIAL_EXERCISES.filter(
    (ex) =>
      ex.targetMuscle === currentExercise.targetMuscle &&
      ex.id !== currentExercise.exerciseId &&
      (search.trim() === '' ||
        ex.name.toLowerCase().includes(search.toLowerCase()) ||
        ex.equipment.toLowerCase().includes(search.toLowerCase()))
  );

  // Exercícios equivalentes da base 3D
  const filteredDataset = datasetAlternatives
    .filter(
      (ex) =>
        ex.id !== currentExercise.exerciseId &&
        (search.trim() === '' ||
          ex.name.toLowerCase().includes(search.toLowerCase()) ||
          ex.equipment.toLowerCase().includes(search.toLowerCase()))
    )
    .slice(0, 12);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 space-y-3.5 max-h-[88vh] flex flex-col">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 shrink-0">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Aparelho Ocupado? Trocar Exercício
              </h3>
              <p className="text-xs text-zinc-400">
                Substituindo:{' '}
                <strong className="text-zinc-200">
                  {currentExercise.exerciseName}
                </strong>{' '}
                ({currentExercise.targetMuscle})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Busca rápida */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          <input
            type="text"
            placeholder={`Filtrar opções de ${currentExercise.targetMuscle}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-green-500"
          />
        </div>

        {/* Lista de Substitutos Equivalentes */}
        <div className="space-y-2 overflow-y-auto pr-1 flex-1">
          {localEquivalents.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-1">
                Principais Equivalentes ({currentExercise.targetMuscle})
              </span>
              {localEquivalents.map((eq) => (
                <div
                  key={eq.id}
                  onClick={() => {
                    onConfirmSwap({
                      exerciseId: eq.id,
                      exerciseName: eq.name,
                      targetMuscle: eq.targetMuscle,
                    });
                    onClose();
                  }}
                  className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800 flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ExerciseAnimator
                      exerciseId={eq.id}
                      targetMuscle={eq.targetMuscle}
                      compact
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {eq.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                        <Dumbbell className="w-3 h-3 text-green-400" />
                        <span>{eq.equipment}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="px-2.5 py-1.5 bg-green-500 text-zinc-950 font-bold rounded-lg text-[11px] shrink-0"
                  >
                    Trocar
                  </button>
                </div>
              ))}
            </div>
          )}

          {filteredDataset.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-1">
                Mais Variações 3D ({currentExercise.targetMuscle})
              </span>
              {filteredDataset.map((dex) => {
                const formatted = formatExerciseName(dex.name);
                const eqLabel =
                  EQUIPMENT_LABELS_PT[dex.equipment] ||
                  formatExerciseName(dex.equipment);
                const gifUrl = resolveDatasetMediaUrl(dex.gif_url);

                return (
                  <div
                    key={dex.id}
                    onClick={() => {
                      onConfirmSwap({
                        exerciseId: dex.id,
                        exerciseName: formatted,
                        targetMuscle: currentExercise.targetMuscle,
                      });
                      onClose();
                    }}
                    className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800 flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-white border border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src={gifUrl}
                          alt={formatted}
                          loading="lazy"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {formatted}
                        </div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {eqLabel}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="px-2.5 py-1.5 bg-zinc-800 hover:bg-green-500 hover:text-zinc-950 text-zinc-200 font-bold rounded-lg text-[11px] shrink-0 transition"
                    >
                      Trocar
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
