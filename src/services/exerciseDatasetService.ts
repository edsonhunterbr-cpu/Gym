import {
  DatasetExercise,
  CATEGORY_LABELS_PT,
  EQUIPMENT_LABELS_PT,
  TARGET_LABELS_PT,
} from '../types/exerciseDataset';

/**
 * Base URLs do repositório `hasaneyldrm/exercises-dataset`
 * Usa jsDelivr CDN como primário (alta velocidade e cache global) e GitHub Raw como fallback.
 */
export const DATASET_CDN_BASE_URL =
  'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main';

export const DATASET_RAW_BASE_URL =
  'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main';

let cachedExercises: DatasetExercise[] | null = null;
let fetchPromise: Promise<DatasetExercise[]> | null = null;

/**
 * Resolve o caminho relativo do GIF (`videos/0025-EIeI8Vf.gif`) ou imagem (`images/0025-EIeI8Vf.jpg`)
 * para uma URL absoluta pronta para `<img src="..." />`.
 */
export function resolveDatasetMediaUrl(
  relativePath: string,
  useRawFallback = false
): string {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  const cleanPath = relativePath.replace(/^\/+/, '');
  const baseUrl = useRawFallback ? DATASET_RAW_BASE_URL : DATASET_CDN_BASE_URL;
  return `${baseUrl}/${cleanPath}`;
}

/**
 * Formata o nome original do dataset (ex: "barbell bench press" -> "Barbell Bench Press")
 */
export function formatExerciseName(name: string): string {
  if (!name) return '';
  return name
    .split(' ')
    .map((word) =>
      word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word
    )
    .join(' ');
}

/**
 * Dicionário de sinônimos PT-BR -> EN para permitir que o usuário pesquise
 * tanto em Português ("supino", "rosca", "agachamento") quanto em Inglês ("bench press", "curl", "squat").
 */
const PT_TO_EN_SEARCH_SYNONYMS: Record<string, string[]> = {
  supino: ['bench press'],
  inclinado: ['incline'],
  declinado: ['decline'],
  crucifixo: ['fly', 'cross-over'],
  voador: ['seated fly', 'pec deck'],
  flexao: ['push-up', 'push up'],
  puxada: ['pulldown', 'lat pulldown'],
  remada: ['row', 'bent over row', 'seated row'],
  barra: ['barbell', 'pull-up', 'chin-up'],
  halter: ['dumbbell'],
  halteres: ['dumbbell'],
  polia: ['cable'],
  cabo: ['cable'],
  maquina: ['lever', 'leverage machine', 'sled'],
  desenvolvimento: ['shoulder press', 'overhead press'],
  'elevacao lateral': ['lateral raise'],
  elevacao: ['raise'],
  rosca: ['curl'],
  martelo: ['hammer curl'],
  triceps: ['triceps', 'pushdown', 'skull crusher'],
  testa: ['lying triceps extension', 'skull crusher'],
  agachamento: ['squat'],
  'leg press': ['leg press', 'sled 45'],
  extensora: ['leg extension'],
  flexora: ['leg curl'],
  stiff: ['romanian deadlift', 'straight leg deadlift'],
  terra: ['deadlift'],
  pelvica: ['hip thrust', 'glute bridge'],
  gluteo: ['glute', 'hip thrust'],
  panturrilha: ['calf raise', 'calves'],
  abdominal: ['sit-up', 'crunch', 'leg raise', 'abs'],
  prancha: ['plank'],
  encolhimento: ['shrug'],
  afundo: ['lunge'],
  passada: ['lunge'],
};

/**
 * Normaliza string para busca case-insensitive e sem acentos
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Verifica se um exercício do dataset corresponde ao texto de busca livre
 * (suporta termos em Inglês, categorias/equipamentos traduzidos e sinônimos em Português).
 */
export function matchesExerciseSearch(
  exercise: DatasetExercise,
  rawQuery: string
): boolean {
  const query = normalizeSearchText(rawQuery);
  if (!query) return true;

  const searchableTarget = normalizeSearchText(
    [
      exercise.id,
      exercise.name,
      exercise.category,
      exercise.body_part,
      exercise.equipment,
      exercise.target,
      exercise.muscle_group,
      ...(exercise.secondary_muscles || []),
      CATEGORY_LABELS_PT[exercise.body_part] || '',
      EQUIPMENT_LABELS_PT[exercise.equipment] || '',
      TARGET_LABELS_PT[exercise.target] || '',
    ].join(' ')
  );

  if (searchableTarget.includes(query)) {
    return true;
  }

  // Verifica sinônimos PT-BR -> EN
  const terms = query.split(/\s+/);
  return terms.every((term) => {
    if (searchableTarget.includes(term)) return true;
    const mappedSynonyms = Object.entries(PT_TO_EN_SEARCH_SYNONYMS)
      .filter(([ptKey]) => ptKey.includes(term) || term.includes(ptKey))
      .flatMap(([, enValues]) => enValues);

    return mappedSynonyms.some((en) => searchableTarget.includes(en));
  });
}

/**
 * Carrega os 1.324 exercícios do dataset localmente (`/data/exercises.json`)
 * ou via CDN (`hasaneyldrm/exercises-dataset`), com cache em memória.
 */
export async function fetchExercisesDataset(options?: {
  localUrl?: string;
  forceRefresh?: boolean;
}): Promise<DatasetExercise[]> {
  if (cachedExercises && !options?.forceRefresh) {
    return cachedExercises;
  }

  if (fetchPromise && !options?.forceRefresh) {
    return fetchPromise;
  }

  const urlsToTry = [
    ...(options?.localUrl ? [options.localUrl] : []),
    `${DATASET_CDN_BASE_URL}/data/exercises.json`,
    `${DATASET_RAW_BASE_URL}/data/exercises.json`,
  ];

  fetchPromise = (async () => {
    let lastError: Error | null = null;

    for (const url of urlsToTry) {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} ao carregar ${url}`);
        }
        const data = (await response.json()) as DatasetExercise[];
        if (Array.isArray(data) && data.length > 0) {
          cachedExercises = data;
          return data;
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    fetchPromise = null;
    throw lastError || new Error('Não foi possível carregar exercises.json');
  })();

  return fetchPromise;
}

/**
 * Mapeamento direto dos exercícios das fichas padrão para os GIFs 3D
 * anatômicos oficiais do repositório `hasaneyldrm/exercises-dataset`.
 */
export const DEFAULT_EXERCISE_GIF_MAP: Record<
  string,
  { datasetId: string; gifPath: string; imagePath: string }
> = {
  'supino-reto-barra': {
    datasetId: '0025',
    gifPath: 'videos/0025-EIeI8Vf.gif',
    imagePath: 'images/0025-EIeI8Vf.jpg',
  },
  'supino-inclinado-halteres': {
    datasetId: '0314',
    gifPath: 'videos/0314-ns0SIbU.gif',
    imagePath: 'images/0314-ns0SIbU.jpg',
  },
  'crucifixo-cabo-polia': {
    datasetId: '0188',
    gifPath: 'videos/0188-xLYSdtg.gif',
    imagePath: 'images/0188-xLYSdtg.jpg',
  },
  'peck-deck': {
    datasetId: '0596',
    gifPath: 'videos/0596-v3xmPAR.gif',
    imagePath: 'images/0596-v3xmPAR.jpg',
  },
  'puxada-alta-frente': {
    datasetId: '0150',
    gifPath: 'videos/0150-eYnzaCm.gif',
    imagePath: 'images/0150-eYnzaCm.jpg',
  },
  'remada-curvada-barra': {
    datasetId: '0027',
    gifPath: 'videos/0027-eZyBC3j.gif',
    imagePath: 'images/0027-eZyBC3j.jpg',
  },
  'remada-baixa-triangulo': {
    datasetId: '0861',
    gifPath: 'videos/0861-fUBheHs.gif',
    imagePath: 'images/0861-fUBheHs.jpg',
  },
  'puxada-articulada': {
    datasetId: '0652',
    gifPath: 'videos/0652-lBDjFxJ.gif',
    imagePath: 'images/0652-lBDjFxJ.jpg',
  },
  'desenvolvimento-halteres': {
    datasetId: '0405',
    gifPath: 'videos/0405-znQUdHY.gif',
    imagePath: 'images/0405-znQUdHY.jpg',
  },
  'elevacao-lateral-halteres': {
    datasetId: '0334',
    gifPath: 'videos/0334-DsgkuIt.gif',
    imagePath: 'images/0334-DsgkuIt.jpg',
  },
  'crucifixo-inverso-halter': {
    datasetId: '0154',
    gifPath: 'videos/0154-aqvSOQE.gif',
    imagePath: 'images/0154-aqvSOQE.jpg',
  },
  'rosca-direta-barra-w': {
    datasetId: '0031',
    gifPath: 'videos/0031-25GPyDY.gif',
    imagePath: 'images/0031-25GPyDY.jpg',
  },
  'rosca-martelo-halteres': {
    datasetId: '0313',
    gifPath: 'videos/0313-slDvUAU.gif',
    imagePath: 'images/0313-slDvUAU.jpg',
  },
  'triceps-corda-polia': {
    datasetId: '0200',
    gifPath: 'videos/0200-dU605di.gif',
    imagePath: 'images/0200-dU605di.jpg',
  },
  'triceps-testa-barra': {
    datasetId: '0060',
    gifPath: 'videos/0060-h8LFzo9.gif',
    imagePath: 'images/0060-h8LFzo9.jpg',
  },
  'agachamento-livre': {
    datasetId: '0043',
    gifPath: 'videos/0043-qXTaZnJ.gif',
    imagePath: 'images/0043-qXTaZnJ.jpg',
  },
  'leg-press-45': {
    datasetId: '0739',
    gifPath: 'videos/0739-10Z2DXU.gif',
    imagePath: 'images/0739-10Z2DXU.jpg',
  },
  'cadeira-extensora': {
    datasetId: '0585',
    gifPath: 'videos/0585-my33uHU.gif',
    imagePath: 'images/0585-my33uHU.jpg',
  },
  'mesa-flexora': {
    datasetId: '0586',
    gifPath: 'videos/0586-17lJ1kr.gif',
    imagePath: 'images/0586-17lJ1kr.jpg',
  },
  'stiff-halteres': {
    datasetId: '0085',
    gifPath: 'videos/0085-wQ2c4XD.gif',
    imagePath: 'images/0085-wQ2c4XD.jpg',
  },
  'elevacao-pelvica': {
    datasetId: '1409',
    gifPath: 'videos/1409-qKBpF7I.gif',
    imagePath: 'images/1409-qKBpF7I.jpg',
  },
  'panturrilha-em-pe': {
    datasetId: '1372',
    gifPath: 'videos/1372-8ozhUIZ.gif',
    imagePath: 'images/1372-8ozhUIZ.jpg',
  },
  'abdominal-infra-paralelas': {
    datasetId: '0472',
    gifPath: 'videos/0472-I3tsCnC.gif',
    imagePath: 'images/0472-I3tsCnC.jpg',
  },
};

/**
 * Retorna o caminho do GIF 3D (`videos/xxxx.gif`) a partir do ID do exercício
 * (suporta tanto os IDs das fichas padrão quanto qualquer um dos 1.324 IDs de `exercises.json`).
 */
export function getGifPathByExerciseId(exerciseId: string): string | undefined {
  if (!exerciseId) return undefined;
  if (DEFAULT_EXERCISE_GIF_MAP[exerciseId]) {
    return DEFAULT_EXERCISE_GIF_MAP[exerciseId].gifPath;
  }
  if (cachedExercises) {
    const match = cachedExercises.find((ex) => ex.id === exerciseId);
    if (match?.gif_url) return match.gif_url;
  }
  return undefined;
}
