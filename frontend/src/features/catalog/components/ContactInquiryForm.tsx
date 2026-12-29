'use client';

import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { submitPublicInquiry } from '@/lib/inquiries-api';
import { cn } from '@/lib/utils';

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

const REFERRAL_SOURCES = [
  'Google Search',
  'Instagram',
  'Facebook',
  'TripAdvisor',
  'YouTube',
  'Friend or Family Recommendation',
  'Travel Blog / Article',
  'Other',
] as const;

const DURATION_OPTIONS = [
  '3–5 Days',
  '6–8 Days',
  '9–12 Days',
  '13+ Days',
  'Not sure yet',
] as const;

const HOTEL_STYLES = [
  'Boutique & 4-Star',
  '5-Star Luxury',
  'Private Villas',
  'Comfortable 3-Star',
  'Mix / Flexible',
] as const;

const REPLY_CHANNELS = ['WhatsApp', 'Email', 'Phone Call'] as const;

const SELECT_CLASS =
  'h-11 w-full border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-brand';

export function ContactInquiryForm() {
  // 01. Guest Details
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [nationality, setNationality] = useState<'Foreign National' | 'Local Resident'>(
    'Foreign National'
  );
  const [country, setCountry] = useState('');
  const [replyChannel, setReplyChannel] = useState<(typeof REPLY_CHANNELS)[number]>('WhatsApp');

  // 02. Trip & Group Details
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [infants, setInfants] = useState('0');
  const [arrivalDate, setArrivalDate] = useState('');
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [duration, setDuration] = useState('6–8 Days');
  const [hotelStyle, setHotelStyle] = useState('Boutique & 4-Star');

  // 03. Inquiry Details
  const [heardAboutUs, setHeardAboutUs] = useState('');
  const [subject, setSubject] = useState('');
  const [comments, setComments] = useState('');
  // Hidden CSS honeypot field for anti-spam protection
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !country || !arrivalDate || !heardAboutUs) {
      return;
    }
    setSubmitError(null);
    setSubmitting(true);

    try {
      const parsedAdults = Number.parseInt(adults, 10);
      const parsedChildren = Number.parseInt(children, 10) + Number.parseInt(infants, 10);
      const combinedMessage = [
        subject ? `Subject: ${subject}` : null,
        `Nationality: ${nationality} | Reply via: ${replyChannel}`,
        `Duration: ${duration}${flexibleDates ? ' (Flexible ±3-5 days)' : ''} | Source: ${heardAboutUs}`,
        comments.trim() ? `\n${comments.trim()}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const receipt = await submitPublicInquiry({
        inquiryType: 'GENERAL_CONTACT',
        fullName: fullName.trim(),
        email: email.trim(),
        whatsapp: contactNumber.trim() || undefined,
        country,
        hotelTier: hotelStyle,
        routeStops: [],
        startDate: arrivalDate || undefined,
        adults: Number.isFinite(parsedAdults) ? Math.max(1, parsedAdults) : 2,
        children: Number.isFinite(parsedChildren) ? Math.max(0, parsedChildren) : 0,
        largeBags: 0,
        mediumBags: 0,
        cabinBags: 0,
        message: combinedMessage,
        website,
      });

      setReferenceCode(receipt.referenceCode);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not send your inquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setReferenceCode(null);
    setSubmitError(null);
    setWebsite('');
    setFullName('');
    setContactNumber('');
    setEmail('');
    setNationality('Foreign National');
    setCountry('');
    setReplyChannel('WhatsApp');
    setAdults('2');
    setChildren('0');
    setInfants('0');
    setArrivalDate('');
    setFlexibleDates(false);
    setDuration('6–8 Days');
    setHotelStyle('Boutique & 4-Star');
    setHeardAboutUs('');
    setSubject('');
    setComments('');
  };

  if (submitted) {
    const waSummary = `Hello ZEYLANRO! My name is ${fullName} (${country}). Arrival: ${arrivalDate} (${duration}), Guests: ${adults} Adults, ${children} Children, ${infants} Infants. ${subject ? `Subject: ${subject}.` : ''}`;

    return (
      <div className="border border-brand/25 bg-brand/[0.03] p-8 text-center sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center border border-brand/30 bg-brand/10 text-brand dark:text-[#f5c542]">
          <CheckCircle2 className="size-7" />
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
          Inquiry Received
        </p>
        <h3 className="mt-1.5 font-serif text-2xl font-bold text-foreground sm:text-3xl">
          Thank You, {fullName}
        </h3>
        {referenceCode && (
          <div className="mx-auto mt-4 inline-flex items-center gap-3 border border-brand/30 bg-card px-4 py-2.5">
            <span className="font-mono text-lg font-bold tracking-[0.2em] text-brand dark:text-[#f5c542]">
              {referenceCode}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyCode(referenceCode)}
              aria-label="Copy reference code"
              className="inline-flex cursor-pointer items-center gap-1 border border-brand/25 bg-background px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand transition-colors hover:bg-brand hover:text-white dark:text-[#f5c542]"
            >
              {copiedCode ? <Check className="size-3" /> : <Copy className="size-3" />}
              {copiedCode ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Your dedicated Colombo travel specialist is reviewing your trip details and will
          reply via <strong className="text-foreground">{replyChannel}</strong> within 12
          hours with a personalized Sri Lanka itinerary concept.
        </p>

        {/* Compact Submitted Summary */}
        <div className="mx-auto mt-6 grid max-w-lg grid-cols-2 gap-3 border border-border bg-background p-4 text-left text-xs sm:grid-cols-3">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
              Arrival Date
            </span>
            <span className="mt-0.5 block font-semibold text-foreground">
              {arrivalDate}
              {flexibleDates ? ' (±3d)' : ''}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
              Travelers
            </span>
            <span className="mt-0.5 block font-semibold text-foreground">
              {adults}A · {children}C · {infants}I
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
              Stay Style
            </span>
            <span className="mt-0.5 block font-semibold text-foreground">
              {hotelStyle}
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={resetForm}
            className="btn-architectural-outline h-10 cursor-pointer rounded-none border-brand px-5 text-xs font-semibold uppercase tracking-[0.14em] text-brand hover:bg-brand hover:text-white"
          >
            Submit Another Inquiry
          </Button>
          <a
            href={`https://wa.me/94742056697?text=${encodeURIComponent(waSummary)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-architectural-whatsapp inline-flex h-10 items-center bg-[#1f7a4c] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#19663f]"
          >
            Continue on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* CSS-Hidden Honeypot Field (Non-autofillable name so Chrome never autofills it) */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <label htmlFor="zey-hp-contact">Leave this field blank</label>
        <input
          id="zey-hp-contact"
          name="zey_hp_contact"
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {submitError && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {submitError}
        </div>
      )}
      {/* ── 01. GUEST DETAILS ───────────────────────────────────────────────── */}
      <div className="space-y-5">
        <div className="flex items-baseline gap-3 border-b border-border pb-2.5">
          <span className="font-serif text-base italic text-brand dark:text-[#f5c542]">
            01
          </span>
          <h3 className="font-serif text-lg font-bold text-foreground">
            Your Details
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inq-name"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Full Name <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <Input
              id="inq-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Elena Rostova"
              className="h-11 rounded-none border-border bg-background focus-visible:border-brand focus-visible:ring-0"
            />
          </div>

          <div>
            <label
              htmlFor="inq-phone"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Contact Number / WhatsApp
            </label>
            <Input
              id="inq-phone"
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="+44 7700 900077"
              className="h-11 rounded-none border-border bg-background focus-visible:border-brand focus-visible:ring-0"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inq-email"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Email Address <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <Input
              id="inq-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 rounded-none border-border bg-background focus-visible:border-brand focus-visible:ring-0"
            />
          </div>

          <div>
            <label
              htmlFor="inq-nationality"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Nationality <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <select
              id="inq-nationality"
              required
              value={nationality}
              onChange={(e) =>
                setNationality(e.target.value as 'Foreign National' | 'Local Resident')
              }
              className={SELECT_CLASS}
            >
              <option value="Foreign National">Foreign National</option>
              <option value="Local Resident">Sri Lankan Resident (Local)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inq-country"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Country of Residence <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <select
              id="inq-country"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">Please select your country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90">
              Preferred Reply Channel
            </span>
            <div className="grid grid-cols-3 gap-2">
              {REPLY_CHANNELS.map((ch) => {
                const active = replyChannel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setReplyChannel(ch)}
                    className={cn(
                      'h-11 cursor-pointer border text-xs font-semibold transition-colors',
                      active
                        ? 'border-brand bg-brand text-white'
                        : 'border-border bg-background text-muted-foreground hover:border-brand/60 hover:text-foreground'
                    )}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── 02. TRIP & TRAVELING PARTY ──────────────────────────────────────── */}
      <div className="space-y-5">
        <div className="flex items-baseline gap-3 border-b border-border pb-2.5">
          <span className="font-serif text-base italic text-brand dark:text-[#f5c542]">
            02
          </span>
          <h3 className="font-serif text-lg font-bold text-foreground">
            Trip &amp; Traveling Party
          </h3>
        </div>

        {/* Adults / Children / Infants */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="inq-adults"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Adults <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <select
              id="inq-adults"
              required
              value={adults}
              onChange={(e) => setAdults(e.target.value)}
              className={SELECT_CLASS}
            >
              {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={String(n)}>
                  {n} {n === 1 ? 'Adult' : 'Adults'}
                </option>
              ))}
              <option value="16+">16+ Group</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="inq-children"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Children (3–11 Yrs) <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <select
              id="inq-children"
              required
              value={children}
              onChange={(e) => setChildren(e.target.value)}
              className={SELECT_CLASS}
            >
              {Array.from({ length: 11 }, (_, i) => i).map((n) => (
                <option key={n} value={String(n)}>
                  {n === 0 ? 'None (0)' : `${n} ${n === 1 ? 'Child' : 'Children'}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="inq-infants"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Infants (0–3 Yrs) <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <select
              id="inq-infants"
              required
              value={infants}
              onChange={(e) => setInfants(e.target.value)}
              className={SELECT_CLASS}
            >
              {Array.from({ length: 6 }, (_, i) => i).map((n) => (
                <option key={n} value={String(n)}>
                  {n === 0 ? 'None (0)' : `${n} ${n === 1 ? 'Infant' : 'Infants'}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Arrival Date + Duration + Hotel Style */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="inq-arrival"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Arrival Date <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <Input
              id="inq-arrival"
              type="date"
              required
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              className="h-11 rounded-none border-border bg-background focus-visible:border-brand focus-visible:ring-0"
            />
          </div>

          <div>
            <label
              htmlFor="inq-duration"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Estimated Duration
            </label>
            <select
              id="inq-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className={SELECT_CLASS}
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="inq-hotel"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Accommodation Style
            </label>
            <select
              id="inq-hotel"
              value={hotelStyle}
              onChange={(e) => setHotelStyle(e.target.value)}
              className={SELECT_CLASS}
            >
              {HOTEL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-muted-foreground">
          <input
            type="checkbox"
            checked={flexibleDates}
            onChange={(e) => setFlexibleDates(e.target.checked)}
            className="size-4 accent-brand"
          />
          <span>My travel dates are flexible (by ±3 to 5 days)</span>
        </label>
      </div>

      {/* ── 03. YOUR INQUIRY ────────────────────────────────────────────────── */}
      <div className="space-y-5">
        <div className="flex items-baseline gap-3 border-b border-border pb-2.5">
          <span className="font-serif text-base italic text-brand dark:text-[#f5c542]">
            03
          </span>
          <h3 className="font-serif text-lg font-bold text-foreground">
            Your Inquiry
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inq-source"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              How Did You Find Us? <span className="text-brand dark:text-[#f29ea7]">*</span>
            </label>
            <select
              id="inq-source"
              required
              value={heardAboutUs}
              onChange={(e) => setHeardAboutUs(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">Please select</option>
              {REFERRAL_SOURCES.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="inq-subject"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
            >
              Subject
            </label>
            <Input
              id="inq-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. 7-Day Cultural & Hill Country Tour"
              className="h-11 rounded-none border-border bg-background focus-visible:border-brand focus-visible:ring-0"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="inq-comments"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/90"
          >
            Comments / Inquiries
          </label>
          <textarea
            id="inq-comments"
            rows={5}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Share your dream destinations, special occasions (honeymoon, anniversary), preferred pace, luggage notes, or any questions for our Colombo team..."
            className="w-full border border-border bg-background px-3.5 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand"
          />
        </div>
      </div>

      {/* Submit Bar */}
      <div className="flex flex-col items-start justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-muted-foreground">
          Zero obligation · No spam · Direct reply from our Colombo desk within 12 hours.
        </p>

        <Button
          type="submit"
          disabled={submitting}
          className="btn-architectural h-12 w-full cursor-pointer rounded-none bg-brand px-8 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-brand-dark sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 size-3.5 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="mr-2 size-3.5" />
              Submit Inquiry
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
