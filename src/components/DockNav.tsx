import React, { useEffect, useState } from 'react';
import {
  AudioLines,
  Gauge,
  Home,
  Mic,
  Music,
  Route,
  Settings,
  Tv,
  WifiOff,
} from 'lucide-react';
import type { ViewId } from '../types/tete';

interface DockNavProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  onOpenVoice: () => void;
  accentHex: string;
  isOnline: boolean;
  gpsStatus: 'idle' | 'active' | 'denied' | 'unavailable' | 'simulated';
  menuScale?: number;
}

const ITEMS: Array<{
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Ana', icon: Home },
  { id: 'music', label: 'Müzik', icon: Music },
  { id: 'radio', label: 'Radyo', icon: AudioLines },
  { id: 'tv', label: 'Canlı TV', icon: Tv },
  { id: 'dials', label: 'Kadran', icon: Gauge },
  { id: 'trip', label: 'Yolculuk', icon: Route },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

export const DockNav: React.FC<DockNavProps> = ({
  activeView,
  onSelectView,
  onOpenVoice,
  accentHex,
  isOnline,
  gpsStatus,
  menuScale = 100,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const scaleFactor = Math.max(0.88, Math.min(1.16, menuScale / 100));

  return (
    <>
      {/* Android Auto Widescreen Left Vertical Dock Rail (md and up) */}
      <aside
        aria-label="Tete Mod menü"
        className="hidden md:flex flex-col items-center justify-between w-[86px] shrink-0 h-full bg-[#080909] border-r border-white/[0.06] py-3.5 px-2 pl-safe select-none"
      >
        <div className="flex flex-col items-center gap-1">
          <span className="font-mono-data text-[16px] font-semibold text-white tracking-tight">
            {timeStr}
          </span>
          <span className="text-[10px] font-medium text-white/45 flex items-center gap-1">
            {!isOnline ? (
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            ) : gpsStatus === 'simulated' ? (
              'Demo'
            ) : gpsStatus === 'active' ? (
              'GPS'
            ) : (
              'Tete'
            )}
          </span>
        </div>

        <nav
          className="flex flex-col items-center gap-1.5 w-full"
          style={{ transform: `scale(${scaleFactor})` }}
        >
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`w-[54px] h-[48px] rounded-[18px] flex items-center justify-center transition-all duration-150 active:scale-95 ${
                  active
                    ? 'text-[#0B0D0C]'
                    : 'text-white/60 hover:text-white hover:bg-white/[0.06]'
                }`}
                style={active ? { backgroundColor: accentHex } : undefined}
              >
                <Icon className="w-[21px] h-[21px]" />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenVoice}
          aria-label="Sesli asistanı aç"
          title="Sesli asistan"
          className="w-[56px] h-[56px] rounded-full flex items-center justify-center text-[#0B0D0C] shadow-lg transition-transform active:scale-95"
          style={{ backgroundColor: accentHex }}
        >
          <Mic className="w-6 h-6" />
        </button>
      </aside>

      {/* Mobile Floating Bottom Pill Dock matching Mola Drive icon order + large sage Mic button */}
      <div className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 flex items-center gap-2 pb-safe pointer-events-none">
        <nav
          aria-label="Mobil menü"
          className="pointer-events-auto flex-1 h-[58px] px-1.5 rounded-full bg-[#151716]/95 backdrop-blur-xl border border-white/[0.08] flex items-center justify-around shadow-2xl"
        >
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`w-[42px] h-[42px] rounded-[16px] flex items-center justify-center transition-all active:scale-90 ${
                  active ? 'text-[#0B0D0C]' : 'text-white/65'
                }`}
                style={active ? { backgroundColor: accentHex } : undefined}
              >
                <Icon className="w-[20px] h-[20px]" />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenVoice}
          aria-label="Sesli asistan"
          className="pointer-events-auto w-[58px] h-[58px] rounded-full flex items-center justify-center text-[#0B0D0C] shrink-0 shadow-2xl transition-transform active:scale-90"
          style={{ backgroundColor: accentHex }}
        >
          <Mic className="w-6 h-6" />
        </button>
      </div>
    </>
  );
};
