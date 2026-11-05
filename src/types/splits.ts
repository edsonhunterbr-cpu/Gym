export type TrainingSplitType = 
  | 'ABC'            // Push / Pull / Legs ou Peito+Tríceps, Costas+Bíceps, Pernas+Ombros
  | 'ABA_BAB'        // 3 dias alternados na semana (Ex: A na Seg, B na Qua, A na Sex -> B na Seg seguinte)
  | 'ABCD'           // 4 dias na semana
  | 'ABCDE'          // 5 dias na semana (1 grupo por dia)
  | 'UPPER_LOWER'    // Superior / Inferior 4x na semana
  | 'FULL_BODY_3X'   // Corpo inteiro 3x por semana (Ex: Seg, Qua, Sex)
  | 'CUSTOM';

export interface TrainingSplitPreset {
  id: TrainingSplitType;
  title: string;
  badge: string;
  frequency: string;
  description: string;
  idealFor: string;
}

export const TRAINING_PRESETS: TrainingSplitPreset[] = [
  {
    id: 'ABC',
    title: 'Divisão ABC Clássica',
    badge: '3 a 6 Dias',
    frequency: 'Seg / Qua / Sex ou 2x na semana (Push/Pull/Legs)',
    description: 'A: Peito/Tríceps/Ombro | B: Costas/Bíceps | C: Pernas Completo. Excelente equilíbrio entre volume e descanso muscular.',
    idealFor: 'Intermediários e hipertrofia equilibrada'
  },
  {
    id: 'ABA_BAB',
    title: 'Alternado ABA / BAB',
    badge: '3 Dias / Semana',
    frequency: 'Semana 1: A-B-A | Semana 2: B-A-B',
    description: 'Treino A (Superior / Empurrar) e Treino B (Inferior / Puxar). Ideal para quem tem rotina corrida ou treina 3 vezes por semana em dias alternados (Seg/Qua/Sex).',
    idealFor: 'Constância semanal com 3 treinos de alta eficiência'
  },
  {
    id: 'UPPER_LOWER',
    title: 'Upper / Lower (Superior e Inferior)',
    badge: '4 Dias / Semana',
    frequency: 'Seg (Upper), Ter (Lower), Qui (Upper), Sex (Lower)',
    description: 'Divide o corpo em membros superiores e inferiores. Permite treinar cada grupo 2x por semana com ótimo tempo de recuperação.',
    idealFor: 'Hipertrofia e força estrutural'
  },
  {
    id: 'ABCD',
    title: 'Divisão ABCD',
    badge: '4 Dias / Semana',
    frequency: 'Seg (A), Ter (B), Qui (C), Sex (D)',
    description: 'A: Peito/Tríceps | B: Costas/Bíceps | C: Pernas | D: Ombros/Trapézio/Core. Permite maior volume por sessão em grupos musculares específicos.',
    idealFor: 'Foco em detalhes e maior volume por treino'
  },
  {
    id: 'ABCDE',
    title: 'Divisão ABCDE (Bro Split)',
    badge: '5 Dias / Semana',
    frequency: 'Segunda a Sexta (1 a 2 grupos por dia)',
    description: 'A: Peitoral | B: Dorsais | C: Pernas | D: Ombros | E: Braços. Volume concentrado por sessão e uma semana inteira de descanso para cada grupo.',
    idealFor: 'Avançados com alta intensidade por músculo'
  },
  {
    id: 'FULL_BODY_3X',
    title: 'Full Body 3x (Corpo Inteiro)',
    badge: '3 Dias / Semana',
    frequency: 'Segunda, Quarta e Sexta',
    description: 'Estimula todos os grandes grupos musculares a cada sessão com exercícios multiarticulares pesados.',
    idealFor: 'Ganho de força base, iniciantes e rotinas com pouco tempo'
  }
];
