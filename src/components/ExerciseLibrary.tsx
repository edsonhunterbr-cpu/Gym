import React, { useState } from 'react';
import { Search, Info } from 'lucide-react';
import { Exercise, MuscleGroup } from '../types/gym';
import { ExerciseAnimator } from './ExerciseAnimator';

interface ExerciseLibraryProps {
  exercises: Exercise[];
  onSelectExercise?: (exercise: Exercise) => void;
  isSelectMode?: boolean;
}

const MUSCLE_FILTERS: (MuscleGroup | 'Todos')[] = [
  'Todos',
  'Peito',
  'Costas',
  'Quadríceps',
  'Posterior',
  'Glúteos',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Abdômen',
  'Panturrilha'
];

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({
  exercises,
  onSelectExercise,
  isSelectMode = false,
}) => {
  const [search, setSearch] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'Todos'>('Todos');
  const [selectedExerciseModal, setSelectedExerciseModal] = useState<Exercise | null>(null);

  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase()) ||
      ex.targetMuscle.toLowerCase().includes(search.toLowerCase()) ||
      ex.equipment.toLowerCase().includes(search.toLowerCase());

    const matchesMuscle = selectedMuscle === 'Todos' || ex.targetMuscle === selectedMuscle;
    return matchesSearch && matchesMuscle;
  });

  return (
    <div className="space-y-3">
      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Buscar exercício..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-green-500"
        />
      </div>

      {/* Filtro Horizontal */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {MUSCLE_FILTERS.map((muscle) => (
          <button
            key={muscle}
            onClick={() => setSelectedMuscle(muscle)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              selectedMuscle === muscle
                ? 'bg-green-500 text-zinc-950 font-bold'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400'
            }`}
          >
            {muscle}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {filteredExercises.map((exercise) => (
          <div
            key={exercise.id}
            onClick={() => {
              if (isSelectMode && onSelectExercise) {
                onSelectExercise(exercise);
              } else {
                setSelectedExerciseModal(exercise);
              }
            }}
            className="p-3.5 bg-zinc-900 hover:bg-zinc-800/70 border border-zinc-800 rounded-2xl cursor-pointer transition active:scale-[0.99] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <ExerciseAnimator
                exerciseId={exercise.id}
                targetMuscle={exercise.targetMuscle}
                compact
              />
              <div className="truncate">
                <h4 className="text-sm font-bold text-white truncate">
                  {exercise.name}
                </h4>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs">
                  <span className="text-green-500 font-medium">
                    {exercise.targetMuscle}
                  </span>
                  <span className="text-zinc-600">•</span>
                  <span className="text-zinc-400">
                    {exercise.equipment}
                  </span>
                </div>
              </div>
            </div>

            {isSelectMode ? (
              <button className="px-3 py-1.5 bg-green-500 text-zinc-950 font-bold rounded-lg text-xs">
                Incluir
              </button>
            ) : (
              <Info className="w-4 h-4 text-zinc-500 flex-shrink-0" />
            )}
          </div>
        ))}

        {filteredExercises.length === 0 && (
          <div className="col-span-full py-10 text-center text-zinc-500 text-xs">
            Nenhum exercício encontrado.
          </div>
        )}
      </div>

      {/* Modal de Execução */}
      {selectedExerciseModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-green-500">
                  {selectedExerciseModal.targetMuscle} • {selectedExerciseModal.equipment}
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  {selectedExerciseModal.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedExerciseModal(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <ExerciseAnimator
              exerciseId={selectedExerciseModal.id}
              targetMuscle={selectedExerciseModal.targetMuscle}
            />

            <div>
              <h4 className="text-xs font-semibold text-zinc-400 mb-2">
                Execução
              </h4>
              <ul className="space-y-2">
                {selectedExerciseModal.instructions.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed">
                    <span className="w-5 h-5 rounded-md bg-zinc-800 text-green-500 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedExerciseModal.tips && (
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300">
                <span className="font-semibold text-green-500 block mb-0.5">Dica:</span>
                {selectedExerciseModal.tips}
              </div>
            )}

            <button
              onClick={() => setSelectedExerciseModal(null)}
              className="w-full py-3 bg-zinc-800 text-white font-semibold rounded-xl text-xs"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
