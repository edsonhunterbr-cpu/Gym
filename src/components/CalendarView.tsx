import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Moon, 
  Dumbbell, 
  Flame, 
  ShieldCheck, 
  Brain, 
  Droplet, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Coffee,
  Info
} from 'lucide-react';
import { WorkoutLogEntry, WorkoutSheet } from '../types/gym';
import { WeekSchedulePlan, REST_DAY_TIPS } from '../types/schedule';

interface CalendarViewProps {
  workoutLogs: WorkoutLogEntry[];
  sheets: WorkoutSheet[];
  weekSchedule: WeekSchedulePlan;
  onUpdateWeekSchedule: (schedule: WeekSchedulePlan) => void;
  onSelectDate: (dateStr: string) => void;
  onStartSheetFromCalendar: (sheet: WorkoutSheet) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  workoutLogs,
  sheets,
  weekSchedule,
  onUpdateWeekSchedule,
  onStartSheetFromCalendar,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [activeTipIndex, setActiveTipIndex] = useState(0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const logsByDate = workoutLogs.reduce<Record<string, WorkoutLogEntry[]>>((acc, log) => {
    const d = log.date.slice(0, 10);
    if (!acc[d]) acc[d] = [];
    acc[d].push(log);
    return acc;
  }, {});

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = [
    { label: 'Dom', dayIndex: 0 },
    { label: 'Seg', dayIndex: 1 },
    { label: 'Ter', dayIndex: 2 },
    { label: 'Qua', dayIndex: 3 },
    { label: 'Qui', dayIndex: 4 },
    { label: 'Sex', dayIndex: 5 },
    { label: 'Sáb', dayIndex: 6 },
  ];

  const toggleDayRestOrTrain = (dayIndex: number) => {
    const current = weekSchedule[dayIndex] || { isRestDay: false };
    const willBeRest = !current.isRestDay;

    const updated: WeekSchedulePlan = {
      ...weekSchedule,
      [dayIndex]: {
        isRestDay: willBeRest,
        restType: willBeRest ? ('active' as const) : undefined,
        assignedSheetId: willBeRest ? undefined : sheets[0]?.id,
        label: willBeRest ? 'Descanso Ativo' : 'Treino',
      },
    };
    onUpdateWeekSchedule(updated);
  };

  const assignSheetToDay = (dayIndex: number, sheetId: string) => {
    const updated = {
      ...weekSchedule,
      [dayIndex]: {
        isRestDay: false,
        assignedSheetId: sheetId,
        label: 'Treino',
      },
    };
    onUpdateWeekSchedule(updated);
  };

  // Dia selecionado
  const selectedDayLogs = logsByDate[selectedDayStr] || [];
  const selectedDateObj = new Date(selectedDayStr + 'T12:00:00');
  const dayOfWeekIndex = selectedDateObj.getDay();
  const scheduleForSelectedDay = weekSchedule[dayOfWeekIndex];
  const scheduledSheet = sheets.find(s => s.id === scheduleForSelectedDay?.assignedSheetId);

  // Tip do descanso
  const currentTip = REST_DAY_TIPS[activeTipIndex % REST_DAY_TIPS.length];

  return (
    <div className="space-y-6">
      {/* CARD EDUCATIVO DE DESCANSO & RECUPERAÇÃO */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 flex-shrink-0">
              <Moon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                  Ciência do Descanso & Overtraining
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Dica #{activeTipIndex + 1}</span>
              </div>
              <h3 className="text-base font-bold text-white">{currentTip.title}</h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed max-w-2xl">
                {currentTip.tip}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTipIndex(prev => prev + 1)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Próxima Dica
          </button>
        </div>
      </div>

      {/* PLANEJADOR DA SEMANA: MARCAR DIAS DE TREINO VS DIAS DE DESCANSO */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-black text-white">Planejamento da Semana (Treino vs Descanso)</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Defina os dias em que você vai à academia e reserve dias de descanso obrigatórios para não travar seus ganhos.
            </p>
          </div>
        </div>

        {/* Grade dos 7 Dias da Semana para marcar */}
        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
          {weekDays.map(({ label, dayIndex }) => {
            const plan = weekSchedule[dayIndex] || { isRestDay: false };
            const isToday = new Date().getDay() === dayIndex;

            return (
              <div
                key={dayIndex}
                className={`p-3 rounded-2xl border flex flex-col justify-between transition ${
                  plan.isRestDay
                    ? 'bg-slate-950/70 border-indigo-500/30'
                    : 'bg-slate-800/60 border-emerald-500/30'
                } ${isToday ? 'ring-2 ring-emerald-500/40' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-black text-white">{label}</span>
                    {isToday && (
                      <span className="text-[9px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.5 rounded">
                        Hoje
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] mb-2 flex items-center gap-1.5">
                    {plan.isRestDay ? (
                      <span className="text-indigo-400 font-bold flex items-center gap-1">
                        <Moon className="w-3 h-3" /> Descanso
                      </span>
                    ) : (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Dumbbell className="w-3 h-3" /> Treino
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-700/50">
                  {/* Se for dia de treino, permite escolher a ficha */}
                  {!plan.isRestDay ? (
                    <select
                      value={plan.assignedSheetId || sheets[0]?.id || ''}
                      onChange={(e) => assignSheetToDay(dayIndex, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg text-[10px] font-bold text-white py-1 px-1 focus:outline-none"
                    >
                      {sheets.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.letter}: {s.name.split('—')[1]?.trim() || s.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-[10px] text-slate-400 font-mono py-1">
                      Recuperação
                    </div>
                  )}

                  {/* Botão de alternar */}
                  <button
                    onClick={() => toggleDayRestOrTrain(dayIndex)}
                    className={`w-full py-1 rounded-lg text-[10px] font-bold transition ${
                      plan.isRestDay
                        ? 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300'
                        : 'bg-slate-700/70 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    {plan.isRestDay ? 'Mudar p/ Treino' : 'Pôr Descanso'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* GRADE MENSAL DE CONSISTÊNCIA */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-black text-white capitalize">
              {monthNames[month]} {year}
            </h3>
            <p className="text-xs text-slate-400">
              Cores indicam: <span className="text-emerald-400 font-semibold">● Treino Realizado</span> | <span className="text-indigo-400 font-semibold">● Dia de Descanso Programado</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrevMonth}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
              title="Mês Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
              title="Próximo Mês"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dias da semana cabeçalho */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {weekDays.map((d) => (
            <div key={d.label} className="text-xs font-bold py-1 text-slate-300">
              {d.label}
            </div>
          ))}
        </div>

        {/* Células do Mês */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: firstDayOfMonth }).map((_, index) => (
            <div key={`empty-${index}`} className="h-14 sm:h-20 rounded-xl bg-slate-950/30 opacity-20" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, index) => {
            const dayNum = index + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const hasWorkout = logsByDate[dateStr] && logsByDate[dateStr].length > 0;
            const isSelected = selectedDayStr === dateStr;
            const isToday = new Date().toISOString().slice(0, 10) === dateStr;
            const dateObj = new Date(dateStr + 'T12:00:00');
            const dayIndex = dateObj.getDay();
            const plan = weekSchedule[dayIndex] || { isRestDay: false };

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDayStr(dateStr)}
                className={`h-14 sm:h-20 rounded-2xl p-1.5 flex flex-col justify-between items-center transition relative border ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/30'
                    : hasWorkout
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : plan.isRestDay
                    ? 'border-indigo-500/20 bg-indigo-950/20 text-slate-400'
                    : isToday
                    ? 'border-slate-700 bg-slate-800/40 text-emerald-400'
                    : 'border-slate-800/50 bg-slate-900/40 hover:bg-slate-850'
                }`}
              >
                <div className="w-full flex items-center justify-between px-1">
                  <span
                    className={`text-xs font-bold ${
                      isToday ? 'text-emerald-400 underline decoration-2' : 'text-slate-300'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {hasWorkout ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"></span>
                  ) : plan.isRestDay ? (
                    <Moon className="w-3 h-3 text-indigo-400/80" />
                  ) : null}
                </div>

                {hasWorkout ? (
                  <div className="w-full truncate text-[10px] font-semibold text-emerald-400 text-center bg-emerald-500/15 rounded-md py-0.5 px-1">
                    {logsByDate[dateStr][0]?.letter || '✓'} Feito
                  </div>
                ) : plan.isRestDay ? (
                  <div className="w-full truncate text-[9px] font-medium text-indigo-400/80 text-center">
                    Descanso
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* DETALHE DO DIA SELECIONADO COM FEEDBACK DE DESCANSO */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h4 className="text-base font-bold text-white">
              {new Date(selectedDayStr + 'T12:00:00').toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </h4>
            <div className="flex items-center gap-2 mt-0.5">
              {scheduleForSelectedDay?.isRestDay ? (
                <span className="text-xs text-indigo-400 font-semibold flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5" /> Dia planejado de descanso e reconstrução muscular.
                </span>
              ) : (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <Dumbbell className="w-3.5 h-3.5" /> Dia planejado de treino ativo.
                </span>
              )}
            </div>
          </div>

          {!scheduleForSelectedDay?.isRestDay && scheduledSheet && selectedDayLogs.length === 0 && (
            <button
              onClick={() => onStartSheetFromCalendar(scheduledSheet)}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition active:scale-95 shadow-md shadow-emerald-500/20"
            >
              <Dumbbell className="w-4 h-4" />
              Iniciar {scheduledSheet.letter} ({scheduledSheet.name.split('—')[1]?.trim()})
            </button>
          )}
        </div>

        {/* Se o dia for descanso, mostra orientações práticas */}
        {scheduleForSelectedDay?.isRestDay && (
          <div className="p-4 bg-indigo-950/30 border border-indigo-500/20 rounded-2xl flex items-start gap-3">
            <Coffee className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 space-y-1">
              <span className="font-bold text-indigo-300 block">Dica para o dia de hoje:</span>
              <p>
                Priorize dormir pelo menos 7 a 8 horas, mantenha ingestão hídrica alta e não pule refeições proteicas. 
                Se sentir necessidade de se mover, faça uma caminhada leve ou 10 minutos de alongamento dinâmico.
              </p>
            </div>
          </div>
        )}

        {/* Histórico do Dia se houver */}
        {selectedDayLogs.length > 0 && (
          <div className="space-y-3">
            {selectedDayLogs.map((log) => (
              <div key={log.id} className="p-4 bg-slate-800/60 border border-slate-700/60 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                      {log.letter}
                    </span>
                    <h5 className="text-sm font-bold text-white">{log.sheetName}</h5>
                  </div>
                  <span className="text-xs text-emerald-400 font-bold">Concluído ({log.totalVolumeKg}kg)</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
