import React, { useState } from 'react';
import {
  Search,
  Info,
  Filter,
  RotateCcw,
  ChevronDown,
  Dumbbell,
} from 'lucide-react';
import { Exercise, MuscleGroup, EquipmentType } from '../types/gym';
import {
  DatasetExercise,
  DatasetBodyPart,
  CATEGORY_LABELS_PT,
  EQUIPMENT_LABELS_PT,
  TARGET_LABELS_PT,
} from '../types/exerciseDataset';
import { useExercisesDataset } from '../hooks/useExercisesDataset';
import {
  resolveDatasetMediaUrl,
  formatExerciseName,
} from '../services/exerciseDatasetService';
import { ExerciseDetailCard } from './ExerciseDetailCard';

interface ExerciseLibraryProps {
  exercises?: Exercise[];
  onSelectExercise?: (exercise: Exercise) => void;
  isSelectMode?: boolean;
}

const BODY_PART_ORDER: DatasetBodyPart[] = [
  'chest',
  'back',
  'upper legs',
  'shoulders',
  'upper arms',
  'waist',
  'lower legs',
  'lower arms',
  'cardio',
  'neck',
];

/**
 * Converte o músculo/categoria do dataset para o MuscleGroup interno da ficha
 */
function mapDatasetToMuscleGroup(ex: DatasetExercise): MuscleGroup {
  switch (ex.target) {
    case 'pectorals':
      return 'Peito';
    case 'lats':
    case 'upper back':
    case 'traps':
    case 'spine':
      return 'Costas';
    case 'quads':
    case 'adductors':
    case 'abductors':
      return 'Quadríceps';
    case 'hamstrings':
      return 'Posterior';
    case 'glutes':
      return 'Glúteos';
    case 'delts':
    case 'levator scapulae':
      return 'Ombros';
    case 'biceps':
    case 'forearms':
      return 'Bíceps';
    case 'triceps':
      return 'Tríceps';
    case 'calves':
      return 'Panturrilha';
    case 'abs':
    case 'serratus anterior':
      return 'Abdômen';
    default:
      if (ex.body_part === 'chest') return 'Peito';
      if (ex.body_part === 'back') return 'Costas';
      if (ex.body_part === 'upper legs') return 'Quadríceps';
      if (ex.body_part === 'shoulders') return 'Ombros';
      if (ex.body_part === 'upper arms') return 'Bíceps';
      if (ex.body_part === 'lower legs') return 'Panturrilha';
      return 'Abdômen';
  }
}

function mapDatasetToEquipmentType(equipment: string): EquipmentType {
  if (equipment.includes('barbell') || equipment === 'trap bar') return 'Barra';
  if (equipment.includes('dumbbell') || equipment === 'hammer') return 'Halteres';
  if (equipment.includes('cable') || equipment === 'rope') return 'Polia / Cabo';
  if (equipment === 'kettlebell') return 'Kettlebell';
  if (
    equipment === 'body weight' ||
    equipment === 'assisted' ||
    equipment === 'weighted'
  ) {
    return 'Peso do Corpo';
  }
  return 'Máquina';
}

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({
  onSelectExercise,
  isSelectMode = false,
}) => {
  const {
    visibleExercises,
    totalCount,
    filteredCount,
    isLoading,
    error,
    filters,
    availableEquipments,
    hasMore,
    loadMore,
    setSearchQuery,
    setCategory,
    setEquipment,
    resetFilters,
    reload,
  } = useExercisesDataset({ pageSize: 24 });

  const [selectedDatasetExercise, setSelectedDatasetExercise] =
    useState<DatasetExercise | null>(null);

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.category !== 'all' ||
    filters.equipment !== 'all' ||
    filters.target !== 'all';

  const handleSelectForWorkout = (datasetEx: DatasetExercise) => {
    if (!onSelectExercise) return;
    const mappedExercise: Exercise = {
      id: datasetEx.id,
      name: formatExerciseName(datasetEx.name),
      targetMuscle: mapDatasetToMuscleGroup(datasetEx),
      secondaryMuscles: [],
      equipment: mapDatasetToEquipmentType(datasetEx.equipment),
      instructions:
        datasetEx.instruction_steps?.es ||
        datasetEx.instruction_steps?.en ||
        [],
      gif_url: datasetEx.gif_url,
    };
    onSelectExercise(mappedExercise);
    setSelectedDatasetExercise(null);
  };

  return (
    <div className="space-y-3">
      {/* Barra de Busca Livre + Contador */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar em 1.324 exercícios (ex: bench press, supino, squat, curl)..."
            value={filters.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-9 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-green-500"
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filtro Horizontal 1: Categoria / Grupo Muscular */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filters.category === 'all'
                ? 'bg-green-500 text-zinc-950 font-bold'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Todos ({totalCount || 1324})
          </button>

          {BODY_PART_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filters.category === cat
                  ? 'bg-green-500 text-zinc-950 font-bold'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {CATEGORY_LABELS_PT[cat] || cat}
            </button>
          ))}
        </div>

        {/* Filtro 2: Equipamento + Resumo de Resultados */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 max-w-xs">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
              <select
                value={filters.equipment}
                onChange={(e) => setEquipment(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-8 pr-7 py-2 text-xs text-zinc-200 focus:outline-none focus:border-green-500 appearance-none"
              >
                <option value="all">Todos os Equipamentos</option>
                {availableEquipments.map((eq) => (
                  <option key={eq} value={eq}>
                    {EQUIPMENT_LABELS_PT[eq] || formatExerciseName(eq)}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-white flex items-center gap-1 shrink-0"
                title="Limpar filtros"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar</span>
              </button>
            )}
          </div>

          <span className="text-[11px] font-mono text-zinc-400 shrink-0">
            {filteredCount} exercícios
          </span>
        </div>
      </div>

      {/* Estado de Carregamento */}
      {isLoading && (
        <div className="py-12 text-center space-y-3 bg-zinc-900 border border-zinc-800 rounded-2xl">
          <div className="w-7 h-7 border-2 border-zinc-700 border-t-green-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-400">
            Carregando base de 1.324 exercícios 3D...
          </p>
        </div>
      )}

      {/* Estado de Erro */}
      {!isLoading && error && (
        <div className="p-6 text-center space-y-3 bg-zinc-900 border border-zinc-800 rounded-2xl">
          <p className="text-xs text-red-400">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="px-4 py-2 bg-green-500 text-zinc-950 font-bold rounded-xl text-xs"
          >
            Tentar Novamente
          </button>
        </div>
      )}

      {/* Grade de Exercícios com GIF 3D em Loop */}
      {!isLoading && !error && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visibleExercises.map((ex) => {
              const gifUrl = resolveDatasetMediaUrl(ex.gif_url);
              const formattedName = formatExerciseName(ex.name);
              const targetLabel =
                TARGET_LABELS_PT[ex.target] || formatExerciseName(ex.target);
              const equipmentLabel =
                EQUIPMENT_LABELS_PT[ex.equipment] ||
                formatExerciseName(ex.equipment);

              return (
                <div
                  key={ex.id}
                  onClick={() => {
                    if (isSelectMode && onSelectExercise) {
                      handleSelectForWorkout(ex);
                    } else {
                      setSelectedDatasetExercise(ex);
                    }
                  }}
                  className="p-3 bg-zinc-900 hover:bg-zinc-800/70 border border-zinc-800 rounded-2xl cursor-pointer transition active:scale-[0.99] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Thumbnail GIF 3D Anatômico em Loop */}
                    <div className="w-14 h-14 rounded-xl bg-white border border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={gifUrl}
                        alt={formattedName}
                        loading="lazy"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white truncate">
                        {formattedName}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px]">
                        <span className="text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded font-semibold">
                          {targetLabel}
                        </span>
                        <span className="text-zinc-400 flex items-center gap-1 truncate">
                          <Dumbbell className="w-3 h-3 text-zinc-500 shrink-0" />
                          {equipmentLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {isSelectMode ? (
                    <button
                      type="button"
                      className="px-3 py-1.5 bg-green-500 text-zinc-950 font-bold rounded-lg text-xs shrink-0"
                    >
                      Incluir
                    </button>
                  ) : (
                    <Info className="w-4 h-4 text-zinc-500 shrink-0" />
                  )}
                </div>
              );
            })}

            {visibleExercises.length === 0 && (
              <div className="col-span-full py-10 text-center text-zinc-500 text-xs bg-zinc-900 border border-zinc-800 rounded-2xl">
                Nenhum exercício encontrado para os filtros selecionados.
              </div>
            )}
          </div>

          {/* Botão Carregar Mais (Paginação Progressiva) */}
          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold rounded-xl text-xs transition"
            >
              Mostrar mais exercícios ({visibleExercises.length} de{' '}
              {filteredCount})
            </button>
          )}
        </>
      )}

      {/* Modal / Tela de Detalhes do Exercício */}
      {selectedDatasetExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg">
            <ExerciseDetailCard
              exercise={selectedDatasetExercise}
              onClose={() => setSelectedDatasetExercise(null)}
              onSelectExercise={
                onSelectExercise ? handleSelectForWorkout : undefined
              }
              selectButtonLabel="Adicionar à Ficha"
            />
          </div>
        </div>
      )}
    </div>
  );
};
