import type {
  ApiSuccessResponse,
  EstimateRouteInput,
  MatchVehiclesInput,
  RouteEstimateDto,
  VehicleMatchResultDto,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function estimatePlannerRoute(
  input: EstimateRouteInput
): Promise<RouteEstimateDto> {
  const res = await apiFetch<ApiSuccessResponse<RouteEstimateDto>>(
    '/public/planner/estimate-route',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function matchPlannerVehicles(
  input: MatchVehiclesInput
): Promise<VehicleMatchResultDto> {
  const res = await apiFetch<ApiSuccessResponse<VehicleMatchResultDto>>(
    '/public/planner/match-vehicles',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}
