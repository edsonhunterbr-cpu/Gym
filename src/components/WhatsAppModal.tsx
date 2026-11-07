import React, { useState, useEffect } from 'react';
import { Send, Check, Copy, X } from 'lucide-react';
import { WorkoutSheet } from '../types/gym';
import { formatWorkoutForWhatsApp, generateWhatsAppLink, WhatsAppConfig } from '../utils/whatsapp';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  todaySheet: WorkoutSheet | null;
  config: WhatsAppConfig;
  onSaveConfig: (config: WhatsAppConfig) => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  todaySheet,
  config,
  onSaveConfig,
}) => {
  const [phone, setPhone] = useState(config.phoneNumber || '');
  const [hour, setHour] = useState(config.scheduledHour ?? 7);
  const [minute, setMinute] = useState(config.scheduledMinute ?? 0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setPhone(config.phoneNumber || '');
    setHour(config.scheduledHour ?? 7);
    setMinute(config.scheduledMinute ?? 0);
  }, [config, isOpen]);

  if (!isOpen) return null;

  const currentMessage = todaySheet
    ? formatWorkoutForWhatsApp(todaySheet.name, todaySheet.letter, todaySheet.exercises)
    : 'Descanso hoje.';

  const waLink = generateWhatsAppLink(phone, currentMessage);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    onSaveConfig({
      ...config,
      phoneNumber: phone,
      scheduledHour: hour,
      scheduledMinute: minute,
    });
    onClose();
  };

  const handleSendNow = () => {
    window.open(waLink, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white">Enviar treino no WhatsApp</h3>
            <p className="text-xs text-zinc-400">
              Resumo da ficha do dia para o seu número
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-2 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7">
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              WhatsApp (DDD + Número)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="31972242378"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-green-500"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="text-xs font-medium text-zinc-400 block mb-1">
              Lembrete diário
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="23"
                value={hour}
                onChange={(e) => setHour(parseInt(e.target.value, 10) || 0)}
                className="w-16 bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-2.5 text-center text-sm text-white font-mono"
              />
              <span className="text-zinc-500 font-bold">:</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="59"
                value={minute}
                onChange={(e) => setMinute(parseInt(e.target.value, 10) || 0)}
                className="w-16 bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-2.5 text-center text-sm text-white font-mono"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-zinc-400">
              Mensagem
            </span>
            <button
              onClick={handleCopy}
              className="text-xs text-green-400 font-medium flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>

          <pre className="p-3.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed max-h-44 overflow-y-auto">
            {currentMessage}
          </pre>
        </div>

        <div className="space-y-2 pt-2">
          <button
            onClick={handleSendNow}
            className="w-full py-3 bg-green-500 hover:bg-green-400 active:scale-[0.99] text-zinc-950 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Enviar no WhatsApp
          </button>

          <button
            onClick={handleSave}
            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded-xl text-xs transition"
          >
            Salvar horário e número
          </button>
        </div>
      </div>
    </div>
  );
};
