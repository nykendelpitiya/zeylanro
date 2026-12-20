import 'server-only';
import { cookies } from 'next/headers';
import type { ApiErrorResponse } from '@zeylanro/shared';
import { ApiClientError } from './api-client';

const SERVER_API_BASE_URL =
  (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL)?.replace(/\/$/, '') ||
  'http://localhost:5000/api';

export interface ServerFetchOptions extends RequestInit {
  revalidate?: number | false;
  tags?: string[];
}

/**
 * Server-only fetch wrapper that forwards incoming HttpOnly Cookie headers
 * to the Express backend so SSR/RSC requests authenticate seamlessly.
 */
export async function serverApiFetch<T>(
  endpoint: string,
  options: ServerFetchOptions = {}
): Promise<T> {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');

  const { revalidate, tags, headers: incomingHeaders, ...rest } = options;
  const headers = new Headers(incomingHeaders);

  if (!headers.has('Content-Type') && !(rest.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (cookieHeader) {
    headers.set('Cookie', cookieHeader);
  }

  const nextConfig: NextFetchRequestConfig = {};
  if (revalidate !== undefined) {
    nextConfig.revalidate = revalidate;
  }
  if (tags && tags.length > 0) {
    nextConfig.tags = tags;
  }

  const response = await fetch(`${SERVER_API_BASE_URL}${path}`, {
    ...rest,
    headers,
    ...(Object.keys(nextConfig).length > 0 ? { next: nextConfig } : {}),
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errPayload = payload as ApiErrorResponse | null;
    throw new ApiClientError(
      response.status,
      errPayload?.error?.code ?? 'REQUEST_FAILED',
      errPayload?.error?.message ?? `Server request failed with status ${response.status}`,
      errPayload?.error?.details
    );
  }

  return payload as T;
}
