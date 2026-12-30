import { z } from 'zod';

export const INQUIRY_TYPES = ['CUSTOM_QUOTE', 'GENERAL_CONTACT'] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const REQUEST_STATUSES = [
  'PENDING',
  'REVIEWING',
  'QUOTED',
  'CONVERTED',
  'CLOSED',
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const QUOTATION_STATUSES = [
  'DRAFT',
  'SENT',
  'VIEWED',
  'ACCEPTED',
  'CHANGES_REQUESTED',
  'REJECTED',
  'EXPIRED',
] as const;
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];

export const HOTEL_TIERS = [
  'Transport Only (No Hotels)',
  '3-Star Comfort Hotels',
  '4-Star Boutique & Resorts',
  '5-Star Luxury Collection',
] as const;

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

// ============================================================================
// Public Write-Only Inquiry Submission (With Honeypot Anti-Spam Field)
// ============================================================================

export const createPublicInquirySchema = z
  .object({
    inquiryType: z.enum(INQUIRY_TYPES).default('CUSTOM_QUOTE'),
    fullName: z.string().trim().min(2, 'Please enter your full name').max(150),
    email: z.string().trim().email('Please enter a valid email address').max(255),
    phone: z.string().trim().max(40).optional().or(z.literal('')),
    whatsapp: z.string().trim().max(40).optional().or(z.literal('')),
    country: z.string().trim().max(100).optional().or(z.literal('')),
    hotelTier: z.string().trim().max(60).optional().or(z.literal('')),
    tripMode: z.enum(['package', 'custom']).optional(),
    packageTitle: z.string().trim().max(180).optional().or(z.literal('')),
    routeStops: z.array(z.string().trim().min(1).max(120)).max(15).default([]),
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
    tripDays: z.coerce.number().int().min(1).max(30).optional(),
    adults: z.coerce.number().int().min(1).max(40).default(1),
    children: z.coerce.number().int().min(0).max(20).default(0),
    largeBags: z.coerce.number().int().min(0).max(30).default(0),
    mediumBags: z.coerce.number().int().min(0).max(30).default(0),
    cabinBags: z.coerce.number().int().min(0).max(30).default(0),
    matchedVehicleId: z.string().uuid().optional().or(z.literal('')),
    matchedVehicleLabel: z.string().trim().max(180).optional().or(z.literal('')),
    message: z.string().trim().max(3000).optional().or(z.literal('')),
    /** CSS-hidden honeypot field — must stay empty for real human visitors */
    website: z.string().max(200).optional().default(''),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate >= data.startDate;
      }
      return true;
    },
    {
      message: 'Departure date must be on or after the arrival date',
      path: ['endDate'],
    }
  );

export type CreatePublicInquiryInput = z.infer<typeof createPublicInquirySchema>;

/** Minimal safe response returned by POST /api/public/inquiries (never leaks DB rows) */
export interface PublicInquiryReceiptDto {
  referenceCode: string;
  message: string;
}

// ============================================================================
// Admin Inquiry & Quotation Schemas & DTOs
// ============================================================================

export const updateInquiryStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
  staffNotes: z.string().trim().max(2000).optional().nullable(),
});

export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;

export const quotationItemInputSchema = z.object({
  title: z.string().trim().min(1, 'Item title is required').max(180),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  quantity: z.coerce.number().int().min(1).max(100).default(1),
  unitPrice: z.coerce.number().min(0).max(1000000),
});

export type QuotationItemInput = z.infer<typeof quotationItemInputSchema>;

export const createQuotationSchema = z.object({
  title: z.string().trim().min(3, 'Quotation title is required').max(200),
  currency: z.string().trim().min(3).max(10).default('USD'),
  discount: z.coerce.number().min(0).max(1000000).default(0),
  validDays: z.coerce.number().int().min(1).max(90).optional(),
  vehicleId: z.string().uuid().optional().or(z.literal('')),
  driverId: z.string().uuid().optional().or(z.literal('')),
  guideId: z.string().uuid().optional().or(z.literal('')),
  inclusions: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  exclusions: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  notes: z.string().trim().max(3000).optional().or(z.literal('')),
  items: z.array(quotationItemInputSchema).min(1, 'Add at least one price line item').max(30),
});

export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;

export const respondToQuotationSchema = z.object({
  decision: z.enum(['ACCEPTED', 'CHANGES_REQUESTED']),
  feedback: z.string().trim().max(2000).optional().or(z.literal('')),
});

export type RespondToQuotationInput = z.infer<typeof respondToQuotationSchema>;

export interface QuotationItemDto {
  id: string;
  sortOrder: number;
  title: string;
  description: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface QuotationSummaryDto {
  id: string;
  inquiryId: string;
  quoteNumber: string;
  title: string;
  currency: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  validUntil: string;
  status: QuotationStatus;
  touristFeedback: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
}

export interface InquiryDto {
  id: string;
  agencyId: string;
  referenceCode: string;
  inquiryType: InquiryType;
  fullName: string;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  country: string | null;
  hotelTier: string | null;
  tripMode: 'package' | 'custom' | null;
  packageTitle: string | null;
  routeStops: string[];
  startDate: string | null;
  endDate: string | null;
  tripDays: number | null;
  adults: number;
  children: number;
  largeBags: number;
  mediumBags: number;
  cabinBags: number;
  matchedVehicleId: string | null;
  matchedVehicleLabel: string | null;
  message: string | null;
  status: RequestStatus;
  staffNotes: string | null;
  quotations: QuotationSummaryDto[];
  createdAt: string;
  updatedAt: string;
}

/** Returned ONLY once to the authenticated Admin staff when creating a quote */
export interface CreatedQuotationWithLinkDto {
  quotation: QuotationSummaryDto & {
    inclusions: string[];
    exclusions: string[];
    notes: string | null;
    items: QuotationItemDto[];
  };
  shareUrl: string;
  emailSent: boolean;
}

/** Public view of a single quotation accessed strictly via its secret SHA-256 hashed token */
export interface PublicQuotationViewDto {
  quoteNumber: string;
  referenceCode: string;
  title: string;
  currency: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  inclusions: string[];
  exclusions: string[];
  notes: string | null;
  validUntil: string;
  isExpired: boolean;
  status: QuotationStatus;
  touristFeedback: string | null;
  respondedAt: string | null;
  traveler: {
    fullName: string;
    country: string | null;
    hotelTier: string | null;
    packageTitle: string | null;
    routeStops: string[];
    startDate: string | null;
    endDate: string | null;
    tripDays: number | null;
    adults: number;
    children: number;
    largeBags: number;
    mediumBags: number;
    cabinBags: number;
    matchedVehicleLabel: string | null;
  };
  agency: {
    name: string;
    contactEmail: string | null;
    whatsappNumber: string | null;
  };
  assignedVehicle: {
    registrationNumber: string;
    name: string;
    make: string;
    model: string;
    category: string;
    passengerCapacity: number;
    largeLuggageCap: number;
    mediumLuggageCap: number;
    cabinLuggageCap: number;
    facilities: string[];
    imageUrl: string | null;
  } | null;
  assignedDriver: {
    fullName: string;
    experienceYears: number;
    photoUrl: string | null;
  } | null;
  assignedGuide: {
    fullName: string;
    languages: string[];
    qualifications: string | null;
    experienceYears: number;
    photoUrl: string | null;
  } | null;
  items: QuotationItemDto[];
  createdAt: string;
}

// ============================================================================
// Public Contact Us (Zero-Leakage) & Direct Admin Email Replies
// ============================================================================

function stripContactHtml(value: string): string {
  return value.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim();
}

export const CONTACT_INQUIRY_TOPICS = [
  'General Travel Question',
  'Custom Tour & Itinerary Help',
  'Vehicle & Chauffeur Inquiry',
  'Existing Quotation / Booking Support',
  'Partnership / Other',
] as const;

export const submitPublicContactSchema = z.object({
  name: z
    .string()
    .transform(stripContactHtml)
    .pipe(z.string().min(2, 'Please enter your name').max(100, 'Name must be 100 characters or fewer')),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(150, 'Email must be 150 characters or fewer')
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .transform(stripContactHtml)
    .pipe(z.string().max(40, 'WhatsApp number must be 40 characters or fewer'))
    .optional()
    .or(z.literal('')),
  country: z
    .string()
    .transform(stripContactHtml)
    .pipe(z.string().max(100, 'Country must be 100 characters or fewer'))
    .optional()
    .or(z.literal('')),
  travelDates: z
    .string()
    .transform(stripContactHtml)
    .pipe(z.string().max(100, 'Travel dates must be 100 characters or fewer'))
    .optional()
    .or(z.literal('')),
  subject: z
    .string()
    .transform(stripContactHtml)
    .pipe(z.string().min(2, 'Please select an inquiry topic').max(150)),
  message: z
    .string()
    .transform((v) => v.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim())
    .pipe(
      z
        .string()
        .min(5, 'Please write a short message')
        .max(2000, 'Message cannot exceed 2000 characters')
    ),
  /** Client render timestamp (ms) used for >= 3-second minimum fill-time bot check */
  formLoadedAt: z.coerce.number().int().positive().optional(),
  /** Non-autofillable hidden honeypot — must remain empty for human visitors */
  zey_hp_contact: z.string().max(200).optional().default(''),
});

export type SubmitPublicContactInput = z.infer<typeof submitPublicContactSchema>;

/** Minimal zero-leakage confirmation receipt returned by POST /api/public/contact */
export interface PublicContactReceiptDto {
  referenceCode: string;
}

export const createInquiryReplySchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, 'Email subject is required')
    .max(255, 'Subject cannot exceed 255 characters'),
  body: z
    .string()
    .trim()
    .min(2, 'Reply message is required')
    .max(5000, 'Reply cannot exceed 5000 characters'),
  markAsClosed: z.boolean().optional().default(false),
});

export type CreateInquiryReplyInput = z.infer<typeof createInquiryReplySchema>;

export interface InquiryReplyDto {
  id: string;
  inquiryId: string;
  subject: string;
  body: string;
  repliedById: string;
  repliedByName: string;
  repliedByEmail: string;
  emailNotificationId: string | null;
  deliveryStatus: 'QUEUED' | 'SENT' | 'FAILED' | 'CANCELLED' | null;
  deliveryError: string | null;
  sentAt: string | null;
  createdAt: string;
}
