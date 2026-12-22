import { NextResponse } from 'next/server';

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}

export interface LiveWeatherPayload {
  temperatureC: number | null;
  weatherCode: number | null;
  location: string;
}

const COLOMBO_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=6.9271&longitude=79.8612&current=temperature_2m,weather_code&timezone=Asia%2FColombo';

/**
 * Fetches real-time Colombo, Sri Lanka temperature & weather code from Open-Meteo.
 * Cached on the server for 10 minutes (revalidate: 600) for fast responses.
 */
export async function GET(): Promise<NextResponse<LiveWeatherPayload>> {
  try {
    const response = await fetch(COLOMBO_WEATHER_URL, {
      next: { revalidate: 600 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { temperatureC: null, weatherCode: null, location: 'Colombo, LK' },
        { status: 502 }
      );
    }

    const data = (await response.json()) as OpenMeteoResponse;
    const temperatureC =
      typeof data.current?.temperature_2m === 'number'
        ? data.current.temperature_2m
        : null;
    const weatherCode =
      typeof data.current?.weather_code === 'number'
        ? data.current.weather_code
        : null;

    return NextResponse.json({
      temperatureC,
      weatherCode,
      location: 'Colombo, LK',
    });
  } catch {
    return NextResponse.json(
      { temperatureC: null, weatherCode: null, location: 'Colombo, LK' },
      { status: 502 }
    );
  }
}
