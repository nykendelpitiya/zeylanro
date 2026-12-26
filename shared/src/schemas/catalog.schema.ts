import { z } from 'zod';

export const CATALOG_CATEGORIES = [
  'cultural',
  'hill-country',
  'wildlife',
  'beaches',
  'wellness',
  'honeymoon',
] as const;

export const catalogCategorySchema = z.enum(CATALOG_CATEGORIES);
export type CatalogCategory = z.infer<typeof catalogCategorySchema>;

export const CATALOG_CATEGORY_LABELS: Record<CatalogCategory, string> = {
  cultural: 'Cultural & Heritage',
  'hill-country': 'Hill Country',
  wildlife: 'Wildlife & Safari',
  beaches: 'Beaches & Coast',
  wellness: 'Ayurveda & Wellness',
  honeymoon: 'Honeymoon & Luxury',
};

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const nearbyPlaceSchema = z.object({
  name: z.string().trim().min(2, 'Attraction name is required').max(160),
  distance: z.string().trim().min(1, 'Distance is required').max(100),
  description: z.string().trim().min(10, 'Description is required').max(600),
  imageUrl: z.string().trim().max(500).optional().nullable(),
});

export type NearbyPlaceDto = z.infer<typeof nearbyPlaceSchema>;

export const createDestinationSchema = z.object({
  name: z.string().trim().min(2, 'Destination name is required').max(150),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens only'),
  category: catalogCategorySchema,
  region: z.string().trim().min(2, 'Region is required').max(100),
  driveFromColombo: z.string().trim().max(100).optional().nullable(),
  bestSeason: z.string().trim().max(100).optional().nullable(),
  idealStay: z.string().trim().max(80).optional().nullable(),
  summary: z.string().trim().min(10, 'Summary should be at least 10 characters').max(500),
  description: z.string().trim().min(20, 'Description should be at least 20 characters').max(4000),
  highlights: z.array(z.string().trim().min(1).max(180)).max(12).default([]),
  attractions: z.array(z.string().trim().min(1).max(180)).max(20).default([]),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  heroImageUrl: z.string().trim().max(500).optional().nullable(),
  coordsLabel: z.string().trim().max(80).optional().nullable(),
  mapPinX: z.coerce.number().min(0).max(100).optional().nullable(),
  mapPinY: z.coerce.number().min(0).max(100).optional().nullable(),
  nearbyPlaces: z.array(nearbyPlaceSchema).max(6).default([]),
  gallery: z.array(z.string().trim().max(500)).max(12).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const updateDestinationSchema = createDestinationSchema.partial();

export type CreateDestinationInput = z.infer<typeof createDestinationSchema>;
export type UpdateDestinationInput = z.infer<typeof updateDestinationSchema>;

export const upsertDestinationRouteSchema = z
  .object({
    originDestinationId: z.string().uuid('Invalid origin destination ID'),
    targetDestinationId: z.string().uuid('Invalid target destination ID'),
    durationMinutes: z.coerce.number().int().min(10).max(1440),
    distanceKm: z.coerce.number().positive().max(1000),
    notes: z.string().trim().max(400).optional().nullable(),
  })
  .refine((data) => data.originDestinationId !== data.targetDestinationId, {
    message: 'Origin and target destinations must be different',
    path: ['targetDestinationId'],
  });

export type UpsertDestinationRouteInput = z.infer<typeof upsertDestinationRouteSchema>;

export const packageStopSchema = z.object({
  destinationId: z.string().uuid('Invalid destination ID'),
  dayNumber: z.coerce.number().int().min(1).max(60),
  stopOrder: z.coerce.number().int().min(1).max(60),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const createTourPackageSchema = z.object({
  title: z.string().trim().min(3, 'Package title is required').max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(190)
    .regex(slugRegex, 'Slug must use lowercase letters, numbers, and hyphens only'),
  category: catalogCategorySchema,
  durationDays: z.coerce.number().int().min(1).max(60),
  durationNights: z.coerce.number().int().min(0).max(59),
  startingPrice: z.coerce.number().min(0).max(100000),
  originalPrice: z.coerce.number().min(0).max(100000).optional().nullable(),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(20).max(5000),
  inclusions: z.array(z.string().trim().min(1).max(250)).max(25).default([]),
  exclusions: z.array(z.string().trim().min(1).max(250)).max(25).default([]),
  coverImageUrl: z.string().trim().max(500).optional().nullable(),
  gallery: z.array(z.string().trim().max(500)).max(12).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  stops: z.array(packageStopSchema).max(40).default([]),
});

export const updateTourPackageSchema = createTourPackageSchema.partial();

export type CreateTourPackageInput = z.infer<typeof createTourPackageSchema>;
export type UpdateTourPackageInput = z.infer<typeof updateTourPackageSchema>;

export const catalogListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  minDays: z.coerce.number().int().min(1).max(60).optional(),
  maxDays: z.coerce.number().int().min(1).max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export interface DestinationDto {
  id: string;
  agencyId: string;
  name: string;
  slug: string;
  category: string;
  region: string;
  driveFromColombo: string | null;
  bestSeason: string | null;
  idealStay: string | null;
  summary: string;
  description: string;
  highlights: string[];
  attractions: string[];
  imageUrl: string | null;
  heroImageUrl: string | null;
  coordsLabel: string | null;
  mapPinX: number | null;
  mapPinY: number | null;
  nearbyPlaces: NearbyPlaceDto[];
  gallery: string[];
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DestinationRouteDto {
  id: string;
  originDestinationId: string;
  originName: string;
  originSlug: string;
  targetDestinationId: string;
  targetName: string;
  targetSlug: string;
  durationMinutes: number;
  distanceKm: number;
  notes: string | null;
}

export interface PackageStopDto {
  destinationId: string;
  destinationName: string;
  destinationSlug: string;
  destinationRegion: string;
  destinationImageUrl: string | null;
  dayNumber: number;
  stopOrder: number;
  notes: string | null;
}

export interface TourPackageDto {
  id: string;
  agencyId: string;
  title: string;
  slug: string;
  category: string;
  durationDays: number;
  durationNights: number;
  startingPrice: number;
  originalPrice: number | null;
  summary: string;
  description: string;
  inclusions: string[];
  exclusions: string[];
  coverImageUrl: string | null;
  gallery: string[];
  isFeatured: boolean;
  isPublished: boolean;
  stops: PackageStopDto[];
  createdAt: string;
  updatedAt: string;
}

export interface DestinationDetailDto {
  destination: DestinationDto;
  outgoingRoutes: DestinationRouteDto[];
  relatedPackages: TourPackageDto[];
}
