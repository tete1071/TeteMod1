import React, { useEffect, useMemo, useState } from 'react';
import { Download, Heart, Pause, Play, RefreshCw, Upload } from 'lucide-react';
import { AMBIENT_TRACKS } from '../data/defaults';
import { searchMusicPreviews } from '../lib/mediaApis';
import type { MusicTrack, NowPlayingState } from '../types/tete';
import { HeroPlayerCard } from './HeroPlayerCard';

interface MusicViewProps {
  nowPlaying: NowPlayingState;
  accentHex: string;
  isMuted: boolean;
  savedTracks: MusicTrack[];
  localTracks: MusicTrack[];
  initialTab?: string;
  onPlayTrack: (track: MusicTrack, list: MusicTrack[]) => void;
  onToggleSaveTrack: (track: MusicTrack) => void;
  onAddLocalFiles: (files: FileList) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onSeek: (seconds: number) => void;
}

const GENRES = ['Tümü', 'Arabesk', 'Pop', 'Rock', 'Türkü', 'Telefonum'];

export const MusicView: React.FC<MusicViewProps> = ({
  nowPlaying,
  accentHex,
  isMuted,
  savedTracks,
  localTracks,
  initialTab,
  onPlayTrack,
  onToggleSaveTrack,
  onAddLocalFiles,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleMute,
  onSeek,
}) => {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState(initialTab || 'Tümü');
  const [forYou, setForYou] = useState<MusicTrack[]>([]);
  const [genrePicks, setGenrePicks] = useState<MusicTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTab) setGenre(initialTab);
  }, [initialTab]);

  // Auto-load real Turkish music previews matching Mola Drive "Senin için" & "Sevdiğin türden"
  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      searchMusicPreviews('türkçe pop hit', 8),
      searchMusicPreviews('türkçe arabesk', 8),
    ])
      .then(([popRes, arabRes]) => {
        if (!active) return;
        if (popRes.status === 'fulfilled' && popRes.value.length > 0) setForYou(popRes.value);
        if (arabRes.status === 'fulfilled' && arabRes.value.length > 0) setGenrePicks(arabRes.value);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = async (searchTerm?: string) => {
    const q = (searchTerm ?? query).trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const tracks = await searchMusicPreviews(q, 14);
      setForYou(tracks);
      if (tracks.length === 0) setError('Bu aramayla eşleşen şarkı bulunamadı.');
    } catch {
      setError('Arama servisine şu an ulaşılamıyor.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenreClick = (g: string) => {
    setGenre(g);
    if (g === 'Telefonum') return;
    if (g === 'Tümü') {
      void handleSearch('türkçe pop hit');
      return;
    }
    setQuery(g);
    void handleSearch(`türkçe ${g.toLowerCase()}`);
  };

  const primaryList = useMemo(() => {
    if (genre === 'Telefonum') return [...localTracks, ...savedTracks, ...AMBIENT_TRACKS];
    return forYou.length > 0 ? forYou : AMBIENT_TRACKS;
  }, [genre, localTracks, savedTracks, forYou]);

  const savedIds = useMemo(() => new Set(savedTracks.map((s) => s.id)), [savedTracks]);

  const renderCard = (track: MusicTrack, list: MusicTrack[]) => {
    const active = nowPlaying.id === track.id;
    const saved = savedIds.has(track.id);
    return (
      <div
        key={track.id}
        role="button"
        tabIndex={0}
        onClick={() => onPlayTrack(track, list)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlayTrack(track, list);
          }
        }}
        className={`group rounded-[20px] overflow-hidden bg-[#141615] border text-left cursor-pointer transition-all active:scale-[0.98] ${
          active ? 'border-[#9EB7A0]' : 'border-white/[0.06] hover:bg-[#1B1E1D]'
        }`}
      >
        <div className="relative aspect-[16/10] w-full bg-gradient-to-br from-[#2B2018] to-[#111312] flex items-center justify-center overflow-hidden">
          {track.artworkUrl ? (
            <img
              src={track.artworkUrl}
              alt={track.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <span className="font-display text-lg font-bold opacity-80" style={{ color: accentHex }}>
              {track.isLocal ? 'DOSYA' : track.genre}
            </span>
          )}

          {!track.isLocal && !track.soundscapeId && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSaveTrack(track);
              }}
              aria-label="Şarkıyı kaydet"
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"
            >
              {saved ? (
                <Heart className="w-4 h-4" fill={accentHex} stroke={accentHex} />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </button>
          )}

          <span className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-black/65 text-white flex items-center justify-center">
            {active && nowPlaying.isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </span>
        </div>
        <div className="p-3">
          <p className="text-sm font-semibold text-white line-clamp-2 leading-snug">
            {track.title}
          </p>
          <p className="text-xs text-white/55 truncate mt-1">{track.artist}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full w-full flex flex-col gap-4 overflow-y-auto tete-scroll pb-6">
      <HeroPlayerCard
        variant="compact"
        nowPlaying={nowPlaying}
        accentHex={accentHex}
        isMuted={isMuted}
        onTogglePlay={onTogglePlay}
        onPrev={onPrev}
        onNext={onNext}
        onToggleMute={onToggleMute}
        onSeek={onSeek}
      />

      {/* Title + Search Pill Row matching Mola Drive Müzik screenshot */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSearch();
        }}
        className="flex items-center gap-3 mt-1"
      >
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white shrink-0">
          Müzik
        </h1>
        <div className="flex-1 h-12 rounded-full bg-[#151716] border border-white/[0.1] pl-4 pr-1.5 flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Şarkı ara"
            className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-9 px-5 rounded-full bg-[#242725] hover:bg-[#2F3330] text-sm font-semibold text-white whitespace-nowrap shrink-0"
          >
            {loading ? '…' : 'Ara'}
          </button>
        </div>
      </form>

      {/* Genre Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
        {GENRES.map((g) => {
          const active = genre === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => handleGenreClick(g)}
              className={`min-h-[40px] px-4 rounded-full text-sm font-medium border whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'tete-filter-active'
                  : 'bg-[#141615] border-white/[0.08] text-white/75 hover:text-white'
              }`}
            >
              {g}
            </button>
          );
        })}
      </div>

      {/* Telefonum Local Audio Upload */}
      {genre === 'Telefonum' && (
        <label className="min-h-[54px] px-5 rounded-2xl bg-[#141615] hover:bg-[#1B1E1D] border border-dashed border-[#9EB7A0]/55 text-sm font-medium text-white flex items-center justify-center gap-2.5 cursor-pointer shrink-0">
          <Upload className="w-4 h-4" style={{ color: accentHex }} />
          <span>Telefondan MP3 / M4A / WAV şarkı seç</span>
          <input
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onAddLocalFiles(e.target.files);
              }
            }}
          />
        </label>
      )}

      {error && <p className="text-xs text-amber-400">{error}</p>}

      {/* Senin için */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            {genre === 'Telefonum' ? 'Telefonumdaki ve kayıtlı şarkılar' : 'Senin için'}
          </h2>
          {loading && <RefreshCw className="w-4 h-4 animate-spin text-white/50" />}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {primaryList.slice(0, 8).map((t) => renderCard(t, primaryList))}
        </div>
      </section>

      {/* Sevdiğin türden */}
      {genre !== 'Telefonum' && genrePicks.length > 0 && (
        <section className="flex flex-col gap-3 mt-1">
          <h2 className="font-display text-lg font-semibold text-white">Sevdiğin türden</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {genrePicks.slice(0, 8).map((t) => renderCard(t, genrePicks))}
          </div>
        </section>
      )}
    </div>
  );
};
