import React, { useState, useEffect } from 'react';
import { MuscleGroup } from '../types/gym';

interface ExerciseAnimatorProps {
  exerciseId: string;
  targetMuscle?: MuscleGroup;
  compact?: boolean; // Versão reduzida para cards ou versão completa para modal
}

export const ExerciseAnimator: React.FC<ExerciseAnimatorProps> = ({
  exerciseId,
  targetMuscle,
  compact = false,
}) => {
  const [phase, setPhase] = useState(0); // 0 to 1 oscillating

  useEffect(() => {
    let animationFrame: number;
    const startTime = performance.now();
    const period = 2400; // 2.4s por repetição completa (1.2s concêntrica, 1.2s excêntrica)

    const animate = (now: number) => {
      const elapsed = (now - startTime) % period;
      // Senoide suave entre 0 e 1
      const progress = (1 - Math.cos((elapsed / period) * 2 * Math.PI)) / 2;
      setPhase(progress);
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  // Cores padrão do sistema biomecânico
  const eqColor = '#334155'; // Equipamento / Banco
  const bodyColor = '#94a3b8'; // Corpo neutro
  const jointColor = '#e2e8f0'; // Articulações
  const activeColor = '#10b981'; // Músculo / Vetor ativo (Emerald)
  const weightColor = '#38bdf8'; // Barra / Halter / Polia (Sky)

  const renderBiomechanics = () => {
    switch (exerciseId) {
      // 1. SUPINO RETO COM BARRA
      case 'supino-reto-barra': {
        const barY = 98 - phase * 36; // Sobe de 98 para 62
        const elbowY = 112 - phase * 20;
        return (
          <g>
            {/* Banco Horizontal */}
            <rect x="35" y="115" width="130" height="8" rx="4" fill={eqColor} />
            <rect x="50" y="123" width="8" height="32" fill={eqColor} />
            <rect x="140" y="123" width="8" height="32" fill={eqColor} />
            {/* Suporte da Barra */}
            <rect x="65" y="55" width="4" height="60" fill="#1e293b" />

            {/* Corpo Deitado */}
            <circle cx="55" cy="103" r="10" fill={bodyColor} /> {/* Cabeça */}
            <line x1="68" y1="108" x2="135" y2="108" stroke={activeColor} strokeWidth="9" strokeLinecap="round" /> {/* Tronco / Peitoral Ativo */}
            <line x1="135" y1="108" x2="160" y2="130" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" /> {/* Coxa */}
            <line x1="160" y1="130" x2="165" y2="155" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" /> {/* Perna */}

            {/* Braço e Antebraço */}
            <line x1="82" y1="106" x2="88" y2={elbowY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="88" y1={elbowY} x2="82" y2={barY} stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx="88" cy={elbowY} r="3.5" fill={jointColor} />

            {/* Barra e Anilhas */}
            <line x1="60" y1={barY} x2="105" y2={barY} stroke={weightColor} strokeWidth="3" />
            <rect x="76" y={barY - 12} width="12" height="24" rx="3" fill={weightColor} />
            {/* Linha Guia de Trajetória */}
            <line x1="82" y1="60" x2="82" y2="100" stroke={activeColor} strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
          </g>
        );
      }

      // 2. SUPINO INCLINADO COM HALTERES
      case 'supino-inclinado-halteres': {
        const handY = 85 - phase * 38;
        const handX = 92 - phase * 6;
        const elbowX = 100 - phase * 4;
        const elbowY = 105 - phase * 18;
        return (
          <g>
            {/* Banco Inclinado 35° */}
            <line x1="55" y1="75" x2="120" y2="125" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <line x1="120" y1="125" x2="145" y2="120" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="75" y="100" width="6" height="55" fill={eqColor} />
            <rect x="125" y="125" width="6" height="30" fill={eqColor} />

            {/* Atleta Inclinado */}
            <circle cx="68" cy="68" r="10" fill={bodyColor} />
            <line x1="76" y1="78" x2="118" y2="115" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="118" y1="115" x2="148" y2="118" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" />
            <line x1="148" y1="118" x2="155" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            {/* Braço Empurrando */}
            <line x1="84" y1="84" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="3.5" fill={jointColor} />

            {/* Halter */}
            <rect x={handX - 9} y={handY - 4} width="18" height="8" rx="2" fill={weightColor} />
          </g>
        );
      }

      // 3. CRUCIFIXO NA POLIA (CROSSOVER) & PECK DECK
      case 'crucifixo-cabo-polia':
      case 'peck-deck': {
        const spread = 42 - phase * 32; // Fecha os braços de 42 para 10
        const handY = 78 + phase * 14;
        return (
          <g>
            {/* Torres do Crossover (Visão Frontal) */}
            <rect x="25" y="30" width="8" height="125" rx="2" fill={eqColor} />
            <rect x="167" y="30" width="8" height="125" rx="2" fill={eqColor} />
            <line x1="25" y1="32" x2="175" y2="32" stroke={eqColor} strokeWidth="5" />

            {/* Cabos */}
            <line x1="33" y1="38" x2={100 - spread} y2={handY} stroke={weightColor} strokeWidth="1.5" strokeDasharray="2 1" />
            <line x1="167" y1="38" x2={100 + spread} y2={handY} stroke={weightColor} strokeWidth="1.5" strokeDasharray="2 1" />

            {/* Atleta Frontal */}
            <circle cx="100" cy="52" r="10" fill={bodyColor} />
            <path d="M84,68 L116,68 L110,112 L90,112 Z" fill={activeColor} /> {/* Peitoral e Tronco */}
            <line x1="93" y1="112" x2="90" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="107" y1="112" x2="110" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            {/* Braços em Arco */}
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

            {/* Manoplas */}
            <circle cx={100 - spread} cy={handY} r="4.5" fill={weightColor} />
            <circle cx={100 + spread} cy={handY} r="4.5" fill={weightColor} />
          </g>
        );
      }

      // 4. PUXADA ALTA FRONTAL
      case 'puxada-alta-frente': {
        const barY = 44 + phase * 36; // Desce de 44 até 80 (peito)
        const elbowY = 58 + phase * 38;
        const elbowSpread = 32 - phase * 8;
        return (
          <g>
            {/* Estrutura da Polia Alta */}
            <rect x="97" y="15" width="6" height="140" fill="#1e293b" />
            <line x1="65" y1="18" x2="135" y2="18" stroke={eqColor} strokeWidth="5" />
            {/* Cabo */}
            <line x1="100" y1="18" x2="100" y2={barY} stroke={weightColor} strokeWidth="2" />

            {/* Banco */}
            <rect x="75" y="122" width="50" height="7" rx="3" fill={eqColor} />

            {/* Atleta (Visão Dorsal/Frontal) */}
            <circle cx="100" cy="68" r="9.5" fill={bodyColor} />
            {/* Dorsais Ativas em V */}
            <path d="M82,82 L118,82 L109,122 L91,122 Z" fill={activeColor} />
            <line x1="90" y1="122" x2="82" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="110" y1="122" x2="118" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            {/* Braços Puxando */}
            <line x1="84" y1="84" x2={100 - elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 - elbowSpread} y1={elbowY} x2="72" y2={barY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            <line x1="116" y1="84" x2={100 + elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 + elbowSpread} y1={elbowY} x2="128" y2={barY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            {/* Barra Pulldown */}
            <path d={`M62,${barY + 4} L72,${barY} L128,${barY} L138,${barY + 4}`} stroke={weightColor} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
      }

      // 5. REMADA CURVADA COM BARRA
      case 'remada-curvada-barra': {
        const barX = 112 - phase * 18;
        const barY = 122 - phase * 24;
        const elbowX = 95 - phase * 20;
        const elbowY = 98 - phase * 18;
        return (
          <g>
            {/* Piso */}
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            {/* Pernas Semi-flexionadas */}
            <line x1="100" y1="153" x2="88" y2="125" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="88" y1="125" x2="75" y2="96" stroke={bodyColor} strokeWidth="7.5" strokeLinecap="round" />

            {/* Tronco Inclinado 45° (Costas Ativas) */}
            <line x1="75" y1="96" x2="112" y2="68" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <circle cx="123" cy="60" r="9.5" fill={bodyColor} />

            {/* Braços Puxando ao Umbigo */}
            <line x1="106" y1="72" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={barX} y2={barY} stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="3.5" fill={jointColor} />

            {/* Barra e Anilha */}
            <circle cx={barX} cy={barY} r="12" fill={weightColor} opacity="0.9" />
            <circle cx={barX} cy={barY} r="4" fill="#0f172a" />
          </g>
        );
      }

      // 6. REMADA BAIXA & CAVALINHO / ARTICULADA
      case 'remada-baixa-triangulo':
      case 'puxada-articulada': {
        const handleX = 68 + phase * 34; // Puxa de 68 para 102
        const elbowX = 92 + phase * 26;
        return (
          <g>
            {/* Banco Comprido e Polia Baixa */}
            <rect x="40" y="122" width="110" height="7" rx="3" fill={eqColor} />
            <rect x="32" y="65" width="8" height="90" rx="2" fill={eqColor} />
            {/* Cabo Horizontal */}
            <line x1="40" y1="98" x2={handleX} y2="98" stroke={weightColor} strokeWidth="2" />

            {/* Pernas Apoiadas */}
            <line x1="112" y1="116" x2="80" y2="108" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="80" y1="108" x2="45" y2="116" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            {/* Tronco Ereto */}
            <line x1="112" y1="116" x2="112" y2="68" stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            <circle cx="110" cy="54" r="9.5" fill={bodyColor} />

            {/* Braço Remando */}
            <line x1="112" y1="74" x2={elbowX} y2="98" stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <line x1={elbowX} y1="98" x2={handleX} y2="98" stroke={bodyColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx={elbowX} cy="98" r="3.5" fill={jointColor} />

            {/* Triângulo */}
            <polygon points={`${handleX},92 ${handleX - 8},98 ${handleX},104`} fill={weightColor} />
          </g>
        );
      }

      // 7. AGACHAMENTO LIVRE COM BARRA
      case 'agachamento-livre': {
        const drop = phase * 34; // Desce 34px no agachamento
        const hipX = 92 - phase * 14;
        const hipY = 92 + drop;
        const kneeX = 98 + phase * 14;
        const kneeY = 122 + phase * 4;
        const shoulderX = 96 - phase * 4;
        const shoulderY = 52 + drop;
        return (
          <g>
            {/* Rack de Agachamento */}
            <rect x="122" y="25" width="5" height="130" fill="#1e293b" />
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            {/* Perna Inferior (Tíbia) */}
            <line x1="96" y1="152" x2={kneeX} y2={kneeY} stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            {/* Coxa (Quadríceps & Glúteo Ativos) */}
            <line x1={kneeX} y1={kneeY} x2={hipX} y2={hipY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />
            {/* Tronco */}
            <line x1={hipX} y1={hipY} x2={shoulderX} y2={shoulderY} stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />
            {/* Cabeça */}
            <circle cx={shoulderX + 3} cy={shoulderY - 13} r="9.5" fill={bodyColor} />

            {/* Articulações */}
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />
            <circle cx={hipX} cy={hipY} r="4.5" fill={activeColor} />

            {/* Barra Olímpica nas Costas */}
            <circle cx={shoulderX - 2} cy={shoulderY + 2} r="13" fill={weightColor} opacity="0.9" />
            <circle cx={shoulderX - 2} cy={shoulderY + 2} r="4" fill="#0f172a" />
          </g>
        );
      }

      // 8. LEG PRESS 45°
      case 'leg-press-45': {
        const push = phase * 26; // Empurra a plataforma
        const sledX = 82 - push * 0.7;
        const sledY = 82 - push * 0.7;
        const kneeX = 112 - (1 - phase) * 14;
        const kneeY = 85 - (1 - phase) * 12;
        return (
          <g>
            {/* Trilho 45 Graus e Encosto */}
            <line x1="40" y1="45" x2="120" y2="125" stroke="#1e293b" strokeWidth="4" />
            <line x1="120" y1="132" x2="158" y2="105" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <line x1="98" y1="132" x2="120" y2="132" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />

            {/* Atleta Sentado */}
            <circle cx="152" cy="92" r="9.5" fill={bodyColor} />
            <line x1="146" y1="104" x2="115" y2="126" stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />

            {/* Pernas Empurrando */}
            <line x1="115" y1="126" x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="8" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={sledX} y2={sledY} stroke={activeColor} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />

            {/* Plataforma Móvel com Anilhas */}
            <line x1={sledX - 14} y1={sledY + 14} x2={sledX + 14} y2={sledY - 14} stroke={weightColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx={sledX - 8} cy={sledY - 8} r="10" fill={weightColor} />
          </g>
        );
      }

      // 9. CADEIRA EXTENSORA
      case 'cadeira-extensora': {
        const angle = (Math.PI / 2) * (1 - phase * 0.88); // De 90° (baixo) até quase 0° (reto)
        const kneeX = 122;
        const kneeY = 104;
        const footX = kneeX + Math.cos(angle) * 38;
        const footY = kneeY + Math.sin(angle) * 38;
        return (
          <g>
            {/* Assento e Encosto */}
            <line x1="78" y1="58" x2="84" y2="108" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <line x1="84" y1="108" x2="122" y2="108" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="95" y="108" width="8" height="45" fill={eqColor} />

            {/* Tronco e Coxa */}
            <circle cx="84" cy="46" r="9.5" fill={bodyColor} />
            <line x1="85" y1="58" x2="88" y2="102" stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="88" y1="102" x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="9" strokeLinecap="round" />

            {/* Canela Estendendo */}
            <line x1={kneeX} y1={kneeY} x2={footX} y2={footY} stroke={activeColor} strokeWidth="6.5" strokeLinecap="round" />
            <circle cx={kneeX} cy={kneeY} r="4.5" fill={jointColor} />

            {/* Rolo de Peso */}
            <circle cx={footX} cy={footY} r="6.5" fill={weightColor} />
          </g>
        );
      }

      // 10. STIFF COM HALTERES / BARRA
      case 'stiff-halteres':
      case 'stiff-barra': {
        const bend = phase * 38; // Inclina o tronco
        const hipX = 95 - phase * 12;
        const hipY = 94;
        const shoulderX = 98 + bend * 0.85;
        const shoulderY = 50 + bend * 0.95;
        const handX = shoulderX - 2;
        const handY = shoulderY + 36;
        return (
          <g>
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            {/* Pernas Semi-rígidas (Posterior e Glúteos Ativos) */}
            <line x1="95" y1="152" x2="96" y2="122" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />
            <line x1="96" y1="122" x2={hipX} y2={hipY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />

            {/* Tronco Inclinando com Coluna Reta */}
            <line x1={hipX} y1={hipY} x2={shoulderX} y2={shoulderY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />
            <circle cx={shoulderX + 8} cy={shoulderY - 8} r="9.5" fill={bodyColor} />
            <circle cx={hipX} cy={hipY} r="4.5" fill={jointColor} />

            {/* Braços Deslizando Rente à Perna */}
            <line x1={shoulderX} y1={shoulderY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5.5" strokeLinecap="round" />
            <rect x={handX - 9} y={handY - 4} width="18" height="9" rx="2" fill={weightColor} />
          </g>
        );
      }

      // 11. MESA FLEXORA
      case 'mesa-flexora': {
        const curlAngle = (Math.PI * 0.1) + phase * (Math.PI * 0.55); // Dobra o calcanhar até o glúteo
        const kneeX = 128;
        const kneeY = 110;
        const ankleX = kneeX + Math.cos(curlAngle) * 36;
        const ankleY = kneeY - Math.sin(curlAngle) * 36;
        return (
          <g>
            {/* Banco da Mesa Flexora */}
            <line x1="45" y1="112" x2="132" y2="116" stroke={eqColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="65" y="115" width="7" height="38" fill={eqColor} />
            <rect x="115" y="116" width="7" height="38" fill={eqColor} />

            {/* Corpo Deitado de Bruços */}
            <circle cx="52" cy="100" r="9" fill={bodyColor} />
            <line x1="62" y1="104" x2="98" y2="106" stroke={bodyColor} strokeWidth="8.5" strokeLinecap="round" />
            {/* Posterior de Coxa Ativo */}
            <line x1="98" y1="106" x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />

            {/* Perna Flexionando */}
            <line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} stroke={activeColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />
            <circle cx={ankleX} cy={ankleY} r="6.5" fill={weightColor} />
          </g>
        );
      }

      // 12. ELEVAÇÃO PÉLVICA COM BARRA
      case 'elevacao-pelvica': {
        const hipY = 126 - phase * 28; // Sobe o quadril de 126 até 98 (alinhado)
        return (
          <g>
            {/* Banco de Apoio Escapular */}
            <rect x="38" y="96" width="32" height="58" rx="4" fill={eqColor} />
            <line x1="30" y1="155" x2="170" y2="155" stroke={eqColor} strokeWidth="3" />

            {/* Cabeça e Tronco */}
            <circle cx="56" cy="82" r="9" fill={bodyColor} />
            <line x1="65" y1="96" x2="104" y2={hipY} stroke={activeColor} strokeWidth="9" strokeLinecap="round" />
            {/* Coxa e Canela */}
            <line x1="104" y1={hipY} x2="138" y2="102" stroke={activeColor} strokeWidth="8.5" strokeLinecap="round" />
            <line x1="138" y1="102" x2="140" y2="152" stroke={bodyColor} strokeWidth="6.5" strokeLinecap="round" />

            <circle cx="104" cy={hipY} r="4.5" fill={jointColor} />
            <circle cx="138" cy="102" r="4" fill={jointColor} />

            {/* Barra no Quadril */}
            <circle cx="104" cy={hipY - 8} r="11" fill={weightColor} />
            <circle cx="104" cy={hipY - 8} r="3.5" fill="#0f172a" />
          </g>
        );
      }

      // 13. DESENVOLVIMENTO COM HALTERES
      case 'desenvolvimento-halteres': {
        const handY = 72 - phase * 42; // Sobe acima da cabeça
        const elbowY = 92 - phase * 34;
        const elbowSpread = 32 - phase * 6;
        const handSpread = 28 - phase * 10;
        return (
          <g>
            {/* Banco Vertical */}
            <rect x="78" y="125" width="44" height="7" rx="3" fill={eqColor} />
            <rect x="96" y="75" width="8" height="78" fill="#1e293b" />

            {/* Atleta Sentado Frontal */}
            <circle cx="100" cy="66" r="9.5" fill={bodyColor} />
            <path d="M84,80 L116,80 L110,124 L90,124 Z" fill={bodyColor} />
            {/* Deltoides Ativos */}
            <circle cx="82" cy="82" r="6" fill={activeColor} />
            <circle cx="118" cy="82" r="6" fill={activeColor} />

            {/* Braços Empurrando Overhead */}
            <line x1="82" y1="82" x2={100 - elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 - elbowSpread} y1={elbowY} x2={100 - handSpread} y2={handY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            <line x1="118" y1="82" x2={100 + elbowSpread} y2={elbowY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1={100 + elbowSpread} y1={elbowY} x2={100 + handSpread} y2={handY} stroke={bodyColor} strokeWidth="4.5" strokeLinecap="round" />

            {/* Halteres */}
            <rect x={100 - handSpread - 8} y={handY - 4} width="16" height="7" rx="2" fill={weightColor} />
            <rect x={100 + handSpread - 8} y={handY - 4} width="16" height="7" rx="2" fill={weightColor} />
          </g>
        );
      }

      // 14. ELEVAÇÃO LATERAL & CRUCIFIXO INVERTIDO
      case 'elevacao-lateral-halteres':
      case 'crucifixo-inverso-halter': {
        const armAngle = 0.2 + phase * 1.32; // De baixo até a horizontal (90 graus)
        const leftHandX = 82 - Math.sin(armAngle) * 42;
        const leftHandY = 74 + Math.cos(armAngle) * 42;
        const rightHandX = 118 + Math.sin(armAngle) * 42;
        const rightHandY = 74 + Math.cos(armAngle) * 42;
        return (
          <g>
            {/* Atleta em Pé Frontal */}
            <circle cx="100" cy="52" r="9.5" fill={bodyColor} />
            <path d="M84,68 L116,68 L110,112 L90,112 Z" fill={bodyColor} />
            <line x1="93" y1="112" x2="90" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <line x1="107" y1="112" x2="110" y2="152" stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />

            {/* Ombros Laterais em Destaque */}
            <circle cx="82" cy="72" r="6.5" fill={activeColor} />
            <circle cx="118" cy="72" r="6.5" fill={activeColor} />

            {/* Braços Abrindo Lateralmente */}
            <line x1="82" y1="72" x2={leftHandX} y2={leftHandY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="118" y1="72" x2={rightHandX} y2={rightHandY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />

            {/* Halteres */}
            <rect x={leftHandX - 6} y={leftHandY - 4} width="12" height="7" rx="2" fill={weightColor} />
            <rect x={rightHandX - 6} y={rightHandY - 4} width="12" height="7" rx="2" fill={weightColor} />
          </g>
        );
      }

      // 15. ROSCA DIRETA & ROSCA MARTELO
      case 'rosca-direta-barra-w':
      case 'rosca-martelo-halteres': {
        const curlAngle = -0.9 + phase * 2.1; // Arco do antebraço subindo
        const elbowX = 102;
        const elbowY = 94;
        const handX = elbowX + Math.cos(curlAngle) * 32;
        const handY = elbowY - Math.sin(curlAngle) * 32;
        return (
          <g>
            <line x1="40" y1="155" x2="160" y2="155" stroke={eqColor} strokeWidth="3" />

            {/* Corpo Lateral em Pé */}
            <circle cx="98" cy="46" r="9.5" fill={bodyColor} />
            <line x1="98" y1="58" x2="98" y2="108" stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="98" y1="108" x2="98" y2="152" stroke={bodyColor} strokeWidth="7.5" strokeLinecap="round" />

            {/* Bíceps Ativo Fixo ao Tronco */}
            <line x1="98" y1="64" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="7" strokeLinecap="round" />
            {/* Antebraço Subindo */}
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="4" fill={jointColor} />

            {/* Halter / Barra */}
            <circle cx={handX} cy={handY} r="8" fill={weightColor} />
          </g>
        );
      }

      // 16. TRÍCEPS CORDA NA POLIA
      case 'triceps-corda-polia': {
        const pushAngle = 0.7 - phase * 2.0; // Empurra de 90° para baixo
        const elbowX = 102;
        const elbowY = 88;
        const handX = elbowX + Math.cos(pushAngle) * 30;
        const handY = elbowY - Math.sin(pushAngle) * 30;
        return (
          <g>
            {/* Torre da Polia Alta */}
            <rect x="145" y="20" width="8" height="135" fill={eqColor} />
            <line x1="125" y1="22" x2="153" y2="22" stroke={eqColor} strokeWidth="5" />
            {/* Cabo */}
            <line x1="130" y1="24" x2={handX} y2={handY} stroke={weightColor} strokeWidth="2" />

            {/* Corpo Lateral */}
            <circle cx="96" cy="46" r="9.5" fill={bodyColor} />
            <line x1="95" y1="58" x2="92" y2="108" stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="92" y1="108" x2="92" y2="152" stroke={bodyColor} strokeWidth="7.5" strokeLinecap="round" />

            {/* Tríceps Ativo */}
            <line x1="96" y1="62" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="7" strokeLinecap="round" />
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={activeColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="4" fill={jointColor} />

            {/* Corda */}
            <circle cx={handX} cy={handY} r="5.5" fill={weightColor} />
          </g>
        );
      }

      // 17. TRÍCEPS TESTA / FRANCÊS
      case 'triceps-testa-barra':
      case 'triceps-frances-halter': {
        const extAngle = Math.PI * 0.85 - phase * (Math.PI * 0.42); // Estende da testa para o alto
        const elbowX = 76;
        const elbowY = 74;
        const handX = elbowX + Math.cos(extAngle) * 30;
        const handY = elbowY - Math.sin(extAngle) * 30;
        return (
          <g>
            {/* Banco Reto */}
            <rect x="40" y="115" width="120" height="8" rx="4" fill={eqColor} />
            <rect x="55" y="123" width="8" height="32" fill={eqColor} />
            <rect x="135" y="123" width="8" height="32" fill={eqColor} />

            {/* Atleta Deitado */}
            <circle cx="56" cy="103" r="9.5" fill={bodyColor} />
            <line x1="68" y1="108" x2="132" y2="108" stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            <line x1="132" y1="108" x2="155" y2="132" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" />

            {/* Braço Fixo Vertical (Tríceps Ativo) */}
            <line x1="74" y1="106" x2={elbowX} y2={elbowY} stroke={activeColor} strokeWidth="6.5" strokeLinecap="round" />
            {/* Antebraço Estendendo */}
            <line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={bodyColor} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx={elbowX} cy={elbowY} r="4" fill={jointColor} />

            {/* Barra W */}
            <circle cx={handX} cy={handY} r="7.5" fill={weightColor} />
          </g>
        );
      }

      // 18. PANTURRILHA EM PÉ
      case 'panturrilha-em-pe': {
        const lift = phase * 18; // Eleva nos calcanhares
        return (
          <g>
            {/* Degrau / Step */}
            <rect x="75" y="142" width="50" height="14" rx="2" fill={eqColor} />

            {/* Corpo Subindo Verticalmente */}
            <circle cx="100" cy={48 - lift} r="9.5" fill={bodyColor} />
            <line x1="100" y1={60 - lift} x2="100" y2={104 - lift} stroke={bodyColor} strokeWidth="9" strokeLinecap="round" />
            {/* Panturrilha Ativa */}
            <line x1="100" y1={104 - lift} x2="100" y2={138 - lift} stroke={activeColor} strokeWidth="7.5" strokeLinecap="round" />
            {/* Pé inclinavel */}
            <line x1="100" y1={138 - lift} x2="86" y2="142" stroke={weightColor} strokeWidth="5" strokeLinecap="round" />
            <circle cx="100" cy={120 - lift} r="5" fill={activeColor} />
          </g>
        );
      }

      // 19. ABDOMINAL INFRA NA PARALELA / PRANCHA
      case 'abdominal-infra-paralelas':
      case 'prancha-abdominal':
      default: {
        const legRaiseAngle = 1.4 - phase * 1.1; // Sobe os joelhos até o peitoral
        const hipX = 100;
        const hipY = 98;
        const kneeX = hipX + Math.sin(legRaiseAngle) * 34;
        const kneeY = hipY + Math.cos(legRaiseAngle) * 34;
        return (
          <g>
            {/* Estrutura da Paralela */}
            <rect x="72" y="25" width="6" height="130" fill={eqColor} />
            <line x1="72" y1="78" x2="112" y2="78" stroke={eqColor} strokeWidth="6" strokeLinecap="round" />

            {/* Atleta Suspenso */}
            <circle cx="96" cy="48" r="9.5" fill={bodyColor} />
            {/* Abdômen Ativo */}
            <line x1="96" y1="60" x2={hipX} y2={hipY} stroke={activeColor} strokeWidth="9.5" strokeLinecap="round" />

            {/* Pernas Subindo */}
            <line x1={hipX} y1={hipY} x2={kneeX} y2={kneeY} stroke={activeColor} strokeWidth="7.5" strokeLinecap="round" />
            <line x1={kneeX} y1={kneeY} x2={kneeX - 6} y2={kneeY + 26} stroke={bodyColor} strokeWidth="6" strokeLinecap="round" />
            <circle cx={hipX} cy={hipY} r="4.5" fill={jointColor} />
            <circle cx={kneeX} cy={kneeY} r="4" fill={jointColor} />
          </g>
        );
      }
    }
  };

  if (compact) {
    return (
      <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
        <svg viewBox="25 15 150 145" className="w-full h-full">
          {renderBiomechanics()}
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-56 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 relative flex flex-col items-center justify-between p-3 overflow-hidden shadow-inner">
      {/* Grid Técnico de Fundo */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />

      {/* Topo: Indicadores de Fase */}
      <div className="w-full flex items-center justify-between z-10 px-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
          Execução Animada em Tempo Real
        </span>
        <span className="text-[10px] font-mono text-slate-400">
          {phase > 0.5 ? '▲ Fase Concêntrica (Contração)' : '▼ Fase Excêntrica (Controle)'}
        </span>
      </div>

      {/* SVG Biomecânico Central */}
      <svg viewBox="20 10 160 155" className="w-44 h-40 z-10 drop-shadow-lg">
        {renderBiomechanics()}
      </svg>

      {/* Legenda Inferior */}
      <div className="w-full flex items-center justify-center gap-4 text-[10px] text-slate-400 z-10">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
          Músculo Alvo ({targetMuscle || 'Ativo'})
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block"></span>
          Carga / Vetor de Resistência
        </span>
      </div>
    </div>
  );
};
