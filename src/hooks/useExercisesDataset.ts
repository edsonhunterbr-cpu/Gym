import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DatasetExercise,
  DatasetBodyPart,
  DatasetEquipment,
  DatasetTargetMuscle,
  ExerciseFilterState,
} from '../types/exerciseDataset';
import {
  fetchExercisesDataset,
  matchesExerciseSearch,
} from '../services/exerciseDatasetService';

interface UseExercisesDatasetOptions {
  /** URL opcional caso o arquivo exercises.json esteja hospedado em `/data/exercises.json` */
  localUrl?: string;
  /** Quantidade inicial de itens renderizados por página */
  pageSize?: number;
}

export function useExercisesDataset(options?: UseExercisesDatasetOptions) {
  const pageSize = options?.pageSize ?? 24;

  const [exercises, setExercises] = useState<DatasetExercise[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<ExerciseFilterState>({
    searchQuery: '',
    category: 'all',
    equipment: 'all',
    target: 'all',
  });

  const [visibleCount, setVisibleCount] = useState<number>(pageSize);

  const loadDataset = useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchExercisesDataset({
          localUrl: options?.localUrl,
          forceRefresh,
        });
        setExercises(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Erro ao carregar a base de exercícios.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [options?.localUrl]
  );

  useEffect(() => {
    loadDataset();
  }, [loadDataset]);

  // Reinicia a paginação sempre que qualquer filtro mudar
  useEffect(() => {
    setVisibleCount(pageSize);
  }, [
    filters.searchQuery,
    filters.category,
    filters.equipment,
    filters.target,
    pageSize,
  ]);

  // Listas únicas de Categorias, Equipamentos e Músculos-Alvo extraídas do dataset
  const availableCategories = useMemo<DatasetBodyPart[]>(() => {
    const set = new Set<DatasetBodyPart>();
    exercises.forEach((ex) => {
      if (ex.body_part) set.add(ex.body_part);
    });
    return Array.from(set);
  }, [exercises]);

  const availableEquipments = useMemo<DatasetEquipment[]>(() => {
    const counts = new Map<DatasetEquipment, number>();
    exercises.forEach((ex) => {
      if (ex.equipment) {
        counts.set(ex.equipment, (counts.get(ex.equipment) || 0) + 1);
      }
    });
    // Ordena pelos equipamentos mais comuns primeiro (body weight, dumbbell, barbell, cable, etc.)
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([eq]) => eq);
  }, [exercises]);

  const availableTargets = useMemo<DatasetTargetMuscle[]>(() => {
    const counts = new Map<DatasetTargetMuscle, number>();
    exercises.forEach((ex) => {
      if (ex.target) {
        counts.set(ex.target, (counts.get(ex.target) || 0) + 1);
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([target]) => target);
  }, [exercises]);

  // Filtragem em tempo real (Categoria + Equipamento + Músculo-Alvo + Busca por Texto Livre)
  const filteredExercises = useMemo<DatasetExercise[]>(() => {
    return exercises.filter((ex) => {
      if (
        filters.category !== 'all' &&
        ex.body_part !== filters.category &&
        ex.category !== filters.category
      ) {
        return false;
      }

      if (filters.equipment !== 'all' && ex.equipment !== filters.equipment) {
        return false;
      }

      if (filters.target !== 'all' && ex.target !== filters.target) {
        return false;
      }

      if (
        filters.searchQuery.trim() !== '' &&
        !matchesExerciseSearch(ex, filters.searchQuery)
      ) {
        return false;
      }

      return true;
    });
  }, [exercises, filters]);

  // Fatia visível para performance no mobile (lazy rendering dos GIFs)
  const visibleExercises = useMemo<DatasetExercise[]>(() => {
    return filteredExercises.slice(0, visibleCount);
  }, [filteredExercises, visibleCount]);

  const hasMore = visibleCount < filteredExercises.length;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + pageSize);
  }, [pageSize]);

  // Setters granulares para os filtros
  const setSearchQuery = useCallback((searchQuery: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }));
  }, []);

  const setCategory = useCallback((category: DatasetBodyPart | 'all') => {
    setFilters((prev) => ({ ...prev, category }));
  }, []);

  const setEquipment = useCallback((equipment: DatasetEquipment | 'all') => {
    setFilters((prev) => ({ ...prev, equipment }));
  }, []);

  const setTarget = useCallback((target: DatasetTargetMuscle | 'all') => {
    setFilters((prev) => ({ ...prev, target }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      searchQuery: '',
      category: 'all',
      equipment: 'all',
      target: 'all',
    });
  }, []);

  return {
    exercises,
    filteredExercises,
    visibleExercises,
    totalCount: exercises.length,
    filteredCount: filteredExercises.length,
    isLoading,
    error,
    filters,
    availableCategories,
    availableEquipments,
    availableTargets,
    hasMore,
    loadMore,
    setSearchQuery,
    setCategory,
    setEquipment,
    setTarget,
    resetFilters,
    reload: () => loadDataset(true),
  };
}
