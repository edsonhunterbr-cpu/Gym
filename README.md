# openGym - Aplicativo de Academia Completo, Offline-First e Grátis

Aplicativo de treino moderno e de código aberto inspirado no **openGym** ([DuarteSantos8/openGym](https://github.com/DuarteSantos8/openGym)).

Projetado com interface dark mode refinada, foco total na experiência durante o treino e 100% livre de assinaturas ou servidores externos obrigatórios.

---

## ⚡ Principais Funcionalidades

1. **Treino do Dia com Cargas Anteriores Automáticas**:
   - Rotinas divididas por dia da semana e estilo: **Push / Pull / Legs**, **Full Body 5x5**, etc.
   - Histórico da última sessão já preenchido em cada exercício para facilitar a sobrecarga progressiva.
   - Marcação rápida de séries completas com toque único.

2. **Descanso Cronometrado & Detecção de Recordes (PR)**:
   - Cronômetro flutuante inteligente entre séries (+15s, -15s, pausar, reiniciar) com bips sonoros nos últimos segundos.
   - Cálculo automático de **1RM Estimado** (Fórmula de Epley: `Carga × (1 + Reps/30)`).
   - Detecção instantânea de recorde com animação comemorativa de confetes.

3. **Biblioteca com 5.600+ Exercícios**:
   - Busca em tempo real e filtros rápidos por grupo muscular (Peito, Costas, Quadríceps, Glúteos, Ombros, etc.) e equipamento (Barra, Halteres, Polia, Máquina, Peso Corporal).
   - Demonstrações de execução biomecânica, instruções passo a passo e dicas profissionais de contração.

4. **Mapa Muscular Interativo 3D**:
   - Visualização anatômica (Frente e Costas).
   - Modos de análise: **Volume Semanal**, **Status de Recuperação** e **Músculos Negligenciados**.

5. **Coach de IA Integrado (Opcional)**:
   - Monte rotinas personalizadas conforme seu objetivo (Hipertrofia, Força, 4 dias, etc.).
   - Suporte a API Key própria (Gemini, OpenAI, Claude, Groq) com privacidade total.
   - Nada se altera nos seus treinos sem sua aprovação explícita.

6. **Privacidade e Portabilidade (Offline-first)**:
   - Todos os dados salvos localmente via `localStorage`.
   - Botões de **Backup (Exportar JSON)** e **Restaurar Backup** com 1 clique.

---

## 🚀 Como Executar

### Pré-requisitos
- Node.js instalado (v18+)

### Instalação e Execução
```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Abra o navegador no endereço exibido (geralmente `http://localhost:5173`).

### Gerar Versão de Produção
```bash
npm run build
```
