import 'server-only';
import type {
  ApiSuccessResponse,
  DestinationDetailDto,
  DestinationDto,
  PaginatedResponse,
  PaginationMeta,
  TourPackageDto,
} from '@zeylanro/shared';
import { serverApiFetch } from '@/services/server-api';

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
};

function buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '' && value !== 'all') {
      sp.set(key, String(value));
    }
  }
  const str = sp.toString();
  return str ? `?${str}` : '';
}

export async function fetchPublicDestinations(params: {
  q?: string;
  category?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
} = {}): Promise<{ items: DestinationDto[]; pagination: PaginationMeta; offline: boolean }> {
  try {
    const qs = buildQueryString(params);
    const res = await serverApiFetch<PaginatedResponse<DestinationDto>>(
      `/public/destinations${qs}`,
      { cache: 'no-store' }
    );
    return {
      items: res.data,
      pagination: res.pagination,
      offline: false,
    };
  } catch {
    return {
      items: [],
      pagination: EMPTY_PAGINATION,
      offline: true,
    };
  }
}

export async function fetchPublicDestinationBySlug(
  slug: string
): Promise<DestinationDetailDto | null> {
  try {
    const res = await serverApiFetch<ApiSuccessResponse<DestinationDetailDto>>(
      `/public/destinations/${encodeURIComponent(slug)}`,
      { cache: 'no-store' }
    );
    return res.data;
  } catch {
    return null;
  }
}

export async function fetchPublicTourPackages(params: {
  q?: string;
  category?: string;
  featured?: boolean;
  minDays?: number;
  maxDays?: number;
  page?: number;
  limit?: number;
} = {}): Promise<{ items: TourPackageDto[]; pagination: PaginationMeta; offline: boolean }> {
  try {
    const qs = buildQueryString(params);
    const res = await serverApiFetch<PaginatedResponse<TourPackageDto>>(
      `/public/packages${qs}`,
      { cache: 'no-store' }
    );
    return {
      items: res.data,
      pagination: res.pagination,
      offline: false,
    };
  } catch {
    return {
      items: [],
      pagination: EMPTY_PAGINATION,
      offline: true,
    };
  }
}

export async function fetchPublicTourPackageBySlug(
  slug: string
): Promise<TourPackageDto | null> {
  try {
    const res = await serverApiFetch<ApiSuccessResponse<TourPackageDto>>(
      `/public/packages/${encodeURIComponent(slug)}`,
      { cache: 'no-store' }
    );
    return res.data;
  } catch {
    return null;
  }
}
