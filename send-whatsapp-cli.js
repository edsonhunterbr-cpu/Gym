/**
 * Script de Automação de Envio de Treino Diário para WhatsApp
 *
 * Como usar:
 * 1. Teste de envio imediato:
 *    node send-whatsapp-cli.js --now
 *
 * 2. Rodar como serviço agendado (ex: todo dia às 07:00 da manhã):
 *    node send-whatsapp-cli.js --cron "0 7 * * *"
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cron from 'node-cron';
import { exec } from 'child_process';

const TARGET_PHONE = '5531972242378';

// Tabela de treinos padrão para os dias da semana (0 = Domingo a 6 = Sábado)
const WEEKLY_WORKOUTS = {
  1: {
    name: 'Ficha A — Peitoral & Tríceps',
    exercises: [
      { name: 'Supino Reto com Barra', sets: 4, reps: 8, rest: '90s' },
      { name: 'Supino Inclinado com Halteres', sets: 3, reps: 10, rest: '75s' },
      { name: 'Crucifixo na Polia (Crossover)', sets: 3, reps: 12, rest: '60s' },
      { name: 'Tríceps Corda na Polia', sets: 3, reps: 12, rest: '60s' },
      { name: 'Tríceps Testa com Barra W', sets: 3, reps: 10, rest: '60s' }
    ]
  },
  2: {
    name: 'Ficha B — Dorsais & Bíceps',
    exercises: [
      { name: 'Puxada Alta Frontal', sets: 3, reps: 10, rest: '90s' },
      { name: 'Remada Curvada com Barra', sets: 3, reps: 8, rest: '90s' },
      { name: 'Remada Baixa com Triângulo', sets: 3, reps: 10, rest: '60s' },
      { name: 'Rosca Direta com Barra W', sets: 3, reps: 10, rest: '60s' },
      { name: 'Rosca Martelo com Halteres', sets: 3, reps: 12, rest: '60s' }
    ]
  },
  3: {
    name: 'Descanso Ativo / Cardio & Mobilidade',
    exercises: [
      { name: 'Caminhada rápida ou Corrida leve', sets: 1, reps: '30 min', rest: '-' },
      { name: 'Mobilidade de quadril e tornozelos', sets: 3, reps: '10 min', rest: '-' }
    ]
  },
  4: {
    name: 'Ficha C — Membros Inferiores Completo',
    exercises: [
      { name: 'Agachamento Livre com Barra', sets: 4, reps: 8, rest: '120s' },
      { name: 'Leg Press 45°', sets: 3, reps: 10, rest: '90s' },
      { name: 'Cadeira Extensora', sets: 3, reps: 12, rest: '60s' },
      { name: 'Stiff com Halteres', sets: 3, reps: 10, rest: '90s' },
      { name: 'Mesa Flexora', sets: 3, reps: 10, rest: '60s' },
      { name: 'Panturrilha em Pé', sets: 4, reps: 15, rest: '60s' }
    ]
  },
  5: {
    name: 'Ficha D — Ombros & Trapézio',
    exercises: [
      { name: 'Desenvolvimento com Halteres', sets: 3, reps: 10, rest: '90s' },
      { name: 'Elevação Lateral com Halteres', sets: 4, reps: 12, rest: '60s' },
      { name: 'Crucifixo Invertido com Halteres', sets: 3, reps: 12, rest: '60s' },
      { name: 'Abdominal Infra na Paralela', sets: 3, reps: 15, rest: '60s' }
    ]
  },
  6: {
    name: 'Treino Opcional / Braços & Ponto Fraco',
    exercises: [
      { name: 'Rosca Scott ou Barra W', sets: 3, reps: 10, rest: '60s' },
      { name: 'Tríceps Francês com Halter', sets: 3, reps: 10, rest: '60s' },
      { name: 'Panturrilha e Abdominal', sets: 4, reps: 15, rest: '45s' }
    ]
  },
  0: {
    name: 'Descanso Total / Recuperação do SNC',
    exercises: []
  }
};

function formatMessage() {
  const now = new Date();
  const dayIndex = now.getDay();
  const dayName = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const workout = WEEKLY_WORKOUTS[dayIndex] || WEEKLY_WORKOUTS[1];

  let msg = `🏋️ *TREINO DO DIA - PRO GYM LOG*\n`;
  msg += `📅 *${dayName}*\n`;
  msg += `📋 *${workout.name}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

  if (workout.exercises.length === 0) {
    msg += `🛌 *Hoje é dia de descanso total!*\nAlimente-se bem, beba bastante água e recupere a musculatura para as próximas cargas.\n\n`;
  } else {
    workout.exercises.forEach((ex, i) => {
      msg += `*${i + 1}. ${ex.name}*\n`;
      msg += `   └ 🎯 *${ex.sets} séries* × ${ex.reps} reps\n`;
      msg += `   └ ⏱️ Descanso: *${ex.rest}*\n\n`;
    });
  }

  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🔥 *Bora treinar! Não esqueça de anotar as cargas batidas.*`;

  return msg;
}

export function sendWhatsAppMessage() {
  const text = formatMessage();
  const encodedText = encodeURIComponent(text);
  const targetUrl = `https://api.whatsapp.com/send?phone=${TARGET_PHONE}&text=${encodedText}`;

  console.log(`\n========================================`);
  console.log(`[AUTOMAÇÃO WHATSAPP] Enviando treino para ${TARGET_PHONE}`);
  console.log(`========================================`);
  console.log(text);
  console.log(`========================================\n`);

  // Abre no navegador padrão do Windows para disparar a mensagem
  const startCmd = process.platform === 'win32' ? `start "" "${targetUrl}"` : `open "${targetUrl}"`;
  exec(startCmd, (err) => {
    if (err) {
      console.error('Erro ao abrir link do WhatsApp:', err.message);
    } else {
      console.log('✅ Link do WhatsApp acionado com sucesso no navegador!');
    }
  });
}

// Verifica parâmetros de linha de comando
const args = process.argv.slice(2);
if (args.includes('--now')) {
  sendWhatsAppMessage();
} else if (args.includes('--cron')) {
  const cronExpr = args[args.indexOf('--cron') + 1] || '0 7 * * *';
  console.log(`[AGENDADOR ATIVO] Enviando treino todo dia no cron: "${cronExpr}" para ${TARGET_PHONE}...`);
  cron.schedule(cronExpr, () => {
    sendWhatsAppMessage();
  });
} else {
  // Padrão: envia agora para teste
  sendWhatsAppMessage();
}
