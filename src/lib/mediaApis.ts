import type { MusicTrack, PodcastItem, RadioStation } from '../types/tete';

export async function fetchOnlineRadios(country: string, query: string): Promise<RadioStation[]> {
  const params = new URLSearchParams({
    limit: '36',
    order: 'clickcount',
    reverse: 'true',
    hidebroken: 'true',
  });
  if (query.trim()) {
    params.set('name', query.trim());
  }
  if (country === 'Türkiye') params.set('countrycode', 'TR');
  else if (country === 'Almanya') params.set('countrycode', 'DE');
  else if (country === 'İngiltere') params.set('countrycode', 'GB');

  const res = await fetch(`https://de1.api.radio-browser.info/json/stations/search?${params.toString()}`);
  if (!res.ok) throw new Error('Radyo listesi alınamadı');
  const data = (await res.json()) as Array<{
    stationuuid: string;
    name: string;
    tags: string;
    country: string;
    url_resolved: string;
    url: string;
    favicon: string;
  }>;

  return data
    .filter((s) => (s.url_resolved || s.url)?.startsWith('https://'))
    .map((s) => ({
      id: `rb-${s.stationuuid}`,
      name: s.name.trim().slice(0, 32),
      genre: (s.tags || 'Genel').split(',')[0].trim().slice(0, 18) || 'Genel',
      country: s.country || country,
      url: s.url_resolved || s.url,
      logoUrl: s.favicon && s.favicon.startsWith('https://') ? s.favicon : undefined,
    }));
}

export async function searchMusicPreviews(query: string, limit = 16): Promise<MusicTrack[]> {
  const term = query.trim() || 'türkçe pop';
  const res = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}&country=TR`
  );
  if (!res.ok) throw new Error('Müzik araması yapılamadı');
  const json = (await res.json()) as {
    results: Array<{
      trackId: number;
      trackName: string;
      artistName: string;
      primaryGenreName: string;
      previewUrl?: string;
      artworkUrl100?: string;
      trackTimeMillis?: number;
    }>;
  };
  return (json.results || [])
    .filter((r) => Boolean(r.previewUrl))
    .map((r) => ({
      id: `itunes-${r.trackId}`,
      title: r.trackName,
      artist: r.artistName,
      genre: r.primaryGenreName || 'Pop',
      durationSec: r.trackTimeMillis ? Math.round(r.trackTimeMillis / 1000) : 30,
      previewUrl: r.previewUrl,
      artworkUrl: r.artworkUrl100?.replace('100x100', '400x400'),
    }));
}

export async function searchPodcasts(query: string): Promise<PodcastItem[]> {
  const term = query.trim() || 'türkçe';
  const res = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=podcast&limit=18&country=TR`
  );
  if (!res.ok) throw new Error('Podcast listesi alınamadı');
  const json = (await res.json()) as {
    results: Array<{
      collectionId: number;
      collectionName: string;
      artistName: string;
      primaryGenreName: string;
      artworkUrl600?: string;
      artworkUrl100?: string;
      feedUrl?: string;
    }>;
  };
  return (json.results || []).map((p) => ({
    id: `pod-${p.collectionId}`,
    title: p.collectionName,
    author: p.artistName,
    genre: p.primaryGenreName || 'Sohbet',
    artworkUrl: p.artworkUrl600 || p.artworkUrl100,
    feedUrl: p.feedUrl,
  }));
}

export interface WeatherAndPrayer {
  tempC: number;
  windKmh: number;
  weatherLabel: string;
  cityLabel: string;
  prayers: Array<{ label: string; time: string }>;
}

function wmoToTurkish(code: number): string {
  if (code === 0) return 'Açık';
  if (code <= 2) return 'Az bulutlu';
  if (code === 3) return 'Bulutlu';
  if (code <= 48) return 'Sisli';
  if (code <= 67) return 'Yağmurlu';
  if (code <= 77) return 'Karlı';
  if (code <= 82) return 'Sağanak yağış';
  return 'Fırtınalı';
}

export async function fetchWeatherAndPrayer(
  lat: number,
  lon: number,
  cityLabel: string
): Promise<WeatherAndPrayer> {
  const [weatherRes, prayerRes] = await Promise.all([
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`
    ),
    fetch(
      `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=13`
    ),
  ]);

  let tempC = 0;
  let windKmh = 0;
  let weatherLabel = 'Bilinmiyor';
  if (weatherRes.ok) {
    const w = (await weatherRes.json()) as {
      current?: { temperature_2m: number; weather_code: number; wind_speed_10m: number };
    };
    if (w.current) {
      tempC = Math.round(w.current.temperature_2m);
      windKmh = Math.round(w.current.wind_speed_10m);
      weatherLabel = wmoToTurkish(w.current.weather_code);
    }
  }

  let prayers: Array<{ label: string; time: string }> = [];
  if (prayerRes.ok) {
    const p = (await prayerRes.json()) as {
      data?: { timings?: Record<string, string> };
    };
    const t = p.data?.timings;
    if (t) {
      prayers = [
        { label: 'İmsak', time: t.Fajr },
        { label: 'Güneş', time: t.Sunrise },
        { label: 'Öğle', time: t.Dhuhr },
        { label: 'İkindi', time: t.Asr },
        { label: 'Akşam', time: t.Maghrib },
        { label: 'Yatsı', time: t.Isha },
      ];
    }
  }

  return { tempC, windKmh, weatherLabel, cityLabel, prayers };
}
