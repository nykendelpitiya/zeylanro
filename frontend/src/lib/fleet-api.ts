import 'server-only';
import type { ApiSuccessResponse, VehicleDto } from '@zeylanro/shared';
import { serverApiFetch } from '@/services/server-api';

export interface PublicFleetResult {
  items: VehicleDto[];
  offline: boolean;
}

export async function fetchPublicFleet(category?: string): Promise<PublicFleetResult> {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'all') {
      params.set('category', category);
    }
    const qs = params.toString();
    const res = await serverApiFetch<ApiSuccessResponse<VehicleDto[]>>(
      `/public/fleet${qs ? `?${qs}` : ''}`,
      { cache: 'no-store' }
    );

    if (!res.success || !Array.isArray(res.data)) {
      return { items: [], offline: true };
    }

    return { items: res.data, offline: false };
  } catch {
    return { items: [], offline: true };
  }
}
