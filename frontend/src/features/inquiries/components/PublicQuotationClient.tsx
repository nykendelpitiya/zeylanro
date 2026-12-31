'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { PublicQuotationViewDto } from '@zeylanro/shared';
import {
  AlertTriangle,
  Award,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { getVehicleImageAsset } from '@/data';
import { CatalogImage } from '@/features/catalog/components/CatalogImage';
import {
  fetchPublicQuotationByToken,
  respondToPublicQuotation,
} from '@/lib/inquiries-api';

interface PublicQuotationClientProps {
  token: string;
}

export function PublicQuotationClient({ token }: PublicQuotationClientProps) {
  const [quote, setQuote] = useState<PublicQuotationViewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [feedback, setFeedback] = useState('');
  const [responding, setResponding] = useState(false);
  const [responseBanner, setResponseBanner] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchPublicQuotationByToken(token)
      .then((data) => {
        if (!cancelled) {
          setQuote(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'This private quotation link is invalid or expired.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleRespond = async (decision: 'ACCEPTED' | 'CHANGES_REQUESTED') => {
    if (!quote) return;
    setResponding(true);
    setError(null);
    try {
      const res = await respondToPublicQuotation(token, {
        decision,
        feedback: feedback.trim() || undefined,
      });
      setResponseBanner(res.message);
      setQuote((prev) =>
        prev
          ? {
              ...prev,
              status: decision,
              touristFeedback: feedback.trim() || prev.touristFeedback,
              respondedAt: new Date().toISOString(),
            }
          : prev
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save your response. Please try again.'
      );
    } finally {
      setResponding(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <Loader2 className="mx-auto size-7 animate-spin text-brand" />
        <p className="mt-3 text-sm text-muted-foreground">Loading your private quotation...</p>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <div className="card-surface overflow-hidden text-center">
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
          />
          <div className="p-8 sm:p-10">
            <AlertTriangle className="mx-auto size-9 text-brand dark:text-[#f5c542]" />
            <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">
              Private Quotation Unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error ?? 'This quotation link is invalid or has expired.'}
            </p>
            <div className="mt-6">
              <Link
                href="/contact"
                className="btn-architectural inline-flex items-center bg-brand px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Contact Our Colombo Team
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalBags =
    quote.traveler.largeBags + quote.traveler.mediumBags + quote.traveler.cabinBags;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header Dossier Card */}
      <div className="card-surface overflow-hidden">
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-brand via-[#f5c542] to-brand"
        />
        <div className="p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col items-center justify-between gap-4 border-b border-border pb-6 text-center sm:flex-row sm:items-center sm:text-left">
            <div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  <Lock className="size-3.5 text-brand dark:text-[#f5c542]" />
                  Private Quotation
                </span>
                <span className="border border-brand/35 bg-brand/[0.06] px-3 py-1 font-mono text-base font-extrabold tracking-[0.16em] text-brand sm:text-lg dark:border-[#f5c542]/40 dark:text-[#f5c542]">
                  {quote.quoteNumber}
                </span>
              </div>
              <h1 className="mt-2 font-serif text-2xl font-bold text-foreground sm:text-3xl">
                {quote.title}
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                Prepared for <strong className="text-foreground">{quote.traveler.fullName}</strong>{' '}
                (Ref: {quote.referenceCode}) &middot; Valid until{' '}
                <strong className="text-foreground">{quote.validUntil.slice(0, 10)}</strong>
              </p>
            </div>

            <span className="border border-brand/30 bg-brand/[0.06] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand dark:text-[#f5c542]">
              {quote.status.replace('_', ' ')}
            </span>
          </div>

          {/* Trip Overview Strip */}
          <dl className="mt-6 grid grid-cols-1 gap-4 border-b border-border pb-6 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Itinerary
                </dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {quote.traveler.packageTitle
                    ? quote.traveler.packageTitle
                    : quote.traveler.routeStops.length > 0
                      ? quote.traveler.routeStops.join(' → ')
                      : 'Custom Sri Lanka Tour'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Dates
                </dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {quote.traveler.startDate && quote.traveler.endDate
                    ? `${quote.traveler.startDate} to ${quote.traveler.endDate}`
                    : `${quote.traveler.tripDays ?? 'Flexible'} Days`}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Users className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Group &amp; Bags
                </dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {quote.traveler.adults}A
                  {quote.traveler.children > 0 ? ` · ${quote.traveler.children}C` : ''} &middot;{' '}
                  {totalBags} Bags
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Car className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Private Vehicle
                </dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {quote.traveler.matchedVehicleLabel ?? 'Private A/C Vehicle'}
                </dd>
              </div>
            </div>
          </dl>

          {/* Proposed Vehicle, Driver & Tour Guide Trust Section */}
          {(quote.assignedVehicle || quote.assignedDriver || quote.assignedGuide) && (
            <div className="mt-6 border-b border-border pb-6">
              <div className="flex flex-col items-center justify-between gap-1 text-center sm:flex-row sm:items-baseline sm:text-left">
                <h2 className="font-serif text-lg font-bold text-foreground">
                  Your Vehicle &amp; Travel Team
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  Direct driver contact shared upon booking confirmation
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                {quote.assignedVehicle && (() => {
                  const v = quote.assignedVehicle;
                  const localImg = getVehicleImageAsset(v.registrationNumber, v.category);
                  const photoSrc = v.imageUrl?.startsWith('/images/uploads/')
                    ? v.imageUrl
                    : localImg.src;
                  return (
                    <div className="overflow-hidden border border-border bg-card">
                      <div className="relative h-52 w-full overflow-hidden border-b border-border/60 bg-muted">
                        <CatalogImage
                          src={photoSrc}
                          alt={`${v.name} — ${v.make} ${v.model}`}
                          width={900}
                          height={600}
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="h-full w-full object-cover"
                        />
                        {v.registrationNumber && (
                          <span className="absolute right-2.5 bottom-2.5 border border-white/25 bg-black/75 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-white backdrop-blur-xs">
                            {v.registrationNumber}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand dark:text-[#f5c542]">
                          <Car className="size-3.5" />
                          Private Vehicle
                        </div>
                        <p className="mt-1 font-serif text-base font-bold text-foreground">
                          {v.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {v.make} {v.model} &middot; {v.category}
                        </p>
                        <p className="mt-2 border-t border-border/70 pt-2 text-[11px] font-medium text-foreground">
                          {v.passengerCapacity} Guests &middot; {v.largeLuggageCap} Large,{' '}
                          {v.mediumLuggageCap} Med, {v.cabinLuggageCap} Cabin bags
                        </p>
                        {v.facilities.length > 0 && (
                          <p className="mt-1.5 text-[11px] text-muted-foreground">
                            {v.facilities.slice(0, 4).join(' · ')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {quote.assignedDriver && (
                  <div className="overflow-hidden border border-border bg-card">
                    <div className="relative flex h-52 w-full items-center justify-center overflow-hidden border-b border-border/60 bg-background p-3">
                      {quote.assignedDriver.photoUrl ? (
                        <Image
                          src={quote.assignedDriver.photoUrl}
                          alt={quote.assignedDriver.fullName}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-contain p-3"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-brand/[0.04] text-brand/60 dark:text-[#f5c542]/60">
                          <UserCheck className="size-10" />
                          <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-widest">
                            Verified Chauffeur
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand dark:text-[#f5c542]">
                        <UserCheck className="size-3.5" />
                        Private Chauffeur
                      </div>
                      <p className="mt-1 font-serif text-base font-bold text-foreground">
                        {quote.assignedDriver.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {quote.assignedDriver.experienceYears}+ years touring experience
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 border-t border-border/70 pt-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="size-3.5" />
                        Licensed &amp; verified chauffeur
                      </p>
                    </div>
                  </div>
                )}

                {quote.assignedGuide && (
                  <div className="overflow-hidden border border-border bg-card">
                    <div className="relative flex h-52 w-full items-center justify-center overflow-hidden border-b border-border/60 bg-background p-3">
                      {quote.assignedGuide.photoUrl ? (
                        <Image
                          src={quote.assignedGuide.photoUrl}
                          alt={quote.assignedGuide.fullName}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-contain p-3"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-brand/[0.04] text-brand/60 dark:text-[#f5c542]/60">
                          <Award className="size-10" />
                          <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-widest">
                            SLTDA Licensed Guide
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand dark:text-[#f5c542]">
                        <Award className="size-3.5" />
                        Licensed Tour Guide
                      </div>
                      <p className="mt-1 font-serif text-base font-bold text-foreground">
                        {quote.assignedGuide.fullName}
                      </p>
                      {quote.assignedGuide.languages.length > 0 && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Languages: {quote.assignedGuide.languages.join(', ')}
                        </p>
                      )}
                      {quote.assignedGuide.qualifications && (
                        <p className="mt-2 border-t border-border/70 pt-2 text-[11px] text-foreground/85">
                          {quote.assignedGuide.qualifications}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Itemized Price Breakdown */}
          <div className="mt-6">
            <h2 className="text-center font-serif text-lg font-bold text-foreground sm:text-left">
              Price Breakdown
            </h2>
            <div className="mt-3 overflow-x-auto border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-right">Unit ({quote.currency})</th>
                    <th className="px-4 py-3 text-right">Total ({quote.currency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {quote.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{item.title}</p>
                        {item.description && (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">{item.quantity}</td>
                      <td className="px-4 py-3 text-right font-mono">
                        {item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-foreground">
                        {item.lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 ml-auto max-w-xs space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono">
                  {quote.currency} {quote.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              {quote.discount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                  <span>Discount</span>
                  <span className="font-mono">
                    -{quote.currency} {quote.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                <span>Total</span>
                <span className="font-mono text-brand dark:text-[#f5c542]">
                  {quote.currency} {quote.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Inclusions & Exclusions */}
          {(quote.inclusions.length > 0 || quote.exclusions.length > 0) && (
            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-6 sm:grid-cols-2">
              {quote.inclusions.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">
                    Included
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                    {quote.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {quote.exclusions.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">
                    Not Included
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                    {quote.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2">
                        <X className="mt-0.5 size-3.5 shrink-0 text-rose-600" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {quote.notes && (
            <div className="mt-6 border border-border bg-background/70 p-4 text-xs leading-relaxed text-muted-foreground">
              <p className="font-bold uppercase tracking-wider text-foreground">Coordinator Notes</p>
              <p className="mt-1 whitespace-pre-line">{quote.notes}</p>
            </div>
          )}

          {/* Tourist Decision Section */}
          <div className="mt-8 border-t border-border pt-6">
            {responseBanner && (
              <div className="mb-5 flex items-start gap-2.5 border border-emerald-600/30 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>{responseBanner}</span>
              </div>
            )}

            {quote.isExpired && quote.status !== 'ACCEPTED' ? (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                This quotation expired on {quote.validUntil.slice(0, 10)}. Please reply to our email or WhatsApp for a fresh quote.
              </p>
            ) : quote.status === 'ACCEPTED' ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-5" />
                You accepted this quotation. Our Colombo team is finalizing your booking.
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="quote-tourist-feedback"
                    className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
                  >
                    <MessageSquare className="size-3.5 text-brand dark:text-[#f5c542]" />
                    Optional Note or Requested Changes
                  </label>
                  <textarea
                    id="quote-tourist-feedback"
                    rows={3}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Add flight details, hotel adjustments, or any questions..."
                    className="mt-1.5 w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-brand focus:outline-none"
                  />
                </div>

                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={responding}
                    onClick={() => handleRespond('CHANGES_REQUESTED')}
                    className="btn-architectural-outline inline-flex cursor-pointer items-center gap-2 border border-border bg-card px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:border-brand hover:text-brand disabled:opacity-50"
                  >
                    Request Changes
                  </button>
                  <button
                    type="button"
                    disabled={responding}
                    onClick={() => handleRespond('ACCEPTED')}
                    className="btn-architectural inline-flex cursor-pointer items-center gap-2 bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white disabled:opacity-50"
                  >
                    {responding ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    Accept Quotation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
