import React, { useState } from 'react';
import { Search, Filter, Dumbbell, Info, Check, Sparkles } from 'lucide-react';
import { Exercise, MuscleGroup, EquipmentType } from '../types/gym';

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
    <div className="space-y-4">
      {/* Barra de Pesquisa */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar exercícios (ex: Supino, Puxada, Halteres)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
        />
      </div>

      {/* Filtros em Pílulas */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {MUSCLE_FILTERS.map((muscle) => (
          <button
            key={muscle}
            onClick={() => setSelectedMuscle(muscle)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              selectedMuscle === muscle
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            {muscle}
          </button>
        ))}
      </div>

      {/* Lista de Exercícios */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
            className="group p-4 bg-slate-900/70 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition active:scale-[0.99] flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition">
                    {exercise.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-emerald-400 font-medium">
                      {exercise.targetMuscle}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs text-slate-400">
                      {exercise.equipment}
                    </span>
                  </div>
                </div>
              </div>

              {isSelectMode ? (
                <button className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg text-xs">
                  Adicionar
                </button>
              ) : (
                <Info className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition" />
              )}
            </div>

            {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
              <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-slate-500">Secundários:</span>
                {exercise.secondaryMuscles.map((sec, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md"
                  >
                    {sec}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {filteredExercises.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 text-sm">
            Nenhum exercício encontrado para "{search}".
          </div>
        )}
      </div>

      {/* Modal Detalhes do Exercício */}
      {selectedExerciseModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  {selectedExerciseModal.targetMuscle} • {selectedExerciseModal.equipment}
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {selectedExerciseModal.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedExerciseModal(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Ilustração ou Demonstração Animada do Exercício */}
            <div className="w-full h-44 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex flex-col items-center justify-center border border-slate-700/50 p-4 text-center">
              <Dumbbell className="w-12 h-12 text-emerald-400 mb-2 animate-bounce" />
              <span className="text-xs font-medium text-slate-300">
                Guia Visual de Execução Biomecânica
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                Foco na contração excêntrica e concêntrica
              </span>
            </div>

            {/* Instruções Passo a Passo */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Como Executar
              </h4>
              <ul className="space-y-2">
                {selectedExerciseModal.instructions.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dica Profissional */}
            {selectedExerciseModal.tips && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-emerald-400">Dica de Performance:</span>
                  {selectedExerciseModal.tips}
                </div>
              </div>
            )}

            <button
              onClick={() => setSelectedExerciseModal(null)}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
