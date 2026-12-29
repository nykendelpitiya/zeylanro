import { z } from 'zod';

export const BOOKING_LIFECYCLE_STATUSES = [
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const;

export type BookingLifecycleStatus = (typeof BOOKING_LIFECYCLE_STATUSES)[number];

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

// ============================================================================
// Booking Schemas
// ============================================================================

export const convertQuotationToBookingSchema = z
  .object({
    startDate: z.string().regex(isoDateRegex, 'Start date must be YYYY-MM-DD'),
    endDate: z.string().regex(isoDateRegex, 'End date must be YYYY-MM-DD'),
    vehicleId: z.string().uuid().optional().nullable().or(z.literal('')),
    driverId: z.string().uuid().optional().nullable().or(z.literal('')),
    guideId: z.string().uuid().optional().nullable().or(z.literal('')),
    operationalNotes: z.string().trim().max(2000).optional().nullable().or(z.literal('')),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });

export type ConvertQuotationToBookingInput = z.infer<typeof convertQuotationToBookingSchema>;

export const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_LIFECYCLE_STATUSES),
  operationalNotes: z.string().trim().max(2000).optional().nullable(),
});

export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

export const assignBookingResourcesSchema = z
  .object({
    vehicleId: z.string().uuid().optional().nullable().or(z.literal('')),
    driverId: z.string().uuid().optional().nullable().or(z.literal('')),
    guideId: z.string().uuid().optional().nullable().or(z.literal('')),
    startDate: z.string().regex(isoDateRegex, 'Start date must be YYYY-MM-DD').optional(),
    endDate: z.string().regex(isoDateRegex, 'End date must be YYYY-MM-DD').optional(),
  })
  .refine(
    (d) => {
      if (d.startDate && d.endDate) return d.endDate >= d.startDate;
      return true;
    },
    { message: 'End date must be on or after start date', path: ['endDate'] }
  );

export type AssignBookingResourcesInput = z.infer<typeof assignBookingResourcesSchema>;

// ============================================================================
// Booking & Live Availability DTOs
// ============================================================================

export interface BookingAssignmentDto {
  id: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  vehicle: {
    id: string;
    name: string;
    make: string;
    model: string;
    registrationNumber: string;
  } | null;
  driver: {
    id: string;
    fullName: string;
    phone: string;
    experienceYears: number;
    photoUrl: string | null;
  } | null;
  guide: {
    id: string;
    fullName: string;
    phone: string;
    languages: string[];
    photoUrl: string | null;
  } | null;
}

export interface BookingDto {
  id: string;
  agencyId: string;
  inquiryId: string | null;
  quotationId: string | null;
  bookingReference: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string | null;
  customerCountry: string | null;
  tourTitle: string;
  routeStops: string[];
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  largeBags: number;
  mediumBags: number;
  cabinBags: number;
  agreedAmount: number;
  currency: string;
  status: BookingLifecycleStatus;
  operationalNotes: string | null;
  assignment: BookingAssignmentDto | null;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceConflictDetailDto {
  type: 'BOOKING' | 'MAINTENANCE';
  reference: string;
  title: string;
  startDate: string;
  endDate: string;
  pairedVehicleName?: string | null;
}

export interface VehicleAvailabilityItemDto {
  id: string;
  name: string;
  make: string;
  model: string;
  registrationNumber: string;
  category: string;
  passengerCapacity: number;
  available: boolean;
  conflict: ResourceConflictDetailDto | null;
}

export interface DriverAvailabilityItemDto {
  id: string;
  fullName: string;
  phone: string;
  experienceYears: number;
  photoUrl: string | null;
  available: boolean;
  conflict: ResourceConflictDetailDto | null;
}

export interface GuideAvailabilityItemDto {
  id: string;
  fullName: string;
  phone: string;
  languages: string[];
  photoUrl: string | null;
  available: boolean;
  conflict: ResourceConflictDetailDto | null;
}

export interface ResourceAvailabilityDto {
  startDate: string;
  endDate: string;
  vehicles: VehicleAvailabilityItemDto[];
  drivers: DriverAvailabilityItemDto[];
  guides: GuideAvailabilityItemDto[];
}
