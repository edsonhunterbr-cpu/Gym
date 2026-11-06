import React, { useState } from 'react';
import { 
  Moon, 
  Dumbbell, 
  ChevronLeft,
  ChevronRight,
  Coffee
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

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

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
        label: willBeRest ? 'Descanso' : 'Treino',
      },
    };
    onUpdateWeekSchedule(updated);
  };

  const assignSheetToDay = (dayIndex: number, sheetId: string) => {
    const updated: WeekSchedulePlan = {
      ...weekSchedule,
      [dayIndex]: {
        isRestDay: false,
        assignedSheetId: sheetId,
        label: 'Treino',
      },
    };
    onUpdateWeekSchedule(updated);
  };

  const selectedDayLogs = logsByDate[selectedDayStr] || [];
  const selectedDateObj = new Date(selectedDayStr + 'T12:00:00');
  const dayOfWeekIndex = selectedDateObj.getDay();
  const scheduleForSelectedDay = weekSchedule[dayOfWeekIndex];
  const scheduledSheet = sheets.find(s => s.id === scheduleForSelectedDay?.assignedSheetId);

  const currentTip = REST_DAY_TIPS[activeTipIndex % REST_DAY_TIPS.length];

  return (
    <div className="space-y-4">
      {/* Lembrete de Recuperação Direto */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300 flex-shrink-0 mt-0.5">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white">{currentTip.title}</h3>
              <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                {currentTip.tip}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTipIndex(prev => prev + 1)}
            className="px-2.5 py-1.5 bg-zinc-800 text-zinc-300 rounded-lg text-[11px] font-medium flex-shrink-0"
          >
            Outra
          </button>
        </div>
      </div>

      {/* Semana: Marcar Treino ou Descanso */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-white">Minha Rotina na Semana</h3>
          <p className="text-xs text-zinc-400">
            Toque para definir quais dias serão de treino e quais serão de descanso.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
          {weekDays.map(({ label, dayIndex }) => {
            const plan = weekSchedule[dayIndex] || { isRestDay: false };
            const isToday = new Date().getDay() === dayIndex;

            return (
              <div
                key={dayIndex}
                className={`p-2.5 rounded-xl border flex flex-col justify-between ${
                  plan.isRestDay
                    ? 'bg-zinc-950 border-zinc-800/80'
                    : 'bg-zinc-800/40 border-green-500/30'
                } ${isToday ? 'ring-1 ring-green-500' : ''}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white">{label}</span>
                  {isToday && (
                    <span className="text-[9px] bg-green-500 text-zinc-950 font-bold px-1.5 py-0.5 rounded">
                      Hoje
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {!plan.isRestDay ? (
                    <select
                      value={plan.assignedSheetId || sheets[0]?.id || ''}
                      onChange={(e) => assignSheetToDay(dayIndex, e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg text-[11px] font-semibold text-white py-1 px-1"
                    >
                      {sheets.map((s) => (
                        <option key={s.id} value={s.id}>
                          Ficha {s.letter}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-[11px] text-zinc-500 font-medium py-1 flex items-center gap-1">
                      <Moon className="w-3 h-3" /> Descanso
                    </div>
                  )}

                  <button
                    onClick={() => toggleDayRestOrTrain(dayIndex)}
                    className="w-full py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-[10px] font-medium"
                  >
                    {plan.isRestDay ? 'Mudar p/ Treino' : 'Pôr Descanso'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Calendário Mensal */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white capitalize">
            {monthNames[month]} {year}
          </h3>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrevMonth}
              className="p-2 bg-zinc-800 text-zinc-300 rounded-lg"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 bg-zinc-800 text-zinc-300 rounded-lg"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {weekDays.map((d) => (
            <div key={d.label} className="text-[11px] font-semibold py-1 text-zinc-500">
              {d.label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayOfMonth }).map((_, index) => (
            <div key={`empty-${index}`} className="h-12 sm:h-16 rounded-xl bg-zinc-950/30 opacity-20" />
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
                className={`h-12 sm:h-16 rounded-xl p-1 flex flex-col justify-between items-center transition border ${
                  isSelected
                    ? 'border-green-500 bg-green-500/10'
                    : hasWorkout
                    ? 'border-green-500/30 bg-green-500/10'
                    : plan.isRestDay
                    ? 'border-zinc-800/60 bg-zinc-950/60 text-zinc-500'
                    : 'border-zinc-800 bg-zinc-900'
                }`}
              >
                <div className="w-full flex items-center justify-between px-1">
                  <span
                    className={`text-xs font-bold ${
                      isToday ? 'text-green-500' : 'text-zinc-300'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {hasWorkout && (
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  )}
                </div>

                {hasWorkout ? (
                  <div className="w-full truncate text-[9px] font-bold text-green-500 text-center">
                    {logsByDate[dateStr][0]?.letter || '✓'}
                  </div>
                ) : plan.isRestDay ? (
                  <Moon className="w-2.5 h-2.5 text-zinc-600 mb-0.5" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resumo do dia clicado */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white capitalize">
              {new Date(selectedDayStr + 'T12:00:00').toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
              })}
            </h4>
            <span className="text-xs text-zinc-400">
              {scheduleForSelectedDay?.isRestDay ? 'Dia de descanso' : 'Dia de treino'}
            </span>
          </div>

          {!scheduleForSelectedDay?.isRestDay && scheduledSheet && selectedDayLogs.length === 0 && (
            <button
              onClick={() => onStartSheetFromCalendar(scheduledSheet)}
              className="px-3.5 py-2 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-1.5"
            >
              <Dumbbell className="w-3.5 h-3.5" />
              Treinar Ficha {scheduledSheet.letter}
            </button>
          )}
        </div>

        {scheduleForSelectedDay?.isRestDay && (
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-start gap-2.5 text-xs text-zinc-400">
            <Coffee className="w-4 h-4 text-zinc-500 flex-shrink-0 mt-0.5" />
            <span>
              Aproveite o descanso para dormir bem e manter a proteína e água em dia.
            </span>
          </div>
        )}

        {selectedDayLogs.length > 0 && (
          <div className="space-y-2">
            {selectedDayLogs.map((log) => (
              <div key={log.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-green-500 text-zinc-950 font-bold text-xs flex items-center justify-center">
                    {log.letter}
                  </span>
                  <span className="text-xs font-bold text-white">{log.sheetName}</span>
                </div>
                <span className="text-xs text-green-500 font-mono">{log.totalVolumeKg} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
