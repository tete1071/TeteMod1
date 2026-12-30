import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CarFront,
  CloudSun,
  MapPin,
  Pause,
  PhoneCall,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  TR_CITIES,
  buildNavigationUrl,
  formatDuration,
  formatSpeed,
  unitLabel,
} from '../data/defaults';
import { fetchWeatherAndPrayer, type WeatherAndPrayer } from '../lib/mediaApis';
import type {
  ParkedCar,
  PassengerQueueItem,
  QuickDestination,
  SpeedUnit,
  TelemetryData,
  TripRecord,
} from '../types/tete';

interface TripViewProps {
  accentHex: string;
  unit: SpeedUnit;
  telemetry: TelemetryData;
  tripRunning: boolean;
  tripElapsedSec: number;
  tripDistanceKm: number;
  tripMaxSpeedKmh: number;
  history: TripRecord[];
  destinations: QuickDestination[];
  parkedCar: ParkedCar | null;
  djQueue: PassengerQueueItem[];
  onAddDjItem: (title: string, addedBy: string) => void;
  onRemoveDjItem: (id: string) => void;
  onToggleTrip: () => void;
  onSaveTrip: () => void;
  onResetTrip: () => void;
  onDeleteTrip: (id: string) => void;
  onAddDestination: (dest: QuickDestination) => void;
  onDeleteDestination: (id: string) => void;
  onSaveParkedCar: () => void;
  onClearParkedCar: () => void;
}

type PanelType = 'none' | 'dj' | 'trip' | 'nearby' | 'weather' | 'addresses' | 'parked' | 'roadside';

function formatAgo(timestamp: number): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (diffMin < 1) return 'Bırakıldı: az önce';
  if (diffMin < 60) return `Bırakıldı: ${diffMin} dk önce`;
  const h = Math.floor(diffMin / 60);
  return `Bırakıldı: ${h} saat önce`;
}

export const TripView: React.FC<TripViewProps> = ({
  accentHex,
  unit,
  telemetry,
  tripRunning,
  tripElapsedSec,
  tripDistanceKm,
  tripMaxSpeedKmh,
  history,
  destinations,
  parkedCar,
  djQueue,
  onAddDjItem,
  onRemoveDjItem,
  onToggleTrip,
  onSaveTrip,
  onResetTrip,
  onDeleteTrip,
  onAddDestination,
  onDeleteDestination,
  onSaveParkedCar,
  onClearParkedCar,
}) => {
  const [openPanel, setOpenPanel] = useState<PanelType>('none');
  const [selectedCity, setSelectedCity] = useState<string>(TR_CITIES[0].name);
  const [weather, setWeather] = useState<WeatherAndPrayer | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [addrLabel, setAddrLabel] = useState('');
  const [addrQuery, setAddrQuery] = useState('');
  const [djSong, setDjSong] = useState('');
  const [djWho, setDjWho] = useState('');

  useEffect(() => {
    if (openPanel !== 'weather') return;
    const city = TR_CITIES.find((c) => c.name === selectedCity) || TR_CITIES[0];
    const lat = telemetry.gpsStatus === 'active' && telemetry.latitude ? telemetry.latitude : city.lat;
    const lon = telemetry.gpsStatus === 'active' && telemetry.longitude ? telemetry.longitude : city.lon;
    const label = telemetry.gpsStatus === 'active' ? 'Konumunuz' : city.name;
    setWeatherLoading(true);
    void fetchWeatherAndPrayer(lat, lon, label)
      .then((res) => setWeather(res))
      .catch(() => setWeather(null))
      .finally(() => setWeatherLoading(false));
  }, [openPanel, selectedCity, telemetry.gpsStatus, telemetry.latitude, telemetry.longitude]);

  const nearbyList = destinations.filter((d) =>
    ['fuel', 'charge', 'parking', 'pharmacy', 'coffee', 'hospital'].includes(d.category)
  );
  const addressList = destinations.filter((d) =>
    ['home', 'work', 'favorite'].includes(d.category)
  );

  const distFactor = unit === 'mph' ? 0.621371 : 1;
  const distUnit = unit === 'mph' ? 'mil' : 'km';
  const avgKmh = tripElapsedSec > 2 ? (tripDistanceKm / tripElapsedSec) * 3600 : 0;

  return (
    <div className="h-full w-full flex flex-col gap-4 overflow-y-auto tete-scroll pb-6">
      {/* Header matching Mola Drive Yolculuk screenshot */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-1">
        <h1 className="font-display text-3xl font-semibold text-white">Yolculuk</h1>
        <span className="text-sm text-white/60">Yol, müzik ve arabadakiler için</span>
      </div>

      {/* Exact Mola Drive Illustrated Stacked Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {/* 1. Yolcu DJ */}
        <button
          type="button"
          onClick={() => setOpenPanel('dj')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99]"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Yolcu DJ</h2>
            <p className="text-sm text-white/60 mt-1">
              {djQueue.length > 0
                ? `${djQueue.length} istek sırada`
                : 'Arkadakiler telefonundan şarkı eklesin'}
            </p>
          </div>
          <svg viewBox="0 0 100 84" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <rect x="18" y="8" width="44" height="68" rx="10" transform="rotate(-12 18 8)" fill="#242724" stroke="#9EB7A0" strokeWidth="2.5" />
            <rect x="30" y="20" width="10" height="10" rx="2" fill="#9EB7A0" transform="rotate(-12 30 20)" />
            <rect x="44" y="17" width="10" height="10" rx="2" fill="#9EB7A0" transform="rotate(-12 44 17)" />
            <rect x="33" y="34" width="10" height="10" rx="2" fill="#9EB7A0" transform="rotate(-12 33 34)" />
            <circle cx="76" cy="40" r="14" fill="#D49B74" />
            <path d="M78 32V43M78 32L83 34" stroke="#141615" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* 2. Yakınımda */}
        <button
          type="button"
          onClick={() => setOpenPanel('nearby')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99]"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Yakınımda</h2>
            <p className="text-sm text-white/60 mt-1">Benzinlik, şarj, otopark, eczane</p>
          </div>
          <svg viewBox="0 0 96 84" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <rect x="26" y="10" width="38" height="60" rx="8" fill="#2A241E" stroke="#9EB7A0" strokeOpacity="0.6" strokeWidth="2" />
            <rect x="33" y="18" width="24" height="16" rx="4" fill="#141615" />
            <path d="M64 26C74 26 76 38 72 52C70 59 64 59 64 52" stroke="#DFD9D0" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="45" cy="72" rx="30" ry="5" fill="#0A0B0B" />
          </svg>
        </button>

        {/* 3. Hava ve vakitler */}
        <button
          type="button"
          onClick={() => setOpenPanel('weather')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99]"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Hava ve vakitler</h2>
            <p className="text-sm text-white/60 mt-1">Hava durumu ve ezan vakitleri</p>
          </div>
          <svg viewBox="0 0 110 80" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <rect x="6" y="10" width="98" height="60" rx="14" fill="#241B15" stroke="#C08A62" strokeOpacity="0.4" strokeWidth="2" />
            <circle cx="38" cy="36" r="13" fill="#E3B389" />
            <path d="M74 24A14 14 0 1 0 84 44A11 11 0 1 1 74 24Z" fill="#ECEAE4" />
            <path d="M8 58Q35 44 62 56Q86 64 102 52V70H8Z" fill="#171412" />
          </svg>
        </button>

        {/* 4. Adreslerim */}
        <button
          type="button"
          onClick={() => setOpenPanel('addresses')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99]"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Adreslerim</h2>
            <p className="text-sm text-white/60 mt-1">Ev, iş ve diğerleri: tek dokunuşla rota</p>
          </div>
          <svg viewBox="0 0 110 80" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <rect x="6" y="10" width="98" height="60" rx="14" fill="#2B1F19" stroke="#C08A62" strokeOpacity="0.45" strokeWidth="2" />
            <path d="M22 68C40 50 72 48 64 34" stroke="#9EB7A0" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
            <circle cx="64" cy="27" r="9" fill="#E3B389" />
            <circle cx="64" cy="27" r="3.5" fill="#2B1F19" />
          </svg>
        </button>

        {/* 5. Arabam nerede */}
        <button
          type="button"
          onClick={() => setOpenPanel('parked')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99]"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Arabam nerede</h2>
            <p className="text-sm text-white/60 mt-1">
              {parkedCar ? formatAgo(parkedCar.savedAt) : 'Park konumunu GPS ile kaydet'}
            </p>
          </div>
          <svg viewBox="0 0 110 86" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <circle cx="55" cy="18" r="10" fill="#E3B389" />
            <circle cx="55" cy="18" r="3.5" fill="#141615" />
            <path d="M26 48L34 32H76L84 48" fill="#B6997E" />
            <rect x="20" y="46" width="70" height="24" rx="8" fill="#9EB7A0" />
            <circle cx="33" cy="58" r="5" fill="#FAF8F0" />
            <circle cx="77" cy="58" r="5" fill="#FAF8F0" />
            <rect x="46" y="56" width="18" height="4" rx="2" fill="#1B211C" />
          </svg>
        </button>

        {/* 6. Yolculuk sayacı */}
        <button
          type="button"
          onClick={() => setOpenPanel('trip')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99]"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Yolculuk sayacı</h2>
            <p className="text-sm text-white/60 mt-1 tabular-nums">
              {tripRunning
                ? `Sürüyor · ${formatDuration(tripElapsedSec)} · ${(tripDistanceKm * distFactor).toFixed(1)} ${distUnit}`
                : `${history.length} kayıtlı yolculuk`}
            </p>
          </div>
          <svg viewBox="0 0 96 80" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <rect x="12" y="14" width="72" height="52" rx="14" fill="#231D19" stroke="#C08A62" strokeOpacity="0.4" strokeWidth="2" />
            <circle cx="48" cy="40" r="16" stroke="#9EB7A0" strokeWidth="3" />
            <path d="M48 40L58 32" stroke="#E4B58D" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>

        {/* 7. Yol yardımı (Yol Dostu) */}
        <button
          type="button"
          onClick={() => setOpenPanel('roadside')}
          className="relative overflow-hidden rounded-[26px] bg-[#141615] hover:bg-[#191C1A] border border-white/[0.06] p-6 min-h-[124px] text-left flex items-center justify-between gap-4 transition-transform active:scale-[0.99] lg:col-span-2"
        >
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-semibold text-white">Yol yardımı</h2>
            <p className="text-sm text-white/60 mt-1">112 Acil, 159 Karayolları, çekici ve lastikçi</p>
          </div>
          <svg viewBox="0 0 110 82" className="w-24 h-20 shrink-0" fill="none" aria-hidden="true">
            <rect x="8" y="10" width="94" height="62" rx="16" fill="#261B16" stroke="#C08A62" strokeOpacity="0.45" strokeWidth="2" />
            <path d="M55 21L75 56H35L55 21Z" stroke="#E3B389" strokeWidth="3" strokeLinejoin="round" />
            <path d="M55 34V44" stroke="#E3B389" strokeWidth="3" strokeLinecap="round" />
            <circle cx="55" cy="50" r="2" fill="#E3B389" />
            <circle cx="88" cy="24" r="6" fill="#9EB7A0" />
          </svg>
        </button>
      </div>

      {/* Modal Panels */}
      {openPanel !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-[28px] bg-[#141615] border border-white/[0.1] p-6 flex flex-col gap-4 max-h-[88vh] overflow-y-auto tete-scroll text-white">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">
                {openPanel === 'dj'
                  ? 'Yolcu DJ'
                  : openPanel === 'trip'
                    ? 'Yolculuk sayacı'
                    : openPanel === 'nearby'
                      ? 'Yakınımda'
                      : openPanel === 'weather'
                        ? 'Hava ve vakitler'
                        : openPanel === 'addresses'
                          ? 'Adreslerim'
                          : openPanel === 'roadside'
                            ? 'Yol yardımı'
                            : 'Arabam nerede'}
              </h2>
              <button
                type="button"
                onClick={() => setOpenPanel('none')}
                aria-label="Kapat"
                className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {openPanel === 'dj' && (
              <div className="flex flex-col gap-4">
                <p className="text-xs text-white/60">
                  Yolcuların dinlemek istediği şarkıları sıraya ekleyin; sürüş sırasında tek
                  listeden takip edin.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!djSong.trim()) return;
                    onAddDjItem(djSong.trim(), djWho.trim() || 'Yolcu');
                    setDjSong('');
                    setDjWho('');
                  }}
                  className="flex flex-col gap-2"
                >
                  <input
                    type="text"
                    required
                    placeholder="Şarkı veya sanatçı adı"
                    value={djSong}
                    onChange={(e) => setDjSong(e.target.value)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Kim istedi? (opsiyonel)"
                      value={djWho}
                      onChange={(e) => setDjWho(e.target.value)}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 rounded-xl text-[#0B0D0C] font-semibold text-sm flex items-center gap-1"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Plus className="w-4 h-4" /> Ekle
                    </button>
                  </div>
                </form>

                {djQueue.length === 0 ? (
                  <p className="text-xs text-white/45 py-4 text-center">Sıra henüz boş.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {djQueue.map((item) => (
                      <div key={item.id} className="p-3.5 rounded-2xl bg-[#1C1F1D] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{item.title}</p>
                          <p className="text-xs text-white/55">{item.addedBy}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveDjItem(item.id)}
                          aria-label="Kaldır"
                          className="w-9 h-9 rounded-full bg-white/[0.06] text-white/60 hover:text-red-400 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {openPanel === 'trip' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Süre</span>
                    <p className="font-mono-data text-2xl font-semibold mt-1">{formatDuration(tripElapsedSec)}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Mesafe</span>
                    <p className="font-mono-data text-2xl font-semibold mt-1">
                      {(tripDistanceKm * distFactor).toFixed(2)} {distUnit}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Ortalama</span>
                    <p className="font-mono-data text-xl font-semibold mt-1">
                      {formatSpeed(avgKmh, unit)} {unitLabel(unit)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1C1F1D]">
                    <span className="text-xs text-white/55">Maksimum</span>
                    <p className="font-mono-data text-xl font-semibold mt-1">
                      {formatSpeed(tripMaxSpeedKmh, unit)} {unitLabel(unit)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onToggleTrip}
                    className="flex-1 min-h-[48px] px-4 rounded-full text-[#0B0D0C] font-semibold text-sm flex items-center justify-center gap-2"
                    style={{ backgroundColor: accentHex }}
                  >
                    {tripRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {tripRunning ? 'Duraklat' : 'Başlat'}
                  </button>
                  <button
                    type="button"
                    disabled={tripElapsedSec < 5}
                    onClick={onSaveTrip}
                    className="min-h-[48px] px-4 rounded-full bg-white text-[#0B0D0C] font-semibold text-sm flex items-center gap-1.5 disabled:opacity-40"
                  >
                    <Save className="w-4 h-4" /> Kaydet
                  </button>
                  <button
                    type="button"
                    onClick={onResetTrip}
                    className="min-h-[48px] px-4 rounded-full bg-white/[0.08] text-white text-sm flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> Sıfırla
                  </button>
                </div>

                {history.length > 0 && (
                  <div className="pt-3 border-t border-white/[0.08] flex flex-col gap-2">
                    <span className="text-xs font-medium text-white/55">Kayıtlı yolculuklar</span>
                    {history.map((h) => (
                      <div key={h.id} className="p-3.5 rounded-2xl bg-[#1C1F1D] flex items-center justify-between gap-2">
                        <div className="text-xs text-white/80 tabular-nums">
                          <p className="font-semibold text-white text-sm">{h.dialName}</p>
                          <p className="text-white/55 mt-0.5">
                            {formatDuration(h.durationSec)} · {(h.distanceKm * distFactor).toFixed(2)} {distUnit} · Ort {formatSpeed(h.avgSpeedKmh, unit)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteTrip(h.id)}
                          aria-label="Sil"
                          className="w-9 h-9 rounded-full bg-white/[0.06] text-white/60 hover:text-red-400 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {openPanel === 'nearby' && (
              <div className="grid grid-cols-2 gap-2.5">
                {nearbyList.map((d) => (
                  <a
                    key={d.id}
                    href={buildNavigationUrl(d)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[60px] p-4 rounded-2xl bg-[#1C1F1D] hover:bg-[#242825] flex items-center justify-between gap-2"
                  >
                    <span className="text-sm font-semibold">{d.label}</span>
                    <ArrowUpRight className="w-4 h-4 text-white/50 shrink-0" />
                  </a>
                ))}
              </div>
            )}

            {openPanel === 'weather' && (
              <div className="flex flex-col gap-4">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  aria-label="Şehir seç"
                  className="w-full min-h-[44px] px-4 rounded-full bg-[#1C1F1D] border border-white/[0.1] text-sm text-white"
                >
                  {TR_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {weatherLoading ? (
                  <p className="text-sm text-white/60 py-6 text-center">Yükleniyor…</p>
                ) : weather ? (
                  <>
                    <div className="p-5 rounded-2xl bg-[#1C1F1D] flex items-center justify-between">
                      <div>
                        <p className="text-xs text-white/60">{weather.cityLabel}</p>
                        <p className="font-display text-4xl font-semibold tabular-nums mt-0.5">
                          {weather.tempC}°C
                        </p>
                        <p className="text-xs text-white/65 mt-1">
                          {weather.weatherLabel} · Rüzgar {weather.windKmh} km/s
                        </p>
                      </div>
                      <CloudSun className="w-12 h-12" style={{ color: '#E3B389' }} />
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {weather.prayers.map((p) => (
                        <div key={p.label} className="p-3 rounded-2xl bg-[#1C1F1D] text-center">
                          <span className="block text-[11px] text-white/55">{p.label}</span>
                          <span className="font-mono-data text-base font-semibold mt-0.5 block">
                            {p.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-amber-400">Hava durumu ve vakitler şu an alınamadı.</p>
                )}
              </div>
            )}

            {openPanel === 'addresses' && (
              <div className="flex flex-col gap-3">
                {addressList.map((d) => (
                  <div key={d.id} className="p-3.5 rounded-2xl bg-[#1C1F1D] flex items-center justify-between gap-2">
                    <a
                      href={buildNavigationUrl(d)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <MapPin className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{d.label}</p>
                        <p className="text-xs text-white/55 truncate">{d.query}</p>
                      </div>
                    </a>
                    {d.category === 'favorite' && (
                      <button
                        type="button"
                        onClick={() => onDeleteDestination(d.id)}
                        aria-label="Sil"
                        className="w-9 h-9 rounded-full bg-white/[0.06] text-white/60 hover:text-red-400 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!addrLabel.trim() || !addrQuery.trim()) return;
                    onAddDestination({
                      id: `addr-${Date.now()}`,
                      label: addrLabel.trim(),
                      query: addrQuery.trim(),
                      category: 'favorite',
                      app: 'google',
                    });
                    setAddrLabel('');
                    setAddrQuery('');
                  }}
                  className="pt-3 border-t border-white/[0.08] flex flex-col gap-2"
                >
                  <input
                    type="text"
                    required
                    placeholder="Etiket (örn. Yazlık)"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Adres veya yer adı"
                      value={addrQuery}
                      onChange={(e) => setAddrQuery(e.target.value)}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-4 rounded-xl text-[#0B0D0C] font-semibold text-sm flex items-center gap-1"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Plus className="w-4 h-4" /> Ekle
                    </button>
                  </div>
                </form>
              </div>
            )}

            {openPanel === 'parked' && (
              <div className="flex flex-col gap-4">
                <div className="p-5 rounded-2xl bg-[#1C1F1D] flex items-center gap-4">
                  <CarFront className="w-10 h-10 shrink-0" style={{ color: accentHex }} />
                  <div>
                    <p className="font-semibold text-base">
                      {parkedCar ? formatAgo(parkedCar.savedAt) : 'Henüz kayıtlı park konumu yok'}
                    </p>
                    <p className="text-xs text-white/55 font-mono-data mt-1">
                      {parkedCar
                        ? `${parkedCar.lat.toFixed(5)}, ${parkedCar.lng.toFixed(5)}`
                        : 'GPS açıkken konumunuzu tek dokunuşla kaydedin'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onSaveParkedCar}
                    className="flex-1 min-h-[48px] px-5 rounded-full text-[#0B0D0C] font-semibold text-sm"
                    style={{ backgroundColor: accentHex }}
                  >
                    Mevcut konumu kaydet
                  </button>
                  {parkedCar && (
                    <>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${parkedCar.lat},${parkedCar.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] px-5 rounded-full bg-white text-[#0B0D0C] font-semibold text-sm flex items-center gap-1.5"
                      >
                        Rota aç <ArrowUpRight className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={onClearParkedCar}
                        className="min-h-[48px] px-4 rounded-full bg-white/[0.08] text-white text-sm"
                      >
                        Temizle
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {openPanel === 'roadside' && (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-white/60 leading-relaxed">
                  Acil durum ve arıza anlarında tek dokunuşla resmi yardım hatlarını arayabilir veya
                  en yakın çekici ve lastikçi noktalarını haritada açabilirsiniz.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href="tel:112"
                    className="min-h-[68px] p-4 rounded-2xl bg-[#261A17] border border-[#C08A62]/35 hover:bg-[#2E201C] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-[#C08A62]/20 text-[#E3B389] flex items-center justify-center shrink-0">
                        <PhoneCall className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">112 Acil</p>
                        <p className="text-xs text-white/55 truncate">Ambulans, polis, itfaiye</p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#E3B389] shrink-0" />
                  </a>

                  <a
                    href="tel:159"
                    className="min-h-[68px] p-4 rounded-2xl bg-[#1C1F1D] border border-white/[0.08] hover:bg-[#242825] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${accentHex}26`, color: accentHex }}
                      >
                        <PhoneCall className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">159 Karayolları</p>
                        <p className="text-xs text-white/55 truncate">Yol durumu ve ihbar hattı</p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/50 shrink-0" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=en+yakın+oto+çekici"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[64px] p-4 rounded-2xl bg-[#1C1F1D] hover:bg-[#242825] border border-white/[0.06] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">En yakın çekici</p>
                      <p className="text-xs text-white/55">Haritada oto kurtarma ara</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/50 shrink-0" />
                  </a>

                  <a
                    href="https://www.google.com/maps/search/?api=1&query=en+yakın+lastikçi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[64px] p-4 rounded-2xl bg-[#1C1F1D] hover:bg-[#242825] border border-white/[0.06] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">En yakın lastikçi</p>
                      <p className="text-xs text-white/55">Haritada mobil lastikçi ara</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/50 shrink-0" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
