import React, { useMemo, useState } from 'react';
import { Headphones, RefreshCw, Search, Star } from 'lucide-react';
import { fetchOnlineRadios, searchPodcasts } from '../lib/mediaApis';
import type { NowPlayingState, PodcastItem, RadioStation } from '../types/tete';
import { HeroPlayerCard } from './HeroPlayerCard';

interface RadioViewProps {
  stations: RadioStation[];
  favorites: string[];
  nowPlaying: NowPlayingState;
  accentHex: string;
  isMuted: boolean;
  onSelectStation: (station: RadioStation, list: RadioStation[]) => void;
  onSelectPodcast: (pod: PodcastItem) => void;
  onToggleFavorite: (id: string) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleMute: () => void;
}

const COUNTRIES = ['Türkiye', 'Global', 'Almanya', 'İngiltere'];
const RADIO_FILTERS = ['Tümü', 'Favoriler', 'Pop', 'Haber', 'Türkü', 'Caz'];

export const RadioView: React.FC<RadioViewProps> = ({
  stations,
  favorites,
  nowPlaying,
  accentHex,
  isMuted,
  onSelectStation,
  onSelectPodcast,
  onToggleFavorite,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleMute,
}) => {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('Türkiye');
  const [mode, setMode] = useState<'radio' | 'podcast'>('radio');
  const [filter, setFilter] = useState('Tümü');
  const [onlineList, setOnlineList] = useState<RadioStation[] | null>(null);
  const [podcasts, setPodcasts] = useState<PodcastItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRadios = async (c: string, q: string) => {
    setLoading(true);
    try {
      const list = await fetchOnlineRadios(c, q);
      if (list.length > 0) setOnlineList(list);
    } catch {
      // Fallback to built-in TRT stations
    } finally {
      setLoading(false);
    }
  };

  const loadPodcasts = async (q: string) => {
    setLoading(true);
    try {
      const list = await searchPodcasts(q || 'türkçe sohbet');
      setPodcasts(list);
    } catch {
      // Ignore error cleanly
    } finally {
      setLoading(false);
    }
  };

  const mergedRadios = useMemo(() => {
    const base = onlineList && onlineList.length > 0 ? onlineList : stations;
    const q = query.trim().toLowerCase();
    return base.filter((st) => {
      if (filter === 'Favoriler' && !favorites.includes(st.id)) return false;
      if (
        filter !== 'Tümü' &&
        filter !== 'Favoriler' &&
        !st.genre.toLowerCase().includes(filter.toLowerCase())
      ) {
        return false;
      }
      if (!onlineList && country === 'Türkiye' && st.country !== 'Türkiye' && filter === 'Tümü' && !q) {
        return false;
      }
      if (q && !`${st.name} ${st.genre}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [onlineList, stations, filter, favorites, country, query]);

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
      />

      {/* Search + Country Selector matching Mola Drive Radio screenshot */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (mode === 'podcast') void loadPodcasts(query);
          else void loadRadios(country, query);
        }}
        className="flex items-center gap-2.5"
      >
        <div className="flex-1 h-12 px-4 rounded-full bg-[#151716] border border-white/[0.08] flex items-center gap-2">
          <Search className="w-4 h-4 text-white/45 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'podcast' ? 'Podcast ara' : 'Radyo ara'}
            className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        <select
          value={country}
          onChange={(e) => {
            const c = e.target.value;
            setCountry(c);
            if (mode === 'radio') void loadRadios(c, query);
          }}
          aria-label="Ülke"
          className="h-12 px-4 rounded-full bg-[#151716] border border-white/[0.1] text-sm font-medium text-white shrink-0 focus:outline-none"
        >
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </form>

      {/* Exact Mola Drive Radyo | Podcast Toggle + Genre Filters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        <div className="flex items-center p-1 rounded-full bg-[#141615] border border-white/[0.08] shrink-0">
          <button
            type="button"
            onClick={() => setMode('radio')}
            className={`min-h-[34px] px-4 rounded-full text-sm font-semibold whitespace-nowrap ${
              mode === 'radio' ? 'text-[#0B0D0C]' : 'text-white/75'
            }`}
            style={mode === 'radio' ? { backgroundColor: accentHex } : undefined}
          >
            Radyo
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('podcast');
              if (podcasts.length === 0) void loadPodcasts(query);
            }}
            className={`min-h-[34px] px-4 rounded-full text-sm font-semibold whitespace-nowrap ${
              mode === 'podcast' ? 'text-[#0B0D0C]' : 'text-white/75'
            }`}
            style={mode === 'podcast' ? { backgroundColor: accentHex } : undefined}
          >
            Podcast
          </button>
        </div>

        {mode === 'radio' &&
          RADIO_FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[40px] px-4 rounded-full text-sm font-medium border whitespace-nowrap shrink-0 ${
                  active
                    ? 'tete-filter-active'
                    : 'bg-[#141615] border-white/[0.08] text-white/75'
                }`}
              >
                {f}
              </button>
            );
          })}

        {mode === 'radio' && (
          <button
            type="button"
            onClick={() => void loadRadios(country, '')}
            aria-label="Listeyi yenile"
            className="min-h-[40px] px-3.5 rounded-full bg-[#141615] border border-white/[0.08] text-white/75 hover:text-white flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {/* 3-Column Station or Podcast Grid */}
      {mode === 'radio' ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-3">
          {mergedRadios.map((st) => {
            const active = nowPlaying.id === st.id;
            const fav = favorites.includes(st.id);
            return (
              <div
                key={st.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectStation(st, mergedRadios)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStation(st, mergedRadios);
                  }
                }}
                className={`relative rounded-[20px] p-3.5 min-h-[116px] flex flex-col items-center justify-center text-center cursor-pointer border transition-all active:scale-[0.97] ${
                  active
                    ? 'bg-[#1D221E] border-[#9EB7A0]'
                    : 'bg-[#141615] border-white/[0.06] hover:bg-[#1B1E1D]'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(st.id);
                  }}
                  aria-label="Favori"
                  className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center text-white/35 hover:text-white"
                >
                  <Star
                    className="w-3.5 h-3.5"
                    fill={fav ? accentHex : 'none'}
                    stroke={fav ? accentHex : 'currentColor'}
                  />
                </button>

                {/* Signature circular TRT ring monogram */}
                <div className="w-13 h-13 rounded-full border-2 border-white/[0.22] flex items-center justify-center mb-2 overflow-hidden bg-[#0C0D0D]">
                  {st.logoUrl ? (
                    <img
                      src={st.logoUrl}
                      alt={st.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-1"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="font-display text-[10px] font-bold tracking-tight text-white leading-tight px-1">
                      {st.name}
                    </span>
                  )}
                </div>

                <span className="text-xs sm:text-[13px] font-semibold text-white leading-tight line-clamp-2">
                  {st.name}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {loading && podcasts.length === 0 ? (
            <p className="col-span-full text-sm text-white/60 py-8 text-center">Podcastlar yükleniyor…</p>
          ) : podcasts.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-[#141615] border border-white/[0.06] p-6 text-center text-sm text-white/60 flex flex-col items-center gap-2">
              <Headphones className="w-7 h-7 text-white/40" />
              <span>Türkçe podcast aramak için yukarıya bir konu yazın.</span>
            </div>
          ) : (
            podcasts.map((pod) => (
              <button
                key={pod.id}
                type="button"
                onClick={() => onSelectPodcast(pod)}
                className="rounded-[20px] overflow-hidden bg-[#141615] border border-white/[0.06] hover:bg-[#1B1E1D] text-left transition-transform active:scale-[0.98]"
              >
                <div className="aspect-square w-full bg-[#1C1E1D] overflow-hidden">
                  {pod.artworkUrl && (
                    <img
                      src={pod.artworkUrl}
                      alt={pod.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-white line-clamp-2 leading-snug">{pod.title}</p>
                  <p className="text-xs text-white/55 truncate mt-1">{pod.author}</p>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
