import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env';

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.SMTP_HOST) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      ...(env.SMTP_USER && env.SMTP_PASS
        ? {
            auth: {
              user: env.SMTP_USER,
              pass: env.SMTP_PASS,
            },
          }
        : {}),
    });
  }
  return cachedTransporter;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface DetailRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export async function sendRenderedHtmlEmail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string | null;
}): Promise<{ delivered: boolean; skippedReason?: string }> {
  const transporter = getTransporter();
  if (!transporter) {
    return {
      delivered: false,
      skippedReason: 'SMTP_HOST is not configured in backend/.env',
    };
  }

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: params.to,
    ...(params.replyTo ? { replyTo: params.replyTo } : {}),
    subject: params.subject,
    html: params.html,
  });

  return { delivered: true };
}

export function renderZeylanroEmail(params: {
  eyebrow: string;
  heading: string;
  greeting: string;
  intro: string;
  badgeLabel?: string;
  badgeValue?: string;
  details: DetailRow[];
  noteTitle?: string;
  noteBody?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerHint: string;
}): string {
  const detailsHtml = params.details
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #EAE0D8;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A686B;vertical-align:top;width:38%;">
          ${escapeHtml(row.label)}
        </td>
        <td style="padding:10px 0 10px 12px;border-bottom:1px solid #EAE0D8;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:${row.highlight ? '700' : '600'};color:${row.highlight ? '#7B1E28' : '#1F1416'};text-align:right;vertical-align:top;">
          ${escapeHtml(row.value)}
        </td>
      </tr>`
    )
    .join('');

  const badgeHtml =
    params.badgeLabel && params.badgeValue
      ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0 20px 0;background-color:#FAF6F0;border:1px solid #E3D3C5;">
        <tr>
          <td style="padding:16px 20px;text-align:center;">
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7A686B;">
              ${escapeHtml(params.badgeLabel)}
            </div>
            <div style="margin-top:6px;font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:700;letter-spacing:4px;color:#7B1E28;">
              ${escapeHtml(params.badgeValue)}
            </div>
          </td>
        </tr>
      </table>`
      : '';

  const noteHtml =
    params.noteTitle && params.noteBody
      ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;background-color:#FAF6F0;border-left:3px solid #C99738;">
        <tr>
          <td style="padding:14px 16px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#3A2A2D;">
            <div style="font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#7B1E28;margin-bottom:4px;">
              ${escapeHtml(params.noteTitle)}
            </div>
            ${escapeHtml(params.noteBody).replace(/\n/g, '<br/>')}
          </td>
        </tr>
      </table>`
      : '';

  const ctaHtml =
    params.ctaLabel && params.ctaUrl
      ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 12px 0;">
        <tr>
          <td align="center">
            <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background-color:#7B1E28;color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;text-decoration:none;padding:15px 30px;border-bottom:3px solid #F5C542;">
              ${escapeHtml(params.ctaLabel)} &rarr;
            </a>
          </td>
        </tr>
      </table>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4EFEA;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4EFEA;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E5D9CF;">
          <!-- Signature Maroon-Gold Top Stripe -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#7B1E28 0%,#F5C542 50%,#7B1E28 100%);background-color:#7B1E28;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="background-color:#7B1E28;padding:24px 28px;text-align:center;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;letter-spacing:4px;color:#FCE7A2;text-transform:uppercase;">
                ZEYLANRO
              </div>
              <div style="margin-top:4px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;letter-spacing:2.4px;color:#F3D9DC;text-transform:uppercase;">
                Private Sri Lanka Tours &middot; Colombo
              </div>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:36px 28px 28px 28px;">
              <!-- Centered Welcome Block -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="text-align:center;">
                    <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:#7B1E28;">
                      ${escapeHtml(params.eyebrow)}
                    </div>
                    <h1 style="margin:10px 0 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:700;line-height:1.25;color:#1F1416;text-align:center;">
                      ${escapeHtml(params.heading)}
                    </h1>
                    <div style="width:48px;height:2px;background-color:#C99738;margin:16px auto 18px auto;font-size:0;line-height:0;">&nbsp;</div>
                    <p style="margin:0 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:600;line-height:1.5;color:#2C1E20;text-align:center;">
                      ${escapeHtml(params.greeting)}
                    </p>
                    <p style="margin:0 auto 22px auto;max-width:480px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:#4F3E41;text-align:center;">
                      ${escapeHtml(params.intro)}
                    </p>
                  </td>
                </tr>
              </table>

              ${badgeHtml}

              <!-- Structured Details Table -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;border-top:1px solid #EAE0D8;">
                ${detailsHtml}
              </table>

              ${noteHtml}
              ${ctaHtml}

              <p style="margin:20px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#7A686B;text-align:center;">
                ${escapeHtml(params.footerHint)}
              </p>
            </td>
          </tr>

          <!-- Trust Strip -->
          <tr>
            <td style="background-color:#FAF6F0;border-top:1px solid #EAE0D8;padding:16px 24px;text-align:center;">
              <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.6px;color:#5D4A4D;">
                Private Chauffeur &nbsp;&bull;&nbsp; Transparent Pricing &nbsp;&bull;&nbsp; Zero Shop Detours
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 24px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#8D7B7E;">
              <strong>ZEYLANRO Travels</strong> &middot; Colombo, Sri Lanka<br/>
              <a href="${escapeHtml(env.FRONTEND_URL)}" style="color:#7B1E28;text-decoration:none;font-weight:600;">
                ${escapeHtml(env.FRONTEND_URL)}
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendInquiryNotificationEmails(params: {
  referenceCode: string;
  inquiryType: 'CUSTOM_QUOTE' | 'GENERAL_CONTACT';
  fullName: string;
  email: string;
  whatsapp: string | null;
  country: string | null;
  summaryLine: string;
  message: string | null;
}): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) {
    console.info(
      `[Mailer] SMTP_HOST not set in .env — skipped email for ${params.referenceCode} (${params.email}).`
    );
    return false;
  }

  const label =
    params.inquiryType === 'CUSTOM_QUOTE' ? 'New Custom Quote Request' : 'New Contact Inquiry';

  const adminDetails: DetailRow[] = [
    { label: 'Booking Code', value: params.referenceCode, highlight: true },
    { label: 'Traveler', value: params.fullName },
    { label: 'Email', value: params.email },
    ...(params.whatsapp ? [{ label: 'WhatsApp / Phone', value: params.whatsapp }] : []),
    ...(params.country ? [{ label: 'Country', value: params.country }] : []),
    { label: 'Trip Summary', value: params.summaryLine },
  ];

  const touristDetails: DetailRow[] = [
    { label: 'Trip Plan', value: params.summaryLine },
    ...(params.country ? [{ label: 'Country', value: params.country }] : []),
    { label: 'Expected Reply', value: 'Within 12 Hours', highlight: true },
  ];

  const baseUrl = env.FRONTEND_URL.replace(/\/$/, '');

  try {
    await Promise.all([
      // 1. Agency Inbox Notification
      transporter.sendMail({
        from: env.SMTP_FROM,
        to: env.AGENCY_NOTIFICATION_EMAIL,
        replyTo: params.email,
        subject: `[${params.referenceCode}] ${label} — ${params.fullName}`,
        html: renderZeylanroEmail({
          eyebrow: 'Admin Portal Alert',
          heading: label,
          greeting: 'Hello ZEYLANRO Team,',
          intro: `A new private inquiry has been submitted by ${params.fullName} and saved securely to PostgreSQL.`,
          badgeLabel: 'Reference Code',
          badgeValue: params.referenceCode,
          details: adminDetails,
          noteTitle: params.message ? 'Traveler Notes' : undefined,
          noteBody: params.message ?? undefined,
          ctaLabel: 'Open Admin Inbox',
          ctaUrl: `${baseUrl}/dashboard/inquiries`,
          footerHint: 'Reply directly to this email or build a private tokenized quote inside the Admin Portal.',
        }),
      }),
      // 2. Confirmation Receipt to Tourist
      transporter.sendMail({
        from: env.SMTP_FROM,
        to: params.email,
        subject: `We Received Your Request (${params.referenceCode}) — ZEYLANRO Travels`,
        html: renderZeylanroEmail({
          eyebrow: 'Inquiry Received',
          heading: 'Welcome to ZEYLANRO Travels',
          greeting: `Warm greetings, ${params.fullName}`,
          intro:
            'Thank you for planning your Sri Lanka journey with us. We have received your travel request, and our specialists are reviewing your itinerary and vehicle match. Your personalized online quotation will arrive within 12 hours.',
          badgeLabel: 'Your Booking Code',
          badgeValue: params.referenceCode,
          details: touristDetails,
          footerHint:
            'Keep this booking code handy if you message us on WhatsApp. Your details remain strictly private.',
        }),
      }),
    ]);

    return true;
  } catch (err) {
    console.error('[Mailer] Failed to send inquiry emails:', err);
    return false;
  }
}

export async function sendQuotationLinkEmail(params: {
  touristEmail: string;
  touristName: string;
  quoteNumber: string;
  title: string;
  totalAmount: number;
  currency: string;
  validUntil: string;
  shareUrl: string;
}): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) {
    console.info(
      `[Mailer] SMTP_HOST not set in .env — skipped quote link email for ${params.quoteNumber} (${params.shareUrl}).`
    );
    return false;
  }

  const formattedPrice = `${params.currency} ${params.totalAmount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: params.touristEmail,
      subject: `Your Private Sri Lanka Quote (${params.quoteNumber}) — ZEYLANRO Travels`,
      html: renderZeylanroEmail({
        eyebrow: 'Private Online Quotation',
        heading: 'Your Personalized Sri Lanka Quote Is Ready',
        greeting: `Hello ${params.touristName},`,
        intro: `Our Colombo travel specialists have prepared your private quotation for ${params.title}. Review your vehicle, travel team, and transparent price breakdown online.`,
        badgeLabel: 'Quotation Number',
        badgeValue: params.quoteNumber,
        details: [
          { label: 'Tour Plan', value: params.title },
          { label: 'Total Price', value: formattedPrice, highlight: true },
          { label: 'Valid Until', value: params.validUntil.slice(0, 10) },
        ],
        ctaLabel: 'View Your Private Online Quote',
        ctaUrl: params.shareUrl,
        footerHint:
          'This private link is unique to your trip. No account is needed to review, accept, or request changes.',
      }),
    });
    return true;
  } catch (err) {
    console.error('[Mailer] Failed to send quotation link email:', err);
    return false;
  }
}

export async function sendQuotationResponseAlert(params: {
  quoteNumber: string;
  referenceCode: string;
  touristName: string;
  decision: 'ACCEPTED' | 'CHANGES_REQUESTED';
  feedback: string | null;
}): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) return false;

  const isAccepted = params.decision === 'ACCEPTED';
  const actionLabel = isAccepted ? 'Quotation Accepted!' : 'Changes Requested on Quote';
  const baseUrl = env.FRONTEND_URL.replace(/\/$/, '');

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: env.AGENCY_NOTIFICATION_EMAIL,
      subject: `[${params.quoteNumber}] ${actionLabel} — ${params.touristName}`,
      html: renderZeylanroEmail({
        eyebrow: 'Tourist Quote Decision',
        heading: actionLabel,
        greeting: 'Hello ZEYLANRO Team,',
        intro: isAccepted
          ? `${params.touristName} has accepted quotation ${params.quoteNumber}. You can now proceed with booking confirmation.`
          : `${params.touristName} requested adjustments to quotation ${params.quoteNumber}. Review their note below.`,
        badgeLabel: 'Quotation Number',
        badgeValue: params.quoteNumber,
        details: [
          { label: 'Booking Code', value: params.referenceCode },
          { label: 'Traveler', value: params.touristName },
          {
            label: 'Decision',
            value: isAccepted ? 'Accepted' : 'Changes Requested',
            highlight: true,
          },
        ],
        noteTitle: params.feedback ? 'Tourist Feedback' : undefined,
        noteBody: params.feedback ?? undefined,
        ctaLabel: 'Open Admin Inbox',
        ctaUrl: `${baseUrl}/dashboard/inquiries`,
        footerHint: 'Log in to the Admin Portal to respond or finalize the tour booking.',
      }),
    });
    return true;
  } catch (err) {
    console.error('[Mailer] Failed to send quote response alert:', err);
    return false;
  }
}

export async function sendBookingConfirmationEmail(params: {
  touristEmail: string;
  touristName: string;
  bookingReference: string;
  tourTitle: string;
  startDate: string;
  endDate: string;
  agreedAmount: number;
  currency: string;
  vehicleLabel: string | null;
  driverLabel: string | null;
  driverPhone: string | null;
  guideLabel: string | null;
}): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) {
    console.info(
      `[Mailer] SMTP_HOST not set in .env — skipped booking confirmation email for ${params.bookingReference}.`
    );
    return false;
  }

  const formattedAmount = `${params.currency} ${params.agreedAmount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const details: DetailRow[] = [
    { label: 'Tour', value: params.tourTitle },
    { label: 'Tour Dates', value: `${params.startDate} to ${params.endDate}` },
    { label: 'Agreed Total', value: formattedAmount, highlight: true },
    ...(params.vehicleLabel ? [{ label: 'Confirmed Vehicle', value: params.vehicleLabel }] : []),
    ...(params.driverLabel ? [{ label: 'Your Chauffeur', value: params.driverLabel }] : []),
    ...(params.driverPhone ? [{ label: 'Chauffeur Contact', value: params.driverPhone }] : []),
    ...(params.guideLabel ? [{ label: 'Tour Guide', value: params.guideLabel }] : []),
  ];

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: params.touristEmail,
      subject: `Booking Confirmed (${params.bookingReference}) — ZEYLANRO Travels`,
      html: renderZeylanroEmail({
        eyebrow: 'Booking Confirmation',
        heading: 'Your Sri Lanka Journey Is Confirmed',
        greeting: `Warm greetings, ${params.touristName}`,
        intro:
          'Thank you for choosing ZEYLANRO Travels. Your private tour is officially confirmed, and your dedicated vehicle and chauffeur are now reserved exclusively for your travel dates. We look forward to welcoming you to Sri Lanka and crafting a memorable journey.',
        badgeLabel: 'Booking Confirmation Code',
        badgeValue: params.bookingReference,
        details,
        footerHint:
          'Please keep your booking code and chauffeur contact details handy for airport pickup. Simply reply to this email if you need any assistance before arrival.',
      }),
    });
    return true;
  } catch (err) {
    console.error('[Mailer] Failed to send booking confirmation email:', err);
    return false;
  }
}
