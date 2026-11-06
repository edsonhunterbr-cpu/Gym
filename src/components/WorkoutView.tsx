import React, { useState } from 'react';
import { 
  Play, 
  Check, 
  Plus, 
  Trash2, 
  Trophy, 
  Timer, 
  Clock,
  Sparkles,
  FileSpreadsheet,
  AlertCircle,
  Eye
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { WorkoutSheet, WorkoutExercise, ExercisePR } from '../types/gym';
import { checkPersonalRecord } from '../utils/calculations';
import { ExerciseAnimator } from './ExerciseAnimator';

interface WorkoutViewProps {
  sheets: WorkoutSheet[];
  activeSheet: WorkoutSheet | null;
  onSelectSheet: (sheet: WorkoutSheet) => void;
  onFinishWorkout: (sheet: WorkoutSheet, durationMinutes: number) => void;
  prs: Record<string, ExercisePR>;
  onTriggerRestTimer: (seconds: number) => void;
  onOpenLibraryToAdd: () => void;
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  sheets,
  activeSheet,
  onSelectSheet,
  onFinishWorkout,
  prs,
  onTriggerRestTimer,
  onOpenLibraryToAdd,
}) => {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutSheet | null>(activeSheet);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedMinutes, setElapsedMinutes] = useState(0);
  const [prAlert, setPrAlert] = useState<{ exerciseName: string; est1RM: number } | null>(null);
  const [expandedAnimationIdx, setExpandedAnimationIdx] = useState<number | null>(null);

  // Iniciar sessão de treino
  const handleStartWorkout = (sheet: WorkoutSheet) => {
    setCurrentWorkout(JSON.parse(JSON.stringify(sheet)));
    setStartTime(Date.now());
    onSelectSheet(sheet);
  };

  // Marcar série como concluída
  const handleToggleSet = (exerciseIndex: number, setIndex: number) => {
    if (!currentWorkout) return;

    const updated = { ...currentWorkout };
    const targetSet = updated.exercises[exerciseIndex].sets[setIndex];
    const willBeCompleted = !targetSet.completed;
    targetSet.completed = willBeCompleted;

    if (willBeCompleted) {
      const ex = updated.exercises[exerciseIndex];
      const prResult = checkPersonalRecord(ex.exerciseId, targetSet.weight, targetSet.reps, prs);

      if (prResult.isPR) {
        targetSet.isPR = true;
        setPrAlert({
          exerciseName: ex.exerciseName,
          est1RM: prResult.newMax,
        });

        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 },
        });

        setTimeout(() => setPrAlert(null), 3500);
      }

      // Dispara o cronômetro de descanso
      onTriggerRestTimer(ex.restTimeSeconds || 60);
    }

    setCurrentWorkout(updated);
  };

  const handleUpdateSetValues = (
    exerciseIndex: number,
    setIndex: number,
    field: 'weight' | 'reps',
    val: number
  ) => {
    if (!currentWorkout) return;
    const updated = { ...currentWorkout };
    updated.exercises[exerciseIndex].sets[setIndex][field] = Math.max(0, val);
    setCurrentWorkout(updated);
  };

  const handleAddSet = (exerciseIndex: number) => {
    if (!currentWorkout) return;
    const updated = { ...currentWorkout };
    const sets = updated.exercises[exerciseIndex].sets;
    const lastSet = sets[sets.length - 1];

    sets.push({
      setNumber: sets.length + 1,
      weight: lastSet ? lastSet.weight : 20,
      reps: lastSet ? lastSet.reps : 10,
      completed: false,
    });
    setCurrentWorkout(updated);
  };

  const handleRemoveSet = (exerciseIndex: number, setIndex: number) => {
    if (!currentWorkout) return;
    const updated = { ...currentWorkout };
    updated.exercises[exerciseIndex].sets.splice(setIndex, 1);
    updated.exercises[exerciseIndex].sets.forEach((s, i) => (s.setNumber = i + 1));
    setCurrentWorkout(updated);
  };

  const handleCompleteWorkout = () => {
    if (!currentWorkout) return;
    const duration = startTime ? Math.max(1, Math.round((Date.now() - startTime) / 60000)) : 50;

    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
    });

    onFinishWorkout(currentWorkout, duration);
    setCurrentWorkout(null);
    setStartTime(null);
  };

  // Dia da semana de hoje
  const todayDayOfWeek = new Date().getDay();
  const suggestedTodaySheet = sheets.find(s => s.dayOfWeek === todayDayOfWeek) || sheets[0];

  return (
    <div className="space-y-6">
      {/* Alerta de Recorde Batido */}
      {prAlert && (
        <div className="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-4 flex items-center justify-between text-white animate-in zoom-in-95 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                Novo Recorde Pessoal Registrado!
              </div>
              <div className="text-sm font-semibold text-white">
                {prAlert.exerciseName} — 1RM Estimado: {prAlert.est1RM} kg
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SE NÃO HÁ TREINO ATIVO: SELETOR DE FICHA DO DIA */}
      {!currentWorkout ? (
        <div className="space-y-5">
          {/* Card Principal: Treino Sugerido para Hoje */}
          {suggestedTodaySheet && (
            <div className="p-6 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-emerald-500/30 rounded-3xl relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  Programado para Hoje
                </span>
                <span className="text-xs text-slate-400">
                  {suggestedTodaySheet.exercises.length} exercícios
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-3xl font-black text-white">{suggestedTodaySheet.name}</span>
              </div>

              <p className="text-xs text-slate-300 max-w-xl mb-4 leading-relaxed">
                {suggestedTodaySheet.description}
              </p>

              {/* Prévia dos Exercícios */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
                {suggestedTodaySheet.exercises.map((ex, i) => (
                  <div
                    key={i}
                    className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 text-xs flex items-center justify-between"
                  >
                    <span className="font-semibold text-slate-200 truncate">{ex.exerciseName}</span>
                    <span className="text-slate-400 font-mono text-[11px] flex-shrink-0 ml-2">
                      {ex.sets.length} séries
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleStartWorkout(suggestedTodaySheet)}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-slate-950 font-black rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                Iniciar Treino de Hoje
              </button>
            </div>
          )}

          {/* Outras Fichas Disponíveis */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
              Ou escolha outra Ficha
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sheets.map((sheet) => (
                <div
                  key={sheet.id}
                  className="p-4 bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl flex flex-col justify-between"
                >
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 text-emerald-400 font-bold text-xs flex items-center justify-center">
                        {sheet.letter}
                      </span>
                      <h4 className="text-sm font-bold text-white truncate">{sheet.name}</h4>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {sheet.exercises.length} exercícios
                    </span>
                  </div>

                  <button
                    onClick={() => handleStartWorkout(sheet)}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition"
                  >
                    Selecionar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* SESSÃO DE TREINO EM ANDAMENTO */
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Header da Sessão */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xl flex items-center justify-center">
                {currentWorkout.letter}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Sessão em Andamento
                  </span>
                </div>
                <h2 className="text-xl font-black text-white">{currentWorkout.name}</h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onOpenLibraryToAdd}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-xl transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                Adicionar Exercício
              </button>
              <button
                onClick={() => {
                  if (confirm('Deseja descartar este treino?')) {
                    setCurrentWorkout(null);
                  }
                }}
                className="px-3 py-2 bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 text-xs rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleCompleteWorkout}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs transition active:scale-95 shadow-md shadow-emerald-500/20"
              >
                Finalizar Treino
              </button>
            </div>
          </div>

          {/* Exercícios e Séries */}
          <div className="space-y-4">
            {currentWorkout.exercises.map((exercise, exIndex) => (
              <div
                key={exercise.exerciseId + exIndex}
                className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      onClick={() =>
                        setExpandedAnimationIdx(expandedAnimationIdx === exIndex ? null : exIndex)
                      }
                      className="cursor-pointer hover:scale-105 transition relative group"
                      title="Toque para ampliar a animação biomecânica"
                    >
                      <ExerciseAnimator
                        exerciseId={exercise.exerciseId}
                        targetMuscle={exercise.targetMuscle}
                        compact
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-slate-800 text-emerald-400 flex items-center justify-center font-bold text-[10px] border border-slate-700">
                          {exIndex + 1}
                        </span>
                        <h4 className="text-base font-bold text-white">
                          {exercise.exerciseName}
                        </h4>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {exercise.targetMuscle} • Descanso: {exercise.restTimeSeconds}s
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        setExpandedAnimationIdx(expandedAnimationIdx === exIndex ? null : exIndex)
                      }
                      className={`p-2 rounded-xl text-xs flex items-center gap-1 transition ${
                        expandedAnimationIdx === exIndex
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                      title="Ver execução animada"
                    >
                      <Eye className="w-4 h-4 text-emerald-400" />
                      <span className="hidden sm:inline">Execução</span>
                    </button>

                    <button
                      onClick={() => onTriggerRestTimer(exercise.restTimeSeconds)}
                      className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs flex items-center gap-1.5 transition"
                      title="Disparar Descanso"
                    >
                      <Timer className="w-4 h-4 text-emerald-400" />
                      <span className="hidden sm:inline">Cronômetro</span>
                    </button>
                  </div>
                </div>

                {/* Painel Expansível da Animação do Exercício */}
                {expandedAnimationIdx === exIndex && (
                  <div className="pt-2 animate-in fade-in duration-200">
                    <ExerciseAnimator
                      exerciseId={exercise.exerciseId}
                      targetMuscle={exercise.targetMuscle}
                    />
                  </div>
                )}

                {/* Cargas Anteriores */}
                {exercise.lastSessionSets && exercise.lastSessionSets.length > 0 && (
                  <div className="px-3 py-1.5 bg-slate-950/80 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
                    <span className="text-emerald-400 font-semibold">Cargas da última sessão:</span>
                    <span className="font-mono">
                      {exercise.lastSessionSets.map((s) => `${s.weight}kg × ${s.reps}`).join(' | ')}
                    </span>
                  </div>
                )}

                {/* Grade das Séries */}
                <div className="space-y-2 mt-2">
                  <div className="grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">
                    <span className="col-span-2 text-center">Série</span>
                    <span className="col-span-4 text-center">Carga (kg)</span>
                    <span className="col-span-4 text-center">Reps</span>
                    <span className="col-span-2 text-center">Status</span>
                  </div>

                  {exercise.sets.map((set, setIndex) => (
                    <div
                      key={setIndex}
                      className={`grid grid-cols-12 gap-2 items-center p-2 rounded-xl border transition ${
                        set.completed
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : 'bg-slate-800/50 border-slate-800'
                      }`}
                    >
                      <div className="col-span-2 text-center font-bold text-xs text-slate-300">
                        {set.setNumber}
                      </div>

                      <div className="col-span-4">
                        <input
                          type="number"
                          step="0.5"
                          value={set.weight}
                          onChange={(e) =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'weight',
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full text-center bg-slate-900 border border-slate-700 rounded-lg py-1.5 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                        />
                      </div>

                      <div className="col-span-4">
                        <input
                          type="number"
                          value={set.reps}
                          onChange={(e) =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'reps',
                              parseInt(e.target.value, 10) || 0
                            )
                          }
                          className="w-full text-center bg-slate-900 border border-slate-700 rounded-lg py-1.5 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                        />
                      </div>

                      <div className="col-span-2 flex items-center justify-center">
                        <button
                          onClick={() => handleToggleSet(exIndex, setIndex)}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition active:scale-90 ${
                            set.completed
                              ? 'bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-500/30'
                              : 'bg-slate-700 hover:bg-slate-600 text-slate-400'
                          }`}
                        >
                          <Check className="w-5 h-5 stroke-[3]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Adicionar Série */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => handleAddSet(exIndex)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 py-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar Série
                  </button>
                  {exercise.sets.length > 1 && (
                    <button
                      onClick={() => handleRemoveSet(exIndex, exercise.sets.length - 1)}
                      className="text-xs text-slate-400 hover:text-red-400 flex items-center gap-1 py-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remover Série
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
