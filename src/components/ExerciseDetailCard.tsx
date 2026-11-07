import React, { useState } from 'react';
import {
  Dumbbell,
  Target,
  CheckCircle2,
  X,
  Globe,
  Layers,
  ChevronRight,
} from 'lucide-react';
import {
  DatasetExercise,
  SupportedLanguage,
  CATEGORY_LABELS_PT,
  EQUIPMENT_LABELS_PT,
  TARGET_LABELS_PT,
} from '../types/exerciseDataset';
import {
  resolveDatasetMediaUrl,
  formatExerciseName,
} from '../services/exerciseDatasetService';

interface ExerciseDetailCardProps {
  exercise: DatasetExercise;
  /** Se fornecido, exibe botão para fechar (modo Modal / Tela de Detalhes) */
  onClose?: () => void;
  /** Callback opcional para adicionar o exercício diretamente a uma ficha de treino */
  onSelectExercise?: (exercise: DatasetExercise) => void;
  selectButtonLabel?: string;
}

const LANGUAGE_OPTIONS: { code: SupportedLanguage; label: string }[] = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
  { code: 'it', label: 'IT' },
  { code: 'fr', label: 'FR' },
];

export const ExerciseDetailCard: React.FC<ExerciseDetailCardProps> = ({
  exercise,
  onClose,
  onSelectExercise,
  selectButtonLabel = 'Usar este exercício',
}) => {
  const [useRawFallback, setUseRawFallback] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('en');

  const gifUrl = resolveDatasetMediaUrl(exercise.gif_url, useRawFallback);

  const formattedName = formatExerciseName(exercise.name);
  const categoryLabel =
    CATEGORY_LABELS_PT[exercise.body_part] ||
    formatExerciseName(exercise.category);
  const equipmentLabel =
    EQUIPMENT_LABELS_PT[exercise.equipment] ||
    formatExerciseName(exercise.equipment);
  const targetLabel =
    TARGET_LABELS_PT[exercise.target] || formatExerciseName(exercise.target);

  const steps =
    exercise.instruction_steps?.[selectedLang] ||
    exercise.instruction_steps?.en ||
    [];

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden text-zinc-100 flex flex-col max-h-[88vh]">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between gap-3 p-4 border-b border-zinc-800/80">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono font-semibold text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
              #{exercise.id}
            </span>
            <span className="text-[11px] font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded">
              {categoryLabel}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
            {formattedName}
          </h2>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white bg-zinc-800/70 rounded-xl shrink-0"
            aria-label="Fechar detalhes"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Corpo rolável */}
      <div className="p-4 space-y-4 overflow-y-auto">
        {/* Container do GIF Animado 3D Anatômico em Loop */}
        <div className="relative w-full aspect-square max-h-64 bg-white rounded-2xl overflow-hidden flex items-center justify-center border border-zinc-800 mx-auto">
          {!imgLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-zinc-500 text-xs gap-2">
              <div className="w-6 h-6 border-2 border-zinc-700 border-t-green-500 rounded-full animate-spin" />
              <span>Carregando animação 3D...</span>
            </div>
          )}
          <img
            src={gifUrl}
            alt={formattedName}
            loading="eager"
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              if (!useRawFallback) {
                setUseRawFallback(true);
              }
            }}
            className={`w-full h-full object-contain transition-opacity duration-200 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-950/85 text-red-400 border border-red-500/30">
            GIF 3D • Loop
          </span>
        </div>

        {/* Tags de Equipamento e Músculos Ativos */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-1">
              <Dumbbell className="w-3.5 h-3.5 text-green-400" />
              <span>Equipamento</span>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {equipmentLabel}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-1">
              <Target className="w-3.5 h-3.5 text-red-400" />
              <span>Músculo Alvo</span>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {targetLabel}
            </div>
          </div>
        </div>

        {/* Músculos Secundários / Sinergistas */}
        {exercise.secondary_muscles && exercise.secondary_muscles.length > 0 && (
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-2">
              <Layers className="w-3.5 h-3.5 text-zinc-400" />
              <span>Músculos Secundários Recrutados</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {exercise.secondary_muscles.map((sec) => (
                <span
                  key={sec}
                  className="text-xs px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 capitalize"
                >
                  {TARGET_LABELS_PT[sec] || sec}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Passo a Passo da Execução (instruction_steps) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
              Passo a Passo da Execução
            </h3>

            {/* Seletor de idioma das instruções do schema */}
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              <Globe className="w-3 h-3 text-zinc-500 ml-1" />
              {LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setSelectedLang(lang.code)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    selectedLang === lang.code
                      ? 'bg-green-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <ol className="space-y-2">
            {steps.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 text-xs sm:text-sm text-zinc-300 leading-relaxed"
              >
                <span className="w-5 h-5 rounded-full bg-zinc-800 text-green-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Botão opcional para selecionar/usar exercício */}
      {onSelectExercise && (
        <div className="p-4 border-t border-zinc-800 bg-zinc-900">
          <button
            type="button"
            onClick={() => onSelectExercise(exercise)}
            className="w-full py-3 bg-green-500 hover:bg-green-400 text-zinc-950 font-bold rounded-xl text-sm transition flex items-center justify-center gap-1.5"
          >
            <span>{selectButtonLabel}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
