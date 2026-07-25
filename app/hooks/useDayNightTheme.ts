/**
 * useDayNightTheme — wired in via contexts/ThemeContext.tsx.
 *
 * Returns 'light' or 'dark' based on the user's actual location's
 * sunrise/sunset time (not just a fixed clock cutoff like 6pm/6am).
 * Requests location permission on mount; falls back to a default
 * coordinate if permission is denied, unavailable, or slow to respond.
 */
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
// suncalc is a plain CommonJS module (module.exports = {...}), and a default
// ESM import of it resolves to `undefined` under Metro's interop — using
// require() directly sidesteps that entirely and is the reliable fix.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const SunCalc = require('suncalc');

export type ThemeMode = 'light' | 'dark';

const FALLBACK_COORDS = {
  // Reasonable default (roughly continental US) used only if location
  // permission is denied or unavailable — swap for the pilot campus's
  // actual coordinates once that's decided.
  latitude: 39.8283,
  longitude: -98.5795,
};

// getCurrentPositionAsync can hang indefinitely on some devices/simulators
// if location services are slow or unavailable — this races it against a
// timeout so the theme never gets stuck waiting forever.
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function useDayNightTheme(): ThemeMode {
  const [theme, setTheme] = useState<ThemeMode>('light');

  useEffect(() => {
    let cancelled = false;

    async function computeTheme() {
      let coords = FALLBACK_COORDS;

      try {
        const { status } = await withTimeout(
          Location.requestForegroundPermissionsAsync(),
          5000
        );
        if (status === 'granted') {
          const position = await withTimeout(
            Location.getCurrentPositionAsync({}),
            5000
          );
          coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
        } else {
          console.log('[useDayNightTheme] location permission not granted, using fallback coords');
        }
      } catch (err) {
        console.log('[useDayNightTheme] location unavailable, using fallback coords:', err);
      }

      try {
        const now = new Date();
        const getTimes = SunCalc.getTimes ?? SunCalc.default?.getTimes;
        if (!getTimes) {
          throw new Error('suncalc module did not resolve to an object with getTimes');
        }
        const times = getTimes(now, coords.latitude, coords.longitude);
        const isDaytime = now >= times.sunrise && now < times.sunset;

        console.log(
          `[useDayNightTheme] now=${now.toISOString()} sunrise=${times.sunrise.toISOString()} sunset=${times.sunset.toISOString()} -> ${isDaytime ? 'light' : 'dark'}`
        );

        if (!cancelled) {
          setTheme(isDaytime ? 'light' : 'dark');
        }
      } catch (err) {
        console.log('[useDayNightTheme] sun calculation failed, keeping current theme:', err);
      }
    }

    computeTheme();
    // Re-check every 15 minutes in case sunrise/sunset boundary is crossed
    // while the app stays open.
    const interval = setInterval(computeTheme, 15 * 60 * 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return theme;
}
