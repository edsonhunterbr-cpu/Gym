import { Exercise, WorkoutSheet } from '../types/gym';

export const INITIAL_EXERCISES: Exercise[] = [
  // Peito
  {
    id: 'supino-reto-barra',
    name: 'Supino Reto com Barra',
    targetMuscle: 'Peito',
    secondaryMuscles: ['Tríceps', 'Ombros'],
    equipment: 'Barra',
    instructions: [
      'Deite-se no banco com os olhos alinhados à barra.',
      'Aduza as escápulas e mantenha os pés firmes no chão.',
      'Desça a barra controladamente até o terço inferior do peitoral.',
      'Empurre na vertical até a extensão quase total dos braços.'
    ],
    tips: 'Mantenha os cotovelos a ~75 graus do tronco para proteger a articulação glenoumeral.'
  },
  {
    id: 'supino-inclinado-halteres',
    name: 'Supino Inclinado com Halteres',
    targetMuscle: 'Peito',
    secondaryMuscles: ['Ombros', 'Tríceps'],
    equipment: 'Halteres',
    instructions: [
      'Ajuste o banco em inclinação de 30° a 45°.',
      'Eleve os halteres alinhados à porção superior do tórax.',
      'Desça sentindo o alongamento do feixe clavicular e suba com firmeza.'
    ],
    tips: 'Evite inclinações acima de 45° para não transferir carga excessiva aos ombros.'
  },
  {
    id: 'crucifixo-cabo-polia',
    name: 'Crucifixo na Polia (Crossover)',
    targetMuscle: 'Peito',
    secondaryMuscles: ['Ombros'],
    equipment: 'Polia / Cabo',
    instructions: [
      'Posicione as roldanas na altura dos ombros ou mais altas.',
      'Mantenha uma perna à frente para estabilidade e cotovelos com leve flexão.',
      'Una as mãos à frente do peito realizando um arco e aperte o peitoral.'
    ],
    tips: 'Mantenha a tensão contínua sem bater as manoplas.'
  },
  {
    id: 'peck-deck',
    name: 'Peck Deck / Voador',
    targetMuscle: 'Peito',
    secondaryMuscles: [],
    equipment: 'Máquina',
    instructions: [
      'Ajuste o assento para que as manoplas fiquem na linha média do peitoral.',
      'Feche os braços contraindo com força e retorne controlando a carga.'
    ],
    tips: 'Mantenha o peito sempre estufado e escápulas travadas no encosto.'
  },

  // Costas
  {
    id: 'puxada-alta-frente',
    name: 'Puxada Alta Frontal',
    targetMuscle: 'Costas',
    secondaryMuscles: ['Bíceps'],
    equipment: 'Polia / Cabo',
    instructions: [
      'Ajuste o apoio dos joelhos para travar bem o corpo.',
      'Segure com pegada aberta e puxe até o nível da clavícula, direcionando os cotovelos para baixo e para trás.'
    ],
    tips: 'Não puxe com o tronco inclinado em demasia; use as dorsais para mover a carga.'
  },
  {
    id: 'remada-curvada-barra',
    name: 'Remada Curvada com Barra',
    targetMuscle: 'Costas',
    secondaryMuscles: ['Bíceps', 'Posterior'],
    equipment: 'Barra',
    instructions: [
      'Incline o tronco com coluna lombar neutra e joelhos levemente flexionados.',
      'Puxe a barra em direção ao umbigo mantendo os cotovelos rentes ao tronco.'
    ],
    tips: 'Mantenha o abdômen e glúteos ativos para preservar a integridade lombar.'
  },
  {
    id: 'remada-baixa-triangulo',
    name: 'Remada Baixa com Triângulo',
    targetMuscle: 'Costas',
    secondaryMuscles: ['Bíceps'],
    equipment: 'Polia / Cabo',
    instructions: [
      'Sente com as pernas semiflexionadas e coluna ereta.',
      'Puxe o pegador até o abdômen esmagando as escápulas.'
    ],
    tips: 'Controle a fase excêntrica sem curvar as costas excessivamente.'
  },
  {
    id: 'puxada-articulada',
    name: 'Remada Cavalinho / Articulada',
    targetMuscle: 'Costas',
    secondaryMuscles: ['Bíceps'],
    equipment: 'Máquina',
    instructions: [
      'Apoie o peito na almofada se for máquina articulada.',
      'Puxe com força usando as costas e aperte no topo.'
    ],
    tips: 'Permite isolar as costas com menos sobrecarga na lombar.'
  },

  // Pernas
  {
    id: 'agachamento-livre',
    name: 'Agachamento Livre com Barra',
    targetMuscle: 'Quadríceps',
    secondaryMuscles: ['Glúteos', 'Posterior'],
    equipment: 'Barra',
    instructions: [
      'Barra apoiada sobre o trapézio, pés afastados na largura dos ombros.',
      'Inicie a descida empurrando o quadril para trás e dobrando os joelhos.',
      'Desça até 90° ou profundidade confortável mantendo o tronco firme.',
      'Empurre o piso com os calcanhares para retornar.'
    ],
    tips: 'Mantenha o peito aberto e não deixe os joelhos colapsarem para dentro (valgo).'
  },
  {
    id: 'leg-press-45',
    name: 'Leg Press 45°',
    targetMuscle: 'Quadríceps',
    secondaryMuscles: ['Glúteos'],
    equipment: 'Máquina',
    instructions: [
      'Posicione as costas coladas no encosto.',
      'Pés no meio da plataforma na largura do quadril.',
      'Flexione os joelhos sem levantar a bacia do assento e empurre de volta.'
    ],
    tips: 'Nunca estenda totalmente os joelhos a ponto de travar a articulação na subida.'
  },
  {
    id: 'cadeira-extensora',
    name: 'Cadeira Extensora',
    targetMuscle: 'Quadríceps',
    secondaryMuscles: [],
    equipment: 'Máquina',
    instructions: [
      'Ajuste o rolo na linha da tíbia/tornozelo.',
      'Estenda os joelhos até a contração máxima e pause 1 segundo no topo.',
      'Desça em 2 a 3 segundos.'
    ],
    tips: 'Excelente finalizador para exaustão e estímulo metabólico.'
  },
  {
    id: 'stiff-halteres',
    name: 'Stiff com Halteres',
    targetMuscle: 'Posterior',
    secondaryMuscles: ['Glúteos'],
    equipment: 'Halteres',
    instructions: [
      'Pés na largura do quadril, joelhos levemente destravados.',
      'Incline o tronco projetando o quadril para trás como se fosse fechar uma porta.',
      'Desça até o meio da canela e volte contraindo glúteos e posteriores.'
    ],
    tips: 'Sinta o alongamento da cadeia posterior sem curvar a espinha.'
  },
  {
    id: 'mesa-flexora',
    name: 'Mesa Flexora',
    targetMuscle: 'Posterior',
    secondaryMuscles: [],
    equipment: 'Máquina',
    instructions: [
      'Deite de bruços e posicione o rolo logo acima dos calcanhares.',
      'Puxe os calcanhares em direção aos glúteos sem levantar a cintura.'
    ],
    tips: 'Concentre a força nos isquiotibiais com cadência controlada.'
  },
  {
    id: 'elevacao-pelvica',
    name: 'Elevação Pélvica com Barra',
    targetMuscle: 'Glúteos',
    secondaryMuscles: ['Posterior'],
    equipment: 'Barra',
    instructions: [
      'Apoie as costas no banco e a barra sobre a região do quadril com proteção.',
      'Empurre o chão com os calcanhares elevando o quadril até alinhar com o tronco.',
      'Aperte os glúteos por 2 segundos no ponto mais alto.'
    ],
    tips: 'Mantenha o queixo apontando para o peito para proteger a coluna.'
  },

  // Ombros
  {
    id: 'desenvolvimento-halteres',
    name: 'Desenvolvimento com Halteres',
    targetMuscle: 'Ombros',
    secondaryMuscles: ['Tríceps'],
    equipment: 'Halteres',
    instructions: [
      'Sentado com banco a 85°, erga os pesos ao nível dos ombros.',
      'Empurre para cima com movimento fluído e desça até a linha das orelhas.'
    ],
    tips: 'Cotovelos levemente projetados para a frente no plano escapular.'
  },
  {
    id: 'elevacao-lateral-halteres',
    name: 'Elevação Lateral com Halteres',
    targetMuscle: 'Ombros',
    secondaryMuscles: [],
    equipment: 'Halteres',
    instructions: [
      'Em pé, tronco levemente inclinado para a frente.',
      'Eleve os braços lateralmente até a altura dos ombros e desça lento.'
    ],
    tips: 'Pense em erguer os cotovelos e afastar os pesos lateralmente.'
  },
  {
    id: 'crucifixo-inverso-halter',
    name: 'Crucifixo Invertido com Halteres',
    targetMuscle: 'Ombros',
    secondaryMuscles: ['Costas'],
    equipment: 'Halteres',
    instructions: [
      'Tronco inclinado a 45° ou deitado no banco inclinado.',
      'Abra os braços trabalhando o deltoide posterior.'
    ],
    tips: 'Foco na porção traseira do ombro para postura e equilíbrio articular.'
  },

  // Braços
  {
    id: 'rosca-direta-barra-w',
    name: 'Rosca Direta com Barra W',
    targetMuscle: 'Bíceps',
    secondaryMuscles: [],
    equipment: 'Barra',
    instructions: [
      'Cotovelos fixados ao lado do tronco.',
      'Flexione os braços trazendo a barra para cima sem balançar a lombar.',
      'Desça estendendo de forma controlada.'
    ],
    tips: 'Mantenha a pegada firme na angulação anatômica da barra W.'
  },
  {
    id: 'rosca-martelo-halteres',
    name: 'Rosca Martelo com Halteres',
    targetMuscle: 'Bíceps',
    secondaryMuscles: [],
    equipment: 'Halteres',
    instructions: [
      'Pegada neutra (palmas voltadas uma para a outra).',
      'Eleve os halteres focando no braquial e antebraço.'
    ],
    tips: 'Excelente para espessura do braço e força de pegada.'
  },
  {
    id: 'triceps-corda-polia',
    name: 'Tríceps Corda na Polia',
    targetMuscle: 'Tríceps',
    secondaryMuscles: [],
    equipment: 'Polia / Cabo',
    instructions: [
      'Polia alta com corda.',
      'Estenda os cotovelos para baixo e afaste as pontas no final do percurso.',
      'Retorne até 90 graus sem mexer os cotovelos do lugar.'
    ],
    tips: 'Evite projetar os ombros para a frente na tentativa de usar o peso do corpo.'
  },
  {
    id: 'triceps-testa-barra',
    name: 'Tríceps Testa com Barra W',
    targetMuscle: 'Tríceps',
    secondaryMuscles: [],
    equipment: 'Barra',
    instructions: [
      'Deitado no banco reto, braços verticais.',
      'Flexione apenas os antebraços descendo a barra em direção à testa.',
      'Estenda de volta até a contração do tríceps.'
    ],
    tips: 'Mantenha os cotovelos alinhados e fechados.'
  },

  // Panturrilha & Abdômen
  {
    id: 'panturrilha-em-pe',
    name: 'Gêmeos / Panturrilha em Pé',
    targetMuscle: 'Panturrilha',
    secondaryMuscles: [],
    equipment: 'Máquina',
    instructions: [
      'Ponta dos pés na borda da plataforma.',
      'Desça o calcanhar ao máximo sentindo o alongamento da fáscia.',
      'Suba na ponta máxima e segure 1 segundo no topo.'
    ],
    tips: 'A pausa no ponto inferior elimina o efeito mola e maximiza hipertrofia.'
  },
  {
    id: 'abdominal-infra-paralelas',
    name: 'Abdominal Infra na Paralela / Suspenso',
    targetMuscle: 'Abdômen',
    secondaryMuscles: [],
    equipment: 'Peso do Corpo',
    instructions: [
      'Apoie os antebraços e eleve as pernas flexionadas ou retas.',
      'Enrole a pelve em direção ao tórax para ativação correta do abdômen.'
    ],
    tips: 'Não faça apenas balanço de quadril; curve a coluna inferior.'
  }
];

// Fichas Padrão de Treino (Divisão ABCD Profissional)
export const INITIAL_SHEETS: WorkoutSheet[] = [
  {
    id: 'sheet-a',
    letter: 'A',
    name: 'Ficha A — Peitoral & Tríceps',
    description: 'Foco em força, cadeia anterior de empurrar e tríceps.',
    dayOfWeek: 1, // Segunda
    targetMuscles: ['Peito', 'Tríceps', 'Ombros'],
    exercises: [
      {
        exerciseId: 'supino-reto-barra',
        exerciseName: 'Supino Reto com Barra',
        targetMuscle: 'Peito',
        restTimeSeconds: 90,
        notes: 'Aquecer bem antes das séries de trabalho',
        lastSessionSets: [
          { weight: 80, reps: 10 },
          { weight: 85, reps: 8 },
          { weight: 87.5, reps: 6 }
        ],
        sets: [
          { setNumber: 1, weight: 80, reps: 10, completed: false },
          { setNumber: 2, weight: 85, reps: 8, completed: false },
          { setNumber: 3, weight: 87.5, reps: 6, completed: false },
          { setNumber: 4, weight: 90, reps: 6, completed: false }
        ]
      },
      {
        exerciseId: 'supino-inclinado-halteres',
        exerciseName: 'Supino Inclinado com Halteres',
        targetMuscle: 'Peito',
        restTimeSeconds: 75,
        lastSessionSets: [
          { weight: 26, reps: 10 },
          { weight: 28, reps: 8 },
          { weight: 30, reps: 8 }
        ],
        sets: [
          { setNumber: 1, weight: 28, reps: 10, completed: false },
          { setNumber: 2, weight: 30, reps: 8, completed: false },
          { setNumber: 3, weight: 30, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'crucifixo-cabo-polia',
        exerciseName: 'Crucifixo na Polia (Crossover)',
        targetMuscle: 'Peito',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 15, reps: 12, completed: false },
          { setNumber: 2, weight: 17.5, reps: 10, completed: false },
          { setNumber: 3, weight: 17.5, reps: 10, completed: false }
        ]
      },
      {
        exerciseId: 'triceps-corda-polia',
        exerciseName: 'Tríceps Corda na Polia',
        targetMuscle: 'Tríceps',
        restTimeSeconds: 60,
        lastSessionSets: [
          { weight: 35, reps: 12 },
          { weight: 40, reps: 10 }
        ],
        sets: [
          { setNumber: 1, weight: 40, reps: 12, completed: false },
          { setNumber: 2, weight: 45, reps: 10, completed: false },
          { setNumber: 3, weight: 45, reps: 10, completed: false }
        ]
      },
      {
        exerciseId: 'triceps-testa-barra',
        exerciseName: 'Tríceps Testa com Barra W',
        targetMuscle: 'Tríceps',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 25, reps: 10, completed: false },
          { setNumber: 2, weight: 28, reps: 8, completed: false },
          { setNumber: 3, weight: 28, reps: 8, completed: false }
        ]
      }
    ]
  },
  {
    id: 'sheet-b',
    letter: 'B',
    name: 'Ficha B — Dorsais, Bíceps & Abdômen',
    description: 'Densidade dorsal, puxadas verticais e braço anterior.',
    dayOfWeek: 2, // Terça
    targetMuscles: ['Costas', 'Bíceps', 'Abdômen'],
    exercises: [
      {
        exerciseId: 'puxada-alta-frente',
        exerciseName: 'Puxada Alta Frontal',
        targetMuscle: 'Costas',
        restTimeSeconds: 90,
        lastSessionSets: [
          { weight: 65, reps: 10 },
          { weight: 70, reps: 8 }
        ],
        sets: [
          { setNumber: 1, weight: 70, reps: 10, completed: false },
          { setNumber: 2, weight: 75, reps: 8, completed: false },
          { setNumber: 3, weight: 75, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'remada-curvada-barra',
        exerciseName: 'Remada Curvada com Barra',
        targetMuscle: 'Costas',
        restTimeSeconds: 90,
        lastSessionSets: [
          { weight: 60, reps: 10 },
          { weight: 65, reps: 8 }
        ],
        sets: [
          { setNumber: 1, weight: 65, reps: 10, completed: false },
          { setNumber: 2, weight: 70, reps: 8, completed: false },
          { setNumber: 3, weight: 70, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'remada-baixa-triangulo',
        exerciseName: 'Remada Baixa com Triângulo',
        targetMuscle: 'Costas',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 55, reps: 12, completed: false },
          { setNumber: 2, weight: 60, reps: 10, completed: false },
          { setNumber: 3, weight: 65, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'rosca-direta-barra-w',
        exerciseName: 'Rosca Direta com Barra W',
        targetMuscle: 'Bíceps',
        restTimeSeconds: 60,
        lastSessionSets: [
          { weight: 30, reps: 10 },
          { weight: 32, reps: 8 }
        ],
        sets: [
          { setNumber: 1, weight: 32, reps: 10, completed: false },
          { setNumber: 2, weight: 34, reps: 8, completed: false },
          { setNumber: 3, weight: 34, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'rosca-martelo-halteres',
        exerciseName: 'Rosca Martelo com Halteres',
        targetMuscle: 'Bíceps',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 16, reps: 12, completed: false },
          { setNumber: 2, weight: 18, reps: 10, completed: false },
          { setNumber: 3, weight: 18, reps: 10, completed: false }
        ]
      },
      {
        exerciseId: 'abdominal-infra-paralelas',
        exerciseName: 'Abdominal Infra na Paralela / Suspenso',
        targetMuscle: 'Abdômen',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 0, reps: 15, completed: false },
          { setNumber: 2, weight: 0, reps: 15, completed: false },
          { setNumber: 3, weight: 0, reps: 12, completed: false }
        ]
      }
    ]
  },
  {
    id: 'sheet-c',
    letter: 'C',
    name: 'Ficha C — Membros Inferiores Completo',
    description: 'Quadríceps, posteriores, glúteos e panturrilhas com volume pesado.',
    dayOfWeek: 4, // Quinta
    targetMuscles: ['Quadríceps', 'Posterior', 'Glúteos', 'Panturrilha'],
    exercises: [
      {
        exerciseId: 'agachamento-livre',
        exerciseName: 'Agachamento Livre com Barra',
        targetMuscle: 'Quadríceps',
        restTimeSeconds: 120,
        notes: 'Descanso de 2 minutos para recuperação do SNC',
        lastSessionSets: [
          { weight: 85, reps: 8 },
          { weight: 87.5, reps: 8 }
        ],
        sets: [
          { setNumber: 1, weight: 87.5, reps: 8, completed: false },
          { setNumber: 2, weight: 90, reps: 8, completed: false },
          { setNumber: 3, weight: 95, reps: 6, completed: false },
          { setNumber: 4, weight: 100, reps: 5, completed: false }
        ]
      },
      {
        exerciseId: 'leg-press-45',
        exerciseName: 'Leg Press 45°',
        targetMuscle: 'Quadríceps',
        restTimeSeconds: 90,
        lastSessionSets: [
          { weight: 150, reps: 10 },
          { weight: 152.5, reps: 10 }
        ],
        sets: [
          { setNumber: 1, weight: 155, reps: 10, completed: false },
          { setNumber: 2, weight: 160, reps: 10, completed: false },
          { setNumber: 3, weight: 170, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'cadeira-extensora',
        exerciseName: 'Cadeira Extensora',
        targetMuscle: 'Quadríceps',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 50, reps: 12, completed: false },
          { setNumber: 2, weight: 55, reps: 10, completed: false },
          { setNumber: 3, weight: 55, reps: 10, completed: false }
        ]
      },
      {
        exerciseId: 'stiff-halteres',
        exerciseName: 'Stiff com Halteres',
        targetMuscle: 'Posterior',
        restTimeSeconds: 90,
        sets: [
          { setNumber: 1, weight: 26, reps: 10, completed: false },
          { setNumber: 2, weight: 28, reps: 10, completed: false },
          { setNumber: 3, weight: 30, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'mesa-flexora',
        exerciseName: 'Mesa Flexora',
        targetMuscle: 'Posterior',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 45, reps: 12, completed: false },
          { setNumber: 2, weight: 50, reps: 10, completed: false },
          { setNumber: 3, weight: 50, reps: 10, completed: false }
        ]
      },
      {
        exerciseId: 'panturrilha-em-pe',
        exerciseName: 'Gêmeos / Panturrilha em Pé',
        targetMuscle: 'Panturrilha',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 75, reps: 15, completed: false },
          { setNumber: 2, weight: 80, reps: 12, completed: false },
          { setNumber: 3, weight: 80, reps: 12, completed: false },
          { setNumber: 4, weight: 85, reps: 10, completed: false }
        ]
      }
    ]
  },
  {
    id: 'sheet-d',
    letter: 'D',
    name: 'Ficha D — Ombros, Trapézio & Core',
    description: 'Deltoides anterior, lateral e posterior com estímulo para largura de ombros.',
    dayOfWeek: 5, // Sexta
    targetMuscles: ['Ombros', 'Abdômen'],
    exercises: [
      {
        exerciseId: 'desenvolvimento-halteres',
        exerciseName: 'Desenvolvimento com Halteres',
        targetMuscle: 'Ombros',
        restTimeSeconds: 90,
        sets: [
          { setNumber: 1, weight: 22, reps: 10, completed: false },
          { setNumber: 2, weight: 24, reps: 8, completed: false },
          { setNumber: 3, weight: 24, reps: 8, completed: false }
        ]
      },
      {
        exerciseId: 'elevacao-lateral-halteres',
        exerciseName: 'Elevação Lateral com Halteres',
        targetMuscle: 'Ombros',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 12, reps: 15, completed: false },
          { setNumber: 2, weight: 14, reps: 12, completed: false },
          { setNumber: 3, weight: 14, reps: 12, completed: false },
          { setNumber: 4, weight: 12, reps: 15, completed: false }
        ]
      },
      {
        exerciseId: 'crucifixo-inverso-halter',
        exerciseName: 'Crucifixo Invertido com Halteres',
        targetMuscle: 'Ombros',
        restTimeSeconds: 60,
        sets: [
          { setNumber: 1, weight: 10, reps: 12, completed: false },
          { setNumber: 2, weight: 12, reps: 10, completed: false },
          { setNumber: 3, weight: 12, reps: 10, completed: false }
        ]
      }
    ]
  }
];
