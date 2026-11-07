export type MuscleGroup = 
  | 'Peito' 
  | 'Costas' 
  | 'Quadríceps' 
  | 'Posterior' 
  | 'Glúteos' 
  | 'Ombros' 
  | 'Bíceps' 
  | 'Tríceps' 
  | 'Abdômen' 
  | 'Panturrilha';

export type EquipmentType = 
  | 'Barra' 
  | 'Halteres' 
  | 'Polia / Cabo' 
  | 'Máquina' 
  | 'Peso do Corpo' 
  | 'Kettlebell';

export interface Exercise {
  id: string;
  name: string;
  targetMuscle: MuscleGroup;
  secondaryMuscles?: MuscleGroup[];
  equipment: EquipmentType;
  instructions: string[];
  tips?: string;
  gif_url?: string;
}

export interface SetEntry {
  setNumber: number;
  weight: number; // kg
  reps: number;
  completed: boolean;
  rpe?: number; // Percepção de esforço 1-10
  isPR?: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  targetMuscle: MuscleGroup;
  restTimeSeconds: number;
  notes?: string;
  sets: SetEntry[];
  lastSessionSets?: { weight: number; reps: number }[];
}

// Ficha de Treino / Divisão Semanal
export interface WorkoutSheet {
  id: string;
  name: string; // Ex: "Ficha A - Peito e Tríceps", "Ficha Hipertrofia ABCD"
  letter: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  description: string;
  dayOfWeek?: number; // 0 = Domingo, 1 = Segunda, etc.
  targetMuscles: MuscleGroup[];
  exercises: WorkoutExercise[];
}

export interface WorkoutLogEntry {
  id: string;
  sheetId: string;
  sheetName: string;
  letter: string;
  date: string; // YYYY-MM-DD
  startedAt: string; // ISO
  endedAt: string; // ISO
  durationMinutes: number;
  notes?: string;
  totalVolumeKg: number;
  exercises: {
    exerciseId: string;
    exerciseName: string;
    targetMuscle: MuscleGroup;
    sets: { weight: number; reps: number; completed: boolean; isPR?: boolean }[];
  }[];
}

export interface ExercisePR {
  exerciseId: string;
  exerciseName: string;
  maxWeight: number;
  bestEstimated1RM: number;
  repsAtMaxWeight: number;
  date: string;
}

export interface BodyMeasurement {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPercent?: number;
  waistCm?: number;
  armsCm?: number;
  chestCm?: number;
  thighsCm?: number;
}

export interface UserProfile {
  name: string;
  weightKg: number;
  targetWeightKg: number;
  heightCm: number;
  goal: string;
}
