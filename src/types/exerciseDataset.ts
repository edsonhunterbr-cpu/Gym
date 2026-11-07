/**
 * Tipagem oficial baseada em `data/exercises.schema.json`
 * Repositório: github.com/hasaneyldrm/exercises-dataset (1.324 exercícios)
 */

export type SupportedLanguage =
  | 'en'
  | 'es'
  | 'it'
  | 'tr'
  | 'ru'
  | 'zh'
  | 'hi'
  | 'pl'
  | 'ko'
  | 'fr';

export type DatasetBodyPart =
  | 'back'
  | 'cardio'
  | 'chest'
  | 'lower arms'
  | 'lower legs'
  | 'neck'
  | 'shoulders'
  | 'upper arms'
  | 'upper legs'
  | 'waist';

export type DatasetEquipment =
  | 'assisted'
  | 'band'
  | 'barbell'
  | 'body weight'
  | 'bosu ball'
  | 'cable'
  | 'dumbbell'
  | 'elliptical machine'
  | 'ez barbell'
  | 'hammer'
  | 'kettlebell'
  | 'leverage machine'
  | 'medicine ball'
  | 'olympic barbell'
  | 'resistance band'
  | 'roller'
  | 'rope'
  | 'skierg machine'
  | 'sled machine'
  | 'smith machine'
  | 'stability ball'
  | 'stationary bike'
  | 'stepmill machine'
  | 'tire'
  | 'trap bar'
  | 'upper body ergometer'
  | 'weighted'
  | 'wheel roller'
  | (string & {});

export type DatasetTargetMuscle =
  | 'abductors'
  | 'abs'
  | 'adductors'
  | 'biceps'
  | 'calves'
  | 'cardiovascular system'
  | 'delts'
  | 'forearms'
  | 'glutes'
  | 'hamstrings'
  | 'lats'
  | 'levator scapulae'
  | 'pectorals'
  | 'quads'
  | 'serratus anterior'
  | 'spine'
  | 'traps'
  | 'triceps'
  | 'upper back'
  | (string & {});

/**
 * Mapa de instruções em texto corrido por idioma ISO 639-1
 */
export type LanguageMap = Record<SupportedLanguage, string> & {
  [lang: string]: string;
};

/**
 * Mapa de instruções divididas em passos ordenados por idioma ISO 639-1
 */
export type LanguageStepsMap = Record<SupportedLanguage, string[]> & {
  [lang: string]: string[];
};

/**
 * Estrutura completa de um registro do arquivo `exercises.json`
 */
export interface DatasetExercise {
  /** Identificador numérico único com 4 dígitos (ex: "0001", "0025") */
  id: string;
  /** Nome completo do exercício (ex: "barbell bench press") */
  name: string;
  /** Categoria anatômica (espelha `body_part`) */
  category: DatasetBodyPart | string;
  /** Região corporal principal trabalhada */
  body_part: DatasetBodyPart;
  /** Equipamento necessário (ex: "barbell", "dumbbell", "body weight") */
  equipment: DatasetEquipment;
  /** Instruções completas em parágrafo único por idioma */
  instructions: LanguageMap;
  /** Passo a passo ordenado da execução por idioma */
  instruction_steps: LanguageStepsMap;
  /** Grupo muscular principal / sinergista */
  muscle_group: string;
  /** Músculos secundários recrutados no movimento */
  secondary_muscles: string[];
  /** Músculo-alvo primário (ex: "pectorals", "lats", "quads") */
  target: DatasetTargetMuscle;
  /** ID original da mídia (ex: "EIeI8Vf") */
  media_id: string;
  /** Caminho relativo da miniatura 180x180 (ex: "images/0025-EIeI8Vf.jpg") */
  image: string;
  /** Caminho relativo do GIF animado 3D (ex: "videos/0025-EIeI8Vf.gif") */
  gif_url: string;
  /** Atribuição de direitos da mídia */
  attribution: string;
  /** Data de criação em formato ISO 8601 */
  created_at: string;
}

/**
 * Estado dos filtros para busca em tempo real
 */
export interface ExerciseFilterState {
  searchQuery: string;
  category: DatasetBodyPart | 'all';
  equipment: DatasetEquipment | 'all';
  target: DatasetTargetMuscle | 'all';
}

/**
 * Traduções e rótulos amigáveis em Português para Categorias (body_part)
 */
export const CATEGORY_LABELS_PT: Record<DatasetBodyPart, string> = {
  chest: 'Peito',
  back: 'Costas',
  'upper legs': 'Pernas (Coxas)',
  'lower legs': 'Panturrilhas',
  shoulders: 'Ombros',
  'upper arms': 'Braços (Bíceps/Tríceps)',
  'lower arms': 'Antebraços',
  waist: 'Abdômen & Core',
  cardio: 'Cardio',
  neck: 'Pescoço & Trapézio',
};

/**
 * Traduções amigáveis para os principais Equipamentos
 */
export const EQUIPMENT_LABELS_PT: Record<string, string> = {
  barbell: 'Barra (Barbell)',
  dumbbell: 'Halteres (Dumbbell)',
  'body weight': 'Peso do Corpo',
  cable: 'Polia / Cabo',
  'leverage machine': 'Máquina Articulada',
  'smith machine': 'Barra Guiada (Smith)',
  'ez barbell': 'Barra W (EZ)',
  kettlebell: 'Kettlebell',
  band: 'Elástico (Band)',
  'resistance band': 'Faixa de Resistência',
  'sled machine': 'Leg Press / Trenó',
  assisted: 'Graviton / Assistido',
  'medicine ball': 'Medicine Ball',
  'stability ball': 'Bola Suíça',
  rope: 'Corda',
  weighted: 'Com Carga Extra',
  'olympic barbell': 'Barra Olímpica',
  'trap bar': 'Barra Hexagonal',
};

/**
 * Traduções amigáveis para os Músculos-Alvo (target)
 */
export const TARGET_LABELS_PT: Record<string, string> = {
  pectorals: 'Peitoral',
  lats: 'Dorsais',
  'upper back': 'Costas Superiores',
  quads: 'Quadríceps',
  hamstrings: 'Posterior de Coxa',
  glutes: 'Glúteos',
  calves: 'Panturrilhas',
  delts: 'Deltoides (Ombros)',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  abs: 'Abdômen',
  forearms: 'Antebraços',
  traps: 'Trapézio',
  adductors: 'Adutores',
  abductors: 'Abdutores',
  spine: 'Eretores da Espinha',
  'serratus anterior': 'Serrátil Anterior',
  'levator scapulae': 'Elevador da Escápula',
  'cardiovascular system': 'Sistema Cardiovascular',
};
