import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Calendar as CalendarIcon,
  FileSpreadsheet,
  BarChart2,
  BookOpen,
  Download,
  Upload,
  Layers,
  MessageSquare,
  User,
  LogOut,
} from 'lucide-react';
import {
  WorkoutSheet,
  WorkoutLogEntry,
  ExercisePR,
  UserProfile,
  Exercise,
  BodyMeasurement,
} from './types/gym';
import { TrainingSplitType } from './types/splits';
import { WeekSchedulePlan, DEFAULT_WEEK_SCHEDULE } from './types/schedule';
import { INITIAL_SHEETS, INITIAL_EXERCISES } from './data/initialData';
import { WorkoutView } from './components/WorkoutView';
import { SheetManager } from './components/SheetManager';
import { CalendarView } from './components/CalendarView';
import { StatsView } from './components/StatsView';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { RestTimer } from './components/RestTimer';
import { PwaInstallPrompt } from './components/PwaInstallPrompt';
import { SplitSelectorModal } from './components/SplitSelectorModal';
import { WhatsAppModal } from './components/WhatsAppModal';
import { RealDataModal } from './components/RealDataModal';
import { AuthScreen } from './components/AuthScreen';
import {
  AuthUser,
  getCurrentSessionUser,
  setCurrentSessionUser,
  logoutUser,
  getUserStorageKey,
} from './services/authService';
import { WhatsAppConfig } from './utils/whatsapp';
import { calculate1RM } from './utils/calculations';

type NavigationTab = 'workout' | 'sheets' | 'calendar' | 'stats' | 'exercises';

function readUserStorage<T>(
  userId: string,
  key: string,
  legacyKey: string,
  fallback: T
): T {
  try {
    const userRaw = localStorage.getItem(getUserStorageKey(userId, key));
    if (userRaw) return JSON.parse(userRaw) as T;

    const legacyRaw = localStorage.getItem(legacyKey);
    if (legacyRaw) return JSON.parse(legacyRaw) as T;
  } catch {
    // Ignora erro de parse
  }
  return fallback;
}

export function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    getCurrentSessionUser()
  );

  const activeUserId = currentUser?.id || 'default';

  const [activeTab, setActiveTab] = useState<NavigationTab>('workout');

  const [currentSplit, setCurrentSplit] = useState<TrainingSplitType>('ABCD');
  const [sheets, setSheets] = useState<WorkoutSheet[]>(INITIAL_SHEETS);
  const [weekSchedule, setWeekSchedule] = useState<WeekSchedulePlan>(
    DEFAULT_WEEK_SCHEDULE
  );
  const [whatsAppConfig, setWhatsAppConfig] = useState<WhatsAppConfig>({
    phoneNumber: '',
    scheduledHour: 7,
    scheduledMinute: 0,
    autoSendEnabled: true,
  });
  const [exercises] = useState<Exercise[]>(INITIAL_EXERCISES);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogEntry[]>([]);
  const [prs, setPrs] = useState<Record<string, ExercisePR>>({});
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: currentUser?.name || 'Atleta',
    weightKg: currentUser?.weightKg || 75,
    targetWeightKg: currentUser?.targetWeightKg || 80,
    heightCm: currentUser?.heightCm || 175,
    goal: currentUser?.goal || 'Hipertrofia',
  });

  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [isRealDataModalOpen, setIsRealDataModalOpen] = useState(false);

  const [timerSeconds, setTimerSeconds] = useState(60);
  const [isTimerOpen, setIsTimerOpen] = useState(false);

  // Carrega os dados isolados do usuário sempre que o usuário logado mudar
  useEffect(() => {
    if (!currentUser) return;
    const uid = currentUser.id;

    const savedSplit = localStorage.getItem(getUserStorageKey(uid, 'split'));
    setCurrentSplit((savedSplit as TrainingSplitType) || 'ABCD');

    setSheets(readUserStorage(uid, 'sheets', 'gym_pro_sheets', INITIAL_SHEETS));
    setWeekSchedule(
      readUserStorage(
        uid,
        'week_schedule',
        'gym_pro_week_schedule',
        DEFAULT_WEEK_SCHEDULE
      )
    );
    setWorkoutLogs(readUserStorage(uid, 'logs', 'gym_pro_logs', []));
    setPrs(readUserStorage(uid, 'prs', 'gym_pro_prs', {}));
    setMeasurements(
      readUserStorage(uid, 'measurements', 'gym_pro_measurements', [])
    );

    const savedWa = readUserStorage<WhatsAppConfig | null>(
      uid,
      'whatsapp',
      'gym_pro_whatsapp',
      null
    );
    setWhatsAppConfig(
      savedWa || {
        phoneNumber: currentUser.whatsapp || '',
        scheduledHour: 7,
        scheduledMinute: 0,
        autoSendEnabled: true,
      }
    );

    const savedProfile = readUserStorage<UserProfile | null>(
      uid,
      'profile',
      'gym_pro_profile',
      null
    );
    setUserProfile(
      savedProfile || {
        name: currentUser.name,
        weightKg: currentUser.weightKg,
        targetWeightKg: currentUser.targetWeightKg,
        heightCm: currentUser.heightCm,
        goal: currentUser.goal,
      }
    );
  }, [currentUser]);

  // Persistência isolada por usuário
  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'split'),
      currentSplit
    );
  }, [currentSplit, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'sheets'),
      JSON.stringify(sheets)
    );
  }, [sheets, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'week_schedule'),
      JSON.stringify(weekSchedule)
    );
  }, [weekSchedule, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'logs'),
      JSON.stringify(workoutLogs)
    );
  }, [workoutLogs, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'prs'),
      JSON.stringify(prs)
    );
  }, [prs, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'measurements'),
      JSON.stringify(measurements)
    );
  }, [measurements, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'profile'),
      JSON.stringify(userProfile)
    );
  }, [userProfile, activeUserId, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(
      getUserStorageKey(activeUserId, 'whatsapp'),
      JSON.stringify(whatsAppConfig)
    );
  }, [whatsAppConfig, activeUserId, currentUser]);

  const handleUpdateUserProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    if (currentUser) {
      const updatedUser: AuthUser = {
        ...currentUser,
        name: newProfile.name,
        weightKg: newProfile.weightKg,
        targetWeightKg: newProfile.targetWeightKg,
        heightCm: newProfile.heightCm,
        goal: newProfile.goal,
      };
      setCurrentUser(updatedUser);
      setCurrentSessionUser(updatedUser);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setActiveTab('workout');
  };

  if (!currentUser) {
    return <AuthScreen onAuthenticated={(user) => setCurrentUser(user)} />;
  }

  const handleApplySplit = (
    newSplit: TrainingSplitType,
    newSheets: WorkoutSheet[]
  ) => {
    setCurrentSplit(newSplit);
    setSheets(newSheets);
  };

  const handleFinishWorkout = (
    completedSheet: WorkoutSheet,
    durationMinutes: number
  ) => {
    let sessionTotalVolume = 0;
    const newPrs = { ...prs };

    const loggedExercises = completedSheet.exercises.map((ex) => {
      const setsData = ex.sets.map((s) => {
        if (s.completed) {
          sessionTotalVolume += s.weight * s.reps;
          const est1RM = calculate1RM(s.weight, s.reps);
          const currentPR = newPrs[ex.exerciseId];

          if (!currentPR || est1RM > currentPR.bestEstimated1RM) {
            newPrs[ex.exerciseId] = {
              exerciseId: ex.exerciseId,
              exerciseName: ex.exerciseName,
              maxWeight: Math.max(s.weight, currentPR?.maxWeight || 0),
              bestEstimated1RM: est1RM,
              repsAtMaxWeight: s.reps,
              date: new Date().toISOString(),
            };
          }
        }
        return {
          weight: s.weight,
          reps: s.reps,
          completed: s.completed,
          isPR: s.isPR,
        };
      });

      return {
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        targetMuscle: ex.targetMuscle,
        sets: setsData,
      };
    });

    const nowIso = new Date().toISOString();
    const newLog: WorkoutLogEntry = {
      id: `log-${Date.now()}`,
      sheetId: completedSheet.id,
      sheetName: completedSheet.name,
      letter: completedSheet.letter,
      date: nowIso.slice(0, 10),
      startedAt: nowIso,
      endedAt: nowIso,
      durationMinutes,
      totalVolumeKg: sessionTotalVolume,
      exercises: loggedExercises,
    };

    const updatedSheets = sheets.map((s) => {
      if (s.id === completedSheet.id) {
        return {
          ...s,
          exercises: completedSheet.exercises.map((ex) => ({
            ...ex,
            lastSessionSets: ex.sets
              .filter((st) => st.completed)
              .map((st) => ({ weight: st.weight, reps: st.reps })),
            sets: ex.sets.map((st) => ({ ...st, completed: false })),
          })),
        };
      }
      return s;
    });

    setSheets(updatedSheets);
    setWorkoutLogs((prev) => [newLog, ...prev]);
    setPrs(newPrs);

    alert(
      `Treino salvo! Volume: ${sessionTotalVolume} kg (${durationMinutes} min).`
    );
  };

  const handleSaveSheet = (sheetToSave: WorkoutSheet) => {
    const exists = sheets.some((s) => s.id === sheetToSave.id);
    if (exists) {
      setSheets(sheets.map((s) => (s.id === sheetToSave.id ? sheetToSave : s)));
    } else {
      setSheets([...sheets, sheetToSave]);
    }
  };

  const handleDeleteSheet = (sheetId: string) => {
    setSheets(sheets.filter((s) => s.id !== sheetId));
  };

  const handleExportData = () => {
    const data = {
      currentSplit,
      sheets,
      exercises,
      workoutLogs,
      prs,
      measurements,
      userProfile,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `treino-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.currentSplit) setCurrentSplit(parsed.currentSplit);
        if (parsed.sheets) setSheets(parsed.sheets);
        if (parsed.workoutLogs) setWorkoutLogs(parsed.workoutLogs);
        if (parsed.prs) setPrs(parsed.prs);
        if (parsed.measurements) setMeasurements(parsed.measurements);
        if (parsed.userProfile) handleUpdateUserProfile(parsed.userProfile);
        alert('Dados restaurados!');
      } catch {
        alert('Arquivo inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between pb-20">
      {/* Header Limpo para Celular */}
      <header className="sticky top-0 z-40 bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setIsRealDataModalOpen(true)}
              className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-green-500 font-bold text-xs shrink-0"
              title="Minha Conta"
            >
              <User className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRealDataModalOpen(true)}
                  className="text-sm font-bold text-white flex items-center gap-1.5 truncate"
                >
                  <span className="truncate">
                    {userProfile.name || 'Meu Treino'}
                  </span>
                  <span className="text-xs text-zinc-400 font-normal shrink-0">
                    • {userProfile.weightKg}kg
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-zinc-500 capitalize">
                {new Date().toLocaleDateString('pt-BR', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsSplitModalOpen(true)}
              className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 rounded-lg flex items-center gap-1"
            >
              <Layers className="w-3.5 h-3.5 text-green-500" />
              <span>{currentSplit}</span>
            </button>

            <button
              onClick={() => setIsWhatsAppModalOpen(true)}
              className="p-2 bg-zinc-900 border border-zinc-800 text-green-500 rounded-lg"
              title="Enviar treino no WhatsApp"
            >
              <MessageSquare className="w-4 h-4" />
            </button>

            <button
              onClick={handleExportData}
              title="Salvar Backup"
              className="p-2 text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg"
            >
              <Download className="w-4 h-4" />
            </button>

            <label
              title="Importar Backup"
              className="p-2 text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="hidden"
              />
            </label>

            <button
              onClick={handleLogout}
              title="Sair da Conta"
              className="p-2 text-zinc-400 hover:text-red-400 bg-zinc-900 border border-zinc-800 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Centralizado estilo App Mobile */}
      <main className="max-w-xl w-full mx-auto p-3.5 sm:p-4 flex-1">
        <PwaInstallPrompt />
        {activeTab === 'workout' && (
          <WorkoutView
            sheets={sheets}
            activeSheet={null}
            onSelectSheet={() => {}}
            onFinishWorkout={handleFinishWorkout}
            prs={prs}
            onTriggerRestTimer={(sec) => {
              setTimerSeconds(sec);
              setIsTimerOpen(true);
            }}
            onOpenLibraryToAdd={() => setActiveTab('exercises')}
          />
        )}

        {activeTab === 'sheets' && (
          <SheetManager
            sheets={sheets}
            exercises={exercises}
            currentSplit={currentSplit}
            onSaveSheet={handleSaveSheet}
            onDeleteSheet={handleDeleteSheet}
            onStartSheet={() => setActiveTab('workout')}
            onApplySplit={handleApplySplit}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            workoutLogs={workoutLogs}
            sheets={sheets}
            weekSchedule={weekSchedule}
            onUpdateWeekSchedule={setWeekSchedule}
            onSelectDate={() => {}}
            onStartSheetFromCalendar={() => setActiveTab('workout')}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            prs={prs}
            workoutLogs={workoutLogs}
            userProfile={userProfile}
            measurements={measurements}
            onUpdateProfile={handleUpdateUserProfile}
            onAddMeasurement={(m) => setMeasurements([m, ...measurements])}
            onDeleteMeasurement={(id) =>
              setMeasurements(measurements.filter((m) => m.id !== id))
            }
          />
        )}

        {activeTab === 'exercises' && <ExerciseLibrary exercises={exercises} />}
      </main>

      {/* Modais */}
      <RealDataModal
        isOpen={isRealDataModalOpen}
        onClose={() => setIsRealDataModalOpen(false)}
        userProfile={userProfile}
        userEmail={currentUser.email}
        onSaveProfile={handleUpdateUserProfile}
        onClearDemoData={() => {
          setWorkoutLogs([]);
          setPrs({});
          setMeasurements([]);
        }}
        onLogout={handleLogout}
      />

      <WhatsAppModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        todaySheet={
          sheets.find((s) => s.dayOfWeek === new Date().getDay()) ||
          sheets[0] ||
          null
        }
        config={whatsAppConfig}
        onSaveConfig={setWhatsAppConfig}
      />

      <SplitSelectorModal
        isOpen={isSplitModalOpen}
        onClose={() => setIsSplitModalOpen(false)}
        currentSplit={currentSplit}
        onApplySplit={handleApplySplit}
      />

      <RestTimer
        initialSeconds={timerSeconds}
        isOpen={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
      />

      {/* Navegação Inferior Sólida e Limpa para Celular */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#09090b]/95 backdrop-blur-md border-t border-zinc-800/80 px-2 py-1.5">
        <div className="max-w-xl mx-auto grid grid-cols-5 gap-1">
          <button
            onClick={() => setActiveTab('workout')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'workout'
                ? 'text-green-500 font-semibold'
                : 'text-zinc-500'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Treinar</span>
          </button>

          <button
            onClick={() => setActiveTab('sheets')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'sheets'
                ? 'text-green-500 font-semibold'
                : 'text-zinc-500'
            }`}
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Fichas</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'calendar'
                ? 'text-green-500 font-semibold'
                : 'text-zinc-500'
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Agenda</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'stats'
                ? 'text-green-500 font-semibold'
                : 'text-zinc-500'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Medidas</span>
          </button>

          <button
            onClick={() => setActiveTab('exercises')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
              activeTab === 'exercises'
                ? 'text-green-500 font-semibold'
                : 'text-zinc-500'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Exercícios</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
