import React, { useState, useMemo } from 'react';
import { TrendingUp, ChevronDown } from 'lucide-react';
import { WorkoutLogEntry, WorkoutSheet, ExercisePR } from '../types/gym';
import { calculate1RM } from '../utils/calculations';

interface ExerciseEvolutionChartProps {
  workoutLogs: WorkoutLogEntry[];
  sheets: WorkoutSheet[];
  prs: Record<string, ExercisePR>;
}

interface EvolutionPoint {
  dateLabel: string;
  rawDate: string;
  maxWeight: number;
  est1RM: number;
}

export const ExerciseEvolutionChart: React.FC<ExerciseEvolutionChartProps> = ({
  workoutLogs,
  sheets,
  prs,
}) => {
  // Lista de exercícios disponíveis nas fichas e no histórico
  const exerciseOptions = useMemo(() => {
    const map = new Map<string, string>();
    sheets.forEach((sh) => {
      sh.exercises.forEach((ex) => {
        map.set(ex.exerciseId, ex.exerciseName);
      });
    });
    workoutLogs.forEach((log) => {
      log.exercises.forEach((ex) => {
        map.set(ex.exerciseId, ex.exerciseName);
      });
    });
    Object.values(prs).forEach((pr) => {
      map.set(pr.exerciseId, pr.exerciseName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sheets, workoutLogs, prs]);

  const [selectedExId, setSelectedExId] = useState<string>(
    () => exerciseOptions[0]?.id || 'supino-reto-barra'
  );

  // Calcula os pontos de evolução para o exercício selecionado
  const points = useMemo<EvolutionPoint[]>(() => {
    const history: EvolutionPoint[] = [];

    // Ordena logs do mais antigo ao mais recente
    const sortedLogs = [...workoutLogs].sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    sortedLogs.forEach((log) => {
      const found = log.exercises.find((e) => e.exerciseId === selectedExId);
      if (found) {
        const completedSets = found.sets.filter(
          (s) => s.completed && s.weight > 0
        );
        const setsToUse = completedSets.length > 0 ? completedSets : found.sets;
        if (setsToUse.length > 0) {
          let bestW = 0;
          let best1RM = 0;
          setsToUse.forEach((s) => {
            if (s.weight > bestW) bestW = s.weight;
            const rm = calculate1RM(s.weight, s.reps);
            if (rm > best1RM) best1RM = rm;
          });
          if (bestW > 0) {
            const [, month, day] = log.date.split('-');
            history.push({
              dateLabel: `${day}/${month}`,
              rawDate: log.date,
              maxWeight: bestW,
              est1RM: best1RM,
            });
          }
        }
      }
    });

    // Se ainda houver menos de 2 registros de log para este exercício, usa as séries anteriores/atuais da ficha como linha de base
    if (history.length < 2) {
      for (const sh of sheets) {
        const exInSheet = sh.exercises.find(
          (e) => e.exerciseId === selectedExId
        );
        if (exInSheet) {
          const prevSets = exInSheet.lastSessionSets || [];
          const currSets = exInSheet.sets || [];

          if (prevSets.length > 0 && history.length === 0) {
            const w1 = prevSets[0].weight;
            const r1 = prevSets[0].reps;
            history.push({
              dateLabel: 'S1',
              rawDate: 's1',
              maxWeight: w1,
              est1RM: calculate1RM(w1, r1),
            });
            if (prevSets.length > 1) {
              const lastPrev = prevSets[prevSets.length - 1];
              history.push({
                dateLabel: 'Último',
                rawDate: 's2',
                maxWeight: lastPrev.weight,
                est1RM: calculate1RM(lastPrev.weight, lastPrev.reps),
              });
            }
          }

          if (currSets.length > 0) {
            const maxCurr = currSets.reduce(
              (acc, s) => (s.weight > acc.weight ? s : acc),
              currSets[0]
            );
            history.push({
              dateLabel: 'Atual',
              rawDate: 'atual',
              maxWeight: maxCurr.weight,
              est1RM: calculate1RM(maxCurr.weight, maxCurr.reps),
            });
          }
          break;
        }
      }
    }

    return history.slice(-8);
  }, [selectedExId, workoutLogs, sheets]);

  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const weightDiff =
    firstPoint && lastPoint
      ? Number((lastPoint.maxWeight - firstPoint.maxWeight).toFixed(1))
      : 0;
  const best1RM = points.reduce((max, p) => Math.max(max, p.est1RM), 0);

  // Geometria do gráfico SVG
  const svgW = 360;
  const svgH = 140;
  const padX = 28;
  const padY = 24;

  const weights = points.map((p) => p.maxWeight);
  const minVal = weights.length > 0 ? Math.max(0, Math.min(...weights) - 5) : 0;
  const maxVal = weights.length > 0 ? Math.max(...weights) + 5 : 100;
  const range = Math.max(10, maxVal - minVal);

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? svgW / 2
        : padX + (idx / (points.length - 1)) * (svgW - padX * 2);
    const y =
      svgH - padY - ((pt.maxWeight - minVal) / range) * (svgH - padY * 2);
    return { x, y, ...pt };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPoints =
    coords.length > 1
      ? `${coords[0].x},${svgH - padY} ${polylinePoints} ${
          coords[coords.length - 1].x
        },${svgH - padY}`
      : '';

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Gráfico de Evolução de Carga
            </h3>
            <p className="text-[11px] text-zinc-400">
              Progressão de peso (kg) e 1RM por exercício
            </p>
          </div>
        </div>

        {/* Seletor de Exercício */}
        <div className="relative">
          <select
            value={selectedExId}
            onChange={(e) => setSelectedExId(e.target.value)}
            className="w-full sm:w-56 bg-zinc-950 border border-zinc-800 rounded-xl pl-3 pr-8 py-2 text-xs font-semibold text-white appearance-none focus:outline-none focus:border-green-500"
          >
            {exerciseOptions.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
        </div>
      </div>

      {/* Indicadores de Ganho */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80">
          <span className="text-[10px] text-zinc-400 block">Carga Atual</span>
          <span className="text-sm font-bold font-mono text-white">
            {lastPoint ? `${lastPoint.maxWeight} kg` : '--'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80">
          <span className="text-[10px] text-zinc-400 block">Evolução</span>
          <span
            className={`text-sm font-bold font-mono ${
              weightDiff >= 0 ? 'text-green-400' : 'text-zinc-300'
            }`}
          >
            {weightDiff > 0 ? `+${weightDiff} kg` : `${weightDiff} kg`}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80">
          <span className="text-[10px] text-zinc-400 block">Melhor 1RM</span>
          <span className="text-sm font-bold font-mono text-amber-400">
            {best1RM > 0 ? `${best1RM} kg` : '--'}
          </span>
        </div>
      </div>

      {/* Gráfico SVG Limpo */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80">
        {coords.length > 0 ? (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-36 overflow-visible"
          >
            <defs>
              <linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#22c55e" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Linhas horizontais de referência */}
            <line
              x1={padX}
              y1={padY}
              x2={svgW - padX}
              y2={padY}
              stroke="#27272a"
              strokeDasharray="3 3"
            />
            <line
              x1={padX}
              y1={svgH / 2}
              x2={svgW - padX}
              y2={svgH / 2}
              stroke="#27272a"
              strokeDasharray="3 3"
            />
            <line
              x1={padX}
              y1={svgH - padY}
              x2={svgW - padX}
              y2={svgH - padY}
              stroke="#27272a"
            />

            {/* Área preenchida */}
            {areaPoints && <polygon points={areaPoints} fill="url(#evoGrad)" />}

            {/* Linha de evolução */}
            {coords.length > 1 && (
              <polyline
                fill="none"
                stroke="#22c55e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
            )}

            {/* Pontos e Rótulos */}
            {coords.map((c, idx) => (
              <g key={idx}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="4"
                  fill="#09090b"
                  stroke="#22c55e"
                  strokeWidth="2.5"
                />
                <text
                  x={c.x}
                  y={c.y - 8}
                  textAnchor="middle"
                  fill="#e4e4e7"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {c.maxWeight}kg
                </text>
                <text
                  x={c.x}
                  y={svgH - 6}
                  textAnchor="middle"
                  fill="#71717a"
                  fontSize="9"
                >
                  {c.dateLabel}
                </text>
              </g>
            ))}
          </svg>
        ) : (
          <div className="py-8 text-center text-xs text-zinc-500">
            Conclua séries deste exercício para visualizar a curva de evolução.
          </div>
        )}
      </div>
    </div>
  );
};
