'use client';

import { useEffect, useRef, useState } from 'react';
import { CONTACT_INQUIRY_TOPICS } from '@zeylanro/shared';
import { ArrowRight, Check, CheckCircle2, Copy, Loader2 } from 'lucide-react';
import { submitPublicContact } from '@/lib/inquiries-api';

const COMMON_COUNTRIES = [
  'United Kingdom',
  'Germany',
  'France',
  'Netherlands',
  'Australia',
  'United States',
  'Canada',
  'Switzerland',
  'Italy',
  'Spain',
  'India',
  'Singapore',
  'United Arab Emirates',
  'Sri Lanka',
  'Other',
] as const;

/**
 * Zero-Leakage Public Contact Us Form (Client Component).
 * - 4 Required Core Fields: Full Name, Email Address, Inquiry Topic, Your Message
 * - 3 Optional Smart Fields: WhatsApp Number, Country of Residence, Approximate Travel Month / Dates
 * - Posts exclusively to write-only POST /api/public/contact
 * - Resets immediately on submit & never writes to localStorage / sessionStorage
 */
export function ContactFormCard() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [subject, setSubject] = useState<string>(CONTACT_INQUIRY_TOPICS[0]);
  const [travelDates, setTravelDates] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
  }, []);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setCountry('');
    setSubject(CONTACT_INQUIRY_TOPICS[0]);
    setTravelDates('');
    setMessage('');
    setHoneypot('');
    formLoadedAtRef.current = Date.now();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const receipt = await submitPublicContact({
        name,
        email,
        phone,
        country,
        travelDates,
        subject,
        message,
        formLoadedAt: formLoadedAtRef.current,
        zey_hp_contact: honeypot,
      });
      // Immediately clear all user inputs from React memory for shared-device privacy
      resetForm();
      setReferenceCode(receipt.referenceCode);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!referenceCode) return;
    try {
      await navigator.clipboard.writeText(referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard fallback
    }
  };

  if (referenceCode) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <div className="flex size-14 items-center justify-center border border-emerald-600/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="size-7" />
        </div>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-brand dark:text-[#f5c542]">
          Message Received
        </p>
        <h3 className="mt-1.5 font-serif text-2xl font-bold text-foreground">
          Thank You for Reaching Out
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Your message has been delivered privately to our Colombo team. Expect a personal reply to
          your email within 2–4 hours.
        </p>

        <div className="mt-6 w-full max-w-xs border border-border bg-[#FAF6F0] px-5 py-4 dark:bg-background/70">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Your Reference Code
          </p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="font-mono text-2xl font-bold tracking-[0.18em] text-brand dark:text-[#f5c542]">
              {referenceCode}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              aria-label="Copy reference code"
              className="inline-flex cursor-pointer items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-brand hover:text-brand"
            >
              {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setReferenceCode(null);
            setCopied(false);
            formLoadedAtRef.current = Date.now();
          }}
          className="mt-7 cursor-pointer border border-border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-brand hover:text-brand"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-6">
      <div className="flex flex-1 flex-col space-y-6">
        {error && (
          <div className="border border-rose-500/35 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Non-autofillable Hidden Honeypot */}
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            name="zey_hp_contact"
            tabIndex={-1}
            autoComplete="new-password"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* Row 1: Full Name (Required) & Email Address (Required) */}
        <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-2 lg:gap-6">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-[11px] font-semibold tracking-wide text-foreground lg:text-xs"
            >
              Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sarah Jenkins"
              className="mt-2 w-full border-0 border-b border-border bg-transparent pb-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/65 transition-colors focus:border-brand focus:outline-none lg:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-[11px] font-semibold tracking-wide text-foreground lg:text-xs"
            >
              Email Address <span className="text-rose-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              required
              maxLength={150}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., sarah@example.com"
              className="mt-2 w-full border-0 border-b border-border bg-transparent pb-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/65 transition-colors focus:border-brand focus:outline-none lg:text-sm"
            />
          </div>
        </div>

        {/* Row 2: WhatsApp Number (Optional) & Country of Residence (Optional) */}
        <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-2 lg:gap-6">
          <div>
            <label
              htmlFor="contact-phone"
              className="block text-[11px] font-semibold tracking-wide text-foreground lg:text-xs"
            >
              WhatsApp <span className="font-normal text-muted-foreground">(Optional)</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., +44 7700 900077"
              className="mt-2 w-full border-0 border-b border-border bg-transparent pb-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/65 transition-colors focus:border-brand focus:outline-none lg:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="contact-country"
              className="block text-[11px] font-semibold tracking-wide text-foreground lg:text-xs"
            >
              Country <span className="font-normal text-muted-foreground">(Optional)</span>
            </label>
            <select
              id="contact-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-2 w-full border-0 border-b border-border bg-card pb-2.5 text-[13px] text-foreground transition-colors focus:border-brand focus:outline-none lg:text-sm"
            >
              <option value="">Select your country</option>
              {COMMON_COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 3: Inquiry Topic (Required Dropdown) & Approximate Travel Month / Dates (Optional) */}
        <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-2 lg:gap-6">
          <div>
            <label
              htmlFor="contact-subject"
              className="block text-[11px] font-semibold tracking-wide text-foreground lg:text-xs"
            >
              Inquiry Topic <span className="text-rose-600">*</span>
            </label>
            <select
              id="contact-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-2 w-full border-0 border-b border-border bg-card pb-2.5 text-[13px] text-foreground transition-colors focus:border-brand focus:outline-none lg:text-sm"
            >
              {CONTACT_INQUIRY_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="contact-dates"
              className="block text-[11px] font-semibold tracking-wide text-foreground lg:text-xs"
            >
              Travel Dates <span className="font-normal text-muted-foreground">(Optional)</span>
            </label>
            <input
              id="contact-dates"
              type="text"
              maxLength={100}
              value={travelDates}
              onChange={(e) => setTravelDates(e.target.value)}
              placeholder="e.g., Aug 2026 or Flexible"
              className="mt-2 w-full border-0 border-b border-border bg-transparent pb-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/65 transition-colors focus:border-brand focus:outline-none lg:text-sm"
            />
          </div>
        </div>

        {/* Row 4: Your Message (Required) — stretches cleanly to the single bottom boundary line */}
        <div className="flex flex-1 flex-col">
          <div className="flex items-center justify-between">
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold tracking-wide text-foreground"
            >
              Your Message <span className="text-rose-600">*</span>
            </label>
            <span className="text-[11px] text-muted-foreground">{message.length}/2000</span>
          </div>
          <textarea
            id="contact-message"
            required
            rows={4}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us about your travel plans, questions, or how we can help..."
            className="mt-2 min-h-[112px] w-full flex-1 resize-none border-0 border-b border-border bg-transparent pb-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/65 transition-colors focus:border-brand focus:outline-none"
          />
        </div>
      </div>

      {/* Bottom Action Footer (Single clean boundary line above button via textarea border-b) */}
      <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
        <p className="text-center text-[11px] text-muted-foreground sm:text-left lg:text-xs">
          Private &amp; secure · No account required.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn-architectural inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap bg-brand px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white disabled:opacity-55 lg:px-7"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending Message...
            </>
          ) : (
            <>
              Submit Message
              <ArrowRight className="size-3.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
