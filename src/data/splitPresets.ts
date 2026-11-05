import { WorkoutSheet } from '../types/gym';
import { TrainingSplitType } from '../types/splits';

export function getPresetSheets(splitType: TrainingSplitType): WorkoutSheet[] {
  switch (splitType) {
    case 'ABC':
      return [
        {
          id: 'sheet-a',
          letter: 'A',
          name: 'Ficha A — Push (Peito, Ombros e Tríceps)',
          description: 'Cadeia de empurrar completa.',
          dayOfWeek: 1, // Segunda
          targetMuscles: ['Peito', 'Ombros', 'Tríceps'],
          exercises: [
            {
              exerciseId: 'supino-reto-barra',
              exerciseName: 'Supino Reto com Barra',
              targetMuscle: 'Peito',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 70, reps: 10, completed: false },
                { setNumber: 2, weight: 75, reps: 8, completed: false },
                { setNumber: 3, weight: 80, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'supino-inclinado-halteres',
              exerciseName: 'Supino Inclinado com Halteres',
              targetMuscle: 'Peito',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 24, reps: 10, completed: false },
                { setNumber: 2, weight: 26, reps: 8, completed: false },
                { setNumber: 3, weight: 26, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'desenvolvimento-halteres',
              exerciseName: 'Desenvolvimento com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 20, reps: 10, completed: false },
                { setNumber: 2, weight: 22, reps: 8, completed: false },
                { setNumber: 3, weight: 22, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'elevacao-lateral-halteres',
              exerciseName: 'Elevação Lateral com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 12, reps: 15, completed: false },
                { setNumber: 2, weight: 12, reps: 12, completed: false },
                { setNumber: 3, weight: 12, reps: 12, completed: false }
              ]
            },
            {
              exerciseId: 'triceps-corda-polia',
              exerciseName: 'Tríceps Corda na Polia',
              targetMuscle: 'Tríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 35, reps: 12, completed: false },
                { setNumber: 2, weight: 40, reps: 10, completed: false },
                { setNumber: 3, weight: 40, reps: 10, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-b',
          letter: 'B',
          name: 'Ficha B — Pull (Costas e Bíceps)',
          description: 'Cadeia de puxar com ênfase em densidade e largura dorsal.',
          dayOfWeek: 3, // Quarta
          targetMuscles: ['Costas', 'Bíceps'],
          exercises: [
            {
              exerciseId: 'puxada-alta-frente',
              exerciseName: 'Puxada Alta Frontal',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 65, reps: 10, completed: false },
                { setNumber: 2, weight: 70, reps: 8, completed: false },
                { setNumber: 3, weight: 75, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'remada-curvada-barra',
              exerciseName: 'Remada Curvada com Barra',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 60, reps: 10, completed: false },
                { setNumber: 2, weight: 65, reps: 8, completed: false },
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
                { setNumber: 2, weight: 60, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'rosca-direta-barra-w',
              exerciseName: 'Rosca Direta com Barra W',
              targetMuscle: 'Bíceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 28, reps: 10, completed: false },
                { setNumber: 2, weight: 30, reps: 8, completed: false },
                { setNumber: 3, weight: 32, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'rosca-martelo-halteres',
              exerciseName: 'Rosca Martelo com Halteres',
              targetMuscle: 'Bíceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 14, reps: 12, completed: false },
                { setNumber: 2, weight: 16, reps: 10, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-c',
          letter: 'C',
          name: 'Ficha C — Legs (Pernas Completo e Panturrilha)',
          description: 'Membros inferiores completo com quadríceps, posterior e panturrilha.',
          dayOfWeek: 5, // Sexta
          targetMuscles: ['Quadríceps', 'Posterior', 'Glúteos', 'Panturrilha'],
          exercises: [
            {
              exerciseId: 'agachamento-livre',
              exerciseName: 'Agachamento Livre com Barra',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 120,
              sets: [
                { setNumber: 1, weight: 80, reps: 10, completed: false },
                { setNumber: 2, weight: 85, reps: 8, completed: false },
                { setNumber: 3, weight: 90, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'leg-press-45',
              exerciseName: 'Leg Press 45°',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 140, reps: 10, completed: false },
                { setNumber: 2, weight: 150, reps: 10, completed: false },
                { setNumber: 3, weight: 160, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'cadeira-extensora',
              exerciseName: 'Cadeira Extensora',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 45, reps: 12, completed: false },
                { setNumber: 2, weight: 50, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'stiff-halteres',
              exerciseName: 'Stiff com Halteres',
              targetMuscle: 'Posterior',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 24, reps: 10, completed: false },
                { setNumber: 2, weight: 26, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'panturrilha-em-pe',
              exerciseName: 'Gêmeos / Panturrilha em Pé',
              targetMuscle: 'Panturrilha',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 70, reps: 15, completed: false },
                { setNumber: 2, weight: 75, reps: 12, completed: false },
                { setNumber: 3, weight: 75, reps: 12, completed: false }
              ]
            }
          ]
        }
      ];

    case 'ABA_BAB':
      return [
        {
          id: 'sheet-a',
          letter: 'A',
          name: 'Ficha A — Superiores (Peito, Costas, Ombros e Braços)',
          description: 'Treino A da divisão ABA/BAB. Foco em força da cintura escapular e tronco.',
          dayOfWeek: 1, // Segunda
          targetMuscles: ['Peito', 'Costas', 'Ombros', 'Tríceps', 'Bíceps'],
          exercises: [
            {
              exerciseId: 'supino-reto-barra',
              exerciseName: 'Supino Reto com Barra',
              targetMuscle: 'Peito',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 75, reps: 10, completed: false },
                { setNumber: 2, weight: 80, reps: 8, completed: false },
                { setNumber: 3, weight: 85, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'puxada-alta-frente',
              exerciseName: 'Puxada Alta Frontal',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 65, reps: 10, completed: false },
                { setNumber: 2, weight: 70, reps: 8, completed: false },
                { setNumber: 3, weight: 75, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'desenvolvimento-halteres',
              exerciseName: 'Desenvolvimento com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 20, reps: 10, completed: false },
                { setNumber: 2, weight: 22, reps: 8, completed: false },
                { setNumber: 3, weight: 22, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'rosca-direta-barra-w',
              exerciseName: 'Rosca Direta com Barra W',
              targetMuscle: 'Bíceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 28, reps: 10, completed: false },
                { setNumber: 2, weight: 30, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'triceps-corda-polia',
              exerciseName: 'Tríceps Corda na Polia',
              targetMuscle: 'Tríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 35, reps: 12, completed: false },
                { setNumber: 2, weight: 40, reps: 10, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-b',
          letter: 'B',
          name: 'Ficha B — Inferiores & Core (Pernas, Glúteos e Abdômen)',
          description: 'Treino B da divisão ABA/BAB. Sobrecarga máxima de pernas.',
          dayOfWeek: 3, // Quarta
          targetMuscles: ['Quadríceps', 'Posterior', 'Glúteos', 'Panturrilha', 'Abdômen'],
          exercises: [
            {
              exerciseId: 'agachamento-livre',
              exerciseName: 'Agachamento Livre com Barra',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 120,
              sets: [
                { setNumber: 1, weight: 80, reps: 10, completed: false },
                { setNumber: 2, weight: 85, reps: 8, completed: false },
                { setNumber: 3, weight: 90, reps: 6, completed: false },
                { setNumber: 4, weight: 95, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'leg-press-45',
              exerciseName: 'Leg Press 45°',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 150, reps: 10, completed: false },
                { setNumber: 2, weight: 160, reps: 10, completed: false },
                { setNumber: 3, weight: 170, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'stiff-halteres',
              exerciseName: 'Stiff com Halteres',
              targetMuscle: 'Posterior',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 26, reps: 10, completed: false },
                { setNumber: 2, weight: 28, reps: 8, completed: false },
                { setNumber: 3, weight: 28, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'panturrilha-em-pe',
              exerciseName: 'Gêmeos / Panturrilha em Pé',
              targetMuscle: 'Panturrilha',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 75, reps: 15, completed: false },
                { setNumber: 2, weight: 80, reps: 12, completed: false }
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
        }
      ];

    case 'UPPER_LOWER':
      return [
        {
          id: 'sheet-a',
          letter: 'A',
          name: 'Ficha A — Upper 1 (Foco Força Superior)',
          description: 'Trabalho pesado com exercícios multiarticulares de tronco.',
          dayOfWeek: 1,
          targetMuscles: ['Peito', 'Costas', 'Ombros', 'Tríceps', 'Bíceps'],
          exercises: [
            {
              exerciseId: 'supino-reto-barra',
              exerciseName: 'Supino Reto com Barra',
              targetMuscle: 'Peito',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 75, reps: 8, completed: false },
                { setNumber: 2, weight: 80, reps: 6, completed: false },
                { setNumber: 3, weight: 85, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'remada-curvada-barra',
              exerciseName: 'Remada Curvada com Barra',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 65, reps: 8, completed: false },
                { setNumber: 2, weight: 70, reps: 6, completed: false },
                { setNumber: 3, weight: 70, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'desenvolvimento-halteres',
              exerciseName: 'Desenvolvimento com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 22, reps: 8, completed: false },
                { setNumber: 2, weight: 24, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'rosca-direta-barra-w',
              exerciseName: 'Rosca Direta com Barra W',
              targetMuscle: 'Bíceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 30, reps: 10, completed: false },
                { setNumber: 2, weight: 32, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'triceps-corda-polia',
              exerciseName: 'Tríceps Corda na Polia',
              targetMuscle: 'Tríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 40, reps: 10, completed: false },
                { setNumber: 2, weight: 45, reps: 8, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-b',
          letter: 'B',
          name: 'Ficha B — Lower 1 (Foco Quadríceps & Panturrilha)',
          description: 'Cadeia anterior pesada de pernas.',
          dayOfWeek: 2,
          targetMuscles: ['Quadríceps', 'Glúteos', 'Panturrilha'],
          exercises: [
            {
              exerciseId: 'agachamento-livre',
              exerciseName: 'Agachamento Livre com Barra',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 120,
              sets: [
                { setNumber: 1, weight: 85, reps: 8, completed: false },
                { setNumber: 2, weight: 90, reps: 6, completed: false },
                { setNumber: 3, weight: 95, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'leg-press-45',
              exerciseName: 'Leg Press 45°',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 160, reps: 10, completed: false },
                { setNumber: 2, weight: 170, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'cadeira-extensora',
              exerciseName: 'Cadeira Extensora',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 50, reps: 12, completed: false },
                { setNumber: 2, weight: 55, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'panturrilha-em-pe',
              exerciseName: 'Gêmeos / Panturrilha em Pé',
              targetMuscle: 'Panturrilha',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 80, reps: 12, completed: false },
                { setNumber: 2, weight: 85, reps: 10, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-c',
          letter: 'C',
          name: 'Ficha C — Upper 2 (Foco Hipertrofia & Volume)',
          description: 'Variação com halteres e cabos para estímulo metabólico.',
          dayOfWeek: 4,
          targetMuscles: ['Peito', 'Costas', 'Ombros'],
          exercises: [
            {
              exerciseId: 'supino-inclinado-halteres',
              exerciseName: 'Supino Inclinado com Halteres',
              targetMuscle: 'Peito',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 26, reps: 10, completed: false },
                { setNumber: 2, weight: 28, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'puxada-alta-frente',
              exerciseName: 'Puxada Alta Frontal',
              targetMuscle: 'Costas',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 65, reps: 10, completed: false },
                { setNumber: 2, weight: 70, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'elevacao-lateral-halteres',
              exerciseName: 'Elevação Lateral com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 12, reps: 15, completed: false },
                { setNumber: 2, weight: 14, reps: 12, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-d',
          letter: 'D',
          name: 'Ficha D — Lower 2 (Foco Posterior, Glúteo & Abdômen)',
          description: 'Cadeia posterior pesada com stiff e flexora.',
          dayOfWeek: 5,
          targetMuscles: ['Posterior', 'Glúteos', 'Abdômen'],
          exercises: [
            {
              exerciseId: 'stiff-halteres',
              exerciseName: 'Stiff com Halteres',
              targetMuscle: 'Posterior',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 28, reps: 10, completed: false },
                { setNumber: 2, weight: 30, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'mesa-flexora',
              exerciseName: 'Mesa Flexora',
              targetMuscle: 'Posterior',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 45, reps: 12, completed: false },
                { setNumber: 2, weight: 50, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'abdominal-infra-paralelas',
              exerciseName: 'Abdominal Infra na Paralela / Suspenso',
              targetMuscle: 'Abdômen',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 0, reps: 15, completed: false },
                { setNumber: 2, weight: 0, reps: 12, completed: false }
              ]
            }
          ]
        }
      ];

    case 'FULL_BODY_3X':
      return [
        {
          id: 'sheet-a',
          letter: 'A',
          name: 'Full Body — Sessão A (Agachamento & Supino)',
          description: 'Estimula todos os grupos com agachamento e supino reto.',
          dayOfWeek: 1,
          targetMuscles: ['Quadríceps', 'Peito', 'Costas', 'Abdômen'],
          exercises: [
            {
              exerciseId: 'agachamento-livre',
              exerciseName: 'Agachamento Livre com Barra',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 120,
              sets: [
                { setNumber: 1, weight: 80, reps: 8, completed: false },
                { setNumber: 2, weight: 85, reps: 6, completed: false },
                { setNumber: 3, weight: 85, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'supino-reto-barra',
              exerciseName: 'Supino Reto com Barra',
              targetMuscle: 'Peito',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 75, reps: 8, completed: false },
                { setNumber: 2, weight: 80, reps: 6, completed: false },
                { setNumber: 3, weight: 80, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'remada-curvada-barra',
              exerciseName: 'Remada Curvada com Barra',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 60, reps: 8, completed: false },
                { setNumber: 2, weight: 65, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'abdominal-infra-paralelas',
              exerciseName: 'Abdominal Infra na Paralela / Suspenso',
              targetMuscle: 'Abdômen',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 0, reps: 15, completed: false },
                { setNumber: 2, weight: 0, reps: 15, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-b',
          letter: 'B',
          name: 'Full Body — Sessão B (Stiff & Desenvolvimento)',
          description: 'Cadeia posterior e ombros com exercícios compostos.',
          dayOfWeek: 3,
          targetMuscles: ['Posterior', 'Ombros', 'Costas', 'Tríceps', 'Bíceps'],
          exercises: [
            {
              exerciseId: 'stiff-halteres',
              exerciseName: 'Stiff com Halteres',
              targetMuscle: 'Posterior',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 26, reps: 10, completed: false },
                { setNumber: 2, weight: 28, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'desenvolvimento-halteres',
              exerciseName: 'Desenvolvimento com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 20, reps: 10, completed: false },
                { setNumber: 2, weight: 22, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'puxada-alta-frente',
              exerciseName: 'Puxada Alta Frontal',
              targetMuscle: 'Costas',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 65, reps: 10, completed: false },
                { setNumber: 2, weight: 70, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'rosca-direta-barra-w',
              exerciseName: 'Rosca Direta com Barra W',
              targetMuscle: 'Bíceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 28, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'triceps-corda-polia',
              exerciseName: 'Tríceps Corda na Polia',
              targetMuscle: 'Tríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 35, reps: 12, completed: false }
              ]
            }
          ]
        }
      ];

    case 'ABCD':
    default:
      return [
        {
          id: 'sheet-a',
          letter: 'A',
          name: 'Ficha A — Peitoral & Tríceps',
          description: 'Foco em força, peitoral e tríceps.',
          dayOfWeek: 1,
          targetMuscles: ['Peito', 'Tríceps', 'Ombros'],
          exercises: [
            {
              exerciseId: 'supino-reto-barra',
              exerciseName: 'Supino Reto com Barra',
              targetMuscle: 'Peito',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 80, reps: 10, completed: false },
                { setNumber: 2, weight: 85, reps: 8, completed: false },
                { setNumber: 3, weight: 87.5, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'supino-inclinado-halteres',
              exerciseName: 'Supino Inclinado com Halteres',
              targetMuscle: 'Peito',
              restTimeSeconds: 75,
              sets: [
                { setNumber: 1, weight: 28, reps: 10, completed: false },
                { setNumber: 2, weight: 30, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'triceps-corda-polia',
              exerciseName: 'Tríceps Corda na Polia',
              targetMuscle: 'Tríceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 40, reps: 12, completed: false },
                { setNumber: 2, weight: 45, reps: 10, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-b',
          letter: 'B',
          name: 'Ficha B — Dorsais, Bíceps & Abdômen',
          description: 'Densidade dorsal e braço anterior.',
          dayOfWeek: 2,
          targetMuscles: ['Costas', 'Bíceps', 'Abdômen'],
          exercises: [
            {
              exerciseId: 'puxada-alta-frente',
              exerciseName: 'Puxada Alta Frontal',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 70, reps: 10, completed: false },
                { setNumber: 2, weight: 75, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'remada-curvada-barra',
              exerciseName: 'Remada Curvada com Barra',
              targetMuscle: 'Costas',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 65, reps: 10, completed: false },
                { setNumber: 2, weight: 70, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'rosca-direta-barra-w',
              exerciseName: 'Rosca Direta com Barra W',
              targetMuscle: 'Bíceps',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 32, reps: 10, completed: false },
                { setNumber: 2, weight: 34, reps: 8, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-c',
          letter: 'C',
          name: 'Ficha C — Membros Inferiores Completo',
          description: 'Quadríceps, posteriores e panturrilhas.',
          dayOfWeek: 4,
          targetMuscles: ['Quadríceps', 'Posterior', 'Panturrilha'],
          exercises: [
            {
              exerciseId: 'agachamento-livre',
              exerciseName: 'Agachamento Livre com Barra',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 120,
              sets: [
                { setNumber: 1, weight: 87.5, reps: 8, completed: false },
                { setNumber: 2, weight: 90, reps: 8, completed: false },
                { setNumber: 3, weight: 95, reps: 6, completed: false }
              ]
            },
            {
              exerciseId: 'leg-press-45',
              exerciseName: 'Leg Press 45°',
              targetMuscle: 'Quadríceps',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 155, reps: 10, completed: false },
                { setNumber: 2, weight: 160, reps: 10, completed: false }
              ]
            },
            {
              exerciseId: 'panturrilha-em-pe',
              exerciseName: 'Gêmeos / Panturrilha em Pé',
              targetMuscle: 'Panturrilha',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 75, reps: 15, completed: false },
                { setNumber: 2, weight: 80, reps: 12, completed: false }
              ]
            }
          ]
        },
        {
          id: 'sheet-d',
          letter: 'D',
          name: 'Ficha D — Ombros & Trapézio',
          description: 'Deltoides completo com ênfase em largura.',
          dayOfWeek: 5,
          targetMuscles: ['Ombros', 'Abdômen'],
          exercises: [
            {
              exerciseId: 'desenvolvimento-halteres',
              exerciseName: 'Desenvolvimento com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 90,
              sets: [
                { setNumber: 1, weight: 22, reps: 10, completed: false },
                { setNumber: 2, weight: 24, reps: 8, completed: false }
              ]
            },
            {
              exerciseId: 'elevacao-lateral-halteres',
              exerciseName: 'Elevação Lateral com Halteres',
              targetMuscle: 'Ombros',
              restTimeSeconds: 60,
              sets: [
                { setNumber: 1, weight: 12, reps: 15, completed: false },
                { setNumber: 2, weight: 14, reps: 12, completed: false }
              ]
            }
          ]
        }
      ];
  }
}
