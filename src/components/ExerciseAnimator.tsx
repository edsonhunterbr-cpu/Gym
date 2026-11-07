import React, { useState, useEffect } from 'react';
import { MuscleGroup } from '../types/gym';
import {
  getGifPathByExerciseId,
  fetchExercisesDataset,
  resolveDatasetMediaUrl,
} from '../services/exerciseDatasetService';

interface ExerciseAnimatorProps {
  exerciseId: string;
  targetMuscle?: MuscleGroup;
  compact?: boolean;
  /** Caminho ou URL opcional do GIF de `hasaneyldrm/exercises-dataset` */
  gifUrl?: string;
}

export const ExerciseAnimator: React.FC<ExerciseAnimatorProps> = ({
  exerciseId,
  targetMuscle,
  compact = false,
  gifUrl,
}) => {
  const [phase, setPhase] = useState(0);
  const [useRawFallback, setUseRawFallback] = useState(false);
  const [gifFailed, setGifFailed] = useState(false);
  const [dynamicGifPath, setDynamicGifPath] = useState<string | undefined>(() =>
    getGifPathByExerciseId(exerciseId)
  );

  useEffect(() => {
    const immediate = getGifPathByExerciseId(exerciseId);
    setDynamicGifPath(immediate);
    if (!immediate && !gifUrl && /^[0-9]{4}$/.test(exerciseId)) {
      fetchExercisesDataset()
        .then(() => {
          setDynamicGifPath(getGifPathByExerciseId(exerciseId));
        })
        .catch(() => {});
    }
  }, [exerciseId, gifUrl]);

  const resolvedGifPath = gifUrl || dynamicGifPath;
  const fullGifUrl = resolvedGifPath
    ? resolveDatasetMediaUrl(resolvedGifPath, useRawFallback)
    : '';

  useEffect(() => {
    setGifFailed(false);
    setUseRawFallback(false);
  }, [exerciseId, gifUrl]);

  useEffect(() => {
    if (fullGifUrl && !gifFailed) return;
    let animationFrame: number;
    const startTime = performance.now();
    const period = 2400;

    const animate = (now: number) => {
      const elapsed = (now - startTime) % period;
      const progress = (1 - Math.cos((elapsed / period) * 2 * Math.PI)) / 2;
      setPhase(progress);
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [fullGifUrl, gifFailed]);

  const eqColor = '#27272a'; // zinc-800
  const bodyColor = '#a1a1aa'; // zinc-400
  const jointColor = '#f4f4f5'; // zinc-100
  const activeColor = '#22c55e'; // green-500
  const weightColor = '#e4e4e7'; // zinc-200

  const renderBiomechanics = () => {
    switch (exerciseId) {
      case 'supino-reto-barra': {
        const barY = 98 - phase * 36;
        const elbowY = 112 - phase * 20;
        return (
          <g>
            <rect x="35" y="115" width="130" height="8" rx="3" fill={eqColor} />
            <rect x="50" y="123" width="8" height="32" fill={eqColor} />
            <rect x="140" y="123" width="8" height="32" fill={eqColor} />
            <rect x="65" y="55" width="4" height="60" fill="#18181b" />

            <circle cx="55" cy="103" r="10" fill={bodyColor} />
            <line x1="68" y1="108" x2="135" y2="108" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="135" y1="108" x2="160" y2="130" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" />
            <line x1="160" y1="130" x2="165" y2="155" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            <line x1="82" y1="106" x2="88" y2={elbowY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="88" y1={elbowY} x2="82" y2={barY} stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx="88" cy={elbowY} r="3.5" fill={jointColor} />

            <line x1="60" y1={barY} x2="105" y2={barY} stroke={weightColor} strokeWidth="3" />
            <rect x="76" y={barY - 12} width="12" height="24" rx="2" fill={weightColor} />
          </g>
        );
      }

      case 'supino-inclinado-halteres': {
        const handY = 85 - phase * 38;
        const handX = 92 - phase * 6;
        const elbowX = 100 - phase * 4;
        const elbowY = 105 - phase * 18;
        return (
          <g>
            <line x1="55" y1="75" x2="120" y2="125" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <line x1="120" y1="125" x2="145" y2="120" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="75" y="100" width="6" height="55" fill={eqColor} />
            <rect x="125" y="125" width="6" height="30" fill={eqColor} />

            <circle cx="68" cy="68" r="10" fill={bodyColor} />
            <line x1="76" y1="78" x2="118" y2="115" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="118" y1="115" x2="148" y2="118" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" />
            <line x1="148" y1="118" x2="155" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            <line x1="84" y1="84" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="3.5" fill={jointColor} />

            <rect x={handX - 9} y={handY - 4} width="18" height="8" rx="2" fill={weightColor} />
          </g>
        );
      }

      case 'crucifixo-cabo-polia':
      case 'peck-deck': {
        const spread = 42 - phase * 32;
        const handY = 78 + phase * 14;
        return (
          <g>
            <rect x="25" y="30" width="8" height="125" rx="2" fill={eqColor} />
            <rect x="167" y="30" width="8" height="125" rx="2" fill={eqColor} />
            <line x1="25" y1="32" x2="175" y2="32" stroke={eqColor} strokeWidth="5" />

            <line x1="33" y1="38" x2={100 - spread} y2={handY} stroke={weightColor} strokeWidth="1.5" strokeDasharray="2 1" />
            <line x1="167" y1="38" x2={100 + spread} y2={handY} stroke={weightColor} strokeWidth="1.5" strokeDasharray="2 1" />

            <circle cx="100" cy="52" r="10" fill={bodyColor} />
            <path d="M84,68 L116,68 L110,112 L90,112 Z" fill={activeColor} />
            <line x1="93" y1="112" x2="90" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="107" y1="112" x2="110" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            <path
              d={`M84,72 Q${65 - phase * 5},${handY - 5} ${100 - spread},${handY}`}
              stroke={activeColor}
              strokeWidth="5.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M116,72 Q${135 + phase * 5},${handY - 5} ${100 + spread},${handY}`}
              stroke={activeColor}
              strokeWidth="5.5"
              fill="none"
              strokeLinecap="round"
            />

            <circle cx={100 - spread} cy={handY} r="4.5" fill={weightColor} />
            <circle cx={100 + spread} cy={handY} r="4.5" fill={weightColor} />
          </g>
        );
      }

      case 'puxada-alta-frente': {
        const barY = 44 + phase * 36;
        const elbowY = 58 + phase * 38;
        const elbowSpread = 32 - phase * 8;
        return (
          <g>
            <rect x="97" y="15" width="6" height="140" fill="#18181b" />
            <line x1="65" y1="18" x2="135" y2="18" stroke={eqColor} strokeWidth="5" />
            <line x1="100" y1="18" x2="100" y2={barY} stroke={weightColor} strokeWidth="2" />

            <rect x="75" y="122" width="50" height="7" rx="3" fill={eqColor} />

            <circle cx="100" cy="68" r="9.5" fill={bodyColor} />
            <path d="M82,82 L118,82 L109,122 L91,122 Z" fill={activeColor} />
            <line x1="90" y1="122" x2="82" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="110" y1="122" x2="118" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            <line x1="84" y1="84" x2={100 - elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 - elbowSpread} y1={elbowY} x2="72" y2={barY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            <line x1="116" y1="84" x2={100 + elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 + elbowSpread} y1={elbowY} x2="128" y2={barY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            <path d={`M62,${barY + 4} L72,${barY} L128,${barY} L138,${barY + 4}`} stroke={weightColor} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
      }

      case 'remada-curvada-barra': {
        const barX = 112 - phase * 18;
        const barY = 122 - phase * 24;
        const elbowX = 95 - phase * 20;
        const elbowY = 98 - phase * 18;
        return (
          <g>
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            <line x1="100" y1="153" x2="88" y2="125" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="88" y1="125" x2="75" y2="96" stroke={bodyColor} strokeWidth="7.5" strokeLinecap="round" />

            <line x1="75" y1="96" x2="112" y2="68" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <circle cx="123" cy="60" r="9.5" fill={bodyColor} />

            <line x1="106" y1="72" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={barX} y2={barY} stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="3.5" fill={jointColor} />

            <circle cx={barX} cy={barY} r="12" fill={weightColor} />
            <circle cx={barX} cy={barY} r="4" fill="#09090b" />
          </g>
        );
      }

      case 'remada-baixa-triangulo':
      case 'puxada-articulada': {
        const handleX = 68 + phase * 34;
        const elbowX = 92 + phase * 26;
        return (
          <g>
            <rect x="40" y="122" width="110" height="7" rx="3" fill={eqColor} />
            <rect x="32" y="65" width="8" height="90" rx="2" fill={eqColor} />
            <line x1="40" y1="98" x2={handleX} y2="98" stroke={weightColor} strokeWidth="2" />

            <line x1="112" y1="116" x2="80" y2="108" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="80" y1="108" x2="45" y2="116" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            <line x1="112" y1="116" x2="112" y2="68" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <circle cx="110" cy="54" r="9.5" fill={bodyColor} />

            <line x1="112" y1="74" x2={elbowX} y2="98" stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1={elbowX} y1="98" x2={handleX} y2="98" stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx={elbowX} cy="98" r="3.5" fill={jointColor} />

            <polygon points={`${handleX},92 ${handleX - 8},98 ${handleX},104`} fill={weightColor} />
          </g>
        );
      }

      case 'agachamento-livre': {
        const drop = phase * 34;
        const hipX = 92 - phase * 14;
        const hipY = 92 + drop;
        const kneeX = 98 + phase * 14;
        const kneeY = 122 + phase * 4;
        const shoulderX = 96 - phase * 4;
        const shoulderY = 52 + drop;
        return (
          <g>
            <rect x="122" y="25" width="5" height="130" fill="#18181b" />
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            <line x1="96" y1="152" x2={kneeX} y2={kneeY} stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={hipX} y2={hipY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />
            <line x1={hipX} y1={hipY} x2={shoulderX} y2={shoulderY} stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />
            <circle cx={shoulderX + 3} cy={shoulderY - 13} r="9.5" fill={bodyColor} />

            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />
            <circle cx={hipX} cy={hipY} r="4.5" fill={activeColor} />

            <circle cx={shoulderX - 2} cy={shoulderY + 2} r="13" fill={weightColor} />
            <circle cx={shoulderX - 2} cy={shoulderY + 2} r="4" fill="#09090b" />
          </g>
        );
      }

      case 'leg-press-45': {
        const push = phase * 26;
        const sledX = 82 - push * 0.7;
        const sledY = 82 - push * 0.7;
        const kneeX = 112 - (1 - phase) * 14;
        const kneeY = 85 - (1 - phase) * 12;
        return (
          <g>
            <line x1="40" y1="45" x2="120" y2="125" stroke="#18181b" strokeWidth="4" />
            <line x1="120" y1="132" x2="158" y2="105" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <line x1="98" y1="132" x2="120" y2="132" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />

            <circle cx="152" cy="92" r="9.5" fill={bodyColor} />
            <line x1="146" y1="104" x2="115" y2="126" stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />

            <line x1="115" y1="126" x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="8" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={sledX} y2={sledY} stroke={activeColor} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />

            <line x1={sledX - 14} y1={sledY + 14} x2={sledX + 14} y2={sledY - 14} stroke={weightColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx={sledX - 8} cy={sledY - 8} r="10" fill={weightColor} />
          </g>
        );
      }

      case 'cadeira-extensora': {
        const angle = (Math.PI / 2) * (1 - phase * 0.88);
        const kneeX = 122;
        const kneeY = 104;
        const footX = kneeX + Math.cos(angle) * 38;
        const footY = kneeY + Math.sin(angle) * 38;
        return (
          <g>
            <line x1="78" y1="58" x2="84" y2="108" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <line x1="84" y1="108" x2="122" y2="108" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="95" y="108" width="8" height="45" fill={eqColor} />

            <circle cx="84" cy="46" r="9.5" fill={bodyColor} />
            <line x1="85" y1="58" x2="88" y2="102" stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="88" y1="102" x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="9" strokeLinecap="round" />

            <line x1={kneeX} y1={kneeY} x2={footX} y2={footY} stroke={activeColor} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx={kneeX} cy={kneeY} r="4.5" fill={jointColor} />

            <circle cx={footX} cy={footY} r="6.5" fill={weightColor} />
          </g>
        );
      }

      case 'stiff-halteres':
      case 'stiff-barra': {
        const bend = phase * 38;
        const hipX = 95 - phase * 12;
        const hipY = 94;
        const shoulderX = 98 + bend * 0.85;
        const shoulderY = 50 + bend * 0.95;
        const handX = shoulderX - 2;
        const handY = shoulderY + 36;
        return (
          <g>
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            <line x1="95" y1="152" x2="96" y2="122" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="96" y1="122" x2={hipX} y2={hipY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />

            <line x1={hipX} y1={hipY} x2={shoulderX} y2={shoulderY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />
            <circle cx={shoulderX + 8} cy={shoulderY - 8} r="9.5" fill={bodyColor} />
            <circle cx={hipX} cy={hipY} r="4.5" fill={jointColor} />

            <line x1={shoulderX} y1={shoulderY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5.5" strokeLinecap="round" />
            <rect x={handX - 9} y={handY - 4} width="18" height="9" rx="2" fill={weightColor} />
          </g>
        );
      }

      case 'mesa-flexora': {
        const curlAngle = (Math.PI * 0.1) + phase * (Math.PI * 0.55);
        const kneeX = 128;
        const kneeY = 110;
        const ankleX = kneeX + Math.cos(curlAngle) * 36;
        const ankleY = kneeY - Math.sin(curlAngle) * 36;
        return (
          <g>
            <line x1="45" y1="112" x2="132" y2="116" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="65" y="115" width="7" height="38" fill={eqColor} />
            <rect x="115" y="116" width="7" height="38" fill={eqColor} />

            <circle cx="52" cy="100" r="9" fill={bodyColor} />
            <line x1="62" y1="104" x2="98" y2="106" stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="98" y1="106" x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />

            <line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />
            <circle cx={ankleX} cy={ankleY} r="6.5" fill={weightColor} />
          </g>
        );
      }

      case 'elevacao-pelvica': {
        const hipY = 126 - phase * 28;
        return (
          <g>
            <rect x="38" y="96" width="32" height="58" rx="4" fill={eqColor} />
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            <circle cx="56" cy="82" r="9" fill={bodyColor} />
            <line x1="65" y1="96" x2="104" y2={hipY} stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="104" y1={hipY} x2="138" y2="102" stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="138" y1="102" x2="140" y2="152" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />

            <circle cx="104" cy={hipY} r="4.5" fill={jointColor} />
            <circle cx="138" cy="102" r="4" fill={jointColor} />

            <circle cx="104" cy={hipY - 8} r="11" fill={weightColor} />
            <circle cx="104" cy={hipY - 8} r="3.5" fill="#09090b" />
          </g>
        );
      }

      case 'desenvolvimento-halteres': {
        const handY = 72 - phase * 42;
        const elbowY = 92 - phase * 34;
        const elbowSpread = 32 - phase * 6;
        const handSpread = 28 - phase * 10;
        return (
          <g>
            <rect x="78" y="125" width="44" height="7" rx="3" fill={eqColor} />
            <rect x="96" y="75" width="8" height="78" fill="#18181b" />

            <circle cx="100" cy="66" r="9.5" fill={bodyColor} />
            <path d="M84,80 L116,80 L110,124 L90,124 Z" fill={bodyColor} />
            <circle cx="82" cy="82" r="6" fill={activeColor} />
            <circle cx="118" cy="82" r="6" fill={activeColor} />

            <line x1="82" y1="82" x2={100 - elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 - elbowSpread} y1={elbowY} x2={100 - handSpread} y2={handY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            <line x1="118" y1="82" x2={100 + elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 + elbowSpread} y1={elbowY} x2={100 + handSpread} y2={handY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            <rect x={100 - handSpread - 8} y={handY - 4} width="16" height="7" rx="2" fill={weightColor} />
            <rect x={100 + handSpread - 8} y={handY - 4} width="16" height="7" rx="2" fill={weightColor} />
          </g>
        );
      }

      case 'elevacao-lateral-halteres':
      case 'crucifixo-inverso-halter': {
        const armAngle = 0.2 + phase * 1.32;
        const leftHandX = 82 - Math.sin(armAngle) * 42;
        const leftHandY = 74 + Math.cos(armAngle) * 42;
        const rightHandX = 118 + Math.sin(armAngle) * 42;
        const rightHandY = 74 + Math.cos(armAngle) * 42;
        return (
          <g>
            <circle cx="100" cy="52" r="9.5" fill={bodyColor} />
            <path d="M84,68 L116,68 L110,112 L90,112 Z" fill={bodyColor} />
            <line x1="93" y1="112" x2="90" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="107" y1="112" x2="110" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            <circle cx="82" cy="72" r="6.5" fill={activeColor} />
            <circle cx="118" cy="72" r="6.5" fill={activeColor} />

            <line x1="82" y1="72" x2={leftHandX} y2={leftHandY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="118" y1="72" x2={rightHandX} y2={rightHandY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />

            <rect x={leftHandX - 6} y={leftHandY - 4} width="12" height="7" rx="2" fill={weightColor} />
            <rect x={rightHandX - 6} y={rightHandY - 4} width="12" height="7" rx="2" fill={weightColor} />
          </g>
        );
      }

      case 'rosca-direta-barra-w':
      case 'rosca-martelo-halteres': {
        const curlAngle = -0.9 + phase * 2.1;
        const elbowX = 102;
        const elbowY = 94;
        const handX = elbowX + Math.cos(curlAngle) * 32;
        const handY = elbowY - Math.sin(curlAngle) * 32;
        return (
          <g>
            <line x1="40" y1="155" x2="160" y2="155" stroke={eqColor} strokeWidth="3" />

            <circle cx="98" cy="46" r="9.5" fill={bodyColor} />
            <line x1="98" y1="58" x2="98" y2="108" stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="98" y1="108" x2="98" y2="152" stroke={bodyColor} strokeWidth="7.5" strokeLinecap="round" />

            <line x1="98" y1="64" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="7" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="4" fill={jointColor} />

            <circle cx={handX} cy={handY} r="8" fill={weightColor} />
          </g>
        );
      }

      case 'triceps-corda-polia': {
        const pushAngle = 0.7 - phase * 2.0;
        const elbowX = 102;
        const elbowY = 88;
        const handX = elbowX + Math.cos(pushAngle) * 30;
        const handY = elbowY - Math.sin(pushAngle) * 30;
        return (
          <g>
            <rect x="145" y="20" width="8" height="135" fill={eqColor} />
            <line x1="125" y1="22" x2="153" y2="22" stroke={eqColor} strokeWidth="5" />
            <line x1="130" y1="24" x2={handX} y2={handY} stroke={weightColor} strokeWidth="2" />

            <circle cx="96" cy="46" r="9.5" fill={bodyColor} />
            <line x1="95" y1="58" x2="92" y2="108" stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="92" y1="108" x2="92" y2="152" stroke={bodyColor} strokeWidth="7.5" strokeLinecap="round" />

            <line x1="96" y1="62" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="7" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="4" fill={jointColor} />

            <circle cx={handX} cy={handY} r="5.5" fill={weightColor} />
          </g>
        );
      }

      case 'triceps-testa-barra':
      case 'triceps-frances-halter': {
        const extAngle = Math.PI * 0.85 - phase * (Math.PI * 0.42);
        const elbowX = 76;
        const elbowY = 74;
        const handX = elbowX + Math.cos(extAngle) * 30;
        const handY = elbowY - Math.sin(extAngle) * 30;
        return (
          <g>
            <rect x="40" y="115" width="120" height="8" rx="3" fill={eqColor} />
            <rect x="55" y="123" width="8" height="32" fill={eqColor} />
            <rect x="135" y="123" width="8" height="32" fill={eqColor} />

            <circle cx="56" cy="103" r="9.5" fill={bodyColor} />
            <line x1="68" y1="108" x2="132" y2="108" stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="132" y1="108" x2="155" y2="132" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" />

            <line x1="74" y1="106" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="4" fill={jointColor} />

            <circle cx={handX} cy={handY} r="7.5" fill={weightColor} />
          </g>
        );
      }

      case 'panturrilha-em-pe': {
        const lift = phase * 18;
        return (
          <g>
            <rect x="75" y="142" width="50" height="14" rx="2" fill={eqColor} />

            <circle cx="100" cy={48 - lift} r="9.5" fill={bodyColor} />
            <line x1="100" y1={60 - lift} x2="100" y2={104 - lift} stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="100" y1={104 - lift} x2="100" y2={138 - lift} stroke={activeColor} strokeWidth="7.5" strokeLinecap="round" />
            <line x1="100" y1={138 - lift} x2="86" y2="142" stroke={weightColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx="100" cy={120 - lift} r="5" fill={activeColor} />
          </g>
        );
      }

      case 'abdominal-infra-paralelas':
      case 'prancha-abdominal':
      default: {
        const legRaiseAngle = 1.4 - phase * 1.1;
        const hipX = 100;
        const hipY = 98;
        const kneeX = hipX + Math.sin(legRaiseAngle) * 34;
        const kneeY = hipY + Math.cos(legRaiseAngle) * 34;
        return (
          <g>
            <rect x="72" y="25" width="6" height="130" fill={eqColor} />
            <line x1="72" y1="78" x2="112" y2="78" stroke={eqColor} strokeWidth="6" strokeLinecap="round" />

            <circle cx="96" cy="48" r="9.5" fill={bodyColor} />
            <line x1="96" y1="60" x2={hipX} y2={hipY} stroke={activeColor} strokeWidth="9.5" strokeLinecap="round" />

            <line x1={hipX} y1={hipY} x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="7.5" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={kneeX - 6} y2={kneeY + 26} stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx={hipX} cy={hipY} r="4.5" fill={jointColor} />
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />
          </g>
        );
      }
    }
  };

  const handleGifError = () => {
    if (!useRawFallback) {
      setUseRawFallback(true);
    } else {
      setGifFailed(true);
    }
  };

  if (compact) {
    if (fullGifUrl && !gifFailed) {
      return (
        <div className="w-12 h-12 rounded-xl bg-white border border-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0">
          <img
            src={fullGifUrl}
            alt={exerciseId}
            loading="lazy"
            onError={handleGifError}
            className="w-full h-full object-contain"
          />
        </div>
      );
    }

    return (
      <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0">
        <svg viewBox="25 15 150 145" className="w-full h-full">
          {renderBiomechanics()}
        </svg>
      </div>
    );
  }

  if (fullGifUrl && !gifFailed) {
    return (
      <div className="w-full h-56 bg-zinc-950 rounded-xl border border-zinc-800 flex flex-col items-center justify-between p-3 overflow-hidden">
        <div className="w-full flex items-center justify-between px-1">
          <span className="text-[11px] font-medium text-zinc-400">
            Execução Anatômica 3D
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
            {targetMuscle || 'Músculo Ativo'}
          </span>
        </div>

        <div className="w-40 h-40 rounded-xl bg-white flex items-center justify-center overflow-hidden my-1">
          <img
            src={fullGifUrl}
            alt={exerciseId}
            loading="lazy"
            onError={handleGifError}
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-52 bg-zinc-950 rounded-xl border border-zinc-800 flex flex-col items-center justify-between p-3 overflow-hidden">
      <div className="w-full flex items-center justify-between px-1">
        <span className="text-[11px] font-medium text-zinc-400">
          Demonstração de Movimento
        </span>
        <span className="text-[11px] font-mono text-green-500">
          {phase > 0.5 ? 'Subida / Contração' : 'Descida Controlada'}
        </span>
      </div>

      <svg viewBox="20 10 160 155" className="w-40 h-36">
        {renderBiomechanics()}
      </svg>

      <div className="w-full flex items-center justify-center gap-4 text-[11px] text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
          {targetMuscle || 'Músculo Alvo'}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-zinc-200 inline-block"></span>
          Equipamento
        </span>
      </div>
    </div>
  );
};
