'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  REQUEST_STATUSES,
  type BookingDto,
  type CreatedQuotationWithLinkDto,
  type InquiryDto,
  type InquiryReplyDto,
  type RequestStatus,
  type ResourceAvailabilityDto,
} from '@zeylanro/shared';
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  Car,
  Check,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import {
  convertQuotationToBooking,
  fetchResourceAvailability,
} from '@/lib/bookings-api';
import {
  createAdminQuotation,
  fetchAdminInquiries,
  fetchAdminTeamResources,
  fetchInquiryReplies,
  sendAdminInquiryReply,
  updateAdminInquiryStatus,
  type AdminTeamResourcesDto,
} from '@/lib/inquiries-api';
import { cn } from '@/lib/utils';

function getDefaultBookingDates(inquiry: InquiryDto): { startDate: string; endDate: string } {
  const toIso = (d: Date) => d.toISOString().slice(0, 10);
  if (inquiry.startDate && inquiry.endDate) {
    return { startDate: inquiry.startDate, endDate: inquiry.endDate };
  }
  const base = inquiry.startDate ? new Date(`${inquiry.startDate}T00:00:00`) : new Date();
  const days = Math.max(1, inquiry.tripDays ?? 5);
  const end = new Date(base);
  end.setDate(end.getDate() + days - 1);
  return {
    startDate: inquiry.startDate || toIso(base),
    endDate: inquiry.endDate || toIso(end),
  };
}

interface DraftLineItem {
  title: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

const DEFAULT_INCLUSIONS = [
  'Private air-conditioned vehicle with licensed English-speaking driver',
  'All fuel, highway tolls, parking fees, and driver meals/accommodation',
  'Zero commission shop detours guaranteed',
].join('\n');

const DEFAULT_EXCLUSIONS = [
  'International flights and Sri Lanka ETA visa',
  'Site entrance tickets and personal expenses',
].join('\n');

export function AdminInquiriesManager() {
  const [inquiries, setInquiries] = useState<InquiryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<'ALL' | 'CUSTOM_QUOTE' | 'GENERAL_CONTACT'>(
    'CUSTOM_QUOTE'
  );
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequestStatus>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Status & notes editor
  const [editStatus, setEditStatus] = useState<RequestStatus>('PENDING');
  const [editNotes, setEditNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // Quotation Builder modal/panel
  const [showBuilder, setShowBuilder] = useState(false);
  const [teamResources, setTeamResources] = useState<AdminTeamResourcesDto | null>(null);
  const [quoteVehicleId, setQuoteVehicleId] = useState('');
  const [quoteDriverId, setQuoteDriverId] = useState('');
  const [quoteGuideId, setQuoteGuideId] = useState('');
  const [quoteTitle, setQuoteTitle] = useState('');
  const [quoteCurrency, setQuoteCurrency] = useState('USD');
  const [quoteDiscount, setQuoteDiscount] = useState(0);
  const [quoteValidDays, setQuoteValidDays] = useState(7);
  const [quoteInclusions, setQuoteInclusions] = useState(DEFAULT_INCLUSIONS);
  const [quoteExclusions, setQuoteExclusions] = useState(DEFAULT_EXCLUSIONS);
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteItems, setQuoteItems] = useState<DraftLineItem[]>([
    { title: 'Private Vehicle & Driver', description: '', quantity: 1, unitPrice: 450 },
  ]);
  const [creatingQuote, setCreatingQuote] = useState(false);
  const [createdQuote, setCreatedQuote] = useState<CreatedQuotationWithLinkDto | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Convert Quotation -> Confirmed Booking state
  const [convertingQuoteId, setConvertingQuoteId] = useState<string | null>(null);
  const [bookingStartDate, setBookingStartDate] = useState('');
  const [bookingEndDate, setBookingEndDate] = useState('');
  const [bookingVehicleId, setBookingVehicleId] = useState('');
  const [bookingDriverId, setBookingDriverId] = useState('');
  const [bookingGuideId, setBookingGuideId] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingAvailability, setBookingAvailability] = useState<ResourceAvailabilityDto | null>(
    null
  );
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [convertingBooking, setConvertingBooking] = useState(false);
  const [convertError, setConvertError] = useState<string | null>(null);
  const [convertedBooking, setConvertedBooking] = useState<BookingDto | null>(null);

  // Direct Email Reply Thread & Composer state
  const [replies, setReplies] = useState<InquiryReplyDto[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [markAsClosed, setMarkAsClosed] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySuccess, setReplySuccess] = useState<string | null>(null);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminInquiries({
        type: typeFilter,
        status: statusFilter,
      });
      setInquiries(data);
      setSelectedId((prev) => {
        if (prev && data.some((i) => i.id === prev)) return prev;
        return data[0]?.id ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter]);

  const applySelectedInquiry = useCallback((inq: InquiryDto | null) => {
    setSelectedId(inq?.id ?? null);
    if (!inq) {
      setReplies([]);
      return;
    }
    setEditStatus(inq.status);
    setEditNotes(inq.staffNotes ?? '');
    setShowBuilder(false);
    setCreatedQuote(null);
    setCopiedLink(false);
    setConvertingQuoteId(null);
    setConvertError(null);
    setConvertedBooking(null);
    setReplySubject(`Re: Your Inquiry to ZEYLANRO (${inq.referenceCode})`);
    setReplyBody('');
    setMarkAsClosed(false);
    setReplyError(null);
    setReplySuccess(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchAdminInquiries({ type: typeFilter, status: statusFilter })
      .then((data) => {
        if (cancelled) return;
        setInquiries(data);
        setError(null);
        setSelectedId((prev) => {
          const next = (prev && data.find((i) => i.id === prev)) || data[0] || null;
          if (next && next.id !== prev) {
            setEditStatus(next.status);
            setEditNotes(next.staffNotes ?? '');
            setShowBuilder(false);
            setCreatedQuote(null);
            setCopiedLink(false);
            setConvertingQuoteId(null);
            setConvertError(null);
            setConvertedBooking(null);
            setReplySubject(`Re: Your Inquiry to ZEYLANRO (${next.referenceCode})`);
            setReplyBody('');
            setMarkAsClosed(false);
            setReplyError(null);
            setReplySuccess(null);
          }
          return next?.id ?? null;
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load inquiries.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [typeFilter, statusFilter]);

  const selected = inquiries.find((i) => i.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    void fetchInquiryReplies(selectedId)
      .then((list) => {
        if (!cancelled) setReplies(list);
      })
      .catch(() => {
        if (!cancelled) setReplies([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingReplies(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || sendingReply) return;
    setSendingReply(true);
    setReplyError(null);
    setReplySuccess(null);
    try {
      const res = await sendAdminInquiryReply(selected.id, {
        subject: replySubject,
        body: replyBody,
        markAsClosed,
      });
      setReplies((prev) => [...prev, res.reply]);
      setReplyBody('');
      setMarkAsClosed(false);
      setEditStatus(res.updatedStatus);
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === selected.id ? { ...item, status: res.updatedStatus } : item
        )
      );
      setReplySuccess(`Reply queued for delivery to ${selected.email}.`);
      // Refresh thread after 2.5s so the live SENT badge updates once Brevo finishes
      setTimeout(() => {
        void fetchInquiryReplies(selected.id)
          .then(setReplies)
          .catch(() => {});
      }, 2500);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to send email reply.');
    } finally {
      setSendingReply(false);
    }
  };

  useEffect(() => {
    if (!convertingQuoteId || !bookingStartDate || !bookingEndDate) return;
    if (bookingEndDate < bookingStartDate) {
      return;
    }
    let cancelled = false;
    void fetchResourceAvailability(bookingStartDate, bookingEndDate)
      .then((res) => {
        if (!cancelled) {
          setBookingAvailability(res);
          setConvertError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setConvertError(
            err instanceof Error ? err.message : 'Failed to check live resource availability.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingAvailability(false);
      });
    return () => {
      cancelled = true;
    };
  }, [convertingQuoteId, bookingStartDate, bookingEndDate]);

  const openConvertPanel = (quotationId: string) => {
    if (!selected) return;
    if (convertingQuoteId === quotationId) {
      setConvertingQuoteId(null);
      return;
    }
    const { startDate, endDate } = getDefaultBookingDates(selected);
    setConvertingQuoteId(quotationId);
    setBookingStartDate(startDate);
    setBookingEndDate(endDate);
    setBookingVehicleId(selected.matchedVehicleId ?? '');
    setBookingDriverId('');
    setBookingGuideId('');
    setBookingNotes('');
    setConvertError(null);
    setConvertedBooking(null);
  };

  const handleConvertToBooking = async (e: React.FormEvent, quotationId: string) => {
    e.preventDefault();
    if (!bookingStartDate || !bookingEndDate) {
      setConvertError('Please choose both trip start and end dates.');
      return;
    }
    if (bookingEndDate < bookingStartDate) {
      setConvertError('Trip end date must be on or after the start date.');
      return;
    }
    setConvertingBooking(true);
    setConvertError(null);
    try {
      const booking = await convertQuotationToBooking(quotationId, {
        startDate: bookingStartDate,
        endDate: bookingEndDate,
        vehicleId: bookingVehicleId || null,
        driverId: bookingDriverId || null,
        guideId: bookingGuideId || null,
        operationalNotes: bookingNotes.trim() || undefined,
      });
      setConvertedBooking(booking);
      setConvertingQuoteId(null);
      await loadInquiries();
    } catch (err) {
      setConvertError(err instanceof Error ? err.message : 'Failed to convert quotation to booking.');
    } finally {
      setConvertingBooking(false);
    }
  };

  const openQuoteBuilder = () => {
    if (!selected) return;
    if (!teamResources) {
      void fetchAdminTeamResources()
        .then(setTeamResources)
        .catch(() => {});
    }
    const defaultTitle = selected.packageTitle
      ? `${selected.packageTitle} — Private Tour`
      : selected.routeStops.length > 0
        ? `Custom Sri Lanka Tour (${selected.routeStops.slice(0, 3).join(', ')})`
        : `Private Sri Lanka Tour for ${selected.fullName}`;
    setQuoteTitle(defaultTitle);
    setQuoteVehicleId(selected.matchedVehicleId ?? '');
    setQuoteDriverId('');
    setQuoteGuideId('');
    setQuoteItems([
      {
        title: selected.matchedVehicleLabel
          ? `Private Transport (${selected.matchedVehicleLabel})`
          : 'Private A/C Vehicle & English-Speaking Driver',
        description: selected.tripDays ? `${selected.tripDays} days all-inclusive` : '',
        quantity: 1,
        unitPrice: 450,
      },
    ]);
    setQuoteDiscount(0);
    setQuoteValidDays(7);
    setQuoteInclusions(DEFAULT_INCLUSIONS);
    setQuoteExclusions(DEFAULT_EXCLUSIONS);
    setQuoteNotes('');
    setCreatedQuote(null);
    setShowBuilder(true);
  };

  const handleSaveStatus = async () => {
    if (!selected) return;
    setSavingStatus(true);
    setError(null);
    try {
      const updated = await updateAdminInquiryStatus(selected.id, {
        status: editStatus,
        staffNotes: editNotes,
      });
      setInquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update inquiry status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setCreatingQuote(true);
    setError(null);
    try {
      const created = await createAdminQuotation(selected.id, {
        title: quoteTitle,
        currency: quoteCurrency,
        discount: quoteDiscount,
        validDays: quoteValidDays,
        vehicleId: quoteVehicleId || undefined,
        driverId: quoteDriverId || undefined,
        guideId: quoteGuideId || undefined,
        inclusions: quoteInclusions
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        exclusions: quoteExclusions
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        notes: quoteNotes || undefined,
        items: quoteItems.filter((i) => i.title.trim().length > 0),
      });
      setCreatedQuote(created);
      setShowBuilder(false);
      await loadInquiries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create quotation.');
    } finally {
      setCreatingQuote(false);
    }
  };

  const handleCopyShareUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const subtotal = quoteItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const grandTotal = Math.max(0, subtotal - quoteDiscount);

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="dashboard-panel flex flex-col items-center gap-4 p-5 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Private Inquiries &amp; Quotations
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Staff-only inbox scoped strictly to your agency. Build private tokenized quote links for tourists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-brand focus:outline-none"
          >
            <option value="ALL">All Types</option>
            <option value="CUSTOM_QUOTE">Custom Quotes (/planner)</option>
            <option value="GENERAL_CONTACT">General Contact (/contact)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-brand focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {REQUEST_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => void loadInquiries()}
            className="btn-dash-secondary"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Split Master-Detail Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 4 Cols: Inquiry List */}
        <div className="dashboard-panel lg:col-span-4">
          <div className="border-b border-border px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Inbox ({inquiries.length})
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Loading inquiries...
            </div>
          ) : inquiries.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No inquiries match the current filter.
            </div>
          ) : (
            <ul className="max-h-[680px] divide-y divide-border overflow-y-auto">
              {inquiries.map((inq) => {
                const isSelected = inq.id === selectedId;
                return (
                  <li key={inq.id}>
                    <button
                      type="button"
                      onClick={() => applySelectedInquiry(inq)}
                      className={cn(
                        'w-full cursor-pointer px-4 py-3.5 text-left transition-colors',
                        isSelected ? 'bg-brand/[0.06]' : 'hover:bg-muted/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                          {inq.referenceCode}
                        </span>
                        <span className="border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground">
                          {inq.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-foreground">
                        {inq.fullName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {inq.inquiryType === 'CUSTOM_QUOTE'
                          ? inq.packageTitle ||
                            (inq.routeStops.length > 0
                              ? inq.routeStops.join(' → ')
                              : 'Custom Trip Quote')
                          : 'General Contact Message'}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {new Date(inq.createdAt).toLocaleString()}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right 8 Cols: Selected Inquiry Details + Quotation Builder */}
        <div className="space-y-6 lg:col-span-8">
          {!selected ? (
            <div className="dashboard-panel p-12 text-center text-sm text-muted-foreground">
              Select an inquiry from the inbox to inspect details or generate a private online quotation.
            </div>
          ) : (
            <>
              {/* Newly Confirmed Booking Banner */}
              {convertedBooking && (
                <div className="border border-emerald-600/40 bg-emerald-50 p-5 dark:bg-emerald-950/40">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                        Booking Confirmed · {convertedBooking.bookingReference}
                      </p>
                      <p className="mt-1 text-xs text-emerald-900/80 dark:text-emerald-200/80">
                        Dates ({convertedBooking.startDate} to {convertedBooking.endDate}) and assigned
                        resources are now locked against double-booking, and a confirmation email has been
                        sent to {convertedBooking.customerEmail}.
                      </p>
                    </div>
                    <Link
                      href="/dashboard/bookings"
                      className="inline-flex items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
                    >
                      Open Bookings
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Newly Generated Private Tokenized Link Banner (Shown Once) */}
              {createdQuote && (
                <div className="border border-emerald-600/40 bg-emerald-50 p-5 dark:bg-emerald-950/40">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Private Quotation Link Ready ({createdQuote.quotation.quoteNumber})
                    </p>
                    <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      {createdQuote.emailSent
                        ? 'Email sent automatically to tourist'
                        : 'Copy & share privately via WhatsApp / Email'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-emerald-900/80 dark:text-emerald-200/80">
                    For security, only the SHA-256 hash is stored in PostgreSQL. Save or send this secret link now:
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      readOnly
                      value={createdQuote.shareUrl}
                      className="flex-1 border border-emerald-600/30 bg-white px-3 py-2 font-mono text-xs text-foreground dark:bg-background"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyShareUrl(createdQuote.shareUrl)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
                    >
                      {copiedLink ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                      {copiedLink ? 'Copied' : 'Copy Link'}
                    </button>
                    {selected.whatsapp && (
                      <a
                        href={`https://wa.me/${selected.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                          `Hello ${selected.fullName}, your private ZEYLANRO quotation (${createdQuote.quotation.quoteNumber}) is ready: ${createdQuote.shareUrl}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 bg-[#1f7a4c] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
                      >
                        <Send className="size-3.5" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Inquiry Detail Card */}
              <div className="dashboard-panel p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand dark:text-[#f5c542]">
                        {selected.referenceCode}
                      </span>
                      <span className="border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {selected.inquiryType === 'CUSTOM_QUOTE'
                          ? 'Custom Quote'
                          : 'General Contact'}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-serif text-2xl font-bold text-foreground">
                      {selected.fullName}
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="size-3.5" />
                        {selected.email}
                      </span>
                      {selected.whatsapp && <span>WhatsApp: {selected.whatsapp}</span>}
                      {selected.country && <span>Country: {selected.country}</span>}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openQuoteBuilder}
                    className="btn-dash-primary"
                  >
                    <span>Build Quotation</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>

                {/* Trip Details Grid */}
                <dl className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Route / Package
                      </dt>
                      <dd className="mt-0.5 font-semibold text-foreground">
                        {selected.packageTitle ||
                          (selected.routeStops.length > 0
                            ? selected.routeStops.join(' → ')
                            : 'Not specified')}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Dates &amp; Hotel Tier
                      </dt>
                      <dd className="mt-0.5 font-semibold text-foreground">
                        {selected.startDate && selected.endDate
                          ? `${selected.startDate} to ${selected.endDate}`
                          : selected.startDate || `${selected.tripDays ?? 'Flexible'} Days`}
                        {selected.hotelTier ? ` · ${selected.hotelTier}` : ''}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Users className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Travelers &amp; Bags
                      </dt>
                      <dd className="mt-0.5 font-semibold text-foreground">
                        {selected.adults}A · {selected.children}C | {selected.largeBags}L ·{' '}
                        {selected.mediumBags}M · {selected.cabinBags}C bags
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Car className="mt-0.5 size-4 shrink-0 text-brand dark:text-[#f5c542]" />
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Matched Vehicle
                      </dt>
                      <dd className="mt-0.5 font-semibold text-foreground">
                        {selected.matchedVehicleLabel || 'Not matched yet'}
                      </dd>
                    </div>
                  </div>
                </dl>

                {selected.message && (
                  <div className="mt-5 border border-border bg-background/60 p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider text-muted-foreground">
                      Traveler Message / Notes
                    </p>
                    <p className="mt-1 whitespace-pre-line text-foreground">{selected.message}</p>
                  </div>
                )}

                {/* Direct Email Reply Thread & Composer */}
                <div className="mt-5 border-t border-border pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Direct Email Replies ({replies.length})
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLoadingReplies(true);
                        void fetchInquiryReplies(selected.id)
                          .then(setReplies)
                          .finally(() => setLoadingReplies(false));
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-brand hover:underline dark:text-[#f5c542]"
                    >
                      <RefreshCw className={cn('size-3', loadingReplies && 'animate-spin')} />
                      Sync Delivery Status
                    </button>
                  </div>

                  {/* Reply History Thread */}
                  {replies.length > 0 && (
                    <div className="mt-3 space-y-2.5">
                      {replies.map((rep) => (
                        <div
                          key={rep.id}
                          className="border border-border bg-background/60 p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-semibold text-foreground">
                                {rep.repliedByName}
                              </span>
                              <span className="ml-2 text-[11px] text-muted-foreground">
                                {new Date(rep.createdAt).toLocaleString()}
                              </span>
                            </div>
                            {rep.deliveryStatus && (
                              <span
                                className={cn(
                                  'border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                                  rep.deliveryStatus === 'SENT'
                                    ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                    : rep.deliveryStatus === 'FAILED'
                                      ? 'border-rose-500/40 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                      : 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                )}
                              >
                                Email: {rep.deliveryStatus}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                            Subject: {rep.subject}
                          </p>
                          <p className="mt-1.5 whitespace-pre-line text-foreground">{rep.body}</p>
                          {rep.deliveryError && (
                            <p className="mt-1.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                              Delivery note: {rep.deliveryError}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Direct Email Reply Form */}
                  <form
                    onSubmit={(e) => void handleSendReply(e)}
                    className="mt-3 space-y-3 border border-border bg-background/40 p-4"
                  >
                    <p className="text-xs font-bold text-foreground">
                      Reply Directly to {selected.email}
                    </p>

                    {replyError && (
                      <div className="border border-rose-500/40 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                        {replyError}
                      </div>
                    )}
                    {replySuccess && (
                      <div className="border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                        {replySuccess}
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground">
                        Email Subject
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={255}
                        value={replySubject}
                        onChange={(e) => setReplySubject(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-muted-foreground">
                        Reply Message
                      </label>
                      <textarea
                        required
                        rows={4}
                        maxLength={5000}
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder={`Write your reply to ${selected.fullName}...`}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
                        <input
                          type="checkbox"
                          checked={markAsClosed}
                          onChange={(e) => setMarkAsClosed(e.target.checked)}
                          className="accent-brand"
                        />
                        Mark inquiry as Closed after sending
                      </label>

                      <button
                        type="submit"
                        disabled={sendingReply || replyBody.trim().length < 2}
                        className="btn-dash-primary"
                      >
                        <span>{sendingReply ? 'Sending...' : 'Send Reply Email'}</span>
                        {sendingReply ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <ArrowRight className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Existing Quotations History */}
                {selected.quotations.length > 0 && (
                  <div className="mt-5 border-t border-border pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Sent Quotations ({selected.quotations.length})
                      </p>
                      {selected.status === 'CONVERTED' && (
                        <Link
                          href="/dashboard/bookings"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                        >
                          <CalendarCheck2 className="size-3.5" />
                          Converted — View in Bookings
                          <ArrowRight className="size-3" />
                        </Link>
                      )}
                    </div>
                    <div className="mt-2 space-y-2.5">
                      {selected.quotations.map((q) => {
                        const isConverting = convertingQuoteId === q.id;
                        const isAccepted = q.status === 'ACCEPTED';
                        const canConvert =
                          selected.status !== 'CONVERTED' &&
                          q.status !== 'REJECTED' &&
                          q.status !== 'EXPIRED';

                        return (
                          <div key={q.id} className="border border-border bg-background/60 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                              <div>
                                <span className="font-mono font-bold text-brand dark:text-[#f5c542]">
                                  {q.quoteNumber}
                                </span>{' '}
                                <span className="font-semibold text-foreground">{q.title}</span>
                                {q.touristFeedback && (
                                  <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                                    Tourist note: {q.touristFeedback}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono font-bold text-foreground">
                                  {q.currency} {q.totalAmount.toLocaleString()}
                                </span>
                                <span
                                  className={cn(
                                    'border px-2 py-0.5 text-[10px] font-bold uppercase',
                                    isAccepted
                                      ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                      : 'border-border bg-card text-foreground'
                                  )}
                                >
                                  {q.status.replace('_', ' ')}
                                </span>
                                {canConvert && (
                                  <button
                                    type="button"
                                    onClick={() => openConvertPanel(q.id)}
                                    className={cn(
                                      'inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors',
                                      isAccepted
                                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                                        : 'border border-brand/40 bg-card text-brand hover:bg-brand hover:text-white dark:text-[#f5c542]'
                                    )}
                                  >
                                    <CalendarCheck2 className="size-3.5" />
                                    {isConverting ? 'Close' : 'Convert to Booking'}
                                  </button>
                                )}
                              </div>
                            </div>

                            {isConverting && (
                              <form
                                onSubmit={(e) => void handleConvertToBooking(e, q.id)}
                                className="border-t border-border bg-card p-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand dark:text-[#f5c542]">
                                    Confirm Trip Dates &amp; Conflict-Free Resource Allocation
                                  </p>
                                  {loadingAvailability && (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                                      <Loader2 className="size-3 animate-spin" />
                                      Checking live availability...
                                    </span>
                                  )}
                                </div>

                                {convertError && (
                                  <div className="mt-3 border border-rose-500/40 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                                    {convertError}
                                  </div>
                                )}

                                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <label className="block text-[11px] font-semibold text-foreground">
                                      Trip Start Date *
                                    </label>
                                    <input
                                      type="date"
                                      required
                                      value={bookingStartDate}
                                      onChange={(e) => setBookingStartDate(e.target.value)}
                                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-semibold text-foreground">
                                      Trip End Date *
                                    </label>
                                    <input
                                      type="date"
                                      required
                                      min={bookingStartDate}
                                      value={bookingEndDate}
                                      onChange={(e) => setBookingEndDate(e.target.value)}
                                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                                    />
                                  </div>
                                </div>

                                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                                  <div>
                                    <label className="block text-[11px] font-semibold text-foreground">
                                      Vehicle
                                    </label>
                                    <select
                                      value={bookingVehicleId}
                                      onChange={(e) => setBookingVehicleId(e.target.value)}
                                      className="mt-1 w-full border border-border bg-background px-2.5 py-2 text-xs text-foreground"
                                    >
                                      <option value="">Assign later</option>
                                      {(bookingAvailability?.vehicles ?? []).map((v) => (
                                        <option
                                          key={v.id}
                                          value={v.id}
                                          disabled={!v.available}
                                        >
                                          {v.name} ({v.registrationNumber})
                                          {!v.available && v.conflict
                                            ? ` — ${v.conflict.type === 'MAINTENANCE' ? 'Maintenance' : v.conflict.reference} (${v.conflict.startDate} to ${v.conflict.endDate})`
                                            : ' — Available'}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-semibold text-foreground">
                                      Driver / Chauffeur
                                    </label>
                                    <select
                                      value={bookingDriverId}
                                      onChange={(e) => setBookingDriverId(e.target.value)}
                                      className="mt-1 w-full border border-border bg-background px-2.5 py-2 text-xs text-foreground"
                                    >
                                      <option value="">Assign later</option>
                                      {(bookingAvailability?.drivers ?? []).map((d) => (
                                        <option
                                          key={d.id}
                                          value={d.id}
                                          disabled={!d.available}
                                        >
                                          {d.fullName}
                                          {!d.available && d.conflict
                                            ? ` — ${d.conflict.reference} (${d.conflict.startDate} to ${d.conflict.endDate})`
                                            : ' — Available'}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-semibold text-foreground">
                                      Tour Guide (Optional)
                                    </label>
                                    <select
                                      value={bookingGuideId}
                                      onChange={(e) => setBookingGuideId(e.target.value)}
                                      className="mt-1 w-full border border-border bg-background px-2.5 py-2 text-xs text-foreground"
                                    >
                                      <option value="">No guide</option>
                                      {(bookingAvailability?.guides ?? []).map((g) => (
                                        <option
                                          key={g.id}
                                          value={g.id}
                                          disabled={!g.available}
                                        >
                                          {g.fullName}
                                          {!g.available && g.conflict
                                            ? ` — ${g.conflict.reference} (${g.conflict.startDate} to ${g.conflict.endDate})`
                                            : ' — Available'}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                <div className="mt-3">
                                  <label className="block text-[11px] font-semibold text-foreground">
                                    Operational Notes (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={bookingNotes}
                                    onChange={(e) => setBookingNotes(e.target.value)}
                                    placeholder="e.g. Airport pickup flight UL504 at 07:30, baby seat required..."
                                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                                  />
                                </div>

                                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setConvertingQuoteId(null)}
                                    className="cursor-pointer border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={convertingBooking}
                                    className="btn-dash-primary"
                                  >
                                    <span>
                                      {convertingBooking
                                        ? 'Confirming...'
                                        : 'Confirm Booking & Send Email'}
                                    </span>
                                    {convertingBooking ? (
                                      <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                      <ArrowRight className="size-3.5" />
                                    )}
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Status & Internal Notes */}
                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as RequestStatus)}
                      className="mt-1.5 w-full border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-brand focus:outline-none"
                    >
                      {REQUEST_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-8">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Internal Staff Notes
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Private notes visible only to staff..."
                        className="flex-1 border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingStatus}
                        onClick={() => void handleSaveStatus()}
                        className="btn-dash-primary"
                      >
                        <span>{savingStatus ? 'Saving...' : 'Save'}</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Itemized Quotation Builder Form */}
              {showBuilder && (
                <form onSubmit={handleCreateQuotation} className="dashboard-panel border-brand/35 p-6">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h3 className="font-serif text-xl font-bold text-foreground">
                      Build Private Online Quotation
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowBuilder(false)}
                      className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <label className="block text-xs font-semibold text-foreground">
                        Quotation Title
                      </label>
                      <input
                        type="text"
                        required
                        value={quoteTitle}
                        onChange={(e) => setQuoteTitle(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-foreground">
                        Currency
                      </label>
                      <select
                        value={quoteCurrency}
                        onChange={(e) => setQuoteCurrency(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="LKR">LKR</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-foreground">
                        Discount
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={quoteDiscount}
                        onChange={(e) => setQuoteDiscount(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-foreground">
                        Valid Days
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={quoteValidDays}
                        onChange={(e) =>
                          setQuoteValidDays(Math.max(1, Math.min(90, Number(e.target.value) || 7)))
                        }
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      />
                    </div>
                  </div>

                  {/* Assign Vehicle, Driver & Tour Guide (Builds Tourist Trust) */}
                  <div className="mt-4 grid grid-cols-1 gap-4 border-y border-border/80 py-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Assigned Vehicle
                      </label>
                      <select
                        value={quoteVehicleId}
                        onChange={(e) => setQuoteVehicleId(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      >
                        <option value="">-- Select available vehicle --</option>
                        {teamResources?.vehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.make} {v.model} · {v.passengerCapacity} seats)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Assigned Driver
                      </label>
                      <select
                        value={quoteDriverId}
                        onChange={(e) => setQuoteDriverId(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      >
                        <option value="">-- Select available driver --</option>
                        {teamResources?.drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.fullName} ({d.experienceYears} yrs exp)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Tour Guide (Optional)
                      </label>
                      <select
                        value={quoteGuideId}
                        onChange={(e) => setQuoteGuideId(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      >
                        <option value="">-- No guide / Driver-guide only --</option>
                        {teamResources?.guides.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.fullName} ({g.languages.join(', ')})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Line Items
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setQuoteItems((prev) => [
                            ...prev,
                            { title: '', description: '', quantity: 1, unitPrice: 0 },
                          ])
                        }
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
                      >
                        <Plus className="size-3.5" />
                        Add Line Item
                      </button>
                    </div>

                    <div className="mt-2 space-y-2.5">
                      {quoteItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 gap-2 border border-border bg-background/50 p-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            required
                            placeholder="Item title"
                            value={item.title}
                            onChange={(e) =>
                              setQuoteItems((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r))
                              )
                            }
                            className="border border-border bg-card px-2.5 py-1.5 text-xs sm:col-span-4"
                          />
                          <input
                            type="text"
                            placeholder="Optional note"
                            value={item.description}
                            onChange={(e) =>
                              setQuoteItems((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, description: e.target.value } : r
                                )
                              )
                            }
                            className="border border-border bg-card px-2.5 py-1.5 text-xs sm:col-span-4"
                          />
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              setQuoteItems((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, quantity: Math.max(1, Number(e.target.value) || 1) }
                                    : r
                                )
                              )
                            }
                            className="border border-border bg-card px-2.5 py-1.5 text-xs sm:col-span-1"
                          />
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) =>
                              setQuoteItems((prev) =>
                                prev.map((r, i) =>
                                  i === idx
                                    ? { ...r, unitPrice: Math.max(0, Number(e.target.value) || 0) }
                                    : r
                                )
                              )
                            }
                            className="border border-border bg-card px-2.5 py-1.5 text-xs sm:col-span-2"
                          />
                          <button
                            type="button"
                            disabled={quoteItems.length <= 1}
                            onClick={() =>
                              setQuoteItems((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="flex cursor-pointer items-center justify-center text-muted-foreground hover:text-rose-600 disabled:opacity-30 sm:col-span-1"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Inclusions & Exclusions */}
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Inclusions (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={quoteInclusions}
                        onChange={(e) => setQuoteInclusions(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Exclusions (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={quoteExclusions}
                        onChange={(e) => setQuoteExclusions(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-xs font-semibold text-foreground">
                      Message to Traveler (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={quoteNotes}
                      onChange={(e) => setQuoteNotes(e.target.value)}
                      placeholder="Any helpful notes about pickup, hotels, or seasonal tips..."
                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                    <p className="text-sm font-bold text-foreground">
                      Total:{' '}
                      <span className="font-mono text-brand dark:text-[#f5c542]">
                        {quoteCurrency} {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </p>
                    <button
                      type="submit"
                      disabled={creatingQuote}
                      className="btn-dash-primary"
                    >
                      <span>Generate Private Quote Link</span>
                      {creatingQuote ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <ArrowRight className="size-3.5" />
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
