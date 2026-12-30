import { env } from '../../config/env';
import { renderZeylanroEmail, type DetailRow } from '../../utils/mailer';

type PayloadRecord = Record<string, unknown>;

function str(payload: PayloadRecord, key: string, fallback = ''): string {
  const v = payload[key];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

function num(payload: PayloadRecord, key: string, fallback = 0): number {
  const v = Number(payload[key]);
  return Number.isFinite(v) ? v : fallback;
}

function maskUrlTokens(text: string): string {
  return text.replace(/(\/quote\/)[A-Za-z0-9_-]{8,}/g, '$1••••••••');
}

/**
 * Produces a safe, token-masked summary string for the Admin Notifications log UI.
 * Never leaks secret quotation tokens or raw password-reset links.
 */
export function buildMaskedPayloadSummary(templateKey: string, payload: PayloadRecord): string {
  const parts: string[] = [];
  const customer = str(payload, 'customerName') || str(payload, 'touristName') || str(payload, 'fullName');
  const bookingRef = str(payload, 'bookingReference');
  const quoteNum = str(payload, 'quoteNumber');
  const reqRef = str(payload, 'referenceCode');
  const tour = str(payload, 'tourTitle') || str(payload, 'title');
  const start = str(payload, 'startDate');
  const entityLabel = str(payload, 'entityLabel');

  if (customer) parts.push(`Traveler: ${customer}`);
  if (bookingRef) parts.push(`Booking: ${bookingRef}`);
  if (quoteNum) parts.push(`Quote: ${quoteNum}`);
  if (reqRef) parts.push(`Ref: ${reqRef}`);
  if (tour) parts.push(tour);
  if (start) parts.push(`Starts: ${start}`);
  if (entityLabel) parts.push(entityLabel);

  if (parts.length === 0) {
    return `${templateKey.replace(/_/g, ' ')}`;
  }
  return maskUrlTokens(parts.join(' · '));
}

/**
 * Deterministic HTML renderer reconstructing any ZEYLANRO email cleanly
 * from template_key + structured payload (JSONB). Used for both initial dispatch and manual Resend.
 */
export function renderNotificationEmailHtml(
  templateKey: string,
  payload: PayloadRecord
): string {
  const baseUrl = env.FRONTEND_URL.replace(/\/$/, '');

  switch (templateKey) {
    case 'INQUIRY_RECEIVED_ADMIN': {
      const refCode = str(payload, 'referenceCode', 'ZR-0000');
      const fullName = str(payload, 'fullName', 'Traveler');
      const email = str(payload, 'email');
      const whatsapp = str(payload, 'whatsapp');
      const country = str(payload, 'country');
      const summaryLine = str(payload, 'summaryLine', 'Sri Lanka Private Tour');
      const message = str(payload, 'message');
      const inquiryType = str(payload, 'inquiryType', 'CUSTOM_QUOTE');
      const label =
        inquiryType === 'CUSTOM_QUOTE' ? 'New Custom Quote Request' : 'New Contact Inquiry';

      const details: DetailRow[] = [
        { label: 'Booking Code', value: refCode, highlight: true },
        { label: 'Traveler', value: fullName },
        ...(email ? [{ label: 'Email', value: email }] : []),
        ...(whatsapp ? [{ label: 'WhatsApp / Phone', value: whatsapp }] : []),
        ...(country ? [{ label: 'Country', value: country }] : []),
        { label: 'Trip Summary', value: summaryLine },
      ];

      return renderZeylanroEmail({
        eyebrow: 'Admin Portal Alert',
        heading: label,
        greeting: 'Hello ZEYLANRO Team,',
        intro: `A new private inquiry has been submitted by ${fullName} and saved securely to PostgreSQL.`,
        badgeLabel: 'Reference Code',
        badgeValue: refCode,
        details,
        noteTitle: message ? 'Traveler Notes' : undefined,
        noteBody: message || undefined,
        ctaLabel: 'Open Admin Inbox',
        ctaUrl: `${baseUrl}/dashboard/inquiries`,
        footerHint:
          'Reply directly to this email or build a private tokenized quote inside the Admin Portal.',
      });
    }

    case 'INQUIRY_RECEIVED_TOURIST': {
      const refCode = str(payload, 'referenceCode', 'ZR-0000');
      const fullName = str(payload, 'fullName', 'Traveler');
      const summaryLine = str(payload, 'summaryLine', 'Sri Lanka Private Tour');
      const country = str(payload, 'country');

      const details: DetailRow[] = [
        { label: 'Trip Plan', value: summaryLine },
        ...(country ? [{ label: 'Country', value: country }] : []),
        { label: 'Expected Reply', value: 'Within 12 Hours', highlight: true },
      ];

      return renderZeylanroEmail({
        eyebrow: 'Inquiry Received',
        heading: 'Welcome to ZEYLANRO Travels',
        greeting: `Warm greetings, ${fullName}`,
        intro:
          'Thank you for planning your Sri Lanka journey with us. We have received your travel request, and our specialists are reviewing your itinerary and vehicle match. Your personalized online quotation will arrive within 12 hours.',
        badgeLabel: 'Your Booking Code',
        badgeValue: refCode,
        details,
        footerHint:
          'Keep this booking code handy if you message us on WhatsApp. Your details remain strictly private.',
      });
    }

    case 'INQUIRY_DIRECT_REPLY': {
      const customerName = str(payload, 'customerName', 'Traveler');
      const refCode = str(payload, 'referenceCode', 'ZR-0000');
      const staffName = str(payload, 'staffName', 'ZEYLANRO Travel Specialist');
      const replyBody = typeof payload.replyBody === 'string' ? payload.replyBody.trim() : '';

      return renderZeylanroEmail({
        eyebrow: 'Response From Colombo Desk',
        heading: 'Reply to Your Sri Lanka Inquiry',
        greeting: `Warm greetings, ${customerName}`,
        intro: `Thank you for reaching out to ZEYLANRO Travels. ${staffName} has responded to your inquiry (${refCode}) below:`,
        badgeLabel: 'Inquiry Reference',
        badgeValue: refCode,
        details: [
          { label: 'Handled By', value: staffName },
          { label: 'Reference Code', value: refCode, highlight: true },
        ],
        noteTitle: 'Message From Our Team',
        noteBody: replyBody,
        footerHint:
          'Simply reply directly to this email if you have any follow-up questions — your message goes straight to our Colombo team.',
      });
    }

    case 'QUOTATION_LINK_SENT': {
      const touristName = str(payload, 'touristName', 'Traveler');
      const quoteNumber = str(payload, 'quoteNumber', 'ZQ-0000');
      const title = str(payload, 'title', 'Private Sri Lanka Tour');
      const currency = str(payload, 'currency', 'USD');
      const totalAmount = num(payload, 'totalAmount', 0);
      const validUntil = str(payload, 'validUntil').slice(0, 10);
      const shareUrl = str(payload, 'shareUrl', baseUrl);

      const formattedPrice = `${currency} ${totalAmount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      return renderZeylanroEmail({
        eyebrow: 'Private Online Quotation',
        heading: 'Your Personalized Sri Lanka Quote Is Ready',
        greeting: `Warm greetings, ${touristName}`,
        intro: `Our Colombo travel specialists have prepared your private quotation for ${title}. Review your vehicle, travel team, and transparent price breakdown online.`,
        badgeLabel: 'Quotation Number',
        badgeValue: quoteNumber,
        details: [
          { label: 'Tour Plan', value: title },
          { label: 'Total Price', value: formattedPrice, highlight: true },
          ...(validUntil ? [{ label: 'Valid Until', value: validUntil }] : []),
        ],
        ctaLabel: 'View Your Private Online Quote',
        ctaUrl: shareUrl,
        footerHint:
          'This private link is unique to your trip. No account is needed to review, accept, or request changes.',
      });
    }

    case 'QUOTATION_RESPONSE_ALERT': {
      const quoteNumber = str(payload, 'quoteNumber', 'ZQ-0000');
      const referenceCode = str(payload, 'referenceCode', 'ZR-0000');
      const touristName = str(payload, 'touristName', 'Traveler');
      const decision = str(payload, 'decision', 'ACCEPTED');
      const feedback = str(payload, 'feedback');
      const isAccepted = decision === 'ACCEPTED';
      const actionLabel = isAccepted ? 'Quotation Accepted!' : 'Changes Requested on Quote';

      return renderZeylanroEmail({
        eyebrow: 'Tourist Quote Decision',
        heading: actionLabel,
        greeting: 'Hello ZEYLANRO Team,',
        intro: isAccepted
          ? `${touristName} has accepted quotation ${quoteNumber}. You can now convert it into a confirmed booking.`
          : `${touristName} requested adjustments to quotation ${quoteNumber}. Review their note below.`,
        badgeLabel: 'Quotation Number',
        badgeValue: quoteNumber,
        details: [
          { label: 'Booking Code', value: referenceCode },
          { label: 'Traveler', value: touristName },
          {
            label: 'Decision',
            value: isAccepted ? 'Accepted' : 'Changes Requested',
            highlight: true,
          },
        ],
        noteTitle: feedback ? 'Tourist Feedback' : undefined,
        noteBody: feedback || undefined,
        ctaLabel: 'Open Admin Inbox',
        ctaUrl: `${baseUrl}/dashboard/inquiries`,
        footerHint: 'Log in to the Admin Portal to respond or finalize the tour booking.',
      });
    }

    case 'BOOKING_CONFIRMED': {
      const touristName = str(payload, 'touristName', 'Traveler');
      const bookingReference = str(payload, 'bookingReference', 'ZB-0000');
      const tourTitle = str(payload, 'tourTitle', 'Private Sri Lanka Tour');
      const startDate = str(payload, 'startDate');
      const endDate = str(payload, 'endDate');
      const currency = str(payload, 'currency', 'USD');
      const agreedAmount = num(payload, 'agreedAmount', 0);
      const vehicleLabel = str(payload, 'vehicleLabel');
      const driverLabel = str(payload, 'driverLabel');
      const driverPhone = str(payload, 'driverPhone');
      const guideLabel = str(payload, 'guideLabel');

      const formattedAmount = `${currency} ${agreedAmount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      const details: DetailRow[] = [
        { label: 'Tour', value: tourTitle },
        { label: 'Tour Dates', value: `${startDate} to ${endDate}` },
        { label: 'Agreed Total', value: formattedAmount, highlight: true },
        ...(vehicleLabel ? [{ label: 'Confirmed Vehicle', value: vehicleLabel }] : []),
        ...(driverLabel ? [{ label: 'Your Chauffeur', value: driverLabel }] : []),
        ...(driverPhone ? [{ label: 'Chauffeur Contact', value: driverPhone }] : []),
        ...(guideLabel ? [{ label: 'Tour Guide', value: guideLabel }] : []),
      ];

      return renderZeylanroEmail({
        eyebrow: 'Booking Confirmation',
        heading: 'Your Sri Lanka Journey Is Confirmed',
        greeting: `Warm greetings, ${touristName}`,
        intro:
          'Thank you for choosing ZEYLANRO Travels. Your private tour is officially confirmed, and your dedicated vehicle and chauffeur are now reserved exclusively for your travel dates. We look forward to welcoming you to Sri Lanka and crafting a memorable journey.',
        badgeLabel: 'Booking Confirmation Code',
        badgeValue: bookingReference,
        details,
        footerHint:
          'Please keep your booking code and chauffeur contact details handy for airport pickup. Simply reply to this email if you need any assistance before arrival.',
      });
    }

    case 'TRIP_REMINDER': {
      const touristName = str(payload, 'touristName', 'Traveler');
      const bookingReference = str(payload, 'bookingReference', 'ZB-0000');
      const tourTitle = str(payload, 'tourTitle', 'Private Sri Lanka Tour');
      const startDate = str(payload, 'startDate');
      const endDate = str(payload, 'endDate');
      const vehicleLabel = str(payload, 'vehicleLabel');
      const driverLabel = str(payload, 'driverLabel');
      const driverPhone = str(payload, 'driverPhone');
      const guideLabel = str(payload, 'guideLabel');

      const details: DetailRow[] = [
        { label: 'Tour', value: tourTitle },
        { label: 'Departure Date', value: startDate, highlight: true },
        { label: 'Tour Dates', value: `${startDate} to ${endDate}` },
        ...(vehicleLabel ? [{ label: 'Reserved Vehicle', value: vehicleLabel }] : []),
        ...(driverLabel ? [{ label: 'Your Chauffeur', value: driverLabel }] : []),
        ...(driverPhone ? [{ label: 'Chauffeur Contact', value: driverPhone }] : []),
        ...(guideLabel ? [{ label: 'Tour Guide', value: guideLabel }] : []),
      ];

      return renderZeylanroEmail({
        eyebrow: 'Upcoming Sri Lanka Tour',
        heading: 'Your Journey Begins Soon',
        greeting: `Warm greetings, ${touristName}`,
        intro:
          'We are excited to welcome you to Sri Lanka shortly! Everything is in place for your private journey. Please review your confirmed vehicle and chauffeur details below before departure.',
        badgeLabel: 'Booking Confirmation Code',
        badgeValue: bookingReference,
        details,
        noteTitle: 'Airport & Pickup Tip',
        noteBody:
          'Your chauffeur will meet you with a ZEYLANRO name board at the arrival lobby. Feel free to share your flight number or arrival updates by replying to this email.',
        footerHint: 'Safe travels — our Colombo operations team is on standby 24/7 for your arrival.',
      });
    }

    case 'DRIVER_LICENSE_EXPIRY': {
      const driverName = str(payload, 'entityLabel', 'Driver');
      const licenseNumber = str(payload, 'licenseNumber');
      const expiryDate = str(payload, 'expiryDate');
      const daysRemaining = num(payload, 'daysRemaining', 0);

      return renderZeylanroEmail({
        eyebrow: 'Fleet Compliance Alert',
        heading: 'Driver License Renewal Required',
        greeting: 'Hello ZEYLANRO Operations,',
        intro: `A licensed chauffeur in your fleet has a driving license expiring soon. Please schedule renewal to avoid trip dispatch interruptions.`,
        details: [
          { label: 'Driver', value: driverName, highlight: true },
          ...(licenseNumber ? [{ label: 'License No.', value: licenseNumber }] : []),
          ...(expiryDate ? [{ label: 'Expiry Date', value: expiryDate }] : []),
          {
            label: 'Status',
            value: daysRemaining <= 0 ? 'Expired' : `Expires in ${daysRemaining} days`,
            highlight: true,
          },
        ],
        ctaLabel: 'Open Fleet & Drivers',
        ctaUrl: `${baseUrl}/dashboard/fleet`,
        footerHint: 'Automated compliance reminder from ZEYLANRO Fleet Operations.',
      });
    }

    case 'VEHICLE_MAINTENANCE_UPCOMING': {
      const vehicleName = str(payload, 'entityLabel', 'Vehicle');
      const startDate = str(payload, 'startDate');
      const endDate = str(payload, 'endDate');
      const reason = str(payload, 'reason', 'Scheduled maintenance');

      return renderZeylanroEmail({
        eyebrow: 'Fleet Maintenance Reminder',
        heading: 'Upcoming Vehicle Maintenance Block',
        greeting: 'Hello ZEYLANRO Operations,',
        intro: `A scheduled maintenance block is starting soon for ${vehicleName}. Confirm workshop coordination and ensure no active bookings require reassignment.`,
        details: [
          { label: 'Vehicle', value: vehicleName, highlight: true },
          { label: 'Maintenance Dates', value: `${startDate} to ${endDate}` },
          { label: 'Reason', value: reason },
        ],
        ctaLabel: 'Manage Fleet Schedule',
        ctaUrl: `${baseUrl}/dashboard/fleet`,
        footerHint: 'Automated maintenance reminder from ZEYLANRO Fleet Operations.',
      });
    }

    case 'QUOTATION_EXPIRING': {
      const quoteNumber = str(payload, 'quoteNumber', 'ZQ-0000');
      const customerName = str(payload, 'customerName', 'Traveler');
      const title = str(payload, 'title', 'Private Tour');
      const validUntil = str(payload, 'validUntil');

      return renderZeylanroEmail({
        eyebrow: 'Sales Follow-Up Alert',
        heading: 'Quotation Expiring Within 24 Hours',
        greeting: 'Hello ZEYLANRO Team,',
        intro: `Private quotation ${quoteNumber} for ${customerName} expires within 24 hours and has not yet been accepted. Consider a polite WhatsApp follow-up.`,
        badgeLabel: 'Quotation Number',
        badgeValue: quoteNumber,
        details: [
          { label: 'Traveler', value: customerName },
          { label: 'Tour Plan', value: title },
          { label: 'Expires On', value: validUntil, highlight: true },
        ],
        ctaLabel: 'Open Inquiries & Quotes',
        ctaUrl: `${baseUrl}/dashboard/inquiries`,
        footerHint: 'Automated follow-up alert from ZEYLANRO Sales Operations.',
      });
    }

    default: {
      return renderZeylanroEmail({
        eyebrow: 'ZEYLANRO Notification',
        heading: str(payload, 'title', 'Agency Notification'),
        greeting: 'Hello,',
        intro: str(payload, 'message', 'You have a new update from ZEYLANRO Travels.'),
        details: [],
        footerHint: 'ZEYLANRO Travels · Colombo, Sri Lanka',
      });
    }
  }
}
