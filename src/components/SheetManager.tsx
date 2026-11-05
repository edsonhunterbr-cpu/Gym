import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Dumbbell, 
  Clock, 
  Layers, 
  Calendar, 
  Check, 
  X,
  FileSpreadsheet,
  Settings2
} from 'lucide-react';
import { WorkoutSheet, WorkoutExercise, Exercise } from '../types/gym';
import { TrainingSplitType, TRAINING_PRESETS } from '../types/splits';
import { SplitSelectorModal } from './SplitSelectorModal';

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

  const currentSplitObj = TRAINING_PRESETS.find(p => p.id === currentSplit);

  const handleOpenNewSheet = () => {
    const letters: ('A' | 'B' | 'C' | 'D' | 'E' | 'F')[] = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLetter = letters[sheets.length % letters.length];

    const newSheet: WorkoutSheet = {
      id: `sheet-${Date.now()}`,
      letter: nextLetter,
      name: `Ficha ${nextLetter} — Novo Treino`,
      description: 'Defina aqui o foco muscular e objetivo da ficha.',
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
    <div className="space-y-6">
      {/* Top Banner com Seletor da Metodologia Atual (ABC, ABA/BAB, etc) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-850 border border-slate-800 rounded-3xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Metodologia em Uso: {currentSplitObj?.title || currentSplit}
              </span>
            </div>
            <h2 className="text-xl font-black text-white">Divisões & Fichas de Treino</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Escolha entre <span className="text-slate-200 font-semibold">ABC, ABA/BAB, Upper/Lower, ABCD ou Full Body</span> e personalize como desejar.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsSplitModalOpen(true)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 border border-slate-700 transition active:scale-95"
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              Trocar Metodologia (ABC / ABA...)
            </button>

            <button
              onClick={handleOpenNewSheet}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition active:scale-95 shadow-md shadow-emerald-500/20"
            >
              <Plus className="w-4 h-4" />
              Nova Ficha
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Fichas Cadastradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sheets.map((sheet) => (
          <div
            key={sheet.id}
            className="bg-slate-900/80 border border-slate-800 hover:border-slate-700/80 rounded-3xl p-5 flex flex-col justify-between transition group"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-black text-base flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
                    {sheet.letter}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition">
                      {sheet.name}
                    </h3>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span>{sheet.dayOfWeek !== undefined ? daysOfWeekLabels[sheet.dayOfWeek] : 'Dia Livre'}</span>
                      <span>•</span>
                      <span>{sheet.exercises.length} exercícios</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingSheet(JSON.parse(JSON.stringify(sheet)))}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                    title="Editar Ficha"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Deseja excluir a ficha "${sheet.name}"?`)) {
                        onDeleteSheet(sheet.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition"
                    title="Excluir Ficha"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                {sheet.description || 'Sem descrição.'}
              </p>

              <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
                {sheet.exercises.slice(0, 4).map((ex, i) => (
                  <div key={i} className="flex justify-between items-center text-slate-300">
                    <span className="truncate pr-2">• {ex.exerciseName}</span>
                    <span className="text-slate-400 font-mono text-[11px] flex-shrink-0">
                      {ex.sets.length} séries ({ex.restTimeSeconds}s)
                    </span>
                  </div>
                ))}
                {sheet.exercises.length > 4 && (
                  <span className="text-[10px] text-slate-400 italic block pt-1">
                    + {sheet.exercises.length - 4} outros exercícios...
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => onStartSheet(sheet)}
              className="mt-5 w-full py-3 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 group-hover:border-transparent border border-slate-700"
            >
              <Dumbbell className="w-4 h-4" />
              Treinar Esta Ficha Agora
            </button>
          </div>
        ))}
      </div>

      {/* MODAL SELETOR DE METODOLOGIA (ABC, ABA/BAB, ETC) */}
      <SplitSelectorModal
        isOpen={isSplitModalOpen}
        onClose={() => setIsSplitModalOpen(false)}
        currentSplit={currentSplit}
        onApplySplit={onApplySplit}
      />

      {/* MODAL DE EDIÇÃO / CRIAÇÃO DE FICHA INDIVIDUAL */}
      {editingSheet && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                {isCreatingNew ? 'Criar Nova Ficha de Treino' : 'Editar Ficha'}
              </h3>
              <button
                onClick={() => setEditingSheet(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-3">
                <label className="text-xs text-slate-400 block mb-1">Letra da Ficha</label>
                <select
                  value={editingSheet.letter}
                  onChange={(e) =>
                    setEditingSheet({ ...editingSheet, letter: e.target.value as any })
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  {['A', 'B', 'C', 'D', 'E', 'F'].map((l) => (
                    <option key={l} value={l}>
                      Ficha {l}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-9">
                <label className="text-xs text-slate-400 block mb-1">Nome da Ficha</label>
                <input
                  type="text"
                  value={editingSheet.name}
                  onChange={(e) => setEditingSheet({ ...editingSheet, name: e.target.value })}
                  placeholder="Ex: Ficha A — Peitoral & Tríceps"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-6">
                <label className="text-xs text-slate-400 block mb-1">Dia Preferencial da Semana</label>
                <select
                  value={editingSheet.dayOfWeek ?? 1}
                  onChange={(e) =>
                    setEditingSheet({ ...editingSheet, dayOfWeek: parseInt(e.target.value, 10) })
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  {daysOfWeekLabels.map((name, idx) => (
                    <option key={idx} value={idx}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-6">
                <label className="text-xs text-slate-400 block mb-1">Descrição / Foco</label>
                <input
                  type="text"
                  value={editingSheet.description}
                  onChange={(e) =>
                    setEditingSheet({ ...editingSheet, description: e.target.value })
                  }
                  placeholder="Ex: Foco em sobrecarga progressiva e peitoral superior"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Adicionar Exercício à Ficha */}
            <div className="pt-2 border-t border-slate-800">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Adicionar Exercício
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedExerciseToAdd}
                  onChange={(e) => setSelectedExerciseToAdd(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Selecione um exercício da biblioteca...</option>
                  {exercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.targetMuscle} • {ex.equipment})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddExerciseToSheet}
                  disabled={!selectedExerciseToAdd}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" /> Adicionar
                </button>
              </div>
            </div>

            {/* Exercícios da Ficha */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Exercícios da Ficha ({editingSheet.exercises.length})
              </div>

              {editingSheet.exercises.map((ex, exIdx) => (
                <div
                  key={exIdx}
                  className="p-3.5 bg-slate-800/60 border border-slate-700/70 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center">
                      {exIdx + 1}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{ex.exerciseName}</div>
                      <div className="text-xs text-slate-400">{ex.targetMuscle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-slate-400">Séries:</span>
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
                        className="w-12 bg-slate-900 border border-slate-700 text-center rounded-lg py-1 font-mono text-white"
                      />
                    </div>

                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-slate-400">Descanso:</span>
                      <select
                        value={ex.restTimeSeconds}
                        onChange={(e) => {
                          const updatedExs = [...editingSheet.exercises];
                          updatedExs[exIdx].restTimeSeconds = parseInt(e.target.value, 10);
                          setEditingSheet({ ...editingSheet, exercises: updatedExs });
                        }}
                        className="bg-slate-900 border border-slate-700 text-center rounded-lg py-1 px-1.5 font-mono text-white"
                      >
                        <option value="45">45s</option>
                        <option value="60">60s</option>
                        <option value="75">75s</option>
                        <option value="90">90s</option>
                        <option value="120">120s</option>
                        <option value="180">180s</option>
                      </select>
                    </div>

                    <button
                      onClick={() => handleRemoveExerciseFromSheet(exIdx)}
                      className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg"
                      title="Remover exercício da ficha"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {editingSheet.exercises.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  Nenhum exercício adicionado a esta ficha ainda.
                </div>
              )}
            </div>

            {/* Ações do Modal */}
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingSheet(null)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs transition"
              >
                Salvar Ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
