import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Download,
  Maximize2,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RefreshCw,
  Search,
  SkipBack,
  SkipForward,
  Star,
  Trash2,
  Tv,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { parseM3UPlaylist } from '../lib/m3uParser';
import type { TvCategory, TvChannel } from '../types/tete';

interface LiveTvViewProps {
  channels: TvChannel[];
  activeChannel: TvChannel | null;
  favorites: string[];
  accentHex: string;
  volume: number;
  isMuted: boolean;
  onSelectChannel: (ch: TvChannel) => void;
  onToggleFavorite: (id: string) => void;
  onToggleMute: () => void;
  onChangeVolume: (val: number) => void;
  onImportChannels: (list: TvChannel[], replaceMessage: string) => void;
  onDeleteChannel: (id: string) => void;
}

const CATEGORIES: TvCategory[] = [
  'Tümü',
  'Favoriler',
  'Ulusal',
  'Haber',
  'Spor',
  'Belgesel',
  'Müzik',
  'Çocuk',
  'Özel',
];

export const LiveTvView: React.FC<LiveTvViewProps> = ({
  channels,
  activeChannel,
  favorites,
  accentHex,
  volume,
  isMuted,
  onSelectChannel,
  onToggleFavorite,
  onToggleMute,
  onChangeVolume,
  onImportChannels,
  onDeleteChannel,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerBoxRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [category, setCategory] = useState<TvCategory>('Tümü');
  const [query, setQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamState, setStreamState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const [useBackup, setUseBackup] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Import / Add panel
  const [showImport, setShowImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [m3uUrl, setM3uUrl] = useState('');
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCat, setCustomCat] = useState<TvChannel['category']>('Ulusal');
  const [importNote, setImportNote] = useState<string | null>(null);

  const currentUrl = useMemo(() => {
    if (!activeChannel) return '';
    return useBackup && activeChannel.backupUrl ? activeChannel.backupUrl : activeChannel.url;
  }, [activeChannel, useBackup]);

  useEffect(() => {
    setUseBackup(false);
  }, [activeChannel?.id]);

  // Attach HLS.js / native HLS stream
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !currentUrl) {
      setStreamState('idle');
      setIsPlaying(false);
      return;
    }

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setStreamState('loading');
    setErrorMsg(null);
    video.volume = Math.max(0, Math.min(1, isMuted ? 0 : volume));
    video.muted = isMuted;

    const handleCanPlay = () => {
      video
        .play()
        .then(() => {
          setStreamState('playing');
          setIsPlaying(true);
        })
        .catch(() => {
          setStreamState('playing');
          setIsPlaying(false);
        });
    };

    if (/\.m3u8(\?|$)/i.test(currentUrl) && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 16,
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, handleCanPlay);
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          if (!useBackup && activeChannel?.backupUrl) {
            setUseBackup(true);
            return;
          }
          setStreamState('error');
          setIsPlaying(false);
          setErrorMsg(
            'Bu yayın şu an tarayıcıda açılamadı (bölgesel/CORS engeli olabilir). Alternatif bir M3U8 adresi deneyin.'
          );
        }
      });

      hls.loadSource(currentUrl);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl') || !/\.m3u8/i.test(currentUrl)) {
      video.src = currentUrl;
      video.addEventListener('loadedmetadata', handleCanPlay, { once: true });
      video.addEventListener(
        'error',
        () => {
          if (!useBackup && activeChannel?.backupUrl) {
            setUseBackup(true);
            return;
          }
          setStreamState('error');
          setIsPlaying(false);
          setErrorMsg('Video yayını yüklenemedi. Bağlantıyı veya M3U8 kaynağını kontrol edin.');
        },
        { once: true }
      );
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [currentUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, isMuted ? 0 : volume));
    video.muted = isMuted;
  }, [volume, isMuted]);

  const filteredChannels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return channels.filter((ch) => {
      if (category === 'Favoriler' && !favorites.includes(ch.id)) return false;
      if (category === 'Özel' && !ch.isCustom) return false;
      if (
        category !== 'Tümü' &&
        category !== 'Favoriler' &&
        category !== 'Özel' &&
        ch.category !== category
      ) {
        return false;
      }
      if (q && !`${ch.name} ${ch.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [channels, category, favorites, query]);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video || !activeChannel) return;
    if (video.paused) {
      void video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleStep = (delta: number) => {
    if (filteredChannels.length === 0) return;
    const idx = activeChannel
      ? filteredChannels.findIndex((c) => c.id === activeChannel.id)
      : 0;
    const next = (idx + delta + filteredChannels.length) % filteredChannels.length;
    onSelectChannel(filteredChannels[next]);
  };

  const handleFullscreen = async () => {
    try {
      const box = playerBoxRef.current;
      if (!box) return;
      if (!document.fullscreenElement) await box.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Ignore fullscreen denial
    }
  };

  const handlePiP = async () => {
    try {
      const video = videoRef.current;
      if (!video) return;
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch {
      // Ignore PiP unsupported
    }
  };

  const loadPlaylistUrl = async (url: string, label: string) => {
    setImporting(true);
    setImportNote(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Liste alınamadı');
      const text = await res.text();
      const parsed = parseM3UPlaylist(text, 80);
      if (parsed.length === 0) throw new Error('Geçerli kanal bulunamadı');
      onImportChannels(parsed, `${label}: ${parsed.length} kanal eklendi`);
      setImportNote(`${parsed.length} canlı TV kanalı eklendi.`);
      setM3uUrl('');
    } catch {
      setImportNote('Liste yüklenemedi. Adresin herkese açık ve CORS uyumlu olduğundan emin olun.');
    } finally {
      setImporting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseM3UPlaylist(text, 120);
      if (parsed.length > 0) {
        onImportChannels(parsed, `${parsed.length} kanal dosyadan eklendi`);
        setImportNote(`${parsed.length} kanal başarıyla yüklendi.`);
      } else {
        setImportNote('Seçilen dosyada geçerli M3U/M3U8 kanalı bulunamadı.');
      }
    };
    reader.readAsText(file);
  };

  const handleAddSingleChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !/^https?:\/\//i.test(customUrl.trim())) return;
    const ch: TvChannel = {
      id: `tv-custom-${Date.now()}`,
      name: customName.trim(),
      shortName: customName.trim().slice(0, 4).toUpperCase(),
      category: customCat,
      url: customUrl.trim(),
      description: 'Özel canlı TV yayını',
      isCustom: true,
    };
    onImportChannels([ch], `${ch.name} eklendi`);
    onSelectChannel(ch);
    setCustomName('');
    setCustomUrl('');
    setShowImport(false);
  };

  const isFav = activeChannel ? favorites.includes(activeChannel.id) : false;

  return (
    <div className="h-full w-full flex flex-col gap-4 overflow-y-auto tete-scroll pb-6">
      {/* Live TV Cinema Player Card */}
      <section
        ref={playerBoxRef}
        className="relative rounded-[28px] overflow-hidden bg-[#0E0F0F] border border-white/[0.08] shrink-0"
      >
        <div className="relative aspect-video max-h-[380px] w-full bg-black flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            controls={false}
            onClick={handleTogglePlay}
            className="w-full h-full object-contain cursor-pointer"
          />

          {/* Top overlay title bar */}
          <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/35 to-transparent flex items-center justify-between gap-3 pointer-events-none">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {activeChannel && streamState === 'playing' && (
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                )}
                <span className="font-display text-lg font-semibold text-white truncate">
                  {activeChannel ? activeChannel.name : 'Canlı TV'}
                </span>
              </div>
              {activeChannel && (
                <p className="text-xs text-white/65 truncate">
                  {activeChannel.category} · {useBackup ? 'Yedek kaynak' : 'Ana yayın'}
                </p>
              )}
            </div>
            {activeChannel && (
              <button
                type="button"
                onClick={() => onToggleFavorite(activeChannel.id)}
                aria-label="Favorilere ekle"
                className="pointer-events-auto w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center"
              >
                <Star
                  className="w-5 h-5"
                  fill={isFav ? accentHex : 'none'}
                  stroke={isFav ? accentHex : 'currentColor'}
                />
              </button>
            )}
          </div>

          {/* Idle / Loading / Error center states */}
          {!activeChannel && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-[#171310] to-[#0B0C0C]">
              <Tv className="w-12 h-12 text-[#C08A62] mb-3" />
              <p className="font-display text-xl font-semibold text-white">
                İzlemek için bir kanal seçin
              </p>
              <p className="text-xs text-white/55 mt-1.5 max-w-sm">
                TRT canlı yayınları veya kendi M3U / IPTV listenizle araç ekranında izleyin.
              </p>
            </div>
          )}

          {activeChannel && streamState === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white gap-2 pointer-events-none">
              <RefreshCw className="w-7 h-7 animate-spin" style={{ color: accentHex }} />
              <span className="text-xs font-medium text-white/80">Yayın bağlanıyor…</span>
            </div>
          )}

          {activeChannel && streamState === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-black/85 p-6 gap-3">
              <p className="text-sm font-semibold text-white">{activeChannel.name} açılamadı</p>
              <p className="text-xs text-white/65 max-w-md">{errorMsg}</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {activeChannel.backupUrl && (
                  <button
                    type="button"
                    onClick={() => setUseBackup((b) => !b)}
                    className="min-h-[40px] px-4 rounded-full text-xs font-semibold text-[#0B0D0C]"
                    style={{ backgroundColor: accentHex }}
                  >
                    Alternatif Kaynak Dene
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowImport(true)}
                  className="min-h-[40px] px-4 rounded-full text-xs font-semibold bg-white/12 text-white"
                >
                  Kendi M3U8 Adresini Ekle
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom TV Transport Bar */}
        <div className="px-4 py-3 bg-[#141615] border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Önceki kanal"
              className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Duraklat' : 'Oynat'}
              className="w-12 h-12 rounded-full text-[#0B0D0C] flex items-center justify-center active:scale-95 transition-transform"
              style={{ backgroundColor: accentHex }}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Sonraki kanal"
              className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-white flex items-center justify-center"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Sesi aç' : 'Sesi kapat'}
              className="w-10 h-10 rounded-full bg-white/[0.07] text-white flex items-center justify-center"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              aria-label="TV ses düzeyi"
              className="w-20 sm:w-28 accent-[#9EB7A0]"
            />
            <button
              type="button"
              onClick={() => void handlePiP()}
              aria-label="Küçük pencere"
              title="Küçük pencere (PiP)"
              className="w-10 h-10 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-white flex items-center justify-center"
            >
              <PictureInPicture2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => void handleFullscreen()}
              aria-label="Tam ekran"
              title="Tam ekran"
              className="w-10 h-10 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-white flex items-center justify-center"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Search + M3U Import Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px] h-12 px-4 rounded-full bg-[#151716] border border-white/[0.08] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-white/45 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kanal ara"
            className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowImport((v) => !v)}
          className="h-12 px-5 rounded-full bg-[#151716] hover:bg-[#1E211F] border border-white/[0.1] text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>IPTV / M3U</span>
        </button>
      </div>

      {/* Category Filter Tabs (warm bronze gradient active border matching screenshots) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-4 rounded-full text-sm font-medium border whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'tete-filter-active'
                  : 'bg-[#141615] border-white/[0.08] text-white/75 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Safety reminder line (quiet unboxed text) */}
      <p className="text-[11px] text-white/45 -mt-1">
        Güvenlik notu: Video yalnızca park halindeyken veya yolcular tarafından izlenmelidir.
      </p>

      {/* Channel Grid (3 columns on phone, up to 5 on widescreen car display) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-3">
        {filteredChannels.map((ch) => {
          const active = activeChannel?.id === ch.id;
          const fav = favorites.includes(ch.id);
          return (
            <div
              key={ch.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectChannel(ch)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectChannel(ch);
                }
              }}
              className={`group relative rounded-[20px] p-3.5 min-h-[112px] flex flex-col items-center justify-center text-center cursor-pointer border transition-all active:scale-[0.97] ${
                active
                  ? 'bg-[#1D221E] border-[#9EB7A0]'
                  : 'bg-[#141615] border-white/[0.06] hover:bg-[#1B1E1D]'
              }`}
            >
              {ch.isCustom && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChannel(ch.id);
                  }}
                  aria-label={`${ch.name} kanalını sil`}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/50 text-white/60 hover:text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              {fav && (
                <Star
                  className="w-3.5 h-3.5 absolute top-2 left-2"
                  fill={accentHex}
                  stroke={accentHex}
                />
              )}

              <div className="w-12 h-12 rounded-2xl border border-white/[0.12] bg-[#0C0D0D] flex items-center justify-center overflow-hidden mb-2">
                {ch.logoUrl ? (
                  <img
                    src={ch.logoUrl}
                    alt={ch.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-1"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <span
                    className="font-display text-xs font-bold tracking-wide"
                    style={{ color: active ? accentHex : '#E5E7EB' }}
                  >
                    {ch.shortName}
                  </span>
                )}
              </div>

              <span className="text-xs sm:text-[13px] font-semibold text-white leading-tight line-clamp-2">
                {ch.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* M3U / Custom Channel Modal */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-[28px] bg-[#141615] border border-white/[0.1] p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto tete-scroll text-white">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Canlı TV Listesi Ekle</h2>
              <button
                type="button"
                onClick={() => setShowImport(false)}
                aria-label="Kapat"
                className="w-10 h-10 rounded-full bg-white/[0.08] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* One-tap official iptv-org Turkey list */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={importing}
                onClick={() =>
                  void loadPlaylistUrl(
                    'https://iptv-org.github.io/iptv/countries/tr.m3u',
                    'Türkiye IPTV'
                  )
                }
                className="min-h-[50px] px-5 rounded-2xl text-[#0B0D0C] font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ backgroundColor: accentHex }}
              >
                <Download className="w-4 h-4" />
                <span>
                  {importing ? 'Yükleniyor…' : 'Türkiye Açık TV Listesini İndir (iptv-org)'}
                </span>
              </button>

              <label className="min-h-[46px] px-4 rounded-2xl bg-white/[0.07] hover:bg-white/[0.11] border border-white/[0.08] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Cihazdan .m3u / .m3u8 Dosyası Yükle</span>
                <input
                  type="file"
                  accept=".m3u,.m3u8,text/plain"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* M3U URL import */}
            <div className="flex gap-2">
              <input
                type="url"
                value={m3uUrl}
                onChange={(e) => setM3uUrl(e.target.value)}
                placeholder="https://.../liste.m3u"
                className="flex-1 min-h-[46px] px-4 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm text-white"
              />
              <button
                type="button"
                disabled={importing || !m3uUrl.trim()}
                onClick={() => void loadPlaylistUrl(m3uUrl.trim(), 'Özel Liste')}
                className="min-h-[46px] px-4 rounded-xl bg-white/[0.14] text-sm font-semibold disabled:opacity-40"
              >
                Yükle
              </button>
            </div>

            {importNote && (
              <p className="text-xs font-medium" style={{ color: accentHex }}>
                {importNote}
              </p>
            )}

            {/* Add single channel */}
            <form
              onSubmit={handleAddSingleChannel}
              className="pt-4 border-t border-white/[0.08] flex flex-col gap-3"
            >
              <h3 className="font-display text-sm font-semibold text-white/85">
                Tek Kanal Ekle
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Kanal adı"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm text-white"
                />
                <select
                  value={customCat}
                  onChange={(e) => setCustomCat(e.target.value as TvChannel['category'])}
                  aria-label="Kategori"
                  className="min-h-[44px] px-3 rounded-xl bg-[#1D201F] border border-white/[0.09] text-sm text-white"
                >
                  <option value="Ulusal">Ulusal</option>
                  <option value="Haber">Haber</option>
                  <option value="Spor">Spor</option>
                  <option value="Belgesel">Belgesel</option>
                  <option value="Müzik">Müzik</option>
                  <option value="Çocuk">Çocuk</option>
                  <option value="Özel">Özel</option>
                </select>
              </div>
              <input
                type="url"
                required
                placeholder="https://ornek.com/yayin.m3u8"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm text-white"
              />
              <button
                type="submit"
                className="min-h-[46px] rounded-xl bg-white text-[#0B0D0C] font-semibold text-sm"
              >
                Kanalı Ekle ve İzle
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
