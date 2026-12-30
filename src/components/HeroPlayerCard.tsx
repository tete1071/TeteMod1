import React from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '../data/defaults';
import type { NowPlayingState } from '../types/tete';

interface HeroPlayerCardProps {
  nowPlaying: NowPlayingState;
  accentHex: string;
  isMuted: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onSeek?: (seconds: number) => void;
  variant?: 'home' | 'compact';
}

export const HeroPlayerCard: React.FC<HeroPlayerCardProps> = ({
  nowPlaying,
  accentHex,
  isMuted,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleMute,
  onSeek,
  variant = 'compact',
}) => {
  const sourceText =
    nowPlaying.source === 'tv'
      ? 'CANLI TV'
      : nowPlaying.source === 'radio'
        ? 'RADYO'
        : nowPlaying.source === 'music'
          ? 'MÜZİK'
          : 'ORTAM SESİ';

  const progressPct =
    nowPlaying.durationSec > 0
      ? Math.min(100, (nowPlaying.currentTimeSec / nowPlaying.durationSec) * 100)
      : 0;

  if (variant === 'home') {
    return (
      <section className="relative rounded-[28px] overflow-hidden bg-[#12100E] border border-white/[0.06] p-6 sm:p-7 min-h-[250px] flex flex-col justify-between">
        {/* Warm bronze atmospheric glow matching Mola Drive home hero */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 65% 28%, rgba(196, 132, 76, 0.28), transparent 58%), radial-gradient(circle at 20% 85%, rgba(158, 183, 160, 0.12), transparent 50%)',
          }}
          aria-hidden="true"
        />

        {/* Stylized copper gauge arc + T emblem */}
        <svg
          viewBox="0 0 260 220"
          className="absolute right-0 top-1 h-[96%] w-auto opacity-85 pointer-events-none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="teteBronzeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D69C6B" />
              <stop offset="55%" stopColor="#7C4D2E" />
              <stop offset="100%" stopColor="#261912" />
            </linearGradient>
          </defs>
          {Array.from({ length: 19 }, (_, i) => {
            const ang = ((-150 + i * 7.8) * Math.PI) / 180;
            const r1 = 84;
            const r2 = i % 3 === 0 ? 102 : 95;
            return (
              <line
                key={i}
                x1={130 + r1 * Math.cos(ang)}
                y1={128 + r1 * Math.sin(ang)}
                x2={130 + r2 * Math.cos(ang)}
                y2={128 + r2 * Math.sin(ang)}
                stroke="#E6AC72"
                strokeOpacity={0.28 + (i / 19) * 0.65}
                strokeWidth={i % 3 === 0 ? 3 : 2}
                strokeLinecap="round"
              />
            );
          })}
          <path
            d="M74 86H186L176 108H142V186H118V108H84L74 86Z"
            fill="url(#teteBronzeGrad)"
            opacity="0.9"
          />
        </svg>

        <div className="relative z-10 max-w-[78%]">
          <span
            className="text-xs font-semibold tracking-wider"
            style={{ color: accentHex }}
          >
            {sourceText}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight mt-1.5">
            {nowPlaying.title}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-white/65 mt-2 flex items-center gap-2">
            {nowPlaying.isPlaying && (
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: nowPlaying.isLive ? '#EF4444' : accentHex }}
              />
            )}
            <span>
              {nowPlaying.isPlaying
                ? nowPlaying.isLive
                  ? 'CANLI YAYIN'
                  : 'ÇALIYOR'
                : 'HAZIR'}
            </span>
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3.5 mt-6">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Önceki"
            className="w-12 h-12 rounded-full bg-white/[0.1] hover:bg-white/[0.16] text-white flex items-center justify-center transition-transform active:scale-95"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={nowPlaying.isPlaying ? 'Duraklat' : 'Oynat'}
            className="w-[68px] h-[68px] rounded-full text-[#0B0D0C] flex items-center justify-center shadow-lg transition-transform active:scale-95"
            style={{ backgroundColor: accentHex }}
          >
            {nowPlaying.isPlaying ? (
              <Pause className="w-7 h-7 fill-current" />
            ) : (
              <Play className="w-7 h-7 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Sonraki"
            className="w-12 h-12 rounded-full bg-white/[0.1] hover:bg-white/[0.16] text-white flex items-center justify-center transition-transform active:scale-95"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="relative rounded-[28px] overflow-hidden bg-[#141210] border border-white/[0.06] px-5 py-6 flex flex-col items-center text-center">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(192, 138, 98, 0.22), transparent 60%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-20 h-20 rounded-2xl overflow-hidden bg-[#211E1A] border border-white/[0.08] flex items-center justify-center shrink-0">
        {nowPlaying.artworkUrl ? (
          <img
            src={nowPlaying.artworkUrl}
            alt={nowPlaying.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <span
            className="font-display text-2xl font-bold"
            style={{ color: accentHex }}
          >
            {nowPlaying.title.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>

      <h2 className="relative z-10 font-display text-lg font-semibold text-white mt-3.5 max-w-md truncate">
        {nowPlaying.title}
      </h2>
      <p className="relative z-10 text-xs text-white/60 mt-0.5 truncate max-w-md">
        {nowPlaying.subtitle || sourceText}
      </p>

      {/* Progress / Scrubber bar */}
      <div className="relative z-10 w-full max-w-md flex items-center gap-3 mt-4">
        <span className="font-mono-data text-[11px] text-white/60 w-9 text-right">
          {nowPlaying.isLive ? 'CANLI' : formatDuration(nowPlaying.currentTimeSec)}
        </span>
        <input
          type="range"
          min={0}
          max={nowPlaying.durationSec > 0 ? nowPlaying.durationSec : 100}
          value={nowPlaying.isLive ? 100 : nowPlaying.currentTimeSec}
          disabled={nowPlaying.isLive || nowPlaying.durationSec <= 0}
          onChange={(e) => onSeek?.(Number(e.target.value))}
          aria-label="Oynatma konumu"
          className="flex-1 h-1.5 rounded-full cursor-pointer accent-[#9EB7A0]"
          style={{
            background: `linear-gradient(to right, ${accentHex} ${nowPlaying.isLive ? 100 : progressPct}%, rgba(255,255,255,0.16) ${nowPlaying.isLive ? 100 : progressPct}%)`,
          }}
        />
        <span className="font-mono-data text-[11px] text-white/60 w-9 text-left">
          {nowPlaying.isLive
            ? 'HD'
            : nowPlaying.durationSec > 0
              ? formatDuration(nowPlaying.durationSec)
              : '∞'}
        </span>
      </div>

      {/* Circular Transport Row */}
      <div className="relative z-10 flex items-center gap-3.5 mt-5">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Önceki"
          className="w-12 h-12 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white flex items-center justify-center transition-transform active:scale-95"
        >
          <SkipBack className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={nowPlaying.isPlaying ? 'Duraklat' : 'Oynat'}
          className="w-[62px] h-[62px] rounded-full text-[#0B0D0C] flex items-center justify-center shadow-lg transition-transform active:scale-95"
          style={{ backgroundColor: accentHex }}
        >
          {nowPlaying.isPlaying ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Sonraki"
          className="w-12 h-12 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white flex items-center justify-center transition-transform active:scale-95"
        >
          <SkipForward className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Sesi aç' : 'Sesi kapat'}
          className="w-12 h-12 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white flex items-center justify-center transition-transform active:scale-95"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>
    </section>
  );
};
