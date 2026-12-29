import { env } from '../../config/env';

export interface ExchangeRatesSnapshot {
  lkrPerUsd: number;
  eurPerUsd: number;
  gbpPerUsd: number;
  source: 'LIVE_API' | 'ENV_FALLBACK';
  updatedAt: string;
}

interface CacheEntry {
  snapshot: ExchangeRatesSnapshot;
  expiresAt: number;
}

let cached: CacheEntry | null = null;

function fallbackSnapshot(): ExchangeRatesSnapshot {
  return {
    lkrPerUsd: env.EXCHANGE_RATE_LKR_PER_USD,
    eurPerUsd: env.EXCHANGE_RATE_EUR_PER_USD,
    gbpPerUsd: env.EXCHANGE_RATE_GBP_PER_USD,
    source: 'ENV_FALLBACK',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Fetches live daily USD -> LKR / EUR / GBP exchange rates from the configured API
 * and caches them in memory for EXCHANGE_RATE_CACHE_TTL_MS (default 6 hours).
 * Automatically falls back to .env values if the external API is unreachable.
 */
export async function getLiveExchangeRates(): Promise<ExchangeRatesSnapshot> {
  const now = Date.now();
  if (cached && now < cached.expiresAt) {
    return cached.snapshot;
  }

  try {
    const res = await fetch(env.EXCHANGE_RATE_API_URL, {
      method: 'GET',
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const body = (await res.json()) as {
      result?: string;
      rates?: Record<string, unknown>;
      time_last_update_utc?: string;
    };

    const lkr = Number(body.rates?.LKR);
    const eur = Number(body.rates?.EUR);
    const gbp = Number(body.rates?.GBP);

    if (
      !Number.isFinite(lkr) ||
      lkr <= 0 ||
      !Number.isFinite(eur) ||
      eur <= 0 ||
      !Number.isFinite(gbp) ||
      gbp <= 0
    ) {
      throw new Error('Exchange rate API returned invalid rate numbers');
    }

    const snapshot: ExchangeRatesSnapshot = {
      lkrPerUsd: Math.round(lkr * 100) / 100,
      eurPerUsd: Math.round(eur * 10000) / 10000,
      gbpPerUsd: Math.round(gbp * 10000) / 10000,
      source: 'LIVE_API',
      updatedAt: body.time_last_update_utc
        ? new Date(body.time_last_update_utc).toISOString()
        : new Date().toISOString(),
    };

    cached = {
      snapshot,
      expiresAt: now + env.EXCHANGE_RATE_CACHE_TTL_MS,
    };

    return snapshot;
  } catch (err) {
    console.warn(
      '[ExchangeRates] Live rate fetch failed, using .env fallback rates:',
      err instanceof Error ? err.message : err
    );
    const fallback = fallbackSnapshot();
    // Short 5-minute retry window on failure so live rates recover quickly once back online
    cached = {
      snapshot: fallback,
      expiresAt: now + 300_000,
    };
    return fallback;
  }
}
