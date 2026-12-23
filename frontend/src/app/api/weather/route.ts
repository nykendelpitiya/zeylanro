import { NextResponse } from 'next/server';
import { z } from 'zod';

const openMeteoResponseSchema = z.object({
  current: z
    .object({
      temperature_2m: z.number().optional(),
      weather_code: z.number().optional(),
    })
    .optional(),
});

export interface LiveWeatherPayload {
  temperatureC: number | null;
  weatherCode: number | null;
  location: string;
}

const COLOMBO_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=6.9271&longitude=79.8612&current=temperature_2m,weather_code&timezone=Asia%2FColombo';

/**
 * Fetches real-time Colombo, Sri Lanka temperature & weather code from Open-Meteo.
 * Validates the external API payload at runtime with Zod and caches for 10 minutes.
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

    const raw: unknown = await response.json();
    const parsed = openMeteoResponseSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { temperatureC: null, weatherCode: null, location: 'Colombo, LK' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      temperatureC: parsed.data.current?.temperature_2m ?? null,
      weatherCode: parsed.data.current?.weather_code ?? null,
      location: 'Colombo, LK',
    });
  } catch {
    return NextResponse.json(
      { temperatureC: null, weatherCode: null, location: 'Colombo, LK' },
      { status: 502 }
    );
  }
}
