import { ExercisePR } from '../types/gym';

/**
 * Fórmula de Epley para 1RM estimada
 * 1RM = Peso * (1 + Repetições / 30)
 */
export function calculate1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  const epley = weight * (1 + reps / 30);
  return Math.round(epley * 10) / 10;
}

/**
 * Verifica se a série atual quebrou recorde pessoal (PR)
 */
export function checkPersonalRecord(
  exerciseId: string,
  weight: number,
  reps: number,
  prs: Record<string, ExercisePR>
): { isPR: boolean; oldMax: number; newMax: number } {
  const currentEst1RM = calculate1RM(weight, reps);
  const existingPR = prs[exerciseId];

  if (!existingPR) {
    return { isPR: true, oldMax: 0, newMax: currentEst1RM };
  }

  if (currentEst1RM > existingPR.bestEstimated1RM) {
    return { isPR: true, oldMax: existingPR.bestEstimated1RM, newMax: currentEst1RM };
  }

  return { isPR: false, oldMax: existingPR.bestEstimated1RM, newMax: currentEst1RM };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Aciona vibração física no celular (Navigator Vibrate API)
 */
export function triggerVibration(pattern: number | number[] = 120): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignora caso o dispositivo bloqueie vibração
  }
}

export function playBeepSound(freq = 880, durationSec = 0.25) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + durationSec);
  } catch {
    // Ignora caso o contexto de áudio esteja restrito
  }
}

/**
 * Alerta completo de fim de descanso (Vibração tripla forte + Bip duplo)
 */
export function playRestCompleteAlert() {
  triggerVibration([300, 120, 300, 120, 450]);
  playBeepSound(1046.5, 0.35);
  setTimeout(() => {
    playBeepSound(1318.5, 0.45);
  }, 280);
}
