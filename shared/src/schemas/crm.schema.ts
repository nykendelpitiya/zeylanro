import { z } from 'zod';

export const TRAVELER_TYPES = ['LOCAL_RESIDENT', 'FOREIGN_NATIONAL'] as const;
export type TravelerType = (typeof TRAVELER_TYPES)[number];

export const REVIEW_STATUSES = ['PENDING', 'APPROVED', 'HIDDEN'] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

function stripHtmlTags(value: string): string {
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

// ============================================================================
// Customer CRM Schemas & DTOs
// ============================================================================

export const createCustomerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  email: z
    .string()
    .trim()
    .email('Valid email address is required')
    .max(255)
    .transform((v) => v.toLowerCase()),
  whatsappNumber: z.string().trim().max(40).optional().nullable().or(z.literal('')),
  country: z.string().trim().max(100).optional().nullable().or(z.literal('')),
  travelerType: z.enum(TRAVELER_TYPES).default('FOREIGN_NATIONAL'),
  internalNotes: z.string().trim().max(4000).optional().nullable().or(z.literal('')),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

export const updateCustomerSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  whatsappNumber: z.string().trim().max(40).optional().nullable().or(z.literal('')),
  country: z.string().trim().max(100).optional().nullable().or(z.literal('')),
  travelerType: z.enum(TRAVELER_TYPES).optional(),
  internalNotes: z.string().trim().max(4000).optional().nullable().or(z.literal('')),
});

export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

export interface CustomerDirectoryItemDto {
  id: string;
  fullName: string;
  email: string;
  whatsappNumber: string | null;
  country: string | null;
  travelerType: TravelerType;
  internalNotes: string | null;
  totalInquiries: number;
  confirmedBookings: number;
  totalLifetimeSpend: number;
  currency: string;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerDirectoryResponseDto {
  items: CustomerDirectoryItemDto[];
  total: number;
  limit: number;
  offset: number;
}

export interface CustomerInquiryHistoryItemDto {
  id: string;
  referenceCode: string;
  inquiryType: string;
  packageTitle: string | null;
  routeStops: string[];
  startDate: string | null;
  endDate: string | null;
  status: string;
  createdAt: string;
}

export interface CustomerQuotationHistoryItemDto {
  id: string;
  quoteNumber: string;
  title: string;
  totalAmount: number;
  currency: string;
  status: string;
  createdAt: string;
}

export interface CustomerBookingHistoryItemDto {
  id: string;
  bookingReference: string;
  tourTitle: string;
  startDate: string;
  endDate: string;
  agreedAmount: number;
  currency: string;
  status: string;
  createdAt: string;
}

export interface CustomerTimelineEventDto {
  type: 'INQUIRY' | 'QUOTATION' | 'BOOKING';
  id: string;
  reference: string;
  title: string;
  status: string;
  amount: number | null;
  currency: string | null;
  createdAt: string;
}

export interface CustomerProfile360Dto extends CustomerDirectoryItemDto {
  inquiries: CustomerInquiryHistoryItemDto[];
  quotations: CustomerQuotationHistoryItemDto[];
  bookings: CustomerBookingHistoryItemDto[];
  timeline: CustomerTimelineEventDto[];
}

// ============================================================================
// Public Testimonials & Admin Moderation Schemas & DTOs
// ============================================================================

export const submitPublicReviewSchema = z.object({
  reviewerName: z
    .string()
    .transform(stripHtmlTags)
    .pipe(z.string().min(2, 'Please enter your name').max(120)),
  country: z
    .string()
    .transform(stripHtmlTags)
    .pipe(z.string().max(100))
    .optional()
    .or(z.literal('')),
  rating: z.coerce.number().int().min(1, 'Rating must be 1 to 5').max(5, 'Rating must be 1 to 5'),
  comment: z
    .string()
    .transform(stripHtmlTags)
    .pipe(
      z
        .string()
        .min(10, 'Please share at least 10 characters about your trip')
        .max(500, 'Review cannot exceed 500 characters')
    ),
  bookingReference: z
    .string()
    .transform(stripHtmlTags)
    .pipe(z.string().max(40))
    .optional()
    .or(z.literal('')),
  /** Non-autofillable honeypot field — must remain empty for real visitors */
  zey_hp_review: z.string().max(200).optional().default(''),
});

export type SubmitPublicReviewInput = z.infer<typeof submitPublicReviewSchema>;

export const moderateReviewStatusSchema = z.object({
  status: z.enum(REVIEW_STATUSES),
});

export type ModerateReviewStatusInput = z.infer<typeof moderateReviewStatusSchema>;

/** Public-safe testimonial DTO — never exposes email, phone, or internal booking IDs */
export interface PublicReviewDto {
  id: string;
  reviewerName: string;
  country: string | null;
  rating: number;
  comment: string;
  isVerifiedTraveler: boolean;
  createdAt: string;
}

export interface AdminReviewDto extends PublicReviewDto {
  status: ReviewStatus;
  bookingReferenceInput: string | null;
  verifiedBookingReference: string | null;
  verifiedTourTitle: string | null;
  moderatedAt: string | null;
}
