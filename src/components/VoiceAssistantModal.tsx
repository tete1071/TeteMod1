import React, { useEffect, useState } from 'react';
import { Mic, MicOff, X } from 'lucide-react';

interface VoiceAssistantModalProps {
  open: boolean;
  accentHex: string;
  onClose: () => void;
  onCommand: (commandText: string) => string;
}

const QUICK_COMMANDS = [
  'TRT Haber aç',
  'Canlı TV aç',
  'Radyo aç',
  'Kadranları göster',
  'Hava durumu',
  'Simülasyonu başlat',
  'Arabamı kaydet',
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  open,
  accentHex,
  onClose,
  onCommand,
}) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('Bir komut söyleyin veya aşağıdan seçin.');

  useEffect(() => {
    if (!open) {
      setListening(false);
      return;
    }
    setTranscript('');
    setReply('Bir komut söyleyin veya aşağıdan seçin.');
  }, [open]);

  if (!open) return null;

  const startListening = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setReply('Bu tarayıcıda ses tanıma yok. Aşağıdaki hızlı komutları kullanabilirsiniz.');
      return;
    }
    try {
      const rec = new Rec();
      rec.lang = 'tr-TR';
      rec.interimResults = false;
      setListening(true);
      setReply('Dinliyorum…');
      rec.onresult = (e) => {
        const text = e.results?.[0]?.[0]?.transcript || '';
        setTranscript(text);
        const result = onCommand(text);
        setReply(result);
      };
      rec.onerror = () => {
        setListening(false);
        setReply('Mikrofon izni alınamadı veya ses algılanamadı.');
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      setReply('Sesli dinleme başlatılamadı.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-[28px] bg-[#141615] border border-white/[0.1] p-6 flex flex-col gap-5 text-white">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Tete Sesli Asistan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center text-center gap-3 py-2">
          <button
            type="button"
            onClick={startListening}
            aria-label={listening ? 'Dinliyor' : 'Konuşmaya başla'}
            className="w-20 h-20 rounded-full flex items-center justify-center text-[#0B0D0C] transition-transform active:scale-95 shadow-xl"
            style={{ backgroundColor: accentHex }}
          >
            {listening ? <Mic className="w-9 h-9 animate-pulse" /> : <MicOff className="w-8 h-8" />}
          </button>
          {transcript && (
            <p className="text-sm font-medium text-white">&ldquo;{transcript}&rdquo;</p>
          )}
          <p className="text-xs text-white/65 max-w-xs">{reply}</p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                setTranscript(cmd);
                setReply(onCommand(cmd));
              }}
              className="px-3.5 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.08] text-xs font-medium text-white/90 transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
