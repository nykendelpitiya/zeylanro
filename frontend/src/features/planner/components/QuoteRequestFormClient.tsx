'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { HOTEL_TIERS, type PublicInquiryReceiptDto } from '@zeylanro/shared';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  Luggage,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { submitPublicInquiry } from '@/lib/inquiries-api';

const COUNTRIES = [
  'United Kingdom',
  'United States',
  'Germany',
  'France',
  'Australia',
  'Canada',
  'Netherlands',
  'Switzerland',
  'Italy',
  'Spain',
  'India',
  'United Arab Emirates',
  'Singapore',
  'Japan',
  'Sri Lanka',
  'Other',
] as const;

const PICKUP_OPTIONS = [
  'Bandaranaike International Airport (CMB)',
  'Colombo City Hotel',
  'Negombo Hotel',
  'Other (Specify in notes)',
] as const;

const LABEL_CLASS =
  'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90';

const INPUT_CLASS =
  'h-11 w-full border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand';

export interface QuotePrefillSummary {
  tripMode?: 'package' | 'custom';
  packageTitle?: string;
  routeStops: string[];
  startDate?: string;
  endDate?: string;
  tripDays: number;
  adults: number;
  children: number;
  largeBags: number;
  mediumBags: number;
  cabinBags: number;
  matchedVehicleId?: string;
  matchedVehicleLabel?: string;
}

interface QuoteRequestFormClientProps {
  prefill: QuotePrefillSummary;
}

export function QuoteRequestFormClient({ prefill }: QuoteRequestFormClientProps) {
  // 01. Your Details
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [nationality, setNationality] = useState<'Foreign National' | 'Sri Lankan Resident'>(
    'Foreign National'
  );
  const [country, setCountry] = useState('');

  // 02. Stay & Preferences
  const [hotelTier, setHotelTier] = useState<string>(HOTEL_TIERS[2]);
  const [pickupLocation, setPickupLocation] = useState<string>(PICKUP_OPTIONS[0]);
  const [message, setMessage] = useState('');

  // Hidden CSS honeypot field — non-autofillable name so Chrome never touches it
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PublicInquiryReceiptDto | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const totalBags = prefill.largeBags + prefill.mediumBags + prefill.cabinBags;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!whatsapp.trim() || whatsapp.trim().length < 6) {
      setError('Please enter a valid WhatsApp / phone number.');
      return;
    }

    setSubmitting(true);

    try {
      const formattedMessage = [
        `Nationality: ${nationality}`,
        `Pickup Location: ${pickupLocation}`,
        message.trim() ? `\nNotes: ${message.trim()}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const res = await submitPublicInquiry({
        inquiryType: 'CUSTOM_QUOTE',
        fullName: fullName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        country: country || undefined,
        hotelTier,
        tripMode: prefill.tripMode,
        packageTitle: prefill.packageTitle,
        routeStops: prefill.routeStops,
        startDate: prefill.startDate,
        endDate: prefill.endDate,
        tripDays: prefill.tripDays,
        adults: prefill.adults,
        children: prefill.children,
        largeBags: prefill.largeBags,
        mediumBags: prefill.mediumBags,
        cabinBags: prefill.cabinBags,
        matchedVehicleId: prefill.matchedVehicleId,
        matchedVehicleLabel: prefill.matchedVehicleLabel,
        message: formattedMessage,
        website,
      });
      setReceipt(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit your quote request right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="card-surface overflow-hidden text-center">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />
          <div className="p-8 sm:p-12">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="size-7" />
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
              Quote Request Received
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-foreground">
              Thank You, {fullName}!
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Our Colombo travel desk has received your private trip plan. We will send your personalized online quote link to your email within 12 hours.
            </p>

            <div className="mx-auto mt-6 max-w-xs border border-brand/30 bg-brand/[0.04] px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Your Booking Code
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <span className="font-mono text-2xl font-bold tracking-[0.2em] text-brand dark:text-[#f5c542]">
                  {receipt.referenceCode}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode(receipt.referenceCode)}
                  aria-label="Copy booking code"
                  title="Copy booking code"
                  className="inline-flex cursor-pointer items-center gap-1 border border-brand/25 bg-card px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-brand transition-colors hover:bg-brand hover:text-white dark:border-[#f5c542]/30 dark:text-[#f5c542]"
                >
                  {copiedCode ? (
                    <>
                      <Check className="size-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5 text-brand dark:text-[#f5c542]" />
              Your details are private and visible only to our authorized coordinators.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="btn-architectural inline-flex items-center justify-center bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Back to Home
              </Link>
              <Link
                href="/packages"
                className="btn-architectural-outline inline-flex items-center justify-center border border-border bg-background px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-foreground hover:border-brand hover:text-brand"
              >
                Browse Tour Packages
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-6">
        <Link
          href="/planner"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-3.5" />
          Back to Smart Trip Planner
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left 7 Cols: Private Quote Request Form */}
        <div className="card-surface overflow-hidden lg:col-span-7">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />
          <form onSubmit={handleSubmit} className="space-y-8 p-6 sm:p-8 lg:p-10">
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
                Final Step
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-foreground sm:text-3xl">
                Where Should We Send Your Quote?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                No account or card needed. We will send a private link with your full itinerary and all-inclusive price.
              </p>
            </div>

            {/* Honeypot Field (CSS hidden + non-autofillable name so Chrome never autofills it) */}
            <div
              className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
              aria-hidden="true"
            >
              <label htmlFor="zey-hp-quote">Leave this field blank</label>
              <input
                id="zey-hp-quote"
                name="zey_hp_quote"
                type="text"
                tabIndex={-1}
                autoComplete="new-password"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {error && (
              <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </div>
            )}

            {/* ── 01. YOUR DETAILS ──────────────────────────────────────── */}
            <div className="space-y-5">
              <div className="flex items-baseline gap-3 border-b border-border pb-2.5">
                <span className="font-serif text-base italic text-brand dark:text-[#f5c542]">
                  01
                </span>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Your Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="quote-full-name" className={LABEL_CLASS}>
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="quote-full-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={150}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Sarah Mitchell"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="quote-whatsapp" className={LABEL_CLASS}>
                    WhatsApp Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="quote-whatsapp"
                    type="tel"
                    required
                    minLength={6}
                    maxLength={40}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+44 7700 900123"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="quote-email" className={LABEL_CLASS}>
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="quote-nationality" className={LABEL_CLASS}>
                    Nationality <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="quote-nationality"
                    required
                    value={nationality}
                    onChange={(e) =>
                      setNationality(e.target.value as 'Foreign National' | 'Sri Lankan Resident')
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Foreign National">Foreign National</option>
                    <option value="Sri Lankan Resident">Sri Lankan Resident (Local)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="quote-country" className={LABEL_CLASS}>
                    Country of Residence <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="quote-country"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">Please select your country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* ── 02. STAY & PREFERENCES ────────────────────────────────── */}
            <div className="space-y-5">
              <div className="flex items-baseline gap-3 border-b border-border pb-2.5">
                <span className="font-serif text-base italic text-brand dark:text-[#f5c542]">
                  02
                </span>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Stay &amp; Pickup Preferences
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="quote-hotel-tier" className={LABEL_CLASS}>
                    Hotel Preference
                  </label>
                  <select
                    id="quote-hotel-tier"
                    value={hotelTier}
                    onChange={(e) => setHotelTier(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {HOTEL_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="quote-pickup" className={LABEL_CLASS}>
                    Pickup Location
                  </label>
                  <select
                    id="quote-pickup"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {PICKUP_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="quote-message" className={LABEL_CLASS}>
                  Special Requests or Notes (Optional)
                </label>
                <textarea
                  id="quote-message"
                  rows={4}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Flight arrival time, child seat needed, dietary preferences, or places you want to spend extra time at..."
                  className="w-full border border-border bg-background px-3.5 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand"
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5 text-brand dark:text-[#f5c542]" />
                Private submission — never visible to other travelers.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="btn-architectural inline-flex cursor-pointer items-center justify-center gap-2 bg-brand px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Sending Request...
                  </>
                ) : (
                  <>
                    Submit Quote Request
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right 5 Cols: Locked Trip Summary Card */}
        <aside className="card-surface overflow-hidden lg:sticky lg:top-24 lg:col-span-5">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />
          <div className="p-6 sm:p-8">
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
                Your Trip Summary
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-bold text-foreground">
                Sri Lanka Plan
              </h3>
            </div>

            <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {prefill.packageTitle ? 'Selected Package' : 'Route Stops'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {prefill.packageTitle
                      ? prefill.packageTitle
                      : prefill.routeStops.length > 0
                        ? prefill.routeStops.join(' → ')
                        : 'Custom Sri Lanka itinerary'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Dates &amp; Length
                  </dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {prefill.startDate && prefill.endDate
                      ? `${prefill.startDate} to ${prefill.endDate} (${prefill.tripDays} ${prefill.tripDays === 1 ? 'day' : 'days'})`
                      : `${prefill.tripDays} ${prefill.tripDays === 1 ? 'Day' : 'Days'} (flexible dates)`}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Travelers
                  </dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {prefill.adults} {prefill.adults === 1 ? 'Adult' : 'Adults'}
                    {prefill.children > 0
                      ? `, ${prefill.children} ${prefill.children === 1 ? 'Child' : 'Children'}`
                      : ''}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Luggage className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Luggage ({totalBags} total)
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Luggage className="size-3.5 text-muted-foreground" />
                      {prefill.largeBags} Large
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="size-3.5 text-muted-foreground" />
                      {prefill.mediumBags} Med
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="size-3.5 text-muted-foreground" />
                      {prefill.cabinBags} Cabin
                    </span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Car className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Matched Vehicle
                  </dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {prefill.matchedVehicleLabel || 'Recommended by our team'}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-6 border-t border-border pt-4 text-center sm:text-left">
              <Link
                href={'/planner' as Route}
                className="text-xs font-semibold text-brand underline-offset-4 hover:underline dark:text-[#f5c542]"
              >
                Edit Trip Details &rarr;
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
