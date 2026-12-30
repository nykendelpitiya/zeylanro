import crypto from 'crypto';
import type {
  CreatedQuotationWithLinkDto,
  CreateInquiryReplyInput,
  CreatePublicInquiryInput,
  CreateQuotationInput,
  InquiryDto,
  InquiryReplyDto,
  PublicContactReceiptDto,
  PublicInquiryReceiptDto,
  PublicQuotationViewDto,
  RequestStatus,
  RespondToQuotationInput,
  SubmitPublicContactInput,
} from '@zeylanro/shared';
import { env } from '../../config/env';
import { triggerNotificationDrainAsync } from '../../jobs/email-scheduler.job';
import { AppError } from '../../middlewares/error.middleware';
import { generateBookingCode } from '../../utils/reference-code';
import { enqueueNotification } from '../notifications/notifications.repo';
import * as inquiriesRepo from './inquiries.repo';

async function generateUniqueInquiryCode(agencyId: string): Promise<string> {
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = generateBookingCode(env.INQUIRY_REFERENCE_PREFIX, 4);
    const exists = await inquiriesRepo.inquiryReferenceExists(agencyId, candidate);
    if (!exists) return candidate;
  }
  return generateBookingCode(env.INQUIRY_REFERENCE_PREFIX, 5);
}

async function generateUniqueQuoteNumber(agencyId: string): Promise<string> {
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = generateBookingCode(env.QUOTE_NUMBER_PREFIX, 4);
    const exists = await inquiriesRepo.quotationNumberExists(agencyId, candidate);
    if (!exists) return candidate;
  }
  return generateBookingCode(env.QUOTE_NUMBER_PREFIX, 5);
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function buildSummaryLine(input: CreatePublicInquiryInput): string {
  if (input.inquiryType === 'GENERAL_CONTACT') {
    return 'General website inquiry';
  }
  const routePart = input.packageTitle
    ? input.packageTitle
    : input.routeStops.length > 0
      ? input.routeStops.join(' -> ')
      : 'Custom Sri Lanka itinerary';
  const guests = input.adults + input.children;
  const bags = input.largeBags + input.mediumBags + input.cabinBags;
  const days = input.tripDays ? `${input.tripDays} days` : 'Flexible days';
  const vehicle = input.matchedVehicleLabel ? ` · ${input.matchedVehicleLabel}` : '';
  return `${routePart} · ${days} · ${guests} guests · ${bags} bags${vehicle}`;
}

// ============================================================================
// 1. Public Write-Only Inquiry Submission (Honeypot + Minimal Safe Receipt)
// ============================================================================

export async function submitPublicInquiry(
  input: CreatePublicInquiryInput,
  sourceIp: string | null
): Promise<PublicInquiryReceiptDto> {
  // Honeypot Anti-Spam Protection: silently reject bots without DB write or email
  if (input.website && input.website.trim().length > 0) {
    const dummyCode = generateBookingCode(env.INQUIRY_REFERENCE_PREFIX, 4);
    console.warn('[Anti-Spam] Honeypot field populated — silently dropped inquiry submission.');
    return {
      referenceCode: dummyCode,
      message: `Thank you! Reference: ${dummyCode}`,
    };
  }

  const agencyId = await inquiriesRepo.resolveDefaultAgencyId();
  if (!agencyId) {
    throw new AppError(
      'Service is temporarily unavailable. Please try again shortly.',
      503,
      'AGENCY_NOT_FOUND'
    );
  }

  const referenceCode = await generateUniqueInquiryCode(agencyId);

  const inserted = await inquiriesRepo.insertPublicInquiry({
    agencyId,
    referenceCode,
    input,
    sourceIp,
  });

  // Queue automated email notifications (Agency + Tourist receipt) & dispatch asynchronously
  const summaryLine = buildSummaryLine(input);
  const label =
    input.inquiryType === 'CUSTOM_QUOTE' ? 'New Custom Quote Request' : 'New Contact Inquiry';

  await Promise.all([
    enqueueNotification({
      agencyId,
      recipientEmail: env.AGENCY_NOTIFICATION_EMAIL,
      replyToEmail: input.email,
      templateKey: 'INQUIRY_RECEIVED_ADMIN',
      subject: `[${inserted.referenceCode}] ${label} — ${input.fullName}`,
      payload: {
        referenceCode: inserted.referenceCode,
        inquiryType: input.inquiryType,
        fullName: input.fullName,
        email: input.email,
        whatsapp: input.whatsapp || input.phone || null,
        country: input.country || null,
        summaryLine,
        message: input.message || null,
      },
    }),
    enqueueNotification({
      agencyId,
      recipientEmail: input.email,
      templateKey: 'INQUIRY_RECEIVED_TOURIST',
      subject: `We Received Your Request (${inserted.referenceCode}) — ZEYLANRO Travels`,
      payload: {
        referenceCode: inserted.referenceCode,
        fullName: input.fullName,
        country: input.country || null,
        summaryLine,
      },
    }),
  ]);
  triggerNotificationDrainAsync();

  // Minimal safe response — never return database rows
  return {
    referenceCode: inserted.referenceCode,
    message: `Thank you! Your request has been received. Reference: ${inserted.referenceCode}`,
  };
}

// ============================================================================
// 2. Protected Admin & Staff Inquiry Inbox (Strict Multi-Agency Isolation)
// ============================================================================

export async function listTeamResources(agencyId: string) {
  return inquiriesRepo.findAvailableTeamResources(agencyId);
}

export async function listAdminInquiries(
  agencyId: string,
  filters: { status?: string; type?: string }
): Promise<InquiryDto[]> {
  return inquiriesRepo.findAdminInquiries(agencyId, filters);
}

export async function getAdminInquiry(
  agencyId: string,
  inquiryId: string
): Promise<InquiryDto> {
  const inquiry = await inquiriesRepo.findAdminInquiryById(agencyId, inquiryId);
  if (!inquiry) {
    throw new AppError('Inquiry not found.', 404, 'INQUIRY_NOT_FOUND');
  }
  return inquiry;
}

export async function updateAdminInquiryStatus(
  agencyId: string,
  inquiryId: string,
  status: RequestStatus,
  staffNotes?: string | null
): Promise<InquiryDto> {
  const updated = await inquiriesRepo.updateAdminInquiryStatus(
    agencyId,
    inquiryId,
    status,
    staffNotes
  );
  if (!updated) {
    throw new AppError('Inquiry not found.', 404, 'INQUIRY_NOT_FOUND');
  }
  return updated;
}

// ============================================================================
// 3. Create Secure Tokenized Quotation (SHA-256 Hash Only in PostgreSQL)
// ============================================================================

export async function createQuotationForInquiry(params: {
  agencyId: string;
  actorUserId: string;
  inquiryId: string;
  input: CreateQuotationInput;
}): Promise<CreatedQuotationWithLinkDto> {
  const inquiry = await inquiriesRepo.findAdminInquiryById(params.agencyId, params.inquiryId);
  if (!inquiry) {
    throw new AppError('Inquiry not found for your agency.', 404, 'INQUIRY_NOT_FOUND');
  }

  // Generate 256-bit cryptographically random secret token; store ONLY its SHA-256 hash
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const quoteNumber = await generateUniqueQuoteNumber(params.agencyId);

  const normalizedItems = params.input.items.map((item) => {
    const lineTotal = Number((item.quantity * item.unitPrice).toFixed(2));
    return {
      title: item.title,
      description: item.description || null,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice.toFixed(2)),
      lineTotal,
    };
  });

  const subtotal = Number(
    normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const discount = Number(Math.min(subtotal, params.input.discount).toFixed(2));
  const totalAmount = Number(Math.max(0, subtotal - discount).toFixed(2));

  const validDays = params.input.validDays ?? env.QUOTE_DEFAULT_VALID_DAYS;
  const validUntil = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000);

  const { quotation } = await inquiriesRepo.createQuotationTransaction({
    agencyId: params.agencyId,
    inquiryId: inquiry.id,
    actorUserId: params.actorUserId,
    quoteNumber,
    tokenHash,
    title: params.input.title,
    currency: params.input.currency.toUpperCase(),
    subtotal,
    discount,
    totalAmount,
    vehicleId: params.input.vehicleId || null,
    driverId: params.input.driverId || null,
    guideId: params.input.guideId || null,
    inclusions: params.input.inclusions,
    exclusions: params.input.exclusions,
    notes: params.input.notes || null,
    validUntil,
    items: normalizedItems,
  });

  const baseUrl = env.FRONTEND_URL.replace(/\/$/, '');
  const shareUrl = `${baseUrl}/quote/${rawToken}`;

  await enqueueNotification({
    agencyId: params.agencyId,
    quotationId: quotation.id,
    recipientEmail: inquiry.email,
    templateKey: 'QUOTATION_LINK_SENT',
    subject: `Your Private Sri Lanka Quote (${quotation.quoteNumber}) — ZEYLANRO Travels`,
    payload: {
      touristName: inquiry.fullName,
      quoteNumber: quotation.quoteNumber,
      title: quotation.title,
      totalAmount: quotation.totalAmount,
      currency: quotation.currency,
      validUntil: quotation.validUntil,
      shareUrl,
    },
  });
  triggerNotificationDrainAsync();

  const emailSent = Boolean(env.SMTP_HOST);

  return {
    quotation,
    shareUrl,
    emailSent,
  };
}

// ============================================================================
// 4. Public Secret-Token Quotation Access (Zero Login, Unguessable Token)
// ============================================================================

export async function getPublicQuotationByToken(
  rawToken: string
): Promise<PublicQuotationViewDto> {
  if (!/^[a-f0-9]{64}$/i.test(rawToken)) {
    throw new AppError('Invalid or expired quotation link.', 404, 'QUOTATION_NOT_FOUND');
  }

  const tokenHash = hashToken(rawToken);
  const quotation = await inquiriesRepo.findPublicQuotationByTokenHash(tokenHash);
  if (!quotation) {
    throw new AppError('Invalid or expired quotation link.', 404, 'QUOTATION_NOT_FOUND');
  }

  return quotation;
}

export async function respondToPublicQuotation(
  rawToken: string,
  input: RespondToQuotationInput
): Promise<{ status: string; message: string }> {
  if (!/^[a-f0-9]{64}$/i.test(rawToken)) {
    throw new AppError('Invalid or expired quotation link.', 404, 'QUOTATION_NOT_FOUND');
  }

  const tokenHash = hashToken(rawToken);
  const existing = await inquiriesRepo.findPublicQuotationByTokenHash(tokenHash);
  if (!existing) {
    throw new AppError('Invalid or expired quotation link.', 404, 'QUOTATION_NOT_FOUND');
  }
  if (existing.isExpired) {
    throw new AppError(
      'This quotation link has expired. Please contact our Colombo desk for an updated quote.',
      410,
      'QUOTATION_EXPIRED'
    );
  }

  const updated = await inquiriesRepo.recordTouristQuotationResponse({
    tokenHash,
    decision: input.decision,
    feedback: input.feedback || null,
  });

  if (!updated) {
    throw new AppError('Quotation not found.', 404, 'QUOTATION_NOT_FOUND');
  }

  const defaultAgencyId = await inquiriesRepo.resolveDefaultAgencyId();
  if (defaultAgencyId) {
    const actionLabel =
      input.decision === 'ACCEPTED' ? 'Quotation Accepted!' : 'Changes Requested on Quote';
    await enqueueNotification({
      agencyId: defaultAgencyId,
      recipientEmail: env.AGENCY_NOTIFICATION_EMAIL,
      templateKey: 'QUOTATION_RESPONSE_ALERT',
      subject: `[${updated.quoteNumber}] ${actionLabel} — ${updated.touristName}`,
      payload: {
        quoteNumber: updated.quoteNumber,
        referenceCode: updated.referenceCode,
        touristName: updated.touristName,
        decision: input.decision,
        feedback: input.feedback || null,
      },
    });
    triggerNotificationDrainAsync();
  }

  return {
    status: updated.status,
    message:
      input.decision === 'ACCEPTED'
        ? 'Thank you! Your quotation has been accepted. Our Colombo team will confirm your booking shortly.'
        : 'Thank you! We received your requested changes and will send an updated quote soon.',
  };
}

// ============================================================================
// 5. Public Write-Only Contact Us Submission (Zero-Leakage + Bot Guardrails)
// ============================================================================

export async function submitPublicContact(
  input: SubmitPublicContactInput,
  sourceIp: string | null
): Promise<PublicContactReceiptDto> {
  // 1. Silent honeypot trap: return fake 200 receipt without DB write
  if (input.zey_hp_contact && input.zey_hp_contact.trim().length > 0) {
    return {
      referenceCode: generateBookingCode(env.INQUIRY_REFERENCE_PREFIX, 4),
    };
  }

  // 2. Minimum Fill-Time Check (reject automated bots completing under 3 seconds)
  if (
    typeof input.formLoadedAt === 'number' &&
    env.CONTACT_MIN_FILL_TIME_MS > 0 &&
    Date.now() - input.formLoadedAt < env.CONTACT_MIN_FILL_TIME_MS
  ) {
    throw new AppError(
      'Please take a moment to review your message before submitting.',
      400,
      'SUBMISSION_TOO_FAST'
    );
  }

  const agencyId = await inquiriesRepo.resolveDefaultAgencyId();
  if (!agencyId) {
    throw new AppError(
      'Service is temporarily unavailable. Please try again shortly.',
      503,
      'AGENCY_NOT_FOUND'
    );
  }

  const referenceCode = await generateUniqueInquiryCode(agencyId);

  const formattedMessage = input.travelDates
    ? `Approximate Travel Dates: ${input.travelDates}\n\n${input.message}`
    : input.message;

  const inserted = await inquiriesRepo.insertPublicInquiry({
    agencyId,
    referenceCode,
    input: {
      inquiryType: 'GENERAL_CONTACT',
      fullName: input.name,
      email: input.email,
      phone: input.phone || undefined,
      whatsapp: input.phone || undefined,
      country: input.country || undefined,
      packageTitle: input.subject,
      routeStops: [],
      adults: 1,
      children: 0,
      largeBags: 0,
      mediumBags: 0,
      cabinBags: 0,
      message: formattedMessage,
      website: '',
    },
    sourceIp,
  });

  // Queue non-blocking confirmation & admin alert emails
  await Promise.all([
    enqueueNotification({
      agencyId,
      recipientEmail: env.AGENCY_NOTIFICATION_EMAIL,
      replyToEmail: input.email,
      templateKey: 'INQUIRY_RECEIVED_ADMIN',
      subject: `[${inserted.referenceCode}] New Contact Message: ${input.subject}`,
      payload: {
        referenceCode: inserted.referenceCode,
        inquiryType: 'GENERAL_CONTACT',
        fullName: input.name,
        email: input.email,
        whatsapp: input.phone || null,
        country: input.country || null,
        summaryLine: input.travelDates ? `${input.subject} (${input.travelDates})` : input.subject,
        message: formattedMessage,
      },
    }),
    enqueueNotification({
      agencyId,
      recipientEmail: input.email,
      templateKey: 'INQUIRY_RECEIVED_TOURIST',
      subject: `We Received Your Message (${inserted.referenceCode}) — ZEYLANRO Travels`,
      payload: {
        referenceCode: inserted.referenceCode,
        fullName: input.name,
        country: input.country || null,
        summaryLine: input.subject,
      },
    }),
  ]);
  triggerNotificationDrainAsync();

  // Minimal zero-leakage confirmation payload ONLY
  return {
    referenceCode: inserted.referenceCode,
  };
}

// ============================================================================
// 6. Direct Admin Email Replies (Thread + Atomic Send)
// ============================================================================

export async function listInquiryReplies(
  agencyId: string,
  inquiryId: string
): Promise<InquiryReplyDto[]> {
  return inquiriesRepo.findInquiryReplies(agencyId, inquiryId);
}

export async function sendInquiryReply(params: {
  agencyId: string;
  inquiryId: string;
  actorUserId: string;
  actorName: string;
  ipAddress: string | null;
  input: CreateInquiryReplyInput;
}): Promise<{ reply: InquiryReplyDto; updatedStatus: RequestStatus }> {
  const result = await inquiriesRepo.createInquiryReplyTransaction({
    agencyId: params.agencyId,
    inquiryId: params.inquiryId,
    actorUserId: params.actorUserId,
    actorName: params.actorName,
    ipAddress: params.ipAddress,
    subject: params.input.subject,
    body: params.input.body,
    markAsClosed: params.input.markAsClosed ?? false,
  });

  // Dispatch immediately in background via Brevo SMTP
  triggerNotificationDrainAsync();

  return result;
}
