import type {
  DialStyleId,
  MusicTrack,
  QuickDestination,
  RadioStation,
  SoundscapeId,
  TeteSettings,
  TvChannel,
} from '../types/tete';

export const DEFAULT_TV_CHANNELS: TvChannel[] = [
  {
    id: 'trt-1',
    name: 'TRT 1',
    shortName: 'TRT1',
    category: 'Ulusal',
    url: 'https://tv-trt1.medya.trt.com.tr/master.m3u8',
    backupUrl: 'https://trt.daioncdn.net/trt-1/master.m3u8?app=web',
    description: 'Resmi TRT 1 canlı yayını',
  },
  {
    id: 'trt-haber',
    name: 'TRT Haber',
    shortName: 'TRTH',
    category: 'Haber',
    url: 'https://mn-nl.mncdn.com/blutv_trthaber/smil:trthaber_sd.smil/playlist.m3u8',
    backupUrl: 'https://tv-trthaber.medya.trt.com.tr/master.m3u8',
    description: '7/24 kesintisiz haber yayını',
  },
  {
    id: 'trt-spor',
    name: 'TRT Spor',
    shortName: 'TRTS',
    category: 'Spor',
    url: 'https://tv-trtspor1.medya.trt.com.tr/master.m3u8',
    description: 'Canlı maç, özet ve spor programları',
  },
  {
    id: 'trt-belgesel',
    name: 'TRT Belgesel',
    shortName: 'TRTB',
    category: 'Belgesel',
    url: 'https://tv-trtbelgesel.medya.trt.com.tr/master.m3u8',
    description: 'Doğa, tarih ve bilim belgeselleri',
  },
  {
    id: 'trt-muzik',
    name: 'TRT Müzik',
    shortName: 'TRTM',
    category: 'Müzik',
    url: 'https://tv-trtmuzik.live.trt.com.tr/master.m3u8',
    description: 'Canlı konser ve müzik yayınları',
  },
  {
    id: 'trt-cocuk',
    name: 'TRT Çocuk',
    shortName: 'TRTÇ',
    category: 'Çocuk',
    url: 'https://tv-trtcocuk.medya.trt.com.tr/master.m3u8',
    description: 'Aile ve çocuk içerikleri',
  },
  {
    id: 'trt-world',
    name: 'TRT World',
    shortName: 'TRTW',
    category: 'Haber',
    url: 'https://tv-trtworld.medya.trt.com.tr/master.m3u8',
    description: 'Uluslararası İngilizce haber kanalı',
  },
];

export const DEFAULT_RADIO_STATIONS: RadioStation[] = [
  {
    id: 'trt-radyo-1',
    name: 'Radyo-1',
    genre: 'Haber',
    country: 'Türkiye',
    url: 'https://radio-trtradyo1.medya.trt.com.tr/master.m3u8',
  },
  {
    id: 'trt-fm',
    name: 'TRT-FM',
    genre: 'Pop',
    country: 'Türkiye',
    url: 'https://radio-trtfm.medya.trt.com.tr/master.m3u8',
  },
  {
    id: 'trt-radyo-3',
    name: 'Radyo-3',
    genre: 'Caz',
    country: 'Türkiye',
    url: 'https://radio-trtradyo3.medya.trt.com.tr/master.m3u8',
  },
  {
    id: 'trt-nagme',
    name: 'TRT Nağme',
    genre: 'TSM',
    country: 'Türkiye',
    url: 'https://radio-trtnagme.medya.trt.com.tr/master.m3u8',
  },
  {
    id: 'trt-turku',
    name: 'TRT Türkü',
    genre: 'Türkü',
    country: 'Türkiye',
    url: 'https://radio-trtturku.medya.trt.com.tr/master.m3u8',
  },
  {
    id: 'trt-radyo-haber',
    name: 'TRT Radyo Haber',
    genre: 'Haber',
    country: 'Türkiye',
    url: 'https://radio-trtradyohaber.medya.trt.com.tr/master.m3u8',
  },
  {
    id: 'somafm-secret',
    name: 'SomaFM · Secret Agent',
    genre: 'Chill',
    country: 'Global',
    url: 'https://ice2.somafm.com/secretagent-128-mp3',
  },
  {
    id: 'somafm-groove',
    name: 'SomaFM · Groove Salad',
    genre: 'Ambient',
    country: 'Global',
    url: 'https://ice2.somafm.com/groovesalad-128-mp3',
  },
  {
    id: 'somafm-lush',
    name: 'SomaFM · Lush',
    genre: 'Pop',
    country: 'Global',
    url: 'https://ice2.somafm.com/lush-128-mp3',
  },
];

export const AMBIENT_TRACKS: MusicTrack[] = [
  {
    id: 'amb-cabin',
    title: 'Sıcak Kabin',
    artist: 'Tete Mod · Çevrimdışı',
    genre: 'Ortam',
    durationSec: 0,
    soundscapeId: 'cabin',
  },
  {
    id: 'amb-rain',
    title: 'Gece Yağmuru',
    artist: 'Tete Mod · Çevrimdışı',
    genre: 'Ortam',
    durationSec: 0,
    soundscapeId: 'rain',
  },
  {
    id: 'amb-highway',
    title: 'Otoyol Akışı',
    artist: 'Tete Mod · Çevrimdışı',
    genre: 'Ortam',
    durationSec: 0,
    soundscapeId: 'highway',
  },
  {
    id: 'amb-focus',
    title: 'Derin Odak',
    artist: 'Tete Mod · Çevrimdışı',
    genre: 'Ortam',
    durationSec: 0,
    soundscapeId: 'focus',
  },
  {
    id: 'amb-breeze',
    title: 'Dağ Esintisi',
    artist: 'Tete Mod · Çevrimdışı',
    genre: 'Ortam',
    durationSec: 0,
    soundscapeId: 'breeze',
  },
];

export const SOUNDSCAPE_LABELS: Record<SoundscapeId, string> = {
  none: 'Sessiz',
  rain: 'Gece Yağmuru',
  highway: 'Otoyol Akışı',
  cabin: 'Sıcak Kabin',
  focus: 'Derin Odak',
  breeze: 'Dağ Esintisi',
};

export const DIAL_THEMES: Array<{
  id: DialStyleId;
  name: string;
  subtitle: string;
  accent: string;
}> = [
  { id: 'gokyuzu', name: 'Gökyüzü', subtitle: 'Ufuk çizgisi ve sıcak gün batımı', accent: '#E6B882' },
  { id: 'ruzgar', name: 'Rüzgâr', subtitle: 'Hıza göre akan bronz çizgiler', accent: '#CE7F58' },
  { id: 'motor', name: 'Motor', subtitle: 'Sıcaklık, tüketim ve devir kadranı', accent: '#E0624C' },
  { id: 'aurora', name: 'Aurora', subtitle: 'Kuzey ışıkları ve dingin halka', accent: '#75C9B2' },
  { id: 'yorunge', name: 'Yörünge', subtitle: 'Altın parçacık çemberi', accent: '#DCB276' },
  { id: 'kure', name: 'Küre', subtitle: 'Eş merkezli mor derinlik halkaları', accent: '#9B8AE0' },
  { id: 'tunel', name: 'Tünel', subtitle: 'İvmeyle hızlanan ışık çizgileri', accent: '#D46A7C' },
  { id: 'somine', name: 'Şömine', subtitle: 'Sıcak ateş ışığı ve dinlendirici köşe', accent: '#EA8D4B' },
  { id: 'mercek', name: 'Mercek', subtitle: 'Altın-bronz çoklu analog gösterge', accent: '#D7A36B' },
  { id: 'kokpit', name: 'Kokpit', subtitle: 'Klasik gümüş ibre ve net hız', accent: '#C8D0CC' },
];

export const DEFAULT_DESTINATIONS: QuickDestination[] = [
  { id: 'dest-home', label: 'Ev', query: 'Evim', category: 'home', app: 'google' },
  { id: 'dest-work', label: 'İş', query: 'İş Yeri', category: 'work', app: 'google' },
  { id: 'dest-fuel', label: 'Benzinlik', query: 'En yakın akaryakıt istasyonu', category: 'fuel', app: 'google' },
  { id: 'dest-charge', label: 'Şarj İstasyonu', query: 'Elektrikli araç şarj istasyonu', category: 'charge', app: 'google' },
  { id: 'dest-park', label: 'Otopark', query: 'En yakın otopark', category: 'parking', app: 'google' },
  { id: 'dest-pharm', label: 'Eczane', query: 'Nöbetçi eczane', category: 'pharmacy', app: 'google' },
  { id: 'dest-coffee', label: 'Kahve Molası', query: 'Kahve', category: 'coffee', app: 'waze' },
  { id: 'dest-hosp', label: 'Acil / Hastane', query: 'En yakın hastane acil', category: 'hospital', app: 'google' },
];

export const ACCENT_PRESETS = [
  { name: 'Adaçayı', hex: '#9EB7A0' },
  { name: 'Bakır', hex: '#C08A62' },
  { name: 'Okyanus', hex: '#7FAFC4' },
  { name: 'Amber', hex: '#D8A25E' },
  { name: 'Gül', hex: '#C98A8E' },
] as const;

export const DEFAULT_SETTINGS: TeteSettings = {
  theme: 'dark',
  unit: 'kmh',
  speedAlertEnabled: true,
  speedLimitKmh: 110,
  voiceEnabled: true,
  narratorEnabled: false,
  wakeLockEnabled: true,
  breakIntervalMin: 120,
  simulationEnabled: false,
  volume: 0.75,
  accentHex: '#9EB7A0',
  dialId: 'ruzgar',
  dialOffsetX: 0,
  dialOffsetY: 0,
  menuScale: 100,
  buttonScale: 100,
  carName: 'Aracım',
  carFuel: 'Benzin',
  eqStyle: 'Dengeli',
};

export const TR_CITIES = [
  { name: 'İstanbul', lat: 41.0082, lon: 28.9784 },
  { name: 'Ankara', lat: 39.9334, lon: 32.8597 },
  { name: 'İzmir', lat: 38.4237, lon: 27.1428 },
  { name: 'Bursa', lat: 40.1885, lon: 29.061 },
  { name: 'Antalya', lat: 36.8969, lon: 30.7133 },
  { name: 'Adana', lat: 37.0, lon: 35.3213 },
  { name: 'Trabzon', lat: 41.0027, lon: 39.7168 },
  { name: 'Konya', lat: 37.8746, lon: 32.4932 },
] as const;

export function buildNavigationUrl(dest: QuickDestination): string {
  const encoded = encodeURIComponent(dest.query);
  if (dest.app === 'waze') {
    return `https://waze.com/ul?q=${encoded}&navigate=yes`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encoded}`;
}

export function formatSpeed(speedKmh: number, unit: 'kmh' | 'mph'): number {
  const raw = unit === 'mph' ? speedKmh * 0.621371 : speedKmh;
  return Math.max(0, Math.round(raw));
}

export function unitLabel(unit: 'kmh' | 'mph'): string {
  return unit === 'mph' ? 'mph' : 'km/s';
}

export function headingToTurkish(deg: number | null): string {
  if (deg === null || Number.isNaN(deg)) return '—';
  const dirs = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getGreetingTurkish(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Günaydın';
  if (h >= 12 && h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}
