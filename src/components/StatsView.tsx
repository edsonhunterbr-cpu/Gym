import React, { useState } from 'react';
import { 
  Trophy, 
  TrendingUp, 
  Flame, 
  Calendar, 
  Award, 
  Scale, 
  ArrowUpRight, 
  Plus, 
  Ruler, 
  Trash2,
  Activity
} from 'lucide-react';
import { ExercisePR, WorkoutLogEntry, UserProfile, BodyMeasurement } from '../types/gym';
import { MuscleMap } from './MuscleMap';

interface StatsViewProps {
  prs: Record<string, ExercisePR>;
  workoutLogs: WorkoutLogEntry[];
  userProfile: UserProfile;
  measurements: BodyMeasurement[];
  onUpdateProfile: (profile: UserProfile) => void;
  onAddMeasurement: (measurement: BodyMeasurement) => void;
  onDeleteMeasurement: (id: string) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  prs,
  workoutLogs,
  userProfile,
  measurements,
  onUpdateProfile,
  onAddMeasurement,
  onDeleteMeasurement,
}) => {
  const [muscleMapMode, setMuscleMapMode] = useState<'volume' | 'recovery' | 'untrained'>('volume');
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);

  // Form de medidas
  const [weightKg, setWeightKg] = useState(userProfile.weightKg.toString());
  const [bodyFat, setBodyFat] = useState('');
  const [waist, setWaist] = useState('');
  const [arms, setArms] = useState('');
  const [chest, setChest] = useState('');
  const [thighs, setThighs] = useState('');

  // Calcula volume semanal por grupo muscular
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
    <div className="space-y-6">
      {/* Cards de Métricas Gerais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Treinos</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{totalWorkouts}</div>
          <span className="text-[11px] text-emerald-400 font-medium mt-1">Sessões registradas</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Volume Total</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {totalVolumeLifted > 1000 ? `${(totalVolumeLifted / 1000).toFixed(1)}t` : `${totalVolumeLifted}kg`}
          </div>
          <span className="text-[11px] text-slate-400 font-medium mt-1">Tonelagem total</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Recordes (PR)</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{prList.length}</div>
          <span className="text-[11px] text-amber-400 font-medium mt-1">Marcas superadas</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Peso Corporal</span>
            <Scale className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-white">{userProfile.weightKg} kg</div>
          <span className="text-[11px] text-slate-400 font-medium mt-1">Meta: {userProfile.targetWeightKg} kg</span>
        </div>
      </div>

      {/* Seção de Avaliação Física & Medidas Corporais */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Ruler className="w-5 h-5 text-emerald-400" />
              Medidas Corporais & Antropometria
            </h3>
            <p className="text-xs text-slate-400">
              Acompanhe sua evolução física real além do peso da balança.
            </p>
          </div>

          <button
            onClick={() => setShowMeasurementModal(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition active:scale-95 shadow-md shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" />
            Nova Medição
          </button>
        </div>

        {/* Tabela de Medidas */}
        {measurements.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Data</th>
                  <th className="py-2.5 px-3">Peso</th>
                  <th className="py-2.5 px-3">Cintura</th>
                  <th className="py-2.5 px-3">Braço</th>
                  <th className="py-2.5 px-3">Tórax</th>
                  <th className="py-2.5 px-3">Coxa</th>
                  <th className="py-2.5 px-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {measurements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3 font-semibold text-white">
                      {new Date(m.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3 px-3 font-mono text-emerald-400 font-bold">{m.weightKg} kg</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{m.waistCm ? `${m.waistCm} cm` : '—'}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{m.armsCm ? `${m.armsCm} cm` : '—'}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{m.chestCm ? `${m.chestCm} cm` : '—'}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{m.thighsCm ? `${m.thighsCm} cm` : '—'}</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onDeleteMeasurement(m.id)}
                        className="text-slate-500 hover:text-red-400 p-1"
                        title="Excluir medição"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs">
            Nenhuma medição registrada ainda. Clique em "Nova Medição" para começar.
          </div>
        )}
      </div>

      {/* Mapa Muscular com Seletor de Modo */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              Balanço Muscular Semanal
            </h3>
            <p className="text-xs text-slate-400">
              Analise a distribuição de estímulo nos grupos musculares.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setMuscleMapMode('volume')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                muscleMapMode === 'volume'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Volume
            </button>
            <button
              onClick={() => setMuscleMapMode('recovery')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                muscleMapMode === 'recovery'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Recuperação
            </button>
            <button
              onClick={() => setMuscleMapMode('untrained')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                muscleMapMode === 'untrained'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Não Treinados
            </button>
          </div>
        </div>

        <MuscleMap activity={muscleVolume as any} mode={muscleMapMode} />
      </div>

      {/* Tabela de Recordes Pessoais (PR) e 1RM Estimado */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Recordes Pessoais & 1RM Estimado</h3>
            <p className="text-[11px] text-slate-400">Calculado automaticamente pelo método científico de Epley</p>
          </div>
        </div>

        {prList.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Exercício</th>
                  <th className="py-2.5 px-3">Carga Máxima</th>
                  <th className="py-2.5 px-3">1RM Estimado</th>
                  <th className="py-2.5 px-3">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {prList.map((pr) => (
                  <tr key={pr.exerciseId} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-3 font-semibold text-white">
                      {pr.exerciseName}
                    </td>
                    <td className="py-3 px-3 font-mono text-emerald-400 font-bold">
                      {pr.maxWeight} kg <span className="text-slate-400 text-[10px]">({pr.repsAtMaxWeight} reps)</span>
                    </td>
                    <td className="py-3 px-3 font-mono text-amber-400 font-bold flex items-center gap-1">
                      {pr.bestEstimated1RM} kg
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </td>
                    <td className="py-3 px-3 text-slate-400">
                      {new Date(pr.date).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs">
            Nenhum recorde registrado ainda.
          </div>
        )}
      </div>

      {/* MODAL NOVA MEDIÇÃO */}
      {showMeasurementModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMeasurement}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Ruler className="w-5 h-5 text-emerald-400" />
                Registrar Novas Medidas
              </h4>
              <button
                type="button"
                onClick={() => setShowMeasurementModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Peso (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">% Gordura (BF)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 14.5"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Cintura (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Ex: 82"
                  value={waist}
                  onChange={(e) => setWaist(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Braço contraído (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Ex: 38"
                  value={arms}
                  onChange={(e) => setArms(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Tórax / Peito (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Ex: 104"
                  value={chest}
                  onChange={(e) => setChest(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Coxa medial (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="Ex: 59"
                  value={thighs}
                  onChange={(e) => setThighs(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowMeasurementModal(false)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs"
              >
                Salvar Avaliação
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
