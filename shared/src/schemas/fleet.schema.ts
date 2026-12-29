import { z } from 'zod';

export const VEHICLE_STATUSES = ['AVAILABLE', 'MAINTENANCE', 'INACTIVE'] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];
export const vehicleStatusSchema = z.enum(VEHICLE_STATUSES);

export const VEHICLE_OWNERSHIP_TYPES = ['AGENCY_OWNED', 'PARTNER'] as const;
export type VehicleOwnershipType = (typeof VEHICLE_OWNERSHIP_TYPES)[number];
export const vehicleOwnershipSchema = z.enum(VEHICLE_OWNERSHIP_TYPES);

export const STAFF_RESOURCE_STATUSES = ['ACTIVE', 'ON_LEAVE', 'INACTIVE'] as const;
export type StaffResourceStatus = (typeof STAFF_RESOURCE_STATUSES)[number];
export const staffResourceStatusSchema = z.enum(STAFF_RESOURCE_STATUSES);

export const VEHICLE_CATEGORIES = [
  'Cars',
  'SUVs',
  'Vans',
  'Mini Buses',
  'Luxury Cars',
  'Safari Jeeps',
] as const;

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (val) => val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://'),
    'Image path must start with / or http(s)://'
  );

// ── Vehicles ────────────────────────────────────────────────────────────────

export const createVehicleSchema = z.object({
  registrationNumber: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2).max(140),
  make: z.string().trim().min(2).max(80),
  model: z.string().trim().min(1).max(100),
  category: z.string().trim().min(2).max(60),
  idealFor: z.string().trim().max(80).optional().nullable(),
  ownershipType: vehicleOwnershipSchema.default('AGENCY_OWNED'),
  passengerCapacity: z.coerce.number().int().min(1).max(60),
  largeLuggageCap: z.coerce.number().int().min(0).max(50).default(0),
  mediumLuggageCap: z.coerce.number().int().min(0).max(50).default(0),
  cabinLuggageCap: z.coerce.number().int().min(0).max(50).default(0),
  facilities: z.array(z.string().trim().min(1).max(100)).max(20).default([]),
  images: z.array(imageUrlSchema).max(10).default([]),
  status: vehicleStatusSchema.default('AVAILABLE'),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;

export interface VehicleMaintenanceBlockDto {
  id: string;
  vehicleId: string;
  startDate: string;
  endDate: string;
  reason: string;
  createdBy: string | null;
  createdAt: string;
}

export interface VehicleDto {
  id: string;
  agencyId: string;
  registrationNumber: string;
  name: string;
  make: string;
  model: string;
  category: string;
  idealFor: string | null;
  ownershipType: VehicleOwnershipType;
  passengerCapacity: number;
  largeLuggageCap: number;
  mediumLuggageCap: number;
  cabinLuggageCap: number;
  facilities: string[];
  images: string[];
  status: VehicleStatus;
  notes: string | null;
  activeMaintenanceBlocks?: VehicleMaintenanceBlockDto[];
  createdAt: string;
  updatedAt: string;
}

// ── Maintenance Date Blocks ─────────────────────────────────────────────────

export const createMaintenanceBlockSchema = z
  .object({
    startDate: z.string().regex(isoDateRegex, 'Start date must be YYYY-MM-DD'),
    endDate: z.string().regex(isoDateRegex, 'End date must be YYYY-MM-DD'),
    reason: z.string().trim().min(3, 'Please provide a brief maintenance reason').max(500),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });

export type CreateMaintenanceBlockInput = z.infer<typeof createMaintenanceBlockSchema>;

// ── Drivers ─────────────────────────────────────────────────────────────────

export const createDriverSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  phone: z.string().trim().min(6).max(30),
  licenseNumber: z.string().trim().min(3).max(60),
  licenseExpiryDate: z.string().regex(isoDateRegex, 'License expiry date must be YYYY-MM-DD'),
  experienceYears: z.coerce.number().int().min(0).max(60).default(0),
  photoUrl: imageUrlSchema.optional().nullable().or(z.literal('')),
  notes: z.string().trim().max(1000).optional().nullable(),
  status: staffResourceStatusSchema.default('ACTIVE'),
});

export const updateDriverSchema = createDriverSchema.partial();

export type CreateDriverInput = z.infer<typeof createDriverSchema>;
export type UpdateDriverInput = z.infer<typeof updateDriverSchema>;

export type LicenseExpiryStatus = 'VALID' | 'EXPIRING_SOON' | 'EXPIRED';

export interface DriverDto {
  id: string;
  agencyId: string;
  fullName: string;
  phone: string;
  licenseNumber: string;
  licenseExpiryDate: string;
  experienceYears: number;
  photoUrl: string | null;
  notes: string | null;
  status: StaffResourceStatus;
  licenseStatus: LicenseExpiryStatus;
  daysUntilExpiry: number;
  createdAt: string;
  updatedAt: string;
}

// ── Tour Guides ─────────────────────────────────────────────────────────────

export const createTourGuideSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  phone: z.string().trim().min(6).max(30),
  licenseNumber: z.string().trim().max(60).optional().nullable(),
  languages: z.array(z.string().trim().min(1).max(50)).min(1, 'Add at least one language').max(15),
  qualifications: z.string().trim().max(500).optional().nullable(),
  experienceYears: z.coerce.number().int().min(0).max(60).default(0),
  photoUrl: imageUrlSchema.optional().nullable().or(z.literal('')),
  status: staffResourceStatusSchema.default('ACTIVE'),
});

export const updateTourGuideSchema = createTourGuideSchema.partial();

export type CreateTourGuideInput = z.infer<typeof createTourGuideSchema>;
export type UpdateTourGuideInput = z.infer<typeof updateTourGuideSchema>;

export interface TourGuideDto {
  id: string;
  agencyId: string;
  fullName: string;
  phone: string;
  licenseNumber: string | null;
  languages: string[];
  qualifications: string | null;
  experienceYears: number;
  photoUrl: string | null;
  status: StaffResourceStatus;
  createdAt: string;
  updatedAt: string;
}
