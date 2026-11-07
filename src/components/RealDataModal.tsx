import React, { useState, useEffect } from 'react';
import { Trash2, X, LogOut } from 'lucide-react';
import { UserProfile } from '../types/gym';

interface RealDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  userEmail?: string;
  onSaveProfile: (profile: UserProfile) => void;
  onClearDemoData: () => void;
  onLogout?: () => void;
}

export const RealDataModal: React.FC<RealDataModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  userEmail,
  onSaveProfile,
  onClearDemoData,
  onLogout,
}) => {
  const [name, setName] = useState(userProfile.name || '');
  const [weight, setWeight] = useState(userProfile.weightKg?.toString() || '');
  const [targetWeight, setTargetWeight] = useState(
    userProfile.targetWeightKg?.toString() || ''
  );
  const [height, setHeight] = useState(userProfile.heightCm?.toString() || '');
  const [goal, setGoal] = useState(userProfile.goal || 'Hipertrofia');

  useEffect(() => {
    setName(userProfile.name || '');
    setWeight(userProfile.weightKg?.toString() || '');
    setTargetWeight(userProfile.targetWeightKg?.toString() || '');
    setHeight(userProfile.heightCm?.toString() || '');
    setGoal(userProfile.goal || 'Hipertrofia');
  }, [userProfile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: name || 'Atleta',
      weightKg: parseFloat(weight) || 75,
      targetWeightKg: parseFloat(targetWeight) || 80,
      heightCm: parseFloat(height) || 175,
      goal: goal || 'Hipertrofia',
    });
    onClose();
  };

  const handleResetToClean = () => {
    if (confirm('Deseja zerar o histórico de treinos e medidas desta conta?')) {
      onClearDemoData();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white">Minha Conta & Dados</h3>
            <p className="text-xs text-zinc-400">
              {userEmail ? `Conectado como ${userEmail}` : 'Peso, altura e objetivo atual'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Nome
            </label>
            <input
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Peso Atual (kg)
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="75.0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Meta de Peso (kg)
              </label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="80.0"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-green-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Altura (cm)
              </label>
              <input
                type="number"
                inputMode="numeric"
                placeholder="175"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">
                Objetivo
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-green-500"
              >
                <option value="Hipertrofia">Hipertrofia</option>
                <option value="Força">Força</option>
                <option value="Definição">Definição</option>
                <option value="Condicionamento">Condicionamento</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-green-500 hover:bg-green-400 text-zinc-950 font-bold rounded-xl text-sm transition active:scale-[0.99]"
            >
              Salvar Alterações
            </button>
          </div>
        </form>

        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetToClean}
            className="px-3 py-2 bg-zinc-800 hover:bg-red-500/20 text-zinc-300 hover:text-red-400 rounded-xl text-xs font-medium transition flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Zerar histórico
          </button>

          {onLogout && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair da Conta
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
