import React, { useState } from 'react';
import { 
  User, 
  Weight, 
  Ruler, 
  Target, 
  Flame, 
  RotateCcw, 
  Check, 
  Save, 
  Trash2, 
  AlertTriangle 
} from 'lucide-react';
import { UserProfile, BodyMeasurement } from '../types/gym';

interface RealDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  onClearDemoData: () => void;
}

export const RealDataModal: React.FC<RealDataModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSaveProfile,
  onClearDemoData,
}) => {
  const [name, setName] = useState(userProfile.name === 'Atleta' ? '' : userProfile.name);
  const [weight, setWeight] = useState(userProfile.weightKg?.toString() || '');
  const [targetWeight, setTargetWeight] = useState(userProfile.targetWeightKg?.toString() || '');
  const [height, setHeight] = useState(userProfile.heightCm?.toString() || '');
  const [goal, setGoal] = useState(userProfile.goal || 'Hipertrofia');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: name || 'Meu Treino',
      weightKg: parseFloat(weight) || 75,
      targetWeightKg: parseFloat(targetWeight) || 80,
      heightCm: parseFloat(height) || 175,
      goal: goal || 'Hipertrofia',
    });
    alert('Seus dados reais foram salvos com sucesso!');
    onClose();
  };

  const handleResetToClean = () => {
    if (confirm('Deseja limpar todo o histórico fictício de teste (histórico de treinos e medidas demo) e começar do zero com seus dados reais?')) {
      onClearDemoData();
      alert('Histórico de demonstração limpo! O app está pronto para seus registros reais.');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Configurar Meus Dados Reais</h3>
              <p className="text-xs text-slate-400">
                Personalize o sistema com suas informações corporais e objetivos.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Seu Nome ou Apelido
            </label>
            <input
              type="text"
              placeholder="Ex: Edson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Peso Atual (kg)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ex: 82.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Meta de Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ex: 85.0"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Altura (cm)
              </label>
              <input
                type="number"
                placeholder="Ex: 178"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Objetivo Principal
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Hipertrofia">Hipertrofia (Ganho de Massa)</option>
                <option value="Força Pura">Força Pura / Powerlifting</option>
                <option value="Emagrecimento / Definição">Emagrecimento & Definição</option>
                <option value="Condicionamento & Saúde">Condicionamento & Saúde</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs transition active:scale-[0.99] shadow-md shadow-emerald-500/20"
            >
              Salvar Meus Dados
            </button>
          </div>
        </form>

        {/* Opção de Limpar Dados Fictícios de Demonstração */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Deseja resetar os treinos fictícios de exemplo?
          </div>
          <button
            type="button"
            onClick={handleResetToClean}
            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar Treinos Demo
          </button>
        </div>
      </div>
    </div>
  );
};
