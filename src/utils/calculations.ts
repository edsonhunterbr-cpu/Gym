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

export function playBeepSound() {
  try {
    const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime); // Tom lá A5
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  } catch {
    // Silently ignore if audio context is restricted
  }
}
