export type ViewId = 'home' | 'tv' | 'music' | 'radio' | 'dials' | 'trip' | 'settings';

export type ThemePreference = 'dark' | 'light' | 'auto';
export type SpeedUnit = 'kmh' | 'mph';
export type SoundscapeId = 'none' | 'rain' | 'highway' | 'cabin' | 'focus' | 'breeze';

export type DialStyleId =
  | 'gokyuzu'
  | 'ruzgar'
  | 'motor'
  | 'aurora'
  | 'yorunge'
  | 'kure'
  | 'tunel'
  | 'somine'
  | 'mercek'
  | 'kokpit';

export type TvCategory =
  | 'Tümü'
  | 'Favoriler'
  | 'Ulusal'
  | 'Haber'
  | 'Spor'
  | 'Belgesel'
  | 'Müzik'
  | 'Çocuk'
  | 'Özel';

export interface TvChannel {
  id: string;
  name: string;
  shortName: string;
  category: Exclude<TvCategory, 'Tümü' | 'Favoriler'>;
  url: string;
  backupUrl?: string;
  logoUrl?: string;
  description?: string;
  isCustom?: boolean;
}

export interface RadioStation {
  id: string;
  name: string;
  genre: string;
  country: string;
  url: string;
  logoUrl?: string;
  isPodcast?: boolean;
}

export interface PodcastItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  artworkUrl?: string;
  feedUrl?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  genre: string;
  durationSec: number;
  previewUrl?: string;
  artworkUrl?: string;
  soundscapeId?: SoundscapeId;
  isLocal?: boolean;
}

export interface PassengerQueueItem {
  id: string;
  title: string;
  addedBy: string;
  addedAt: number;
}

export interface NowPlayingState {
  source: 'tv' | 'radio' | 'music' | 'ambient' | 'podcast' | 'none';
  title: string;
  subtitle: string;
  artworkUrl?: string;
  durationSec: number;
  currentTimeSec: number;
  isPlaying: boolean;
  isLive: boolean;
  id?: string;
}

export interface QuickDestination {
  id: string;
  label: string;
  query: string;
  category:
    | 'home'
    | 'work'
    | 'fuel'
    | 'charge'
    | 'parking'
    | 'pharmacy'
    | 'coffee'
    | 'hospital'
    | 'favorite';
  app: 'google' | 'waze';
}

export interface ParkedCar {
  lat: number;
  lng: number;
  savedAt: number;
  note?: string;
}

export interface TripRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  distanceKm: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  dialName: string;
}

export interface TeteSettings {
  theme: ThemePreference;
  unit: SpeedUnit;
  speedAlertEnabled: boolean;
  speedLimitKmh: number;
  voiceEnabled: boolean;
  narratorEnabled: boolean;
  wakeLockEnabled: boolean;
  breakIntervalMin: number;
  simulationEnabled: boolean;
  volume: number;
  accentHex: string;
  dialId: DialStyleId;
  dialOffsetX: number; // -35..35 percent
  dialOffsetY: number; // -25..25 percent
  menuScale: number; // 85..120
  buttonScale: number; // 85..125
  carName: string;
  carFuel: 'Benzin' | 'Dizel' | 'Hibrit' | 'Elektrik' | 'LPG';
  eqStyle: 'Dengeli' | 'Sıcak' | 'Dinamik';
}

export interface TelemetryData {
  speedKmh: number;
  headingDeg: number | null;
  latitude: number | null;
  longitude: number | null;
  altitudeM: number | null;
  accuracyM: number | null;
  gpsStatus: 'idle' | 'active' | 'denied' | 'unavailable' | 'simulated';
  speedHistory: number[];
}
