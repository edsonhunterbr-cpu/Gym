import React, { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Calendar as CalendarIcon, 
  FileSpreadsheet, 
  BarChart2, 
  BookOpen, 
  Download, 
  Upload, 
  Activity,
  Layers,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { 
  WorkoutSheet, 
  WorkoutLogEntry, 
  ExercisePR, 
  UserProfile, 
  Exercise, 
  BodyMeasurement 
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
import { SplitSelectorModal } from './components/SplitSelectorModal';
import { WhatsAppModal } from './components/WhatsAppModal';
import { RealDataModal } from './components/RealDataModal';
import { WhatsAppConfig } from './utils/whatsapp';
import { calculate1RM } from './utils/calculations';

type NavigationTab = 'workout' | 'sheets' | 'calendar' | 'stats' | 'exercises';

export function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('workout');

  // Metodologia Selecionada (ABC, ABA_BAB, UPPER_LOWER, etc)
  const [currentSplit, setCurrentSplit] = useState<TrainingSplitType>(() => {
    const saved = localStorage.getItem('gym_pro_split');
    return (saved as TrainingSplitType) || 'ABCD';
  });

  // Fichas de Treino (Divisão A, B, C, D...)
  const [sheets, setSheets] = useState<WorkoutSheet[]>(() => {
    const saved = localStorage.getItem('gym_pro_sheets');
    return saved ? JSON.parse(saved) : INITIAL_SHEETS;
  });

  // Planejamento semanal (Dias de treino vs descanso)
  const [weekSchedule, setWeekSchedule] = useState<WeekSchedulePlan>(() => {
    const saved = localStorage.getItem('gym_pro_week_schedule');
    return saved ? JSON.parse(saved) : DEFAULT_WEEK_SCHEDULE;
  });

  // Modal rápido de escolha de metodologia
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [isRealDataModalOpen, setIsRealDataModalOpen] = useState(false);

  // Configuração de WhatsApp
  const [whatsAppConfig, setWhatsAppConfig] = useState<WhatsAppConfig>(() => {
    const saved = localStorage.getItem('gym_pro_whatsapp');
    return saved ? JSON.parse(saved) : {
      phoneNumber: '31972242378',
      scheduledHour: 7,
      scheduledMinute: 0,
      autoSendEnabled: true,
    };
  });

  // Biblioteca de Exercícios
  const [exercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem('gym_pro_exercises');
    return saved ? JSON.parse(saved) : INITIAL_EXERCISES;
  });

  // Histórico de Treinos
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogEntry[]>(() => {
    const saved = localStorage.getItem('gym_pro_logs');
    return saved ? JSON.parse(saved) : [
      {
        id: 'log-demo-1',
        sheetId: 'sheet-a',
        sheetName: 'Ficha A — Peitoral & Tríceps',
        letter: 'A',
        date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
        startedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        endedAt: new Date(Date.now() - 86400000 * 2 + 3600000).toISOString(),
        durationMinutes: 55,
        totalVolumeKg: 4950,
        exercises: [
          {
            exerciseId: 'supino-reto-barra',
            exerciseName: 'Supino Reto com Barra',
            targetMuscle: 'Peito',
            sets: [
              { weight: 80, reps: 10, completed: true },
              { weight: 85, reps: 8, completed: true },
              { weight: 87.5, reps: 6, completed: true },
            ]
          }
        ]
      }
    ];
  });

  // Recordes Pessoais
  const [prs, setPrs] = useState<Record<string, ExercisePR>>(() => {
    const saved = localStorage.getItem('gym_pro_prs');
    return saved ? JSON.parse(saved) : {
      'supino-reto-barra': {
        exerciseId: 'supino-reto-barra',
        exerciseName: 'Supino Reto com Barra',
        maxWeight: 87.5,
        bestEstimated1RM: 105,
        repsAtMaxWeight: 6,
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      'agachamento-livre': {
        exerciseId: 'agachamento-livre',
        exerciseName: 'Agachamento Livre com Barra',
        maxWeight: 100,
        bestEstimated1RM: 116.7,
        repsAtMaxWeight: 5,
        date: new Date(Date.now() - 86400000 * 4).toISOString(),
      }
    };
  });

  // Medidas Corporais
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>(() => {
    const saved = localStorage.getItem('gym_pro_measurements');
    return saved ? JSON.parse(saved) : [
      {
        id: 'm-1',
        date: new Date(Date.now() - 86400000 * 14).toISOString().slice(0, 10),
        weightKg: 79.5,
        bodyFatPercent: 15.2,
        waistCm: 84,
        armsCm: 37.5,
        chestCm: 102,
        thighsCm: 58.5,
      },
      {
        id: 'm-2',
        date: new Date().toISOString().slice(0, 10),
        weightKg: 78.5,
        bodyFatPercent: 14.5,
        waistCm: 82.5,
        armsCm: 38.2,
        chestCm: 103.5,
        thighsCm: 59,
      }
    ];
  });

  // Perfil
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('gym_pro_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Atleta',
      weightKg: 78.5,
      targetWeightKg: 82,
      heightCm: 178,
      goal: 'Hipertrofia e Progressão de Carga',
    };
  });

  // Timer de Descanso
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [isTimerOpen, setIsTimerOpen] = useState(false);

  // Persistência
  useEffect(() => {
    localStorage.setItem('gym_pro_split', currentSplit);
  }, [currentSplit]);

  useEffect(() => {
    localStorage.setItem('gym_pro_sheets', JSON.stringify(sheets));
  }, [sheets]);

  useEffect(() => {
    localStorage.setItem('gym_pro_week_schedule', JSON.stringify(weekSchedule));
  }, [weekSchedule]);

  useEffect(() => {
    localStorage.setItem('gym_pro_logs', JSON.stringify(workoutLogs));
  }, [workoutLogs]);

  useEffect(() => {
    localStorage.setItem('gym_pro_prs', JSON.stringify(prs));
  }, [prs]);

  useEffect(() => {
    localStorage.setItem('gym_pro_measurements', JSON.stringify(measurements));
  }, [measurements]);

  useEffect(() => {
    localStorage.setItem('gym_pro_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('gym_pro_whatsapp', JSON.stringify(whatsAppConfig));
  }, [whatsAppConfig]);

  // Aplicar nova metodologia completa
  const handleApplySplit = (newSplit: TrainingSplitType, newSheets: WorkoutSheet[]) => {
    setCurrentSplit(newSplit);
    setSheets(newSheets);
    alert(`Metodologia "${newSplit}" ativada! Suas fichas foram organizadas com sucesso.`);
  };

  // Concluir treino
  const handleFinishWorkout = (completedSheet: WorkoutSheet, durationMinutes: number) => {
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

    alert(`Treino finalizado com sucesso!\nVolume total: ${sessionTotalVolume} kg em ${durationMinutes} min.`);
  };

  // Gerenciamento de Fichas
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

  // Exportar Backup
  const handleExportData = () => {
    const data = { currentSplit, sheets, exercises, workoutLogs, prs, measurements, userProfile };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `academia-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  // Importar Backup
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
        if (parsed.userProfile) setUserProfile(parsed.userProfile);
        alert('Dados importados com sucesso!');
      } catch {
        alert('Arquivo inválido. Selecione um backup gerado pelo app.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-gray-100 flex flex-col justify-between pb-24 md:pb-8">
      {/* Top Header Profissional */}
      <header className="sticky top-0 z-40 bg-[#0b101c]/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-slate-950 shadow-md shadow-emerald-500/20">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRealDataModalOpen(true)}
                  className="text-base font-black tracking-tight text-white hover:text-emerald-400 flex items-center gap-1.5 transition text-left"
                  title="Configurar meus dados reais"
                >
                  <span>{userProfile.name || 'PRO GYM LOG'}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({userProfile.weightKg}kg)</span>
                </button>
                <button
                  onClick={() => setIsSplitModalOpen(true)}
                  className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1 transition"
                  title="Clique para trocar divisão"
                >
                  <Layers className="w-3 h-3" />
                  {currentSplit}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsWhatsAppModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-bold text-emerald-400 rounded-xl transition flex items-center gap-1.5 shadow-sm"
              title="Automação WhatsApp"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={() => setIsSplitModalOpen(true)}
              className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 rounded-xl transition hidden sm:flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              Metodologia
            </button>

            <button
              onClick={handleExportData}
              title="Exportar Dados"
              className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            <label
              title="Importar Dados"
              className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition"
            >
              <Upload className="w-4 h-4 text-sky-400" />
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
              <span className="hidden sm:inline">Importar</span>
            </label>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal por Aba */}
      <main className="max-w-5xl w-full mx-auto p-4 sm:p-6 flex-1">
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
            onStartSheet={(sheet) => {
              setActiveTab('workout');
            }}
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
            onStartSheetFromCalendar={() => {
              setActiveTab('workout');
            }}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            prs={prs}
            workoutLogs={workoutLogs}
            userProfile={userProfile}
            measurements={measurements}
            onUpdateProfile={setUserProfile}
            onAddMeasurement={(m) => setMeasurements([m, ...measurements])}
            onDeleteMeasurement={(id) => setMeasurements(measurements.filter(m => m.id !== id))}
          />
        )}

        {activeTab === 'exercises' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">Catálogo de Exercícios & Biomecânica</h2>
              <p className="text-xs text-slate-400">
                Consulta técnica com ativação muscular primária e secundária.
              </p>
            </div>
            <ExerciseLibrary exercises={exercises} />
          </div>
        )}
      </main>

      {/* Modal de Dados Reais do Usuário */}
      <RealDataModal
        isOpen={isRealDataModalOpen}
        onClose={() => setIsRealDataModalOpen(false)}
        userProfile={userProfile}
        onSaveProfile={setUserProfile}
        onClearDemoData={() => {
          setWorkoutLogs([]);
          setPrs({});
          setMeasurements([]);
        }}
      />

      {/* Modal de Automação do WhatsApp */}
      <WhatsAppModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        todaySheet={sheets.find(s => s.dayOfWeek === new Date().getDay()) || sheets[0] || null}
        config={whatsAppConfig}
        onSaveConfig={setWhatsAppConfig}
      />

      {/* Modal Rápido de Seleção de Metodologia */}
      <SplitSelectorModal
        isOpen={isSplitModalOpen}
        onClose={() => setIsSplitModalOpen(false)}
        currentSplit={currentSplit}
        onApplySplit={handleApplySplit}
      />

      {/* Cronômetro Flutuante de Descanso */}
      <RestTimer
        initialSeconds={timerSeconds}
        isOpen={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
      />

      {/* Barra de Navegação Inferior */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0b101c]/95 backdrop-blur-lg border-t border-slate-800 px-2 py-2">
        <div className="max-w-lg mx-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab('workout')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === 'workout' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
            <span className="text-[11px]">Treino</span>
          </button>

          <button
            onClick={() => setActiveTab('sheets')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === 'sheets' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span className="text-[11px]">Fichas</span>
          </button>

          <button
            onClick={() => setActiveTab('workout')}
            className="w-12 h-12 -mt-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95 transition"
            title="Iniciar Treino de Hoje"
          >
            <Dumbbell className="w-6 h-6 stroke-[2.5]" />
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === 'calendar' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
            <span className="text-[11px]">Calendário</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === 'stats' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            <span className="text-[11px]">Evolução</span>
          </button>

          <button
            onClick={() => setActiveTab('exercises')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeTab === 'exercises' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[11px]">Biblioteca</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
