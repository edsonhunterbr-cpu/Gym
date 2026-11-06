export interface WhatsAppConfig {
  phoneNumber: string;
  scheduledHour: number;
  scheduledMinute: number;
  autoSendEnabled: boolean;
  webhookUrl?: string;
  apiKey?: string;
}

export function formatWorkoutForWhatsApp(
  sheetName: string,
  letter: string,
  exercises: { exerciseName: string; sets: any[]; restTimeSeconds: number }[]
): string {
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  let msg = `*Treino de Hoje (${today})*\n`;
  msg += `*Ficha ${letter} — ${sheetName}*\n\n`;

  exercises.forEach((ex, i) => {
    const reps = ex.sets[0]?.reps || 10;
    const weight = ex.sets[0]?.weight ? ` • ${ex.sets[0].weight}kg` : '';
    msg += `${i + 1}. *${ex.exerciseName}*\n`;
    msg += `   ${ex.sets.length}x${reps}${weight} (descanso ${ex.restTimeSeconds || 60}s)\n`;
  });

  return msg.trim();
}

export function generateWhatsAppLink(phoneNumber: string, message: string): string {
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
  const encodedText = encodeURIComponent(message);
  return `https://api.whatsapp.com/send?phone=${fullPhone}&text=${encodedText}`;
}
