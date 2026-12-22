'use client';

import { useEffect, useState } from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Sun,
} from '@/components/icons';

interface TimeSnapshot {
  timeDigits: string;
  period: string;
  dayMonth: string;
  shortYear: string;
}

interface WeatherState {
  temperatureC: number | null;
  weatherCode: number | null;
}

function getSriLankaSnapshot(now: Date): TimeSnapshot {
  const timeParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const hour = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = timeParts.find((p) => p.type === 'second')?.value ?? '00';
  const period = (timeParts.find((p) => p.type === 'dayPeriod')?.value ?? 'AM').toUpperCase();

  const dateParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  }).formatToParts(now);

  const day = dateParts.find((p) => p.type === 'day')?.value ?? '01';
  const month = (dateParts.find((p) => p.type === 'month')?.value ?? 'JAN').toUpperCase();
  const shortYear = dateParts.find((p) => p.type === 'year')?.value ?? '26';

  return {
    timeDigits: `${hour}:${minute}:${second}`,
    period,
    dayMonth: `${day} ${month}`,
    shortYear,
  };
}

function WeatherGlyph({ code }: { code: number | null }) {
  const cls = 'size-4 sm:size-[18px] stroke-[1.6] text-[#e8a848] shrink-0';
  if (code === null) return <Cloud className={cls} />;
  if (code === 0) return <Sun className={cls} />;
  if (code <= 2) return <CloudSun className={cls} />;
  if (code === 3) return <Cloud className={cls} />;
  if (code === 45 || code === 48) return <CloudFog className={cls} />;
  if (code >= 95) return <CloudLightning className={cls} />;
  if (code >= 51) return <CloudRain className={cls} />;
  return <Cloud className={cls} />;
}

/**
 * Minimal real-time Sri Lanka telemetry strip (Time · Date · Live Temperature)
 * positioned cleanly at the bottom-left of the hero section.
 */
export function HeroLiveStatus() {
  const [snapshot, setSnapshot] = useState<TimeSnapshot | null>(null);
  const [weather, setWeather] = useState<WeatherState>({
    temperatureC: null,
    weatherCode: null,
  });

  // Live Sri Lanka (Asia/Colombo) clock ticking every second
  useEffect(() => {
    const tick = () => setSnapshot(getSriLankaSnapshot(new Date()));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch real-time Colombo temperature from cached Next.js route (/api/weather)
  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const res = await fetch('/api/weather');
        if (!res.ok) return;
        const data = (await res.json()) as WeatherState;
        if (!cancelled) {
          setWeather({
            temperatureC: data.temperatureC,
            weatherCode: data.weatherCode,
          });
        }
      } catch {
        // Keep silent if offline
      }
    }

    void loadWeather();
    const refresh = setInterval(() => void loadWeather(), 10 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(refresh);
    };
  }, []);

  if (!snapshot) return null;

  return (
    <div
      aria-label="Live Sri Lanka time, date, and temperature"
      className="pointer-events-auto absolute bottom-3 left-3 z-30 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-none border border-white/15 bg-black/45 px-3.5 py-2 text-white backdrop-blur-md sm:bottom-5 sm:left-6 sm:gap-x-6 sm:px-5 sm:py-2.5"
    >
      {/* Live Time */}
      <div className="flex items-start gap-1 leading-none">
        <span className="font-sans text-sm font-light tracking-wider tabular-nums text-white sm:text-lg">
          {snapshot.timeDigits}
        </span>
        <span className="text-[9px] font-medium tracking-wide text-[#e8a848] sm:text-[11px]">
          {snapshot.period}
        </span>
      </div>

      <span aria-hidden="true" className="h-3.5 w-px bg-white/20" />

      {/* Live Date */}
      <div className="flex items-start gap-1 leading-none">
        <span className="font-sans text-sm font-light tracking-wider text-white sm:text-lg">
          {snapshot.dayMonth}
        </span>
        <span className="text-[9px] font-medium tracking-wide text-[#e8a848] sm:text-[11px]">
          {snapshot.shortYear}
        </span>
      </div>

      {/* Live Colombo Temperature (only displayed once real data arrives) */}
      {weather.temperatureC !== null && (
        <>
          <span aria-hidden="true" className="h-3.5 w-px bg-white/20" />
          <div className="flex items-center gap-1.5 leading-none">
            <span className="font-sans text-sm font-light tracking-wider tabular-nums text-white sm:text-lg">
              {weather.temperatureC.toFixed(1)}°C
            </span>
            <WeatherGlyph code={weather.weatherCode} />
          </div>
        </>
      )}
    </div>
  );
}
