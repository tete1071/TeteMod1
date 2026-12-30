import React, { useEffect, useRef, useState } from 'react';
import { Move, SlidersHorizontal, X } from 'lucide-react';
import {
  DIAL_THEMES,
  formatDuration,
  formatSpeed,
  headingToTurkish,
  unitLabel,
} from '../data/defaults';
import type { DialStyleId, SpeedUnit, TelemetryData } from '../types/tete';

interface DialsViewProps {
  dialId: DialStyleId;
  dialOffsetX: number;
  dialOffsetY: number;
  telemetry: TelemetryData;
  unit: SpeedUnit;
  speedLimitKmh: number;
  accentHex: string;
  tripElapsedSec: number;
  tripDistanceKm: number;
  simulationEnabled: boolean;
  onSelectDial: (id: DialStyleId) => void;
  onChangeOffset: (x: number, y: number) => void;
  onToggleSimulation: () => void;
  onChangeLimit: (val: number) => void;
}

const DialCanvasStage: React.FC<{
  dialId: DialStyleId;
  offsetX: number;
  offsetY: number;
  draggingMode: boolean;
  speedKmh: number;
  limitKmh: number;
  unit: SpeedUnit;
  tripElapsedSec: number;
  tripDistanceKm: number;
  headingDeg: number | null;
  onChangeOffset: (x: number, y: number) => void;
}> = ({
  dialId,
  offsetX,
  offsetY,
  draggingMode,
  speedKmh,
  limitKmh,
  unit,
  tripElapsedSec,
  tripDistanceKm,
  headingDeg,
  onChangeOffset,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speedRef = useRef(speedKmh);
  const offsetRef = useRef({ x: offsetX, y: offsetY });
  const dragActiveRef = useRef(false);
  speedRef.current = speedKmh;
  offsetRef.current = { x: offsetX, y: offsetY };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 260;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const spd = speedRef.current;
      const ratio = Math.max(0, Math.min(1, spd / 180));
      t += 0.02 + ratio * 0.045;
      const cx = w / 2 + (offsetRef.current.x / 100) * w;
      const cy = h / 2 + (offsetRef.current.y / 100) * h;
      const r = Math.min(w, h) * 0.34;

      if (dialId === 'gokyuzu') {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#13243B');
        g.addColorStop(0.58, '#4F3D36');
        g.addColorStop(1, '#1A1310');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        const sun = ctx.createRadialGradient(cx + r * 1.15, cy + 12, 2, cx + r * 1.15, cy + 12, 46);
        sun.addColorStop(0, 'rgba(255, 226, 186, 0.95)');
        sun.addColorStop(1, 'rgba(255, 188, 120, 0)');
        ctx.fillStyle = sun;
        ctx.beginPath();
        ctx.arc(cx + r * 1.15, cy + 12, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#F2C18B';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0.08, ratio));
        ctx.stroke();
      } else if (dialId === 'ruzgar') {
        ctx.fillStyle = '#0D0907';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 9; i++) {
          const offset = (i - 4) * 12;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 12) {
            const nx = (x - cx) / (w * 0.45);
            const env = Math.exp(-nx * nx * 2.2);
            const y = cy + offset * (0.4 + env * 1.15) + Math.sin(x * 0.015 + t + i * 0.58) * (5 + ratio * 15) * env;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(210, 126, 84, ${0.2 + (1 - Math.abs(i - 4) / 4.5) * 0.65})`;
          ctx.lineWidth = i === 4 ? 2.5 : 1.3;
          ctx.stroke();
        }
      } else if (dialId === 'somine') {
        const bg = ctx.createRadialGradient(w * 0.42, h * 0.78, 12, w * 0.42, h * 0.55, w * 0.65);
        bg.addColorStop(0, 'rgba(234, 122, 42, 0.55)');
        bg.addColorStop(0.5, 'rgba(92, 36, 18, 0.42)');
        bg.addColorStop(1, '#120A06');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Subtle animated flickering flames
        for (let i = 0; i < 7; i++) {
          const fx = w * 0.28 + i * 32 + Math.sin(t * 2.2 + i) * 6;
          const fh = 55 + Math.sin(t * 3.1 + i * 1.7) * 18 + (i % 2) * 20;
          const fg = ctx.createLinearGradient(fx, h * 0.85, fx, h * 0.85 - fh);
          fg.addColorStop(0, 'rgba(255, 196, 102, 0.75)');
          fg.addColorStop(0.5, 'rgba(230, 96, 36, 0.4)');
          fg.addColorStop(1, 'rgba(180, 48, 22, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.ellipse(fx, h * 0.82 - fh * 0.4, 16, fh * 0.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(242, 186, 120, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
        ctx.stroke();
      } else if (dialId === 'mercek') {
        ctx.fillStyle = '#0F0D0B';
        ctx.fillRect(0, 0, w, h);
        // Dual metallic bronze lens rings
        ctx.strokeStyle = 'rgba(215, 163, 107, 0.35)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx - r * 0.85, cy, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#E0AC70';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx + r * 0.08, cy, r * 1.02, Math.PI * 0.7, Math.PI * 0.7 + Math.PI * 1.6 * Math.max(0.12, ratio));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + r * 0.08, cy, r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
      } else if (dialId === 'aurora') {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#091619');
        g.addColorStop(0.5, '#0F2B28');
        g.addColorStop(1, '#081214');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 16) {
            const y = cy + Math.sin(x * 0.01 + t * 0.8 + i * 1.8) * 34;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i === 1 ? 'rgba(117, 201, 178, 0.28)' : 'rgba(94, 168, 210, 0.16)';
          ctx.lineWidth = 26;
          ctx.stroke();
        }
        ctx.strokeStyle = '#75C9B2';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0.08, ratio));
        ctx.stroke();
      } else if (dialId === 'yorunge') {
        ctx.fillStyle = '#0B0907';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 68; i++) {
          const ang = (i / 68) * Math.PI * 2 + t * 0.35;
          const dist = r + Math.sin(i * 1.7 + t) * (16 + ratio * 22);
          ctx.fillStyle = `rgba(226, 184, 122, ${0.25 + (i % 5) * 0.16})`;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, i % 4 === 0 ? 2.5 : 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(226, 184, 122, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (dialId === 'kure') {
        ctx.fillStyle = '#0B0A12';
        ctx.fillRect(0, 0, w, h);
        for (let i = 1; i <= 5; i++) {
          const rr = r * 0.65 + i * 24 + Math.sin(t + i * 0.8) * 6;
          ctx.strokeStyle = `rgba(155, 138, 224, ${0.58 - i * 0.09})`;
          ctx.lineWidth = 4 - i * 0.4;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (dialId === 'tunel') {
        ctx.fillStyle = '#12080B';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 28; i++) {
          const ang = (i / 28) * Math.PI * 2;
          const phase = (t * 0.8 + i * 0.19) % 1;
          const r1 = r * (0.85 + phase * 0.9);
          const r2 = r1 + 14 + ratio * 28;
          ctx.strokeStyle = `rgba(218, 108, 122, ${(1 - phase) * 0.82})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (dialId === 'motor') {
        ctx.fillStyle = '#130B0A';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.78, Math.PI * 2.22);
        ctx.stroke();
        ctx.strokeStyle = '#E0624C';
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.78, Math.PI * 0.78 + Math.PI * 1.44 * Math.max(0.06, ratio));
        ctx.stroke();
      } else {
        ctx.fillStyle = '#0D0F0E';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i <= 18; i++) {
          const ang = Math.PI * 0.75 + (i / 18) * (Math.PI * 1.5);
          const major = i % 3 === 0;
          const r1 = r - (major ? 14 : 8);
          ctx.strokeStyle = major ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.28)';
          ctx.lineWidth = major ? 2.5 : 1.2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
          ctx.stroke();
        }
        const nAng = Math.PI * 0.75 + ratio * Math.PI * 1.5;
        ctx.strokeStyle = '#C8D0CC';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(nAng) * (r - 18), cy + Math.sin(nAng) * (r - 18));
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [dialId]);

  const handlePointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(-32, Math.min(32, Math.round(((clientX - rect.left) / rect.width - 0.5) * 100)));
    const ny = Math.max(-22, Math.min(22, Math.round(((clientY - rect.top) / rect.height - 0.5) * 100)));
    onChangeOffset(nx, ny);
  };

  const over = speedKmh > limitKmh && speedKmh > 5;
  const distDisplay = unit === 'mph' ? tripDistanceKm * 0.621371 : tripDistanceKm;

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if (!draggingMode) return;
        dragActiveRef.current = true;
        handlePointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingMode || !dragActiveRef.current) return;
        handlePointer(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        dragActiveRef.current = false;
      }}
      className={`relative rounded-[28px] overflow-hidden border h-[250px] sm:h-[280px] bg-[#0B0C0C] select-none touch-none ${
        draggingMode ? 'border-[#9EB7A0] cursor-grab active:cursor-grabbing' : 'border-white/[0.08]'
      }`}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
        style={{ transform: `translate(${offsetX}%, ${offsetY}%)` }}
      >
        <span
          className={`font-display text-6xl sm:text-7xl font-semibold tabular-nums leading-none drop-shadow ${
            over ? 'text-red-400' : 'text-white'
          }`}
        >
          {formatSpeed(speedKmh, unit)}
        </span>
        <span className="text-xs font-medium text-white/75 mt-1.5">
          {unitLabel(unit)} · {distDisplay.toFixed(1)} {unit === 'mph' ? 'mil' : 'km'} · {formatDuration(tripElapsedSec)}
        </span>
        <span className="text-[11px] text-white/55 mt-0.5">
          Yön {headingToTurkish(headingDeg)} · Limit {formatSpeed(limitKmh, unit)}
        </span>
      </div>
      {draggingMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-black/75 text-xs font-medium text-[#9EB7A0] pointer-events-none">
          Kadranı parmağınızla sürükleyin
        </div>
      )}
    </div>
  );
};

export const DialsView: React.FC<DialsViewProps> = ({
  dialId,
  dialOffsetX,
  dialOffsetY,
  telemetry,
  unit,
  speedLimitKmh,
  accentHex,
  tripElapsedSec,
  tripDistanceKm,
  simulationEnabled,
  onSelectDial,
  onChangeOffset,
  onToggleSimulation,
  onChangeLimit,
}) => {
  const [draggingMode, setDraggingMode] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  return (
    <div className="h-full w-full flex flex-col gap-4 overflow-y-auto tete-scroll pb-6">
      {/* Exact Mola Drive top 2 buttons */}
      <div className="grid grid-cols-2 gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setDraggingMode((v) => !v)}
          className="min-h-[48px] px-4 rounded-full border text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          style={
            draggingMode
              ? { backgroundColor: accentHex, color: '#0B0D0C', borderColor: accentHex }
              : { backgroundColor: '#151716', color: '#fff', borderColor: 'rgba(255,255,255,0.1)' }
          }
        >
          <Move className="w-4 h-4" />
          <span>{draggingMode ? 'Yerleştirmeyi bitir' : 'Parmakla yerleştir'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSimulation}
          className="min-h-[48px] px-4 rounded-full border text-sm font-semibold whitespace-nowrap transition-colors"
          style={
            simulationEnabled
              ? { backgroundColor: accentHex, color: '#0B0D0C', borderColor: accentHex }
              : { backgroundColor: '#151716', color: '#fff', borderColor: 'rgba(255,255,255,0.1)' }
          }
        >
          {simulationEnabled ? 'Simülasyonu durdur' : 'Simülasyonu başlat'}
        </button>
      </div>

      {/* Live animated draggable dial */}
      <DialCanvasStage
        dialId={dialId}
        offsetX={dialOffsetX}
        offsetY={dialOffsetY}
        draggingMode={draggingMode}
        speedKmh={telemetry.speedKmh}
        limitKmh={speedLimitKmh}
        unit={unit}
        tripElapsedSec={tripElapsedSec}
        tripDistanceKm={tripDistanceKm}
        headingDeg={telemetry.headingDeg}
        onChangeOffset={onChangeOffset}
      />

      {/* Exact 10 Mola Drive Dial Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {DIAL_THEMES.map((theme) => {
          const active = dialId === theme.id;
          return (
            <div
              key={theme.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDial(theme.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDial(theme.id);
                }
              }}
              className={`rounded-[24px] p-3 bg-[#141615] cursor-pointer border-2 transition-all active:scale-[0.98] flex flex-col gap-3 ${
                active ? 'border-[#9EB7A0]' : 'border-white/[0.06] hover:border-white/[0.15]'
              }`}
            >
              <div
                className="relative h-24 rounded-[16px] overflow-hidden flex items-center justify-center"
                style={{
                  background:
                    theme.id === 'somine'
                      ? 'radial-gradient(circle at 40% 80%, #E06B28, #241108 78%)'
                      : `radial-gradient(circle at 50% 45%, ${theme.accent}38, #0D0F0E 78%)`,
                }}
              >
                <svg viewBox="0 0 120 68" className="w-full h-full opacity-90" fill="none">
                  {theme.id === 'ruzgar' ? (
                    <>
                      <path d="M0 18Q60 34 120 18" stroke={theme.accent} strokeWidth="1.5" strokeOpacity="0.7" />
                      <path d="M0 34Q60 44 120 34" stroke={theme.accent} strokeWidth="2" />
                      <path d="M0 50Q60 38 120 50" stroke={theme.accent} strokeWidth="1.5" strokeOpacity="0.6" />
                    </>
                  ) : theme.id === 'somine' ? (
                    <circle cx="88" cy="44" r="14" stroke="#F4C18A" strokeWidth="2.5" />
                  ) : (
                    <>
                      <circle cx="60" cy="34" r="24" stroke="rgba(255,255,255,0.16)" strokeWidth="3" />
                      <path d="M39 46A24 24 0 1 1 82 24" stroke={theme.accent} strokeWidth="3.5" strokeLinecap="round" />
                    </>
                  )}
                </svg>
                <div className="absolute flex flex-col items-center leading-none">
                  <span className="font-display text-lg font-semibold text-white tabular-nums">
                    {active ? formatSpeed(telemetry.speedKmh, unit) : '104'}
                  </span>
                  <span className="text-[9px] text-white/65 mt-0.5">
                    {unitLabel(unit)} · 12,6 km
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-1">
                <span
                  className="font-display text-base font-semibold truncate"
                  style={{ color: active ? accentHex : '#FFFFFF' }}
                >
                  {theme.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDial(theme.id);
                    setCustomizeOpen(true);
                  }}
                  aria-label={`${theme.name} ayarları`}
                  className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white flex items-center justify-center shrink-0"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {customizeOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-[28px] bg-[#141615] border border-white/[0.1] p-6 flex flex-col gap-4 text-white">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Kadran Ayarı</h2>
              <button
                type="button"
                onClick={() => setCustomizeOpen(false)}
                aria-label="Kapat"
                className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-white/75">Hız limiti uyarısı</span>
                <span className="font-mono-data font-semibold">
                  {formatSpeed(speedLimitKmh, unit)} {unitLabel(unit)}
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={160}
                step={5}
                value={speedLimitKmh}
                onChange={(e) => onChangeLimit(Number(e.target.value))}
                className="w-full accent-[#9EB7A0]"
              />
            </div>

            <button
              type="button"
              onClick={() => onChangeOffset(0, 0)}
              className="min-h-[44px] rounded-full bg-white/[0.08] text-sm font-medium"
            >
              Kadran konumunu ortala
            </button>

            <button
              type="button"
              onClick={() => setCustomizeOpen(false)}
              className="min-h-[46px] rounded-full text-[#0B0D0C] font-semibold text-sm"
              style={{ backgroundColor: accentHex }}
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
