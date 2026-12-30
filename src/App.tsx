import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { DialsView } from './components/DialsView';
import { DockNav } from './components/DockNav';
import { HomeView } from './components/HomeView';
import { LiveTvView } from './components/LiveTvView';
import { MusicView } from './components/MusicView';
import { RadioView } from './components/RadioView';
import { SettingsView } from './components/SettingsView';
import { TripView } from './components/TripView';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import {
  AMBIENT_TRACKS,
  DEFAULT_DESTINATIONS,
  DEFAULT_RADIO_STATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_TV_CHANNELS,
  DIAL_THEMES,
} from './data/defaults';
import { useDrivingTelemetry } from './hooks/useDrivingTelemetry';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { useWakeLock } from './hooks/useWakeLock';
import { audioEngine } from './lib/audioEngine';
import { speakTurkish } from './lib/speech';
import { loadJson, saveJson } from './lib/storage';
import type {
  MusicTrack,
  NowPlayingState,
  ParkedCar,
  PassengerQueueItem,
  PodcastItem,
  QuickDestination,
  RadioStation,
  TeteSettings,
  TripRecord,
  TvChannel,
  ViewId,
} from './types/tete';

const KEYS = {
  settings: 'tete_v2_settings',
  tvChannels: 'tete_v2_tv_channels',
  tvFavs: 'tete_v2_tv_favs',
  radioFavs: 'tete_v2_radio_favs',
  savedTracks: 'tete_v2_saved_tracks',
  djQueue: 'tete_v2_dj_queue',
  destinations: 'tete_v2_destinations',
  trips: 'tete_v2_trips',
  parked: 'tete_v2_parked',
} as const;

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>(() => {
    const param = new URLSearchParams(window.location.search).get('view') as ViewId | null;
    const valid: ViewId[] = ['home', 'tv', 'music', 'radio', 'dials', 'trip', 'settings'];
    return param && valid.includes(param) ? param : 'home';
  });
  const [musicInitialTab, setMusicInitialTab] = useState<string | undefined>(undefined);
  const [settings, setSettings] = useState<TeteSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<TeteSettings>>(KEYS.settings, {}),
  }));
  const [tvChannels, setTvChannels] = useState<TvChannel[]>(() =>
    loadJson<TvChannel[]>(KEYS.tvChannels, DEFAULT_TV_CHANNELS)
  );
  const [tvFavs, setTvFavs] = useState<string[]>(() =>
    loadJson<string[]>(KEYS.tvFavs, ['trt-1', 'trt-haber'])
  );
  const [radioFavs, setRadioFavs] = useState<string[]>(() =>
    loadJson<string[]>(KEYS.radioFavs, ['trt-fm'])
  );
  const [savedTracks, setSavedTracks] = useState<MusicTrack[]>(() =>
    loadJson<MusicTrack[]>(KEYS.savedTracks, [])
  );
  const [localTracks, setLocalTracks] = useState<MusicTrack[]>([]);
  const [djQueue, setDjQueue] = useState<PassengerQueueItem[]>(() =>
    loadJson<PassengerQueueItem[]>(KEYS.djQueue, [])
  );
  const [destinations, setDestinations] = useState<QuickDestination[]>(() =>
    loadJson<QuickDestination[]>(KEYS.destinations, DEFAULT_DESTINATIONS)
  );
  const [trips, setTrips] = useState<TripRecord[]>(() =>
    loadJson<TripRecord[]>(KEYS.trips, [])
  );
  const [parkedCar, setParkedCar] = useState<ParkedCar | null>(() =>
    loadJson<ParkedCar | null>(KEYS.parked, null)
  );

  const [activeTvChannel, setActiveTvChannel] = useState<TvChannel | null>(DEFAULT_TV_CHANNELS[0]);
  const [activeRadioQueue, setActiveRadioQueue] = useState<RadioStation[]>(DEFAULT_RADIO_STATIONS);
  const [activeMusicQueue, setActiveMusicQueue] = useState<MusicTrack[]>(AMBIENT_TRACKS);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);

  const [nowPlaying, setNowPlaying] = useState<NowPlayingState>({
    source: 'radio',
    title: DEFAULT_RADIO_STATIONS[6].name,
    subtitle: 'SomaFM · Hazır',
    durationSec: 0,
    currentTimeSec: 0,
    isPlaying: false,
    isLive: true,
    id: DEFAULT_RADIO_STATIONS[6].id,
  });

  // Trip state
  const [tripRunning, setTripRunning] = useState(false);
  const [tripElapsedSec, setTripElapsedSec] = useState(0);
  const [tripDistanceKm, setTripDistanceKm] = useState(0);
  const [tripMaxSpeedKmh, setTripMaxSpeedKmh] = useState(0);
  const [tripStartedAt, setTripStartedAt] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastRef.current) window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const isOnline = useOnlineStatus();
  const wakeLockActive = useWakeLock(settings.wakeLockEnabled);

  useEffect(() => saveJson(KEYS.settings, settings), [settings]);
  useEffect(() => saveJson(KEYS.tvChannels, tvChannels), [tvChannels]);
  useEffect(() => saveJson(KEYS.tvFavs, tvFavs), [tvFavs]);
  useEffect(() => saveJson(KEYS.radioFavs, radioFavs), [radioFavs]);
  useEffect(() => saveJson(KEYS.savedTracks, savedTracks), [savedTracks]);
  useEffect(() => saveJson(KEYS.djQueue, djQueue), [djQueue]);
  useEffect(() => saveJson(KEYS.destinations, destinations), [destinations]);
  useEffect(() => saveJson(KEYS.trips, trips), [trips]);
  useEffect(() => saveJson(KEYS.parked, parkedCar), [parkedCar]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.style.setProperty('--tete-accent', settings.accentHex);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#090A0A');
  }, [settings.accentHex]);

  useEffect(() => {
    audioEngine.onTimeUpdate((cur, dur) => {
      setNowPlaying((prev) =>
        prev.source === 'music' ? { ...prev, currentTimeSec: cur, durationSec: dur || prev.durationSec } : prev
      );
    });
    audioEngine.onEnded(() => {
      setNowPlaying((prev) => ({ ...prev, isPlaying: false, currentTimeSec: 0 }));
    });
    return () => {
      audioEngine.onTimeUpdate(null);
      audioEngine.onEnded(null);
      audioEngine.stopAll();
    };
  }, []);

  useEffect(() => {
    audioEngine.setVolume(isMuted ? 0 : settings.volume);
  }, [settings.volume, isMuted]);

  const handleTelemetryDelta = useCallback(
    (deltaKm: number, currentSpeedKmh: number) => {
      if (tripRunning) {
        if (deltaKm > 0) setTripDistanceKm((d) => d + deltaKm);
        setTripMaxSpeedKmh((m) => (currentSpeedKmh > m ? currentSpeedKmh : m));
      }
    },
    [tripRunning]
  );

  const telemetry = useDrivingTelemetry(settings.simulationEnabled, handleTelemetryDelta);

  useEffect(() => {
    if (!tripRunning) return;
    const id = window.setInterval(() => setTripElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [tripRunning]);

  const updateSettings = useCallback((patch: Partial<TeteSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      showToast('Tam ekran bu tarayıcıda desteklenmiyor.');
    }
  }, [showToast]);

  const playRadioStation = useCallback(
    async (station: RadioStation, list?: RadioStation[]) => {
      if (list) setActiveRadioQueue(list);
      setNowPlaying({
        source: 'radio',
        title: station.name,
        subtitle: `${station.country} · ${station.genre}`,
        artworkUrl: station.logoUrl,
        durationSec: 0,
        currentTimeSec: 0,
        isPlaying: true,
        isLive: true,
        id: station.id,
      });
      try {
        await audioEngine.playStream(station.url, isMuted ? 0 : settings.volume);
      } catch {
        setNowPlaying((prev) => ({ ...prev, isPlaying: false }));
        showToast(`${station.name} yayını açılamadı.`);
      }
    },
    [isMuted, settings.volume, showToast]
  );

  const playMusicTrack = useCallback(
    async (track: MusicTrack, list?: MusicTrack[]) => {
      if (list) setActiveMusicQueue(list);
      if (track.soundscapeId) {
        audioEngine.playSoundscape(track.soundscapeId, isMuted ? 0 : settings.volume);
        setNowPlaying({
          source: 'ambient',
          title: track.title,
          subtitle: track.artist,
          durationSec: 0,
          currentTimeSec: 0,
          isPlaying: true,
          isLive: false,
          id: track.id,
        });
        return;
      }
      if (!track.previewUrl) return;
      setNowPlaying({
        source: 'music',
        title: track.title,
        subtitle: track.artist,
        artworkUrl: track.artworkUrl,
        durationSec: track.durationSec || 30,
        currentTimeSec: 0,
        isPlaying: true,
        isLive: false,
        id: track.id,
      });
      try {
        await audioEngine.playStream(track.previewUrl, isMuted ? 0 : settings.volume);
      } catch {
        setNowPlaying((prev) => ({ ...prev, isPlaying: false }));
        showToast('Şarkı oynatılamadı.');
      }
    },
    [isMuted, settings.volume, showToast]
  );

  const handleAddLocalFiles = useCallback(
    (files: FileList) => {
      const added: MusicTrack[] = Array.from(files).map((f, idx) => ({
        id: `local-${Date.now()}-${idx}`,
        title: f.name.replace(/\.[^.]+$/, ''),
        artist: 'Telefonum · Yerel dosya',
        genre: 'Yerel',
        durationSec: 0,
        previewUrl: URL.createObjectURL(f),
        isLocal: true,
      }));
      setLocalTracks((prev) => [...added, ...prev]);
      showToast(`${added.length} yerel şarkı eklendi`);
      if (added[0]) void playMusicTrack(added[0], [...added, ...localTracks]);
    },
    [localTracks, playMusicTrack, showToast]
  );

  const handleSelectPodcast = useCallback(
    (pod: PodcastItem) => {
      setNowPlaying({
        source: 'podcast',
        title: pod.title,
        subtitle: `${pod.author} · Podcast`,
        artworkUrl: pod.artworkUrl,
        durationSec: 0,
        currentTimeSec: 0,
        isPlaying: false,
        isLive: false,
        id: pod.id,
      });
      showToast(`${pod.title} seçildi`);
      if (pod.feedUrl) {
        const a = document.createElement('a');
        a.href = pod.feedUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.click();
      }
    },
    [showToast]
  );

  const handleTogglePlay = useCallback(() => {
    if (nowPlaying.source === 'tv') {
      setActiveView('tv');
      return;
    }
    if (nowPlaying.isPlaying) {
      audioEngine.stopAll();
      setNowPlaying((p) => ({ ...p, isPlaying: false }));
      return;
    }
    if (nowPlaying.source === 'radio') {
      const found =
        activeRadioQueue.find((r) => r.id === nowPlaying.id) || DEFAULT_RADIO_STATIONS[6];
      void playRadioStation(found);
    } else if (nowPlaying.source === 'music' || nowPlaying.source === 'ambient') {
      const found = activeMusicQueue.find((m) => m.id === nowPlaying.id) || AMBIENT_TRACKS[0];
      void playMusicTrack(found);
    } else {
      void playRadioStation(DEFAULT_RADIO_STATIONS[6]);
    }
  }, [nowPlaying, activeRadioQueue, activeMusicQueue, playRadioStation, playMusicTrack]);

  const handleStepMedia = useCallback(
    (delta: number) => {
      if (nowPlaying.source === 'music' || nowPlaying.source === 'ambient') {
        const list = activeMusicQueue.length > 0 ? activeMusicQueue : AMBIENT_TRACKS;
        const idx = list.findIndex((t) => t.id === nowPlaying.id);
        const next = list[(idx + delta + list.length) % list.length];
        void playMusicTrack(next);
        return;
      }
      const list = activeRadioQueue.length > 0 ? activeRadioQueue : DEFAULT_RADIO_STATIONS;
      const idx = list.findIndex((r) => r.id === nowPlaying.id);
      const next = list[(idx + delta + list.length) % list.length];
      void playRadioStation(next);
    },
    [nowPlaying, activeMusicQueue, activeRadioQueue, playMusicTrack, playRadioStation]
  );

  const handleSelectTvChannel = useCallback((ch: TvChannel) => {
    audioEngine.stopAll();
    setActiveTvChannel(ch);
    setNowPlaying({
      source: 'tv',
      title: ch.name,
      subtitle: `${ch.category} · Canlı TV`,
      artworkUrl: ch.logoUrl,
      durationSec: 0,
      currentTimeSec: 0,
      isPlaying: true,
      isLive: true,
      id: ch.id,
    });
  }, []);

  const handleSaveParkedCar = useCallback(() => {
    const lat = telemetry.latitude ?? 41.0082;
    const lng = telemetry.longitude ?? 28.9784;
    setParkedCar({ lat, lng, savedAt: Date.now() });
    showToast(telemetry.gpsStatus === 'active' ? 'Park konumu kaydedildi' : 'Örnek konum kaydedildi');
  }, [telemetry, showToast]);

  const handleVoiceCommand = useCallback(
    (raw: string): string => {
      const cmd = raw.toLowerCase();
      let reply = 'Komut anlaşıldı.';
      if (cmd.includes('trt haber')) {
        const ch = tvChannels.find((c) => c.id === 'trt-haber') || tvChannels[0];
        if (ch) {
          handleSelectTvChannel(ch);
          setActiveView('tv');
          reply = `${ch.name} canlı yayını açılıyor.`;
        }
      } else if (cmd.includes('tv') || cmd.includes('televizyon')) {
        setActiveView('tv');
        reply = 'Canlı TV ekranı açıldı.';
      } else if (cmd.includes('radyo')) {
        setActiveView('radio');
        reply = 'Radyo ekranı açıldı.';
      } else if (cmd.includes('müzik') || cmd.includes('şarkı')) {
        setMusicInitialTab(undefined);
        setActiveView('music');
        reply = 'Müzik ekranı açıldı.';
      } else if (cmd.includes('kadran') || cmd.includes('hız')) {
        setActiveView('dials');
        reply = 'Kadranlar gösteriliyor.';
      } else if (cmd.includes('hava') || cmd.includes('yolculuk')) {
        setActiveView('trip');
        reply = 'Yolculuk ekranı açıldı.';
      } else if (cmd.includes('simülasyon')) {
        updateSettings({ simulationEnabled: !settings.simulationEnabled });
        setActiveView('dials');
        reply = settings.simulationEnabled ? 'Simülasyon durduruldu.' : 'Demo sürüş simülasyonu başlatıldı.';
      } else if (cmd.includes('arabamı kaydet') || cmd.includes('park')) {
        handleSaveParkedCar();
        reply = 'Aracınızın park konumu kaydedildi.';
      } else {
        reply = 'Canlı TV, Radyo, Müzik, Kadranlar veya Hava durumu diyebilirsiniz.';
      }
      speakTurkish(reply, settings.voiceEnabled);
      return reply;
    },
    [tvChannels, handleSelectTvChannel, updateSettings, settings.simulationEnabled, settings.voiceEnabled, handleSaveParkedCar]
  );

  const handleExportBackup = useCallback(() => {
    const payload = {
      settings,
      tvChannels,
      tvFavs,
      radioFavs,
      savedTracks,
      djQueue,
      destinations,
      trips,
      parkedCar,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tete-mod-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Yedek dosyası indirildi');
  }, [settings, tvChannels, tvFavs, radioFavs, savedTracks, djQueue, destinations, trips, parkedCar, showToast]);

  const handleImportBackup = useCallback(
    (jsonText: string) => {
      try {
        const data = JSON.parse(jsonText);
        if (data.settings) setSettings((s) => ({ ...s, ...data.settings }));
        if (Array.isArray(data.tvChannels)) setTvChannels(data.tvChannels);
        if (Array.isArray(data.tvFavs)) setTvFavs(data.tvFavs);
        if (Array.isArray(data.radioFavs)) setRadioFavs(data.radioFavs);
        if (Array.isArray(data.savedTracks)) setSavedTracks(data.savedTracks);
        if (Array.isArray(data.djQueue)) setDjQueue(data.djQueue);
        if (Array.isArray(data.destinations)) setDestinations(data.destinations);
        if (Array.isArray(data.trips)) setTrips(data.trips);
        if (data.parkedCar) setParkedCar(data.parkedCar);
        showToast('Yedek başarıyla geri yüklendi');
      } catch {
        showToast('Yedek dosyası okunamadı');
      }
    },
    [showToast]
  );

  const activeDialName = useMemo(
    () => DIAL_THEMES.find((d) => d.id === settings.dialId)?.name || 'Kokpit',
    [settings.dialId]
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden flex bg-[#090A0A] text-white">
      <DockNav
        activeView={activeView}
        onSelectView={(v) => {
          if (v === 'music') setMusicInitialTab(undefined);
          setActiveView(v);
        }}
        onOpenVoice={() => setVoiceOpen(true)}
        accentHex={settings.accentHex}
        isOnline={isOnline}
        gpsStatus={telemetry.gpsStatus}
        menuScale={settings.menuScale}
      />

      <main className="flex-1 min-w-0 h-full px-3.5 pt-3.5 pb-[84px] md:p-5 overflow-hidden">
        {activeView === 'home' && (
          <HomeView
            nowPlaying={nowPlaying}
            accentHex={settings.accentHex}
            isMuted={isMuted}
            onTogglePlay={handleTogglePlay}
            onPrev={() => handleStepMedia(-1)}
            onNext={() => handleStepMedia(1)}
            onToggleMute={() => setIsMuted((m) => !m)}
            onNavigate={(view, openLocal) => {
              setMusicInitialTab(openLocal ? 'Telefonum' : undefined);
              setActiveView(view);
            }}
            onToggleFullscreen={() => void handleToggleFullscreen()}
          />
        )}

        {activeView === 'tv' && (
          <LiveTvView
            channels={tvChannels}
            activeChannel={activeTvChannel}
            favorites={tvFavs}
            accentHex={settings.accentHex}
            volume={settings.volume}
            isMuted={isMuted}
            onSelectChannel={handleSelectTvChannel}
            onToggleFavorite={(id) =>
              setTvFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
            }
            onToggleMute={() => setIsMuted((m) => !m)}
            onChangeVolume={(val) => {
              setIsMuted(false);
              updateSettings({ volume: val });
            }}
            onImportChannels={(incoming, message) => {
              setTvChannels((prev) => {
                const existingUrls = new Set(prev.map((c) => c.url));
                const fresh = incoming.filter((c) => !existingUrls.has(c.url));
                return [...prev, ...fresh];
              });
              showToast(message);
            }}
            onDeleteChannel={(id) => {
              setTvChannels((prev) => prev.filter((c) => c.id !== id));
              if (activeTvChannel?.id === id) setActiveTvChannel(null);
            }}
          />
        )}

        {activeView === 'music' && (
          <MusicView
            nowPlaying={nowPlaying}
            accentHex={settings.accentHex}
            isMuted={isMuted}
            savedTracks={savedTracks}
            localTracks={localTracks}
            initialTab={musicInitialTab}
            onPlayTrack={(t, list) => void playMusicTrack(t, list)}
            onToggleSaveTrack={(track) => {
              setSavedTracks((prev) => {
                const exists = prev.some((x) => x.id === track.id);
                if (exists) {
                  showToast('Kayıtlılardan çıkarıldı');
                  return prev.filter((x) => x.id !== track.id);
                }
                showToast('Şarkı Telefonum listesine eklendi');
                return [track, ...prev];
              });
            }}
            onAddLocalFiles={handleAddLocalFiles}
            onTogglePlay={handleTogglePlay}
            onPrev={() => handleStepMedia(-1)}
            onNext={() => handleStepMedia(1)}
            onToggleMute={() => setIsMuted((m) => !m)}
            onSeek={(sec) => {
              audioEngine.seekTo(sec);
              setNowPlaying((p) => ({ ...p, currentTimeSec: sec }));
            }}
          />
        )}

        {activeView === 'radio' && (
          <RadioView
            stations={DEFAULT_RADIO_STATIONS}
            favorites={radioFavs}
            nowPlaying={nowPlaying}
            accentHex={settings.accentHex}
            isMuted={isMuted}
            onSelectStation={(st, list) => void playRadioStation(st, list)}
            onSelectPodcast={handleSelectPodcast}
            onToggleFavorite={(id) =>
              setRadioFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
            }
            onTogglePlay={handleTogglePlay}
            onPrev={() => handleStepMedia(-1)}
            onNext={() => handleStepMedia(1)}
            onToggleMute={() => setIsMuted((m) => !m)}
          />
        )}

        {activeView === 'dials' && (
          <DialsView
            dialId={settings.dialId}
            dialOffsetX={settings.dialOffsetX}
            dialOffsetY={settings.dialOffsetY}
            telemetry={telemetry}
            unit={settings.unit}
            speedLimitKmh={settings.speedLimitKmh}
            accentHex={settings.accentHex}
            tripElapsedSec={tripElapsedSec}
            tripDistanceKm={tripDistanceKm}
            simulationEnabled={settings.simulationEnabled}
            onSelectDial={(id) => {
              updateSettings({ dialId: id });
              const found = DIAL_THEMES.find((d) => d.id === id);
              if (found) showToast(`${found.name} kadranı seçildi`);
            }}
            onChangeOffset={(x, y) => updateSettings({ dialOffsetX: x, dialOffsetY: y })}
            onToggleSimulation={() =>
              updateSettings({ simulationEnabled: !settings.simulationEnabled })
            }
            onChangeLimit={(val) => updateSettings({ speedLimitKmh: val })}
          />
        )}

        {activeView === 'trip' && (
          <TripView
            accentHex={settings.accentHex}
            unit={settings.unit}
            telemetry={telemetry}
            tripRunning={tripRunning}
            tripElapsedSec={tripElapsedSec}
            tripDistanceKm={tripDistanceKm}
            tripMaxSpeedKmh={tripMaxSpeedKmh}
            history={trips}
            destinations={destinations}
            parkedCar={parkedCar}
            djQueue={djQueue}
            onAddDjItem={(title, addedBy) => {
              setDjQueue((prev) => [
                ...prev,
                { id: `dj-${Date.now()}`, title, addedBy, addedAt: Date.now() },
              ]);
              showToast(`${title} sıraya eklendi`);
            }}
            onRemoveDjItem={(id) => setDjQueue((prev) => prev.filter((x) => x.id !== id))}
            onToggleTrip={() => {
              setTripRunning((r) => {
                if (!r && tripStartedAt === null) setTripStartedAt(Date.now());
                return !r;
              });
            }}
            onSaveTrip={() => {
              if (tripElapsedSec < 5) return;
              const rec: TripRecord = {
                id: `trip-${Date.now()}`,
                startedAt: tripStartedAt || Date.now() - tripElapsedSec * 1000,
                endedAt: Date.now(),
                durationSec: tripElapsedSec,
                distanceKm: tripDistanceKm,
                avgSpeedKmh: (tripDistanceKm / tripElapsedSec) * 3600,
                maxSpeedKmh: tripMaxSpeedKmh,
                dialName: activeDialName,
              };
              setTrips((prev) => [rec, ...prev]);
              setTripRunning(false);
              setTripElapsedSec(0);
              setTripDistanceKm(0);
              setTripMaxSpeedKmh(0);
              setTripStartedAt(null);
              showToast('Yolculuk kaydedildi');
            }}
            onResetTrip={() => {
              setTripRunning(false);
              setTripElapsedSec(0);
              setTripDistanceKm(0);
              setTripMaxSpeedKmh(0);
              setTripStartedAt(null);
            }}
            onDeleteTrip={(id) => setTrips((prev) => prev.filter((t) => t.id !== id))}
            onAddDestination={(d) => {
              setDestinations((prev) => [...prev, d]);
              showToast(`${d.label} eklendi`);
            }}
            onDeleteDestination={(id) =>
              setDestinations((prev) => prev.filter((d) => d.id !== id))
            }
            onSaveParkedCar={handleSaveParkedCar}
            onClearParkedCar={() => {
              setParkedCar(null);
              showToast('Park konumu temizlendi');
            }}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            nowPlaying={nowPlaying}
            telemetry={telemetry}
            tripCount={trips.length}
            wakeLockActive={wakeLockActive}
            onUpdateSettings={updateSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onOpenVoice={() => setVoiceOpen(true)}
          />
        )}
      </main>

      <VoiceAssistantModal
        open={voiceOpen}
        accentHex={settings.accentHex}
        onClose={() => setVoiceOpen(false)}
        onCommand={handleVoiceCommand}
      />

      {!isOnline && (
        <div className="fixed top-3 right-3 z-50 flex items-center gap-1.5 rounded-full bg-amber-600/95 text-white px-3 py-1.5 text-xs font-medium shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Çevrimdışı</span>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#1C201E] border border-white/[0.12] text-white px-4 py-2 text-xs sm:text-sm font-medium shadow-2xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
