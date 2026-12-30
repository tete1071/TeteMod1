import { useEffect, useRef, useState } from 'react';
import type { TelemetryData } from '../types/tete';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function useDrivingTelemetry(
  simulationEnabled: boolean,
  onDistanceDelta?: (km: number, currentSpeedKmh: number) => void
): TelemetryData {
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    speedKmh: 0,
    headingDeg: null,
    latitude: null,
    longitude: null,
    altitudeM: null,
    accuracyM: null,
    gpsStatus: 'idle',
    speedHistory: Array(24).fill(0),
  });

  const lastPosRef = useRef<{ lat: number; lon: number; time: number } | null>(null);
  const deltaCbRef = useRef(onDistanceDelta);
  deltaCbRef.current = onDistanceDelta;

  useEffect(() => {
    if (simulationEnabled) {
      let tick = 0;
      let heading = 38;
      let speed = 64;
      setTelemetry((prev) => ({ ...prev, gpsStatus: 'simulated' }));
      const timer = window.setInterval(() => {
        tick += 1;
        speed = Math.max(28, Math.min(126, speed + Math.sin(tick * 0.25) * 6 + (Math.random() - 0.5) * 4));
        heading = (heading + Math.sin(tick * 0.14) * 3.5 + 360) % 360;
        const deltaKm = (speed / 3600) * 1;
        deltaCbRef.current?.(deltaKm, speed);
        setTelemetry((prev) => ({
          speedKmh: speed,
          headingDeg: heading,
          latitude: 41.0082 + Math.sin(tick * 0.03) * 0.012,
          longitude: 28.9784 + Math.cos(tick * 0.03) * 0.012,
          altitudeM: Math.round(42 + Math.sin(tick * 0.08) * 14),
          accuracyM: 5,
          gpsStatus: 'simulated',
          speedHistory: [...prev.speedHistory.slice(1), Math.round(speed)],
        }));
      }, 1000);
      return () => window.clearInterval(timer);
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setTelemetry((prev) => ({ ...prev, gpsStatus: 'unavailable' }));
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const now = pos.timestamp || Date.now();
        const { latitude, longitude, altitude, accuracy, heading, speed } = pos.coords;
        let speedKmh = speed !== null && !Number.isNaN(speed) ? Math.max(0, speed * 3.6) : 0;
        let deltaKm = 0;

        if (lastPosRef.current) {
          const dtSec = (now - lastPosRef.current.time) / 1000;
          const dist = haversineKm(lastPosRef.current.lat, lastPosRef.current.lon, latitude, longitude);
          if (dist > 0.002 && dist < 2 && dtSec > 0.2) {
            deltaKm = dist;
            if (speed === null || Number.isNaN(speed)) {
              speedKmh = Math.min(260, (dist / dtSec) * 3600);
            }
          }
        }
        lastPosRef.current = { lat: latitude, lon: longitude, time: now };
        if (deltaKm > 0 || speedKmh >= 0) {
          deltaCbRef.current?.(deltaKm, speedKmh);
        }

        setTelemetry((prev) => ({
          speedKmh,
          headingDeg: heading !== null && !Number.isNaN(heading) ? heading : prev.headingDeg,
          latitude,
          longitude,
          altitudeM: altitude !== null && !Number.isNaN(altitude) ? Math.round(altitude) : null,
          accuracyM: accuracy ? Math.round(accuracy) : null,
          gpsStatus: 'active',
          speedHistory: [...prev.speedHistory.slice(1), Math.round(speedKmh)],
        }));
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setTelemetry((prev) => ({ ...prev, gpsStatus: 'denied' }));
        } else {
          setTelemetry((prev) => ({ ...prev, gpsStatus: 'unavailable' }));
        }
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      lastPosRef.current = null;
    };
  }, [simulationEnabled]);

  return telemetry;
}
