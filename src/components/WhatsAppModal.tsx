import React, { useState } from 'react';
import { 
  Send, 
  MessageSquare, 
  Clock, 
  Phone, 
  Check, 
  Copy, 
  ExternalLink,
  ShieldCheck,
  X,
  Play
} from 'lucide-react';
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
  const [phone, setPhone] = useState(config.phoneNumber || '31972242378');
  const [hour, setHour] = useState(config.scheduledHour ?? 7);
  const [minute, setMinute] = useState(config.scheduledMinute ?? 0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentMessage = todaySheet
    ? formatWorkoutForWhatsApp(todaySheet.name, todaySheet.letter, todaySheet.exercises)
    : 'Nenhum treino programado para hoje (Dia de descanso ativo!).';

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
    alert('Configurações do WhatsApp salvas com sucesso!');
  };

  const handleSendNow = () => {
    window.open(waLink, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Automação WhatsApp</h3>
              <p className="text-xs text-slate-400">
                Envio direto do treino do dia formatado com 1 clique ou agendado.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Configuração do Número e Horário */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-slate-850 p-4 rounded-2xl border border-slate-800">
          <div className="sm:col-span-7">
            <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              Número do WhatsApp (DDD + Número)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex: 31972242378"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Horário do Alerta
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="23"
                value={hour}
                onChange={(e) => setHour(parseInt(e.target.value, 10) || 0)}
                className="w-16 bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-center text-sm text-white font-mono"
              />
              <span className="text-slate-400 font-bold">:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={minute}
                onChange={(e) => setMinute(parseInt(e.target.value, 10) || 0)}
                className="w-16 bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-center text-sm text-white font-mono"
              />
              <span className="text-xs text-slate-400 ml-1">h</span>
            </div>
          </div>
        </div>

        {/* Prévia da Mensagem Formatada */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Prévia da Mensagem (Treino de Hoje)
            </span>
            <button
              onClick={handleCopy}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado!' : 'Copiar Texto'}
            </button>
          </div>

          <pre className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-52 overflow-y-auto">
            {currentMessage}
          </pre>
        </div>

        {/* Botões de Ação */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <button
            onClick={handleSendNow}
            className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-slate-950 font-black rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Send className="w-4 h-4 fill-slate-950" />
            Enviar Agora para {phone} no WhatsApp
          </button>

          <div className="flex justify-between items-center pt-2">
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Abre diretamente via WhatsApp Web / App oficial.</span>
            </div>

            <button
              onClick={handleSave}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition"
            >
              Salvar Preferência
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
