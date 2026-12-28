import { z } from 'zod';
import type { VehicleDto } from './fleet.schema';

export const VEHICLE_MATCH_TIERS = [
  'BEST_FIT',
  'TIGHT_FIT',
  'NOT_SUITABLE',
  'UNAVAILABLE',
] as const;

export type VehicleMatchTier = (typeof VEHICLE_MATCH_TIERS)[number];

export const ROUTE_PACE_LEVELS = ['RELAXED', 'BALANCED', 'PACKED'] as const;
export type RoutePaceLevel = (typeof ROUTE_PACE_LEVELS)[number];

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

// ============================================================================
// Route Estimation Schemas & DTOs
// ============================================================================

export const estimateRouteSchema = z.object({
  destinationIds: z
    .array(z.string().uuid('Each destination stop must be a valid ID'))
    .min(1, 'Pick at least one destination')
    .max(12, 'You can add up to 12 stops in one route'),
  tripDays: z.coerce.number().int().min(1).max(30).optional(),
});

export type EstimateRouteInput = z.infer<typeof estimateRouteSchema>;

export interface RouteStopSummaryDto {
  id: string;
  name: string;
  slug: string;
  region: string;
}

export interface RouteLegEstimateDto {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  distanceKm: number;
  durationMinutes: number;
  source: 'DATABASE' | 'ESTIMATED';
  notes: string | null;
}

export interface RouteEstimateDto {
  stops: RouteStopSummaryDto[];
  legs: RouteLegEstimateDto[];
  totalDistanceKm: number;
  totalDurationMinutes: number;
  recommendedMinDays: number;
  avgDriveMinutesPerDay: number;
  paceLevel: RoutePaceLevel;
  paceSummary: string;
}

// ============================================================================
// Rule-Based Vehicle & Luggage Matching Schemas & DTOs
// ============================================================================

export const matchVehiclesSchema = z
  .object({
    adults: z.coerce.number().int().min(1, 'At least 1 adult is required').max(40),
    children: z.coerce.number().int().min(0).max(20).default(0),
    largeBags: z.coerce.number().int().min(0).max(30).default(0),
    mediumBags: z.coerce.number().int().min(0).max(30).default(0),
    cabinBags: z.coerce.number().int().min(0).max(30).default(0),
    startDate: z
      .string()
      .regex(isoDateRegex, 'Start date must be YYYY-MM-DD')
      .optional()
      .or(z.literal('')),
    endDate: z
      .string()
      .regex(isoDateRegex, 'End date must be YYYY-MM-DD')
      .optional()
      .or(z.literal('')),
    preferredVehicleId: z.string().uuid().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate >= data.startDate;
      }
      return true;
    },
    {
      message: 'Return date must be on or after the start date',
      path: ['endDate'],
    }
  );

export type MatchVehiclesInput = z.infer<typeof matchVehiclesSchema>;

export interface VehicleMatchConflictDto {
  startDate: string;
  endDate: string;
  reason: string;
}

export interface VehicleMatchItemDto {
  vehicle: VehicleDto;
  tier: VehicleMatchTier;
  score: number;
  isPreferred: boolean;
  isRecommended: boolean;
  headline: string;
  reasons: string[];
  headroom: {
    extraSeats: number;
    extraLargeBags: number;
    extraMediumBags: number;
    extraCabinBags: number;
  };
  maintenanceConflict: VehicleMatchConflictDto | null;
}

export interface VehicleMatchResultDto {
  totalPassengers: number;
  totalBags: number;
  recommendedVehicleId: string | null;
  matches: VehicleMatchItemDto[];
}
