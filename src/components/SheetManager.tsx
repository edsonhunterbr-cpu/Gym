import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Dumbbell, 
  Layers
} from 'lucide-react';
import { WorkoutSheet, WorkoutExercise, Exercise } from '../types/gym';
import { TrainingSplitType } from '../types/splits';
import { SplitSelectorModal } from './SplitSelectorModal';
import { ExerciseAnimator } from './ExerciseAnimator';

interface SheetManagerProps {
  sheets: WorkoutSheet[];
  exercises: Exercise[];
  currentSplit: TrainingSplitType;
  onSaveSheet: (sheet: WorkoutSheet) => void;
  onDeleteSheet: (sheetId: string) => void;
  onStartSheet: (sheet: WorkoutSheet) => void;
  onApplySplit: (newSplit: TrainingSplitType, newSheets: WorkoutSheet[]) => void;
}

export const SheetManager: React.FC<SheetManagerProps> = ({
  sheets,
  exercises,
  currentSplit,
  onSaveSheet,
  onDeleteSheet,
  onStartSheet,
  onApplySplit,
}) => {
  const [editingSheet, setEditingSheet] = useState<WorkoutSheet | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [selectedExerciseToAdd, setSelectedExerciseToAdd] = useState('');
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);

  const daysOfWeekLabels = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado'
  ];

  const handleOpenNewSheet = () => {
    const letters: ('A' | 'B' | 'C' | 'D' | 'E' | 'F')[] = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLetter = letters[sheets.length % letters.length];

    const newSheet: WorkoutSheet = {
      id: `sheet-${Date.now()}`,
      letter: nextLetter,
      name: `Ficha ${nextLetter}`,
      description: 'Treino personalizado',
      dayOfWeek: 1,
      targetMuscles: ['Peito'],
      exercises: [],
    };
    setEditingSheet(newSheet);
    setIsCreatingNew(true);
  };

  const handleAddExerciseToSheet = () => {
    if (!editingSheet || !selectedExerciseToAdd) return;
    const baseEx = exercises.find((e) => e.id === selectedExerciseToAdd);
    if (!baseEx) return;

    const newWorkoutEx: WorkoutExercise = {
      exerciseId: baseEx.id,
      exerciseName: baseEx.name,
      targetMuscle: baseEx.targetMuscle,
      restTimeSeconds: 90,
      notes: '',
      sets: [
        { setNumber: 1, weight: 20, reps: 10, completed: false },
        { setNumber: 2, weight: 20, reps: 10, completed: false },
        { setNumber: 3, weight: 20, reps: 10, completed: false },
      ],
    };

    setEditingSheet({
      ...editingSheet,
      exercises: [...editingSheet.exercises, newWorkoutEx],
    });
    setSelectedExerciseToAdd('');
  };

  const handleRemoveExerciseFromSheet = (index: number) => {
    if (!editingSheet) return;
    const updated = [...editingSheet.exercises];
    updated.splice(index, 1);
    setEditingSheet({ ...editingSheet, exercises: updated });
  };

  const handleSaveModal = () => {
    if (!editingSheet) return;
    onSaveSheet(editingSheet);
    setEditingSheet(null);
    setIsCreatingNew(false);
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho direto sem cara de propaganda */}
      <div className="flex items-center justify-between gap-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <div>
          <h2 className="text-base font-bold text-white">Minhas Fichas</h2>
          <p className="text-xs text-zinc-400">
            Divisão atual: <span className="text-zinc-200 font-semibold">{currentSplit}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSplitModalOpen(true)}
            className="px-3 py-2 bg-zinc-800 text-zinc-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 border border-zinc-700"
          >
            <Layers className="w-3.5 h-3.5 text-green-500" />
            Divisão
          </button>

          <button
            onClick={handleOpenNewSheet}
            className="px-3 py-2 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Nova
          </button>
        </div>
      </div>

      {/* Lista de Fichas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sheets.map((sheet) => (
          <div
            key={sheet.id}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-zinc-800 text-green-500 font-bold text-sm flex items-center justify-center flex-shrink-0">
                    {sheet.letter}
                  </span>
                  <div className="truncate">
                    <h3 className="text-sm font-bold text-white truncate">
                      {sheet.name}
                    </h3>
                    <div className="text-[11px] text-zinc-400">
                      {sheet.dayOfWeek !== undefined ? daysOfWeekLabels[sheet.dayOfWeek] : 'Livre'} • {sheet.exercises.length} exercícios
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => setEditingSheet(JSON.parse(JSON.stringify(sheet)))}
                    className="p-2 text-zinc-400 hover:text-white rounded-lg bg-zinc-800/60"
                    title="Editar"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Apagar "${sheet.name}"?`)) {
                        onDeleteSheet(sheet.id);
                      }
                    }}
                    className="p-2 text-zinc-400 hover:text-red-400 rounded-lg bg-zinc-800/60"
                    title="Apagar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-zinc-800/70 border-t border-zinc-800 pt-1 text-xs">
                {sheet.exercises.slice(0, 4).map((ex, i) => (
                  <div key={i} className="py-2 flex justify-between items-center text-zinc-300">
                    <span className="truncate pr-2">{ex.exerciseName}</span>
                    <span className="text-zinc-500 font-mono text-[11px] flex-shrink-0">
                      {ex.sets.length}× ({ex.restTimeSeconds}s)
                    </span>
                  </div>
                ))}
                {sheet.exercises.length > 4 && (
                  <span className="text-[11px] text-zinc-500 block pt-1.5">
                    + {sheet.exercises.length - 4} exercícios
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => onStartSheet(sheet)}
              className="mt-4 w-full py-2.5 bg-zinc-800 hover:bg-green-500 hover:text-zinc-950 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-2"
            >
              <Dumbbell className="w-4 h-4" />
              Treinar Ficha {sheet.letter}
            </button>
          </div>
        ))}
      </div>

      {/* Modal Trocar Divisão (ABC, ABA/BAB, etc) */}
      <SplitSelectorModal
        isOpen={isSplitModalOpen}
        onClose={() => setIsSplitModalOpen(false)}
        currentSplit={currentSplit}
        onApplySplit={onApplySplit}
      />

      {/* Modal Editar Ficha */}
      {editingSheet && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-xl w-full p-5 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="text-base font-bold text-white">
                {isCreatingNew ? 'Nova Ficha' : 'Editar Ficha'}
              </h3>
              <button
                onClick={() => setEditingSheet(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-12 gap-2.5">
              <div className="col-span-4">
                <label className="text-xs text-zinc-400 block mb-1">Letra</label>
                <select
                  value={editingSheet.letter}
                  onChange={(e) =>
                    setEditingSheet({ ...editingSheet, letter: e.target.value as any })
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  {['A', 'B', 'C', 'D', 'E', 'F'].map((l) => (
                    <option key={l} value={l}>
                      Ficha {l}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-8">
                <label className="text-xs text-zinc-400 block mb-1">Nome</label>
                <input
                  type="text"
                  value={editingSheet.name}
                  onChange={(e) => setEditingSheet({ ...editingSheet, name: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="col-span-12">
                <label className="text-xs text-zinc-400 block mb-1">Dia da Semana</label>
                <select
                  value={editingSheet.dayOfWeek ?? 1}
                  onChange={(e) =>
                    setEditingSheet({ ...editingSheet, dayOfWeek: parseInt(e.target.value, 10) })
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  {daysOfWeekLabels.map((name, idx) => (
                    <option key={idx} value={idx}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Adicionar Exercício */}
            <div className="pt-2 border-t border-zinc-800">
              <label className="text-xs text-zinc-400 block mb-1.5">
                Incluir Exercício
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedExerciseToAdd}
                  onChange={(e) => setSelectedExerciseToAdd(e.target.value)}
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  <option value="">Escolher exercício...</option>
                  {exercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.targetMuscle})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddExerciseToSheet}
                  disabled={!selectedExerciseToAdd}
                  className="px-4 py-2 bg-green-500 disabled:opacity-40 text-zinc-950 font-bold rounded-xl text-xs"
                >
                  Incluir
                </button>
              </div>
            </div>

            {/* Lista de Exercícios da Ficha */}
            <div className="space-y-2">
              {editingSheet.exercises.map((ex, exIdx) => (
                <div
                  key={exIdx}
                  className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ExerciseAnimator exerciseId={ex.exerciseId} compact />
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">{ex.exerciseName}</div>
                      <div className="text-[11px] text-zinc-500">{ex.targetMuscle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1 text-xs">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={ex.sets.length}
                        onChange={(e) => {
                          const num = Math.max(1, parseInt(e.target.value, 10) || 1);
                          const currentSets = [...ex.sets];
                          while (currentSets.length < num) {
                            currentSets.push({
                              setNumber: currentSets.length + 1,
                              weight: currentSets[currentSets.length - 1]?.weight || 20,
                              reps: currentSets[currentSets.length - 1]?.reps || 10,
                              completed: false,
                            });
                          }
                          while (currentSets.length > num) {
                            currentSets.pop();
                          }
                          const updatedExs = [...editingSheet.exercises];
                          updatedExs[exIdx].sets = currentSets;
                          setEditingSheet({ ...editingSheet, exercises: updatedExs });
                        }}
                        className="w-10 bg-zinc-900 border border-zinc-700 text-center rounded-lg py-1 font-mono text-xs text-white"
                      />
                      <span className="text-[11px] text-zinc-400">séries</span>
                    </div>

                    <button
                      onClick={() => handleRemoveExerciseFromSheet(exIdx)}
                      className="p-1.5 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setEditingSheet(null)}
                className="px-4 py-2.5 text-xs text-zinc-400"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                className="px-5 py-2.5 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
