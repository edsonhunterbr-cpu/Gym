import React, { useState } from 'react';
import { 
  Plus, 
  Trash2,
  ArrowUpRight
} from 'lucide-react';
import { ExercisePR, WorkoutLogEntry, UserProfile, BodyMeasurement, WorkoutSheet } from '../types/gym';
import { MuscleMap } from './MuscleMap';
import { ExerciseEvolutionChart } from './ExerciseEvolutionChart';

interface StatsViewProps {
  prs: Record<string, ExercisePR>;
  workoutLogs: WorkoutLogEntry[];
  sheets?: WorkoutSheet[];
  userProfile: UserProfile;
  measurements: BodyMeasurement[];
  onUpdateProfile: (profile: UserProfile) => void;
  onAddMeasurement: (measurement: BodyMeasurement) => void;
  onDeleteMeasurement: (id: string) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  prs,
  workoutLogs,
  sheets = [],
  userProfile,
  measurements,
  onUpdateProfile,
  onAddMeasurement,
  onDeleteMeasurement,
}) => {
  const [muscleMapMode, setMuscleMapMode] = useState<'volume' | 'recovery' | 'untrained'>('volume');
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);

  const [weightKg, setWeightKg] = useState(userProfile.weightKg.toString());
  const [bodyFat, setBodyFat] = useState('');
  const [waist, setWaist] = useState('');
  const [arms, setArms] = useState('');
  const [chest, setChest] = useState('');
  const [thighs, setThighs] = useState('');

  const muscleVolume: Record<string, number> = {
    Peito: 0,
    Costas: 0,
    Quadríceps: 0,
    Posterior: 0,
    Glúteos: 0,
    Ombros: 0,
    Bíceps: 0,
    Tríceps: 0,
    Abdômen: 0,
    Panturrilha: 0,
  };

  workoutLogs.forEach((log) => {
    log.exercises.forEach((ex) => {
      const completedSets = ex.sets.filter((s) => s.completed).length;
      if (muscleVolume[ex.targetMuscle] !== undefined) {
        muscleVolume[ex.targetMuscle] += completedSets;
      }
    });
  });

  const prList = Object.values(prs).sort((a, b) => b.bestEstimated1RM - a.bestEstimated1RM);
  const totalWorkouts = workoutLogs.length;
  const totalVolumeLifted = workoutLogs.reduce((acc, curr) => acc + curr.totalVolumeKg, 0);

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightKg);
    if (!w || isNaN(w)) return;

    const newM: BodyMeasurement = {
      id: `m-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      weightKg: w,
      bodyFatPercent: bodyFat ? parseFloat(bodyFat) : undefined,
      waistCm: waist ? parseFloat(waist) : undefined,
      armsCm: arms ? parseFloat(arms) : undefined,
      chestCm: chest ? parseFloat(chest) : undefined,
      thighsCm: thighs ? parseFloat(thighs) : undefined,
    };

    onAddMeasurement(newM);
    onUpdateProfile({ ...userProfile, weightKg: w });
    setShowMeasurementModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Resumo Rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5">
          <span className="text-[11px] text-zinc-400 block">Treinos Feitos</span>
          <div className="text-xl font-bold text-white mt-0.5">{totalWorkouts}</div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5">
          <span className="text-[11px] text-zinc-400 block">Carga Total</span>
          <div className="text-xl font-bold text-white mt-0.5">
            {totalVolumeLifted > 1000 ? `${(totalVolumeLifted / 1000).toFixed(1)}t` : `${totalVolumeLifted}kg`}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5">
          <span className="text-[11px] text-zinc-400 block">Recordes</span>
          <div className="text-xl font-bold text-green-500 mt-0.5">{prList.length}</div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5">
          <span className="text-[11px] text-zinc-400 block">Peso Atual</span>
          <div className="text-xl font-bold text-white mt-0.5">{userProfile.weightKg} kg</div>
        </div>
      </div>

      {/* Gráfico de Evolução de Carga por Exercício */}
      <ExerciseEvolutionChart
        workoutLogs={workoutLogs}
        sheets={sheets}
        prs={prs}
      />

      {/* Medidas Corporais */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Minhas Medidas</h3>
            <p className="text-xs text-zinc-400">Peso, braço, cintura, peito e coxa</p>
          </div>

          <button
            onClick={() => setShowMeasurementModal(true)}
            className="px-3 py-1.5 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Anotar
          </button>
        </div>

        {measurements.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 text-[11px]">
                  <th className="py-2 pr-2">Data</th>
                  <th className="py-2 px-2">Peso</th>
                  <th className="py-2 px-2">Braço</th>
                  <th className="py-2 px-2">Cintura</th>
                  <th className="py-2 px-2">Peito</th>
                  <th className="py-2 pl-2 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {measurements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-2 text-zinc-300">
                      {new Date(m.date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-2 font-mono text-green-500 font-bold">{m.weightKg}kg</td>
                    <td className="py-2.5 px-2 font-mono text-zinc-300">{m.armsCm ? `${m.armsCm}cm` : '-'}</td>
                    <td className="py-2.5 px-2 font-mono text-zinc-300">{m.waistCm ? `${m.waistCm}cm` : '-'}</td>
                    <td className="py-2.5 px-2 font-mono text-zinc-300">{m.chestCm ? `${m.chestCm}cm` : '-'}</td>
                    <td className="py-2.5 pl-2 text-right">
                      <button
                        onClick={() => onDeleteMeasurement(m.id)}
                        className="text-zinc-500 hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-6 text-center text-zinc-500 text-xs">
            Nenhuma medida anotada ainda.
          </div>
        )}
      </div>

      {/* Mapa Muscular */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white">Músculos Trabalhados</h3>

          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-[11px]">
            <button
              onClick={() => setMuscleMapMode('volume')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                muscleMapMode === 'volume' ? 'bg-green-500 text-zinc-950 font-bold' : 'text-zinc-400'
              }`}
            >
              Volume
            </button>
            <button
              onClick={() => setMuscleMapMode('recovery')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                muscleMapMode === 'recovery' ? 'bg-green-500 text-zinc-950 font-bold' : 'text-zinc-400'
              }`}
            >
              Descanso
            </button>
          </div>
        </div>

        <MuscleMap activity={muscleVolume as any} mode={muscleMapMode} />
      </div>

      {/* Recordes */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-white">Meus Recordes de Carga</h3>

        {prList.length > 0 ? (
          <div className="divide-y divide-zinc-800/70">
            {prList.map((pr) => (
              <div key={pr.exerciseId} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white block">{pr.exerciseName}</span>
                  <span className="text-[11px] text-zinc-500">
                    {new Date(pr.date).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-mono text-green-500 font-bold block">
                    {pr.maxWeight} kg ({pr.repsAtMaxWeight} reps)
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400 flex items-center justify-end gap-0.5">
                    1RM: {pr.bestEstimated1RM} kg <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-zinc-500 text-xs">
            Nenhum recorde registrado.
          </div>
        )}
      </div>

      {/* Modal Anotar Medidas */}
      {showMeasurementModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveMeasurement}
            className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h4 className="text-base font-bold text-white">Anotar Medidas</h4>
              <button
                type="button"
                onClick={() => setShowMeasurementModal(false)}
                className="text-zinc-400 p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Peso (kg) *</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">% Gordura</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Braço (cm)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={arms}
                  onChange={(e) => setArms(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Cintura (cm)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Peito (cm)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={chest}
                  onChange={(e) => setChest(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Coxa (cm)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={thighs}
                  onChange={(e) => setThighs(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setShowMeasurementModal(false)}
                className="px-4 py-2 text-xs text-zinc-400"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs"
              >
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
