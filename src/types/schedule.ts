export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; 
// 0 = Domingo, 1 = Segunda, 2 = Terça, 3 = Quarta, 4 = Quinta, 5 = Sexta, 6 = Sábado

export interface WeekSchedulePlan {
  // Mapeia cada dia da semana para o ID da ficha de treino ou null (Descanso)
  [day: number]: {
    isRestDay: boolean;
    restType?: 'total' | 'active'; // total = repouso absoluto, active = cardio/mobilidade
    assignedSheetId?: string; // ID da ficha designada
    label?: string; // Ex: "Treino Pesado", "Descanso do SNC", "Recuperação Muscular"
  };
}

export const REST_DAY_TIPS = [
  {
    title: 'Recuperação do Sistema Nervoso Central (SNC)',
    tip: 'O SNC leva até 48h para se recuperar após treinos de alta intensidade (como Agachamento ou Levantamento Terra). O sono profundo é onde os neurotransmissores se regeneram.',
    icon: 'Brain'
  },
  {
    title: 'Supercompensação e Síntese Proteica',
    tip: 'O músculo NÃO cresce durante o treino! O treino gera microlesões; é no dia de descanso, com proteína adequada (~1.6 a 2.2g/kg), que a fibra muscular hipertrofia.',
    icon: 'Dumbbell'
  },
  {
    title: 'Prevenção de Lesões & Articulações',
    tip: 'Tendões e ligamentos possuem vascularização muito menor que os músculos e levam o dobro do tempo para se regenerar. Respeitar o descanso previne tendinites.',
    icon: 'ShieldCheck'
  },
  {
    title: 'Descanso Ativo vs Descanso Total',
    tip: 'Em dias de descanso ativo, 20 a 30 minutos de caminhada leve ou mobilidade aumentam o fluxo sanguíneo e removem metabólitos, acelerando a recuperação muscular.',
    icon: 'Flame'
  },
  {
    title: 'Hidratação e Glicogênio',
    tip: 'Aproveite os dias sem treino para manter a ingestão de água (~35ml por kg de peso corporal) e repor os estoques de glicogênio muscular com carboidratos limpos.',
    icon: 'Droplet'
  }
];

export const DEFAULT_WEEK_SCHEDULE: WeekSchedulePlan = {
  1: { isRestDay: false, assignedSheetId: 'sheet-a', label: 'Treino A' },
  2: { isRestDay: false, assignedSheetId: 'sheet-b', label: 'Treino B' },
  3: { isRestDay: true, restType: 'active', label: 'Descanso Ativo / Cardio' },
  4: { isRestDay: false, assignedSheetId: 'sheet-c', label: 'Treino C' },
  5: { isRestDay: false, assignedSheetId: 'sheet-d', label: 'Treino D' },
  6: { isRestDay: true, restType: 'active', label: 'Mobilidade / Lazer' },
  0: { isRestDay: true, restType: 'total', label: 'Descanso Total & Sono' },
};
