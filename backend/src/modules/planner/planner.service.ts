import type {
  EstimateRouteInput,
  MatchVehiclesInput,
  RouteEstimateDto,
  RouteLegEstimateDto,
  RoutePaceLevel,
  RouteStopSummaryDto,
  VehicleMatchItemDto,
  VehicleMatchResultDto,
  VehicleMatchTier,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as plannerRepo from './planner.repo';

function formatHours(minutes: number): string {
  const hrs = minutes / 60;
  return hrs < 1 ? `${minutes} mins` : `${hrs.toFixed(1)} hrs`;
}

function estimateFallbackLeg(
  from: RouteStopSummaryDto,
  to: RouteStopSummaryDto
): { distanceKm: number; durationMinutes: number } {
  const sameRegion = from.region.trim().toLowerCase() === to.region.trim().toLowerCase();
  if (sameRegion) {
    return { distanceKm: 48, durationMinutes: 75 };
  }
  return { distanceKm: 135, durationMinutes: 195 };
}

export async function estimateRoute(input: EstimateRouteInput): Promise<RouteEstimateDto> {
  const uniqueIds = Array.from(new Set(input.destinationIds));
  const [destMap, routeRows] = await Promise.all([
    plannerRepo.findPublishedDestinationsByIds(uniqueIds),
    plannerRepo.findRoutesForDestinationIds(uniqueIds),
  ]);

  // Keep user's selected stop order while skipping consecutive duplicate stops
  const orderedStops: RouteStopSummaryDto[] = [];
  for (const id of input.destinationIds) {
    const dest = destMap.get(id);
    if (!dest) continue;
    const prev = orderedStops[orderedStops.length - 1];
    if (prev && prev.id === dest.id) continue;
    orderedStops.push(dest);
  }

  if (orderedStops.length === 0) {
    throw new AppError('Please pick at least one valid Sri Lanka destination.', 400, 'NO_VALID_STOPS');
  }

  const routeLookup = new Map<
    string,
    { distanceKm: number; durationMinutes: number; notes: string | null }
  >();
  for (const row of routeRows) {
    routeLookup.set(`${row.origin_destination_id}:${row.target_destination_id}`, {
      distanceKm: Number(row.distance_km),
      durationMinutes: Number(row.duration_minutes),
      notes: row.notes,
    });
  }

  const legs: RouteLegEstimateDto[] = [];
  let totalDistanceKm = 0;
  let totalDurationMinutes = 0;

  for (let i = 0; i < orderedStops.length - 1; i++) {
    const from = orderedStops[i]!;
    const to = orderedStops[i + 1]!;
    const direct =
      routeLookup.get(`${from.id}:${to.id}`) ?? routeLookup.get(`${to.id}:${from.id}`);

    if (direct) {
      legs.push({
        fromId: from.id,
        fromName: from.name,
        toId: to.id,
        toName: to.name,
        distanceKm: Number(direct.distanceKm.toFixed(1)),
        durationMinutes: direct.durationMinutes,
        source: 'DATABASE',
        notes: direct.notes,
      });
      totalDistanceKm += direct.distanceKm;
      totalDurationMinutes += direct.durationMinutes;
    } else {
      const est = estimateFallbackLeg(from, to);
      legs.push({
        fromId: from.id,
        fromName: from.name,
        toId: to.id,
        toName: to.name,
        distanceKm: est.distanceKm,
        durationMinutes: est.durationMinutes,
        source: 'ESTIMATED',
        notes: 'Estimated road drive time between regions.',
      });
      totalDistanceKm += est.distanceKm;
      totalDurationMinutes += est.durationMinutes;
    }
  }

  const recommendedMinDays = Math.max(
    orderedStops.length,
    Math.ceil(totalDurationMinutes / 210) + (orderedStops.length > 1 ? 1 : 0)
  );
  const effectiveDays = input.tripDays ?? recommendedMinDays;
  const avgDriveMinutesPerDay =
    effectiveDays > 0 ? Math.round(totalDurationMinutes / effectiveDays) : totalDurationMinutes;

  let paceLevel: RoutePaceLevel = 'RELAXED';
  let paceSummary =
    orderedStops.length === 1
      ? `Single-base stay in ${orderedStops[0]!.name}. Add more stops to build a multi-day route.`
      : `Easy, relaxed pace — around ${formatHours(avgDriveMinutesPerDay)} of driving per day.`;

  if (orderedStops.length > 1) {
    if (avgDriveMinutesPerDay > 240) {
      paceLevel = 'PACKED';
      paceSummary = `Busy schedule — about ${formatHours(avgDriveMinutesPerDay)} of driving per day. We suggest ${recommendedMinDays}+ days for a calmer trip.`;
    } else if (avgDriveMinutesPerDay > 150) {
      paceLevel = 'BALANCED';
      paceSummary = `Well-balanced route — around ${formatHours(avgDriveMinutesPerDay)} of driving per day.`;
    }
  }

  return {
    stops: orderedStops,
    legs,
    totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
    totalDurationMinutes,
    recommendedMinDays,
    avgDriveMinutesPerDay,
    paceLevel,
    paceSummary,
  };
}

export async function matchVehicles(
  input: MatchVehiclesInput
): Promise<VehicleMatchResultDto> {
  const totalPassengers = input.adults + input.children;
  const totalBags = input.largeBags + input.mediumBags + input.cabinBags;
  const startDate = input.startDate || undefined;
  const endDate = input.endDate || undefined;
  const preferredId = input.preferredVehicleId || undefined;

  const { vehicles, conflictsByVehicle } = await plannerRepo.findAvailableVehiclesWithConflicts(
    startDate,
    endDate
  );

  const evaluated: VehicleMatchItemDto[] = vehicles.map((vehicle) => {
    const conflict = conflictsByVehicle.get(vehicle.id) ?? null;
    const extraSeats = vehicle.passengerCapacity - totalPassengers;
    const extraLargeBags = vehicle.largeLuggageCap - input.largeBags;
    const extraMediumBags = vehicle.mediumLuggageCap - input.mediumBags;
    const extraCabinBags = vehicle.cabinLuggageCap - input.cabinBags;

    const reasons: string[] = [];
    let tier: VehicleMatchTier;
    let headline: string;
    let score: number;

    if (conflict) {
      tier = 'UNAVAILABLE';
      headline = 'Scheduled for service on these dates';
      reasons.push(
        `Unavailable from ${conflict.startDate} to ${conflict.endDate} (${conflict.reason}).`
      );
      score = 10;
    } else if (
      extraSeats < 0 ||
      extraLargeBags < 0 ||
      extraMediumBags < 0 ||
      extraCabinBags < 0
    ) {
      tier = 'NOT_SUITABLE';
      headline = 'Too small for your group or luggage';
      if (extraSeats < 0) {
        reasons.push(
          `Seats ${vehicle.passengerCapacity} guests — you need ${totalPassengers} (${Math.abs(extraSeats)} short).`
        );
      }
      if (extraLargeBags < 0) {
        reasons.push(
          `Fits ${vehicle.largeLuggageCap} large bags — you have ${input.largeBags}.`
        );
      }
      if (extraMediumBags < 0) {
        reasons.push(
          `Fits ${vehicle.mediumLuggageCap} medium bags — you have ${input.mediumBags}.`
        );
      }
      if (extraCabinBags < 0) {
        reasons.push(
          `Fits ${vehicle.cabinLuggageCap} cabin bags — you have ${input.cabinBags}.`
        );
      }
      score = 25;
    } else {
      const tightSeats = extraSeats === 0;
      const tightLarge = input.largeBags > 0 && extraLargeBags === 0;
      const tightMedium = input.mediumBags > 0 && extraMediumBags === 0;
      const isTight = tightSeats || tightLarge || tightMedium;

      if (isTight) {
        tier = 'TIGHT_FIT';
        headline = 'Fits everyone, snug boot or seating';
        if (tightSeats) {
          reasons.push(`Uses all ${vehicle.passengerCapacity} passenger seats.`);
        } else {
          reasons.push(
            `Seats ${vehicle.passengerCapacity} guests (${extraSeats} spare ${extraSeats === 1 ? 'seat' : 'seats'}).`
          );
        }
        if (tightLarge || tightMedium) {
          reasons.push('Boot space is at full capacity for your suitcases.');
        } else {
          reasons.push(`Comfortable boot room for all ${totalBags} bags.`);
        }
        // Prefer smaller excess capacity so right-sized tight fit ranks ahead of oversized
        score = Math.max(55, 78 - Math.min(20, extraSeats * 2));
      } else {
        tier = 'BEST_FIT';
        headline = 'Great fit with comfortable room';
        reasons.push(
          `Seats ${vehicle.passengerCapacity} guests (${extraSeats} spare ${extraSeats === 1 ? 'seat' : 'seats'}).`
        );
        reasons.push(
          totalBags === 0
            ? `Room for up to ${vehicle.largeLuggageCap} large & ${vehicle.mediumLuggageCap} medium bags.`
            : `Fits all ${totalBags} bags easily with extra boot space.`
        );
        // Right-sizing penalty so a 2-person couple gets Private Car / SUV ahead of an 18-seat Mini Bus
        const oversizePenalty = Math.max(0, extraSeats - 2) * 2.5 + Math.max(0, extraLargeBags - 2);
        score = Math.max(80, Math.round(100 - oversizePenalty));
      }
    }

    return {
      vehicle,
      tier,
      score,
      isPreferred: Boolean(preferredId && vehicle.id === preferredId),
      isRecommended: false,
      headline,
      reasons,
      headroom: {
        extraSeats,
        extraLargeBags,
        extraMediumBags,
        extraCabinBags,
      },
      maintenanceConflict: conflict,
    };
  });

  // Sort: BEST_FIT -> TIGHT_FIT -> NOT_SUITABLE -> UNAVAILABLE, then highest score, then smaller capacity
  const tierOrder: Record<VehicleMatchTier, number> = {
    BEST_FIT: 0,
    TIGHT_FIT: 1,
    NOT_SUITABLE: 2,
    UNAVAILABLE: 3,
  };

  evaluated.sort((a, b) => {
    const tierDiff = tierOrder[a.tier] - tierOrder[b.tier];
    if (tierDiff !== 0) return tierDiff;
    if (b.score !== a.score) return b.score - a.score;
    return a.vehicle.passengerCapacity - b.vehicle.passengerCapacity;
  });

  const bestCandidate = evaluated.find(
    (item) => item.tier === 'BEST_FIT' || item.tier === 'TIGHT_FIT'
  );
  if (bestCandidate) {
    bestCandidate.isRecommended = true;
  }

  return {
    totalPassengers,
    totalBags,
    recommendedVehicleId: bestCandidate?.vehicle.id ?? null,
    matches: evaluated,
  };
}
