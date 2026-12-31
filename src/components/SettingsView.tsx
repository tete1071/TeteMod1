import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Download,
  Gauge,
  LayoutTemplate,
  Mic,
  Palette,
  RefreshCw,
  Route,
  Smartphone,
  Thermometer,
  Tv,
  Upload,
  X,
} from 'lucide-react';
import { ACCENT_PRESETS, formatSpeed, headingToTurkish, unitLabel } from '../data/defaults';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { speakTurkish } from '../lib/speech';
import type { NowPlayingState, SpeedUnit, TelemetryData, TeteSettings } from '../types/tete';

interface SettingsViewProps {
  settings: TeteSettings;
  nowPlaying: NowPlayingState;
  telemetry: TelemetryData;
  tripCount: number;
  wakeLockActive: boolean;
  onUpdateSettings: (patch: Partial<TeteSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onOpenVoice: () => void;
}

type ModalId =
  | 'none'
  | 'theme'
  | 'size'
  | 'android'
  | 'carData'
  | 'myCar'
  | 'assistant'
  | 'trip'
  | 'backup'
  | 'updates';

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  nowPlaying,
  telemetry,
  tripCount,
  wakeLockActive,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onOpenVoice,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [modal, setModal] = useState<ModalId>('none');
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const isInsideApk =
    typeof navigator !== 'undefined' && navigator.userAgent.includes('TeteModAPK');

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportBackup(String(reader.result || ''));
    reader.readAsText(file);
  };

  const Row = ({
    icon: Icon,
    title,
    subtitle,
    onClick,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    subtitle: string;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="w-full min-h-[68px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <span className="w-11 h-11 rounded-2xl bg-[#252726] text-white/85 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-white truncate">{title}</p>
          <p className="text-xs text-white/55 truncate mt-0.5">{subtitle}</p>
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-white/40 shrink-0" />
    </button>
  );

  return (
    <div className="h-full w-full flex flex-col gap-5 overflow-y-auto tete-scroll pb-6">
      <div className="pt-1">
        <h1 className="font-display text-3xl font-semibold text-white">Ayarlar</h1>
      </div>

      {/* Top appearance group matching Mola Drive screenshot */}
      <section className="rounded-[24px] bg-[#141615] border border-white/[0.06] overflow-hidden divide-y divide-white/[0.06]">
        <Row
          icon={Palette}
          title="Renk ve ses animasyonu"
          subtitle={`Kendi rengin seçili (${ACCENT_PRESETS.find((p) => p.hex === settings.accentHex)?.name || 'Özel'})`}
          onClick={() => setModal('theme')}
        />
        <Row
          icon={LayoutTemplate}
          title="Menü ve tuş boyutu"
          subtitle={`Telefon: menü %${settings.menuScale}, tuşlar %${settings.buttonScale}`}
          onClick={() => setModal('size')}
        />
      </section>

      {/* ARABA */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold tracking-wider text-white/55 px-2">ARABA</h2>
        <div className="rounded-[24px] bg-[#141615] border border-white/[0.06] overflow-hidden divide-y divide-white/[0.06]">
          <Row
            icon={ArrowRight}
            title="Android Auto"
            subtitle="Geniş ekran görünümünü önizle ve kurulumu gör"
            onClick={() => setModal('android')}
          />
          <Row
            icon={Gauge}
            title="Araç verileri"
            subtitle={
              telemetry.gpsStatus === 'active'
                ? 'Canlı GPS telemetrisi etkin'
                : telemetry.gpsStatus === 'simulated'
                  ? 'Simülasyon verisi açık'
                  : 'GPS hız ve konum verileri'
            }
            onClick={() => setModal('carData')}
          />
          <Row
            icon={Thermometer}
            title="Arabam"
            subtitle={`${settings.carName} · ${settings.carFuel} · Uyarılar ve sürüş ayarları`}
            onClick={() => setModal('myCar')}
          />
        </div>
      </section>

      {/* ASİSTAN VE YOL */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold tracking-wider text-white/55 px-2">ASİSTAN VE YOL</h2>
        <div className="rounded-[24px] bg-[#141615] border border-white/[0.06] overflow-hidden divide-y divide-white/[0.06]">
          <Row
            icon={Mic}
            title="Asistan"
            subtitle={settings.voiceEnabled ? 'Sesli cevap açık' : 'Sesli cevap kapalı'}
            onClick={() => setModal('assistant')}
          />
          <Row
            icon={Route}
            title="Yolculuk"
            subtitle={`Anlatıcı ${settings.narratorEnabled ? 'açık' : 'kapalı'} · ${tripCount} yolculuk kaydı`}
            onClick={() => setModal('trip')}
          />
        </div>
      </section>

      {/* UYGULAMA */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold tracking-wider text-white/55 px-2">UYGULAMA</h2>
        <div className="rounded-[24px] bg-[#141615] border border-white/[0.06] overflow-hidden divide-y divide-white/[0.06]">
          {!isInsideApk && (
            <a
              href="/downloads/tete-mod.apk"
              download="Tete-Mod.apk"
              className="w-full min-h-[68px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className="w-11 h-11 rounded-2xl text-[#0B0D0C] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: settings.accentHex }}
                >
                  <Smartphone className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-white truncate">Tete Mod APK indir</p>
                  <p className="text-xs text-white/55 truncate mt-0.5">
                    İmzalı Android paketi · com.tetemod.app
                  </p>
                </div>
              </div>
              <Download className="w-4 h-4 shrink-0" style={{ color: settings.accentHex }} />
            </a>
          )}
          <Row
            icon={Download}
            title="Yedekle ve geri yükle"
            subtitle="Ayarlar ve favoriler tek dosyada"
            onClick={() => setModal('backup')}
          />
          <Row
            icon={Smartphone}
            title="Güncellemeler"
            subtitle={
              isInsideApk
                ? 'Tete Mod 1.0 Android APK kurulu'
                : isInstalled
                  ? 'Tete Mod 1.0 kurulu (PWA)'
                  : 'Tete Mod 1.0 · APK veya PWA olarak kur'
            }
            onClick={() => setModal('updates')}
          />
        </div>
      </section>

      {/* Sub-Modals */}
      {modal !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-[28px] bg-[#141615] border border-white/[0.1] p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto tete-scroll text-white">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">
                {modal === 'theme'
                  ? 'Renk ve ses animasyonu'
                  : modal === 'size'
                    ? 'Menü ve tuş boyutu'
                    : modal === 'android'
                      ? 'Android Auto Görünümü'
                      : modal === 'carData'
                        ? 'Araç verileri'
                        : modal === 'myCar'
                          ? 'Arabam'
                          : modal === 'assistant'
                            ? 'Asistan'
                            : modal === 'trip'
                              ? 'Yolculuk'
                              : modal === 'backup'
                                ? 'Yedekle ve geri yükle'
                                : 'Güncellemeler'}
              </h2>
              <button
                type="button"
                onClick={() => setModal('none')}
                aria-label="Kapat"
                className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modal === 'theme' && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2.5">
                  {ACCENT_PRESETS.map((p) => {
                    const active = settings.accentHex === p.hex;
                    return (
                      <button
                        key={p.hex}
                        type="button"
                        onClick={() => onUpdateSettings({ accentHex: p.hex })}
                        className={`min-h-[46px] px-4 rounded-full flex items-center gap-2 border text-sm font-medium ${
                          active ? 'border-white bg-white/[0.12]' : 'border-white/[0.1] bg-[#1C1F1D]'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.hex }} />
                        {p.name}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-white/55">Ses animasyonu karakteri</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Dengeli', 'Sıcak', 'Dinamik'] as const).map((eq) => (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => onUpdateSettings({ eqStyle: eq })}
                        className={`min-h-[44px] rounded-full text-sm font-medium border ${
                          settings.eqStyle === eq ? 'tete-filter-active' : 'bg-[#1C1F1D] border-white/[0.08] text-white/75'
                        }`}
                      >
                        {eq}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {modal === 'size' && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span>Menü ölçeği</span>
                    <span className="font-mono-data">%{settings.menuScale}</span>
                  </div>
                  <input
                    type="range"
                    min={85}
                    max={115}
                    step={5}
                    value={settings.menuScale}
                    onChange={(e) => onUpdateSettings({ menuScale: Number(e.target.value) })}
                    className="w-full accent-[#9EB7A0]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span>Tuş boyutu</span>
                    <span className="font-mono-data">%{settings.buttonScale}</span>
                  </div>
                  <input
                    type="range"
                    min={85}
                    max={120}
                    step={5}
                    value={settings.buttonScale}
                    onChange={(e) => onUpdateSettings({ buttonScale: Number(e.target.value) })}
                    className="w-full accent-[#9EB7A0]"
                  />
                </div>
              </div>
            )}

            {modal === 'android' && (
              <div className="flex flex-col gap-4">
                <div className="rounded-[22px] bg-[#060707] border border-white/[0.14] p-2.5 shadow-2xl">
                  <div className="aspect-[16/7] w-full rounded-[16px] overflow-hidden bg-[#0B0C0C] flex">
                    <div className="w-11 shrink-0 bg-[#080909] border-r border-white/[0.08] flex flex-col items-center justify-between py-2">
                      <span className="font-mono-data text-[9px] text-white/85">21:00</span>
                      <div className="flex flex-col gap-2 items-center">
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-[#0B0D0C]"
                          style={{ backgroundColor: settings.accentHex }}
                        >
                          <Tv className="w-3.5 h-3.5" />
                        </span>
                        <Gauge className="w-3.5 h-3.5 text-white/55" />
                        <Route className="w-3.5 h-3.5 text-white/55" />
                      </div>
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#0B0D0C]"
                        style={{ backgroundColor: settings.accentHex }}
                      >
                        <Mic className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="flex-1 p-2.5 grid grid-cols-12 gap-2.5">
                      <div className="col-span-7 rounded-xl bg-gradient-to-br from-[#231912] to-[#0D0F0E] border border-white/[0.08] p-3 flex flex-col justify-between">
                        <span className="text-[9px] font-semibold" style={{ color: settings.accentHex }}>
                          {nowPlaying.source === 'tv' ? 'CANLI TV' : 'MEDYA'}
                        </span>
                        <div>
                          <p className="font-display text-sm sm:text-base font-semibold text-white truncate">
                            {nowPlaying.title}
                          </p>
                          <p className="text-[10px] text-white/55 truncate">Tete Mod · Yatay araç kokpiti</p>
                        </div>
                      </div>
                      <div className="col-span-5 rounded-xl bg-[#141615] border border-white/[0.08] p-3 flex flex-col items-center justify-center">
                        <span className="font-display text-2xl sm:text-3xl font-semibold tabular-nums text-white leading-none">
                          {formatSpeed(telemetry.speedKmh, settings.unit)}
                        </span>
                        <span className="text-[9px] text-white/55 mt-1">{unitLabel(settings.unit)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-white/65 leading-relaxed">
                  Tete Mod, Android Auto geniş ekran düzeniyle (sol araç çubuğu, bölünmüş canlı TV /
                  medya ve hız kadranı) birebir uyumlu tasarlandı. Hazır imzalı Android APK dosyasını
                  doğrudan indirip telefonunuza veya Android multimedya ekranınıza kurabilirsiniz.
                </p>

                <div className="rounded-2xl bg-[#1C1F1D] border border-white/[0.08] p-4 flex flex-col gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">Android APK (İmzalı Kurulum Paketi)</p>
                    <p className="text-xs text-white/55 font-mono-data mt-0.5">
                      com.tetemod.app · Android 7.0+ · v1.0.0
                    </p>
                  </div>
                  {!isInsideApk ? (
                    <a
                      href="/downloads/tete-mod.apk"
                      download="Tete-Mod.apk"
                      className="min-h-[48px] px-5 rounded-full text-[#0B0D0C] font-semibold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: settings.accentHex }}
                    >
                      <Download className="w-4 h-4" /> Tete Mod APK indir (.apk)
                    </a>
                  ) : (
                    <p className="text-xs font-medium" style={{ color: settings.accentHex }}>
                      Şu an Tete Mod Android APK sürümünü kullanıyorsunuz.
                    </p>
                  )}
                  <p className="text-xs text-white/55 leading-relaxed">
                    Canlı TV, radyo, müzik, GPS kadranları, çevrimdışı sesler ve yol yardımı APK
                    içine paketlenmiştir. Kurulum sırasında Android &quot;Bilinmeyen uygulamaları
                    yükle&quot; izni isteyebilir.
                  </p>
                </div>
              </div>
            )}

            {modal === 'carData' && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Hız</span>
                    <p className="font-mono-data text-2xl font-semibold mt-1">
                      {formatSpeed(telemetry.speedKmh, settings.unit)} {unitLabel(settings.unit)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Yön</span>
                    <p className="font-mono-data text-2xl font-semibold mt-1">
                      {headingToTurkish(telemetry.headingDeg)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Rakım</span>
                    <p className="font-mono-data text-2xl font-semibold mt-1">
                      {telemetry.altitudeM !== null ? `${telemetry.altitudeM} m` : '—'}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-white/55">
                  Bu veriler cihaz GPS sensöründen (veya açıksa demo simülasyonundan) okunur.
                </p>
              </div>
            )}

            {modal === 'myCar' && (
              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  value={settings.carName}
                  onChange={(e) => onUpdateSettings({ carName: e.target.value })}
                  placeholder="Araç adı"
                  className="min-h-[46px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  {(['Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onUpdateSettings({ carFuel: f })}
                      className={`min-h-[40px] px-4 rounded-full text-xs font-semibold border ${
                        settings.carFuel === f ? 'tete-filter-active' : 'bg-[#1C1F1D] border-white/[0.08] text-white/75'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm">Hız birimi</span>
                  <div className="flex gap-1 p-1 rounded-full bg-[#1C1F1D]">
                    {(['kmh', 'mph'] as SpeedUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => onUpdateSettings({ unit: u })}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                          settings.unit === u ? 'text-[#0B0D0C]' : 'text-white/70'
                        }`}
                        style={settings.unit === u ? { backgroundColor: settings.accentHex } : undefined}
                      >
                        {unitLabel(u)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Ekranı açık tut</p>
                    <p className="text-xs text-white/55">
                      {wakeLockActive ? 'Şu an etkin' : 'Sürüşte kapanmayı engeller'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ wakeLockEnabled: !settings.wakeLockEnabled })}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${
                      settings.wakeLockEnabled ? '' : 'bg-white/15'
                    }`}
                    style={settings.wakeLockEnabled ? { backgroundColor: settings.accentHex } : undefined}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white transition-transform ${
                        settings.wakeLockEnabled ? 'translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {modal === 'assistant' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Türkçe sesli yanıt</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ voiceEnabled: !settings.voiceEnabled })}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${
                      settings.voiceEnabled ? '' : 'bg-white/15'
                    }`}
                    style={settings.voiceEnabled ? { backgroundColor: settings.accentHex } : undefined}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white transition-transform ${
                        settings.voiceEnabled ? 'translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => speakTurkish('Tete Mod sesli asistanı hazır.', true)}
                    className="flex-1 min-h-[46px] rounded-full bg-white/[0.09] text-sm font-semibold"
                  >
                    Sesi dene
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModal('none');
                      onOpenVoice();
                    }}
                    className="flex-1 min-h-[46px] rounded-full text-[#0B0D0C] text-sm font-semibold"
                    style={{ backgroundColor: settings.accentHex }}
                  >
                    Asistanı aç
                  </button>
                </div>
              </div>
            )}

            {modal === 'trip' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Yol anlatıcısı</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ narratorEnabled: !settings.narratorEnabled })}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${
                      settings.narratorEnabled ? '' : 'bg-white/15'
                    }`}
                    style={settings.narratorEnabled ? { backgroundColor: settings.accentHex } : undefined}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white transition-transform ${
                        settings.narratorEnabled ? 'translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Demo sürüş simülasyonu</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ simulationEnabled: !settings.simulationEnabled })}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${
                      settings.simulationEnabled ? '' : 'bg-white/15'
                    }`}
                    style={settings.simulationEnabled ? { backgroundColor: settings.accentHex } : undefined}
                  >
                    <span
                      className={`block w-6 h-6 rounded-full bg-white transition-transform ${
                        settings.simulationEnabled ? 'translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {modal === 'backup' && (
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="min-h-[48px] rounded-full text-[#0B0D0C] font-semibold text-sm flex items-center justify-center gap-2"
                  style={{ backgroundColor: settings.accentHex }}
                >
                  <Download className="w-4 h-4" /> Yedeği indir (JSON)
                </button>
                <label className="min-h-[48px] rounded-full bg-white/[0.08] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" /> Yedekten geri yükle
                  <input type="file" accept="application/json" onChange={handleFileImport} className="hidden" />
                </label>
              </div>
            )}

            {modal === 'updates' && (
              <div className="flex flex-col gap-3">
                <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                  <p className="font-semibold text-base">Tete Mod 1.0</p>
                  <p className="text-xs text-white/55 mt-1">
                    {isInsideApk
                      ? 'Android APK sürümü (com.tetemod.app) kurulu.'
                      : isInstalled
                        ? 'Cihaza yüklü ve çevrimdışı kullanıma hazır.'
                        : 'En güncel sürüm hazır · APK indirip doğrudan kurabilirsiniz.'}
                  </p>
                </div>
                {!isInsideApk && (
                  <a
                    href="/downloads/tete-mod.apk"
                    download="Tete-Mod.apk"
                    className="min-h-[48px] rounded-full text-[#0B0D0C] font-semibold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                    style={{ backgroundColor: settings.accentHex }}
                  >
                    <Download className="w-4 h-4" /> Tete Mod APK indir (.apk)
                  </a>
                )}
                {!isInsideApk && !isInstalled && isInstallable && (
                  <button
                    type="button"
                    onClick={() => void install()}
                    className="min-h-[46px] rounded-full bg-white/[0.09] font-semibold text-sm"
                  >
                    Ana ekrana ekle (PWA)
                  </button>
                )}
                {!isInsideApk && !isInstalled && isIOS && (
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(true)}
                    className="min-h-[46px] rounded-full bg-white/[0.09] font-semibold text-sm"
                  >
                    Ana ekrana ekle (iOS)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="min-h-[46px] rounded-full bg-white/[0.08] text-sm font-medium flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Uygulamayı yenile
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-[#141615] border border-white/[0.1] p-6 text-white">
            <h3 className="font-display text-lg font-semibold">Ana ekrana ekle</h3>
            <p className="mt-2 text-sm text-white/70 leading-relaxed">
              Safari&apos;de <strong>Paylaş</strong> düğmesine dokunup <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[46px] rounded-full text-[#0B0D0C] text-sm font-semibold"
              style={{ backgroundColor: settings.accentHex }}
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
