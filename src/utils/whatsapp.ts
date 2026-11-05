export interface WhatsAppConfig {
  phoneNumber: string; // Ex: 5531972242378
  scheduledHour: number; // 0 a 23 (Ex: 7 para 07:00 da manhã)
  scheduledMinute: number; // 0 a 59
  autoSendEnabled: boolean;
  webhookUrl?: string; // Para Evolution API / Z-API / Baileys
  apiKey?: string;
}

export function formatWorkoutForWhatsApp(sheetName: string, letter: string, exercises: { exerciseName: string; sets: any[]; restTimeSeconds: number }[]): string {
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  
  let msg = `🏋️ *TREINO DO DIA - PRO GYM LOG*\n`;
  msg += `📅 *${today}*\n`;
  msg += `📋 *${sheetName}* (Ficha ${letter})\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

  exercises.forEach((ex, i) => {
    msg += `*${i + 1}. ${ex.exerciseName}*\n`;
    msg += `   └ 🎯 *${ex.sets.length} séries* × ~${ex.sets[0]?.reps || 10} reps`;
    if (ex.sets[0]?.weight) {
      msg += ` (${ex.sets[0].weight}kg base)`;
    }
    msg += `\n   └ ⏱️ Descanso: *${ex.restTimeSeconds || 60}s*\n\n`;
  });

  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🔥 *Bons treinos! Não esqueça de registrar suas cargas e bater seus recordes.*`;

  return msg;
}

export function generateWhatsAppLink(phoneNumber: string, message: string): string {
  // Limpa caracteres especiais do telefone
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
  const encodedText = encodeURIComponent(message);
  return `https://api.whatsapp.com/send?phone=${fullPhone}&text=${encodedText}`;
}
