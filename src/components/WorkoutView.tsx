import React, { useState } from 'react';
import {
  Play,
  Check,
  Plus,
  Trophy,
  Timer,
  Eye,
  Minus,
  RefreshCw,
  Sun,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { WorkoutSheet, ExercisePR, MuscleGroup } from '../types/gym';
import {
  checkPersonalRecord,
  triggerVibration,
} from '../utils/calculations';
import { ExerciseAnimator } from './ExerciseAnimator';
import { ExerciseSwapModal } from './ExerciseSwapModal';
import { useWakeLock } from '../hooks/useWakeLock';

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
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutSheet | null>(
    activeSheet
  );
  const [startTime, setStartTime] = useState<number | null>(null);
  const [prAlert, setPrAlert] = useState<{
    exerciseName: string;
    est1RM: number;
  } | null>(null);
  const [expandedAnimationIdx, setExpandedAnimationIdx] = useState<
    number | null
  >(null);
  const [swapExerciseIdx, setSwapExerciseIdx] = useState<number | null>(null);

  const { isWakeLockEnabled, toggleWakeLock } = useWakeLock(true);

  const handleStartWorkout = (sheet: WorkoutSheet) => {
    triggerVibration(60);
    setCurrentWorkout(JSON.parse(JSON.stringify(sheet)));
    setStartTime(Date.now());
    onSelectSheet(sheet);
  };

  const handleToggleSet = (exerciseIndex: number, setIndex: number) => {
    if (!currentWorkout) return;

    const updated = { ...currentWorkout };
    const targetSet = updated.exercises[exerciseIndex].sets[setIndex];
    const willBeCompleted = !targetSet.completed;
    targetSet.completed = willBeCompleted;

    if (willBeCompleted) {
      triggerVibration([70, 40, 90]);
      const ex = updated.exercises[exerciseIndex];
      const prResult = checkPersonalRecord(
        ex.exerciseId,
        targetSet.weight,
        targetSet.reps,
        prs
      );

      if (prResult.isPR) {
        targetSet.isPR = true;
        triggerVibration([150, 80, 150, 80, 250]);
        setPrAlert({
          exerciseName: ex.exerciseName,
          est1RM: prResult.newMax,
        });

        confetti({
          particleCount: 60,
          spread: 55,
          origin: { y: 0.6 },
        });

        setTimeout(() => setPrAlert(null), 3500);
      }

      onTriggerRestTimer(ex.restTimeSeconds || 60);
    } else {
      triggerVibration(30);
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
    updated.exercises[exerciseIndex].sets[setIndex][field] = Math.max(
      0,
      Math.round(val * 10) / 10
    );
    setCurrentWorkout(updated);
  };

  const handleAddSet = (exerciseIndex: number) => {
    if (!currentWorkout) return;
    triggerVibration(40);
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
    triggerVibration(30);
    const updated = { ...currentWorkout };
    updated.exercises[exerciseIndex].sets.splice(setIndex, 1);
    updated.exercises[exerciseIndex].sets.forEach(
      (s, i) => (s.setNumber = i + 1)
    );
    setCurrentWorkout(updated);
  };

  const handleConfirmSwapExercise = (newExercise: {
    exerciseId: string;
    exerciseName: string;
    targetMuscle: MuscleGroup;
  }) => {
    if (!currentWorkout || swapExerciseIdx === null) return;
    triggerVibration([80, 50, 100]);
    const updated = { ...currentWorkout };
    const oldEx = updated.exercises[swapExerciseIdx];
    updated.exercises[swapExerciseIdx] = {
      ...oldEx,
      exerciseId: newExercise.exerciseId,
      exerciseName: newExercise.exerciseName,
      targetMuscle: newExercise.targetMuscle,
      lastSessionSets: undefined,
    };
    setCurrentWorkout(updated);
    setSwapExerciseIdx(null);
  };

  const handleCompleteWorkout = () => {
    if (!currentWorkout) return;
    triggerVibration([200, 100, 200, 100, 350]);
    const duration = startTime
      ? Math.max(1, Math.round((Date.now() - startTime) / 60000))
      : 50;

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.5 },
    });

    onFinishWorkout(currentWorkout, duration);
    setCurrentWorkout(null);
    setStartTime(null);
  };

  const todayDayOfWeek = new Date().getDay();
  const suggestedTodaySheet =
    sheets.find((s) => s.dayOfWeek === todayDayOfWeek) || sheets[0];

  return (
    <div className="space-y-4">
      {/* Notificação de Recorde */}
      {prAlert && (
        <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-3.5 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500 flex items-center justify-center text-zinc-950 font-bold">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-amber-400 font-bold">
                Novo Recorde Pessoal
              </div>
              <div className="text-sm font-semibold text-white">
                {prAlert.exerciseName} ({prAlert.est1RM} kg 1RM)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TELA DE ESCOLHA DO TREINO */}
      {!currentWorkout ? (
        <div className="space-y-5">
          {suggestedTodaySheet && (
            <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-green-500">
                  Treino de Hoje
                </span>
                <span className="text-xs text-zinc-400">
                  {suggestedTodaySheet.exercises.length} exercícios
                </span>
              </div>

              <h2 className="text-xl font-bold text-white mb-1">
                {suggestedTodaySheet.name}
              </h2>

              <p className="text-xs text-zinc-400 mb-4">
                {suggestedTodaySheet.description}
              </p>

              {/* Lista prévia limpa */}
              <div className="divide-y divide-zinc-800/80 border-t border-b border-zinc-800 mb-4">
                {suggestedTodaySheet.exercises.map((ex, i) => (
                  <div
                    key={i}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ExerciseAnimator
                        exerciseId={ex.exerciseId}
                        targetMuscle={ex.targetMuscle}
                        compact
                      />
                      <div className="truncate">
                        <span className="font-medium text-zinc-200 block truncate">
                          {ex.exerciseName}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {ex.targetMuscle} • Descanso {ex.restTimeSeconds}s
                        </span>
                      </div>
                    </div>
                    <span className="text-zinc-400 font-mono text-xs flex-shrink-0 ml-2">
                      {ex.sets.length}×{ex.sets[0]?.reps || 10}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleStartWorkout(suggestedTodaySheet)}
                className="w-full py-3.5 bg-green-500 hover:bg-green-600 active:scale-[0.99] text-zinc-950 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-zinc-950" />
                Começar Treino
              </button>
            </div>
          )}

          {/* Outras Fichas */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5 px-1">
              Minhas Fichas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {sheets.map((sheet) => (
                <button
                  key={sheet.id}
                  onClick={() => handleStartWorkout(sheet)}
                  className="p-4 bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 rounded-2xl flex items-center justify-between text-left transition active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-zinc-800 text-green-500 font-bold text-sm flex items-center justify-center flex-shrink-0">
                      {sheet.letter}
                    </span>
                    <div className="truncate">
                      <h4 className="text-sm font-semibold text-white truncate">
                        {sheet.name}
                      </h4>
                      <span className="text-xs text-zinc-400">
                        {sheet.exercises.length} exercícios
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-green-500 px-3 py-1.5 bg-zinc-800 rounded-lg flex-shrink-0">
                    Abrir
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* SESSÃO ATIVA (OTIMIZADA PARA CELULAR) */
        <div className="space-y-4">
          {/* Barra superior da sessão + Controle de Tela Sempre Ligada */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-green-500 block">
                  Treino em andamento
                </span>
                <h2 className="text-base font-bold text-white truncate">
                  {currentWorkout.name}
                </h2>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => {
                    if (confirm('Sair sem salvar este treino?')) {
                      setCurrentWorkout(null);
                    }
                  }}
                  className="px-3 py-2 bg-zinc-800 text-zinc-400 hover:text-red-400 text-xs font-medium rounded-xl"
                >
                  Sair
                </button>
                <button
                  onClick={handleCompleteWorkout}
                  className="px-4 py-2 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs active:scale-95 transition"
                >
                  Concluir
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-[11px]">
              <span className="text-zinc-400">
                Toque em <strong>Trocar</strong> se o aparelho estiver ocupado
              </span>
              <button
                type="button"
                onClick={toggleWakeLock}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition ${
                  isWakeLockEnabled
                    ? 'bg-green-500/15 text-green-400 border border-green-500/30'
                    : 'bg-zinc-800 text-zinc-400'
                }`}
                title="Manter a tela do celular sempre ligada durante o treino"
              >
                <Sun className="w-3.5 h-3.5" />
                <span>
                  Tela acesa: {isWakeLockEnabled ? 'Ativa' : 'Desat.'}
                </span>
              </button>
            </div>
          </div>

          {/* Lista de Exercícios */}
          <div className="space-y-3">
            {currentWorkout.exercises.map((exercise, exIndex) => (
              <div
                key={exercise.exerciseId + exIndex}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3"
              >
                {/* Cabeçalho do Exercício */}
                <div className="flex items-center justify-between gap-2">
                  <div
                    onClick={() =>
                      setExpandedAnimationIdx(
                        expandedAnimationIdx === exIndex ? null : exIndex
                      )
                    }
                    className="flex items-center gap-3 min-w-0 cursor-pointer"
                  >
                    <ExerciseAnimator
                      exerciseId={exercise.exerciseId}
                      targetMuscle={exercise.targetMuscle}
                      compact
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {exIndex + 1}. {exercise.exerciseName}
                      </h4>
                      <span className="text-xs text-zinc-400 block mt-0.5">
                        {exercise.targetMuscle} • {exercise.restTimeSeconds}s
                        descanso
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {/* Botão Substituir por Aparelho Ocupado */}
                    <button
                      type="button"
                      onClick={() => setSwapExerciseIdx(exIndex)}
                      className="px-2.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition"
                      title="Aparelho ocupado? Trocar por exercício equivalente"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-green-400" />
                      <span>Trocar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedAnimationIdx(
                          expandedAnimationIdx === exIndex ? null : exIndex
                        )
                      }
                      className={`p-2 rounded-xl text-xs ${
                        expandedAnimationIdx === exIndex
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                      title="Ver animação"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onTriggerRestTimer(exercise.restTimeSeconds)
                      }
                      className="p-2 bg-zinc-800 text-zinc-300 rounded-xl text-xs"
                      title="Cronômetro"
                    >
                      <Timer className="w-4 h-4 text-green-500" />
                    </button>
                  </div>
                </div>

                {/* Animação Expandida */}
                {expandedAnimationIdx === exIndex && (
                  <div className="pt-1">
                    <ExerciseAnimator
                      exerciseId={exercise.exerciseId}
                      targetMuscle={exercise.targetMuscle}
                    />
                  </div>
                )}

                {/* Carga Anterior */}
                {exercise.lastSessionSets &&
                  exercise.lastSessionSets.length > 0 && (
                    <div className="px-3 py-1.5 bg-zinc-950 rounded-lg text-[11px] text-zinc-400 flex items-center justify-between">
                      <span>Última vez:</span>
                      <span className="font-mono text-zinc-300">
                        {exercise.lastSessionSets
                          .map((s) => `${s.weight}kg×${s.reps}`)
                          .join('  ')}
                      </span>
                    </div>
                  )}

                {/* Tabela de Séries Amigável ao Polegar */}
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-1.5 text-[10px] font-semibold uppercase text-zinc-500 px-1">
                    <span className="col-span-2 text-center">Série</span>
                    <span className="col-span-4 text-center">Kg</span>
                    <span className="col-span-4 text-center">Reps</span>
                    <span className="col-span-2 text-center">Feito</span>
                  </div>

                  {exercise.sets.map((set, setIndex) => (
                    <div
                      key={setIndex}
                      className={`grid grid-cols-12 gap-1.5 items-center p-1.5 rounded-xl border transition ${
                        set.completed
                          ? 'bg-green-500/10 border-green-500/30'
                          : 'bg-zinc-950 border-zinc-800/80'
                      }`}
                    >
                      <div className="col-span-2 text-center font-bold text-xs text-zinc-400">
                        {set.setNumber}
                      </div>

                      {/* Peso com botões rápidos ou digitação direta */}
                      <div className="col-span-4 flex items-center bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'weight',
                              set.weight - 2.5
                            )
                          }
                          className="px-2 py-2 text-zinc-400 active:bg-zinc-800"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          inputMode="decimal"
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
                          className="w-full text-center bg-transparent py-1.5 text-sm font-bold text-white focus:outline-none font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'weight',
                              set.weight + 2.5
                            )
                          }
                          className="px-2 py-2 text-zinc-400 active:bg-zinc-800"
                        >
                          +
                        </button>
                      </div>

                      {/* Repetições com + e - */}
                      <div className="col-span-4 flex items-center bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'reps',
                              set.reps - 1
                            )
                          }
                          className="px-2 py-2 text-zinc-400 active:bg-zinc-800"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          inputMode="numeric"
                          value={set.reps}
                          onChange={(e) =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'reps',
                              parseInt(e.target.value, 10) || 0
                            )
                          }
                          className="w-full text-center bg-transparent py-1.5 text-sm font-bold text-white focus:outline-none font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateSetValues(
                              exIndex,
                              setIndex,
                              'reps',
                              set.reps + 1
                            )
                          }
                          className="px-2 py-2 text-zinc-400 active:bg-zinc-800"
                        >
                          +
                        </button>
                      </div>

                      {/* Botão Check Grande */}
                      <div className="col-span-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => handleToggleSet(exIndex, setIndex)}
                          className={`w-10 h-9 rounded-lg flex items-center justify-center transition active:scale-90 ${
                            set.completed
                              ? 'bg-green-500 text-zinc-950 font-bold'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          <Check className="w-5 h-5 stroke-[2.5]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Rodapé do Exercício */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => handleAddSet(exIndex)}
                    className="text-xs text-green-500 font-semibold flex items-center gap-1 py-1 px-2 rounded-lg active:bg-zinc-800"
                  >
                    <Plus className="w-3.5 h-3.5" /> Série
                  </button>

                  {exercise.sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveSet(exIndex, exercise.sets.length - 1)
                      }
                      className="text-xs text-zinc-500 flex items-center gap-1 py-1 px-2 rounded-lg active:bg-zinc-800"
                    >
                      <Minus className="w-3.5 h-3.5" /> Remover
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onOpenLibraryToAdd}
            className="w-full py-3 bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold rounded-2xl text-xs flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-green-500" />
            Incluir outro exercício
          </button>
        </div>
      )}

      {/* Modal de Substituição por Aparelho Ocupado */}
      <ExerciseSwapModal
        isOpen={swapExerciseIdx !== null}
        currentExercise={
          swapExerciseIdx !== null && currentWorkout
            ? currentWorkout.exercises[swapExerciseIdx]
            : null
        }
        onClose={() => setSwapExerciseIdx(null)}
        onConfirmSwap={handleConfirmSwapExercise}
      />
    </div>
  );
};
