import React, { useState } from 'react';
import {
  Bluetooth,
  Gauge,
  MapPin,
  Music,
  Route,
  Smartphone,
  Tv,
  X,
} from 'lucide-react';
import { getGreetingTurkish } from '../data/defaults';
import type { NowPlayingState, ViewId } from '../types/tete';
import { HeroPlayerCard } from './HeroPlayerCard';

interface HomeViewProps {
  nowPlaying: NowPlayingState;
  accentHex: string;
  isMuted: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onNavigate: (view: ViewId, openLocalMusic?: boolean) => void;
  onToggleFullscreen: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  nowPlaying,
  accentHex,
  isMuted,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleMute,
  onNavigate,
  onToggleFullscreen,
}) => {
  const [showAudioRoute, setShowAudioRoute] = useState(false);

  return (
    <div className="h-full w-full flex flex-col gap-5 overflow-y-auto tete-scroll pb-6">
      {/* Exact Mola Drive top greeting row */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
          {getGreetingTurkish()}
        </h1>
        <button
          type="button"
          onClick={() => setShowAudioRoute(true)}
          className="min-h-[40px] px-4 rounded-full bg-[#151716] hover:bg-[#1F2220] border border-white/[0.15] text-xs sm:text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors"
        >
          Sesi arabaya ver
        </button>
      </div>

      {/* Main Split on Widescreen / Stacked on Mobile */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-6 flex flex-col">
          <HeroPlayerCard
            variant="home"
            nowPlaying={nowPlaying}
            accentHex={accentHex}
            isMuted={isMuted}
            onTogglePlay={onTogglePlay}
            onPrev={onPrev}
            onNext={onNext}
            onToggleMute={onToggleMute}
          />
        </div>

        {/* Exact Mola Drive Hızlı erişim bento layout */}
        <section className="xl:col-span-6 flex flex-col gap-3">
          <h2 className="font-display text-xl font-semibold text-white tracking-tight">
            Hızlı erişim
          </h2>

          <div className="grid grid-cols-2 gap-3 flex-1">
            {/* Row 1: Nereye? (Map route) | Kadranlar */}
            <button
              type="button"
              onClick={() => onNavigate('tv')}
              className="relative overflow-hidden rounded-[24px] bg-[#141615] hover:bg-[#1A1D1B] border border-white/[0.06] p-4 min-h-[120px] text-left flex flex-col justify-between transition-transform active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 110 80"
                className="absolute right-0 bottom-0 w-24 h-auto opacity-95 pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                <rect x="10" y="10" width="88" height="54" rx="12" fill="#2A1F18" stroke="#C08A62" strokeOpacity="0.45" strokeWidth="2" />
                <path d="M46 27L66 37L46 47V27Z" fill="#9EB7A0" />
                <rect x="34" y="69" width="40" height="4" rx="2" fill="#C08A62" opacity="0.6" />
              </svg>

              <span
                className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[#0B0D0C]"
                style={{ backgroundColor: accentHex }}
              >
                <Tv className="w-5 h-5" />
              </span>
              <div className="relative z-10">
                <span className="block text-xs text-white/60">Canlı yayın</span>
                <span className="block font-display text-lg font-semibold text-white">
                  Canlı TV
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('dials')}
              className="relative overflow-hidden rounded-[24px] bg-[#141615] hover:bg-[#1A1D1B] border border-white/[0.06] p-4 min-h-[120px] text-left flex flex-col justify-between transition-transform active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 110 90"
                className="absolute -right-2 bottom-0 w-24 h-auto opacity-95 pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="66" cy="52" r="36" stroke="#C08A62" strokeOpacity="0.35" strokeWidth="5" />
                <path d="M37 66A36 36 0 1 1 90 26" stroke="#E0A56E" strokeWidth="5" strokeLinecap="round" />
                <circle cx="66" cy="52" r="14" stroke="#9EB7A0" strokeWidth="3" />
                <line x1="66" y1="52" x2="82" y2="33" stroke="#F4D3AC" strokeWidth="3" strokeLinecap="round" />
              </svg>

              <span
                className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[#0B0D0C]"
                style={{ backgroundColor: accentHex }}
              >
                <Gauge className="w-5 h-5" />
              </span>
              <div className="relative z-10">
                <span className="block text-xs text-white/60">Görünüm</span>
                <span className="block font-display text-lg font-semibold text-white">
                  Kadranlar
                </span>
              </div>
            </button>

            {/* Row 2 Full Width: Keşfet / Müzik with vinyl turntable */}
            <button
              type="button"
              onClick={() => onNavigate('music', false)}
              className="col-span-2 relative overflow-hidden rounded-[24px] bg-[#141615] hover:bg-[#1A1D1B] border border-white/[0.06] p-5 min-h-[116px] text-left flex flex-col justify-between transition-transform active:scale-[0.99]"
            >
              <svg
                viewBox="0 0 130 110"
                className="absolute right-3 top-1/2 -translate-y-1/2 h-[88%] w-auto opacity-95 pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="56" cy="55" r="46" fill="#0D0F0E" stroke="#475049" strokeWidth="1.5" />
                <circle cx="56" cy="55" r="36" stroke="#303832" strokeWidth="1" />
                <circle cx="56" cy="55" r="26" stroke="#303832" strokeWidth="1" />
                <circle cx="56" cy="55" r="16" fill="#9EB7A0" />
                <circle cx="56" cy="55" r="5" fill="#0D0F0E" />
                <path d="M108 18L94 64" stroke="#DCE5DD" strokeWidth="4" strokeLinecap="round" />
                <circle cx="108" cy="18" r="5" fill="#9EB7A0" />
              </svg>

              <span
                className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[#0B0D0C]"
                style={{ backgroundColor: accentHex }}
              >
                <Music className="w-5 h-5" />
              </span>
              <div className="relative z-10">
                <span className="block text-xs text-white/60">Keşfet</span>
                <span className="block font-display text-xl font-semibold text-white">
                  Müzik
                </span>
              </div>
            </button>

            {/* Row 3: Şarkılarım / Telefonum | Araçta / Yolculuk (exact Mola Drive pair) */}
            <button
              type="button"
              onClick={() => onNavigate('music', true)}
              className="relative overflow-hidden rounded-[24px] bg-[#141615] hover:bg-[#1A1D1B] border border-white/[0.06] p-4 min-h-[120px] text-left flex flex-col justify-between transition-transform active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 110 90"
                className="absolute right-0 bottom-0 w-24 h-auto opacity-85 pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="64" cy="48" r="34" fill="#0D0F0E" stroke="#475049" strokeWidth="1.5" />
                <circle cx="64" cy="48" r="24" stroke="#303832" strokeWidth="1" />
                <circle cx="64" cy="48" r="12" fill="#9EB7A0" />
                <circle cx="64" cy="48" r="4" fill="#0D0F0E" />
                <path d="M98 20L88 54" stroke="#DCE5DD" strokeWidth="3.5" strokeLinecap="round" />
              </svg>

              <span
                className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[#0B0D0C]"
                style={{ backgroundColor: accentHex }}
              >
                <Smartphone className="w-5 h-5" />
              </span>
              <div className="relative z-10">
                <span className="block text-xs text-white/60">Şarkılarım</span>
                <span className="block font-display text-lg font-semibold text-white">
                  Telefonum
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('trip')}
              className="relative overflow-hidden rounded-[24px] bg-[#141615] hover:bg-[#1A1D1B] border border-white/[0.06] p-4 min-h-[120px] text-left flex flex-col justify-between transition-transform active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 110 80"
                className="absolute right-0 bottom-0 w-24 h-auto opacity-95 pointer-events-none"
                fill="none"
                aria-hidden="true"
              >
                <rect x="8" y="14" width="94" height="58" rx="14" fill="#2A1F18" stroke="#C08A62" strokeOpacity="0.45" strokeWidth="2" />
                <path d="M22 66C36 52 72 48 64 34" stroke="#9EB7A0" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
                <circle cx="64" cy="28" r="8" fill="#E3B389" />
              </svg>

              <span
                className="relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-[#0B0D0C]"
                style={{ backgroundColor: accentHex }}
              >
                <Route className="w-5 h-5" />
              </span>
              <div className="relative z-10">
                <span className="block text-xs text-white/60">Araçta</span>
                <span className="block font-display text-lg font-semibold text-white">
                  Yolculuk
                </span>
              </div>
            </button>
          </div>
        </section>
      </div>

      {/* Sesi arabaya ver helper modal */}
      {showAudioRoute && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-[28px] bg-[#141615] border border-white/[0.1] p-6 flex flex-col gap-4 text-white">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Sesi arabaya ver</h2>
              <button
                type="button"
                onClick={() => setShowAudioRoute(false)}
                aria-label="Kapat"
                className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-sm text-white/75 leading-relaxed">
              <div className="p-4 rounded-2xl bg-[#1C1F1D] flex items-start gap-3">
                <Bluetooth className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accentHex }} />
                <div>
                  <p className="font-semibold text-white">Bluetooth / Android Auto</p>
                  <p className="text-xs text-white/60 mt-1">
                    Telefonunuzu araç Bluetooth veya USB bağlantısına bağladığınızda tüm radyo,
                    müzik ve TV sesleri doğrudan araç hoparlörlerinden çalar.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#1C1F1D] flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accentHex }} />
                <div>
                  <p className="font-semibold text-white">Tam ekran yatay kokpit</p>
                  <p className="text-xs text-white/60 mt-1">
                    Araç tutucusunda veya tablet ekranda daha rahat kontrol için tam ekran modunu
                    açabilirsiniz.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAudioRoute(false);
                  onToggleFullscreen();
                }}
                className="flex-1 min-h-[48px] rounded-full text-[#0B0D0C] font-semibold text-sm"
                style={{ backgroundColor: accentHex }}
              >
                Tam ekran araç modu
              </button>
              <button
                type="button"
                onClick={() => setShowAudioRoute(false)}
                className="min-h-[48px] px-5 rounded-full bg-white/[0.08] text-sm"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
