'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  BOOKING_LIFECYCLE_STATUSES,
  type BookingDto,
  type BookingLifecycleStatus,
  type ResourceAvailabilityDto,
} from '@zeylanro/shared';
import {
  AlertTriangle,
  Award,
  Calendar,
  Car,
  CheckCircle2,
  Loader2,
  Phone,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  assignAdminBookingResources,
  fetchAdminBookings,
  fetchResourceAvailability,
  updateAdminBookingStatus,
} from '@/lib/bookings-api';
import { cn } from '@/lib/utils';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function AdminBookingsManager() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'availability'>('bookings');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingLifecycleStatus>('ALL');
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reassignment panel state
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editVehicleId, setEditVehicleId] = useState('');
  const [editDriverId, setEditDriverId] = useState('');
  const [editGuideId, setEditGuideId] = useState('');
  const [editAvailability, setEditAvailability] = useState<ResourceAvailabilityDto | null>(null);
  const [savingAssign, setSavingAssign] = useState(false);

  // Live Availability tab state
  const [availStart, setAvailStart] = useState(todayIso());
  const [availEnd, setAvailEnd] = useState(addDaysIso(7));
  const [availability, setAvailability] = useState<ResourceAvailabilityDto | null>(null);
  const [availLoading, setAvailLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminBookings(statusFilter);
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const loadAvailability = useCallback(async () => {
    if (!availStart || !availEnd || availEnd < availStart) return;
    setAvailLoading(true);
    setError(null);
    try {
      const data = await fetchResourceAvailability(availStart, availEnd);
      setAvailability(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check live availability.');
    } finally {
      setAvailLoading(false);
    }
  }, [availStart, availEnd]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (activeTab === 'availability') {
      void loadAvailability();
    }
  }, [activeTab, loadAvailability]);

  // Refresh availability options whenever the inline assignment dates change
  useEffect(() => {
    if (!editingBookingId || !editStart || !editEnd || editEnd < editStart) return;
    let cancelled = false;
    fetchResourceAvailability(editStart, editEnd, editingBookingId)
      .then((data) => {
        if (!cancelled) setEditAvailability(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [editingBookingId, editStart, editEnd]);

  const openAssignPanel = (b: BookingDto) => {
    setEditingBookingId(b.id);
    setEditStart(b.startDate);
    setEditEnd(b.endDate);
    setEditVehicleId(b.assignment?.vehicle?.id ?? '');
    setEditDriverId(b.assignment?.driver?.id ?? '');
    setEditGuideId(b.assignment?.guide?.id ?? '');
    setError(null);
  };

  const handleSaveAssignment = async (bookingId: string) => {
    setSavingAssign(true);
    setError(null);
    try {
      const updated = await assignAdminBookingResources(bookingId, {
        startDate: editStart,
        endDate: editEnd,
        vehicleId: editVehicleId || null,
        driverId: editDriverId || null,
        guideId: editGuideId || null,
      });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setEditingBookingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update resource assignment.');
    } finally {
      setSavingAssign(false);
    }
  };

  const handleStatusChange = async (bookingId: string, status: BookingLifecycleStatus) => {
    setError(null);
    try {
      const updated = await updateAdminBookingStatus(bookingId, { status });
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update booking status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-4 border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Confirmed Bookings &amp; Live Resource Schedule
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage active Sri Lanka tours and check conflict-free Driver, Vehicle &amp; Guide availability by date.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={cn(
              'cursor-pointer border px-4 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'bookings'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-muted-foreground hover:text-foreground'
            )}
          >
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('availability')}
            className={cn(
              'cursor-pointer border px-4 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'availability'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-muted-foreground hover:text-foreground'
            )}
          >
            Live Availability
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ── TAB 1: BOOKINGS LIST ──────────────────────────────────────────── */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', ...BOOKING_LIFECYCLE_STATUSES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    'cursor-pointer border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider',
                    statusFilter === st
                      ? 'border-brand bg-brand text-white'
                      : 'border-border bg-card text-muted-foreground hover:border-brand/50 hover:text-foreground'
                  )}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadBookings()}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
            >
              <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 border border-border bg-card py-14 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Loading confirmed bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="border border-border bg-card p-12 text-center">
              <Calendar className="mx-auto size-8 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-semibold text-foreground">No bookings yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Open <strong>Quotation Requests</strong> and click <strong>Convert to Booking</strong> on any accepted quotation to confirm a tour here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => {
                const isClosed = b.status === 'COMPLETED' || b.status === 'CANCELLED';
                const isEditing = editingBookingId === b.id;

                return (
                  <article key={b.id} className="border border-border bg-card p-5 shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="border border-brand/30 bg-brand/[0.06] px-2.5 py-0.5 font-mono text-xs font-extrabold tracking-wider text-brand dark:text-[#f5c542]">
                            {b.bookingReference}
                          </span>
                          <span
                            className={cn(
                              'border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                              b.status === 'CONFIRMED' &&
                                'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
                              b.status === 'IN_PROGRESS' &&
                                'border-blue-600/30 bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
                              b.status === 'COMPLETED' &&
                                'border-border bg-muted text-foreground',
                              b.status === 'CANCELLED' &&
                                'border-rose-600/30 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                            )}
                          >
                            {b.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-serif text-xl font-bold text-foreground">
                          {b.tourTitle}
                        </h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          <strong className="text-foreground">{b.customerName}</strong> ({b.customerEmail})
                          {b.customerWhatsapp ? ` · WhatsApp: ${b.customerWhatsapp}` : ''}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-mono text-lg font-bold text-brand dark:text-[#f5c542]">
                          {b.currency} {b.agreedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                          <Calendar className="size-3.5 text-brand dark:text-[#f5c542]" />
                          {b.startDate} &rarr; {b.endDate}
                        </p>
                      </div>
                    </div>

                    {/* Assigned Resources Summary */}
                    <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                      <div className="border border-border/80 bg-background/60 p-3">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          <Car className="size-3.5 text-brand dark:text-[#f5c542]" />
                          Vehicle
                        </p>
                        <p className="mt-1 font-semibold text-foreground">
                          {b.assignment?.vehicle
                            ? `${b.assignment.vehicle.name} (${b.assignment.vehicle.registrationNumber})`
                            : 'Not assigned yet'}
                        </p>
                      </div>

                      <div className="border border-border/80 bg-background/60 p-3">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          <UserCheck className="size-3.5 text-brand dark:text-[#f5c542]" />
                          Driver
                        </p>
                        <p className="mt-1 font-semibold text-foreground">
                          {b.assignment?.driver ? b.assignment.driver.fullName : 'Not assigned yet'}
                        </p>
                        {b.assignment?.driver?.phone && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Phone className="size-3" />
                            {b.assignment.driver.phone}
                          </p>
                        )}
                      </div>

                      <div className="border border-border/80 bg-background/60 p-3">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          <Award className="size-3.5 text-brand dark:text-[#f5c542]" />
                          Tour Guide
                        </p>
                        <p className="mt-1 font-semibold text-foreground">
                          {b.assignment?.guide ? b.assignment.guide.fullName : 'Driver-guide only'}
                        </p>
                      </div>
                    </div>

                    {/* Lifecycle & Assignment Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-3.5">
                      <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Users className="size-3.5" />
                        {b.adults}A{b.children > 0 ? ` · ${b.children}C` : ''} &middot;{' '}
                        {b.largeBags + b.mediumBags + b.cabinBags} bags
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isClosed && (
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingBookingId(null) : openAssignPanel(b))}
                            className="cursor-pointer border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
                          >
                            {isEditing ? 'Close Editor' : 'Assign / Change Team'}
                          </button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button
                            type="button"
                            onClick={() => void handleStatusChange(b.id, 'IN_PROGRESS')}
                            className="cursor-pointer bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                          >
                            Start Trip
                          </button>
                        )}
                        {(b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS') && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleStatusChange(b.id, 'COMPLETED')}
                              className="cursor-pointer bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                            >
                              Mark Completed
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleStatusChange(b.id, 'CANCELLED')}
                              className="cursor-pointer border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300"
                            >
                              Cancel &amp; Free Team
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Inline Conflict-Free Reassignment Editor */}
                    {isEditing && (
                      <div className="mt-4 border-t border-brand/30 bg-brand/[0.025] p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-brand dark:text-[#f5c542]">
                          Assign Conflict-Free Vehicle, Driver &amp; Guide
                        </p>
                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          <div>
                            <label className="block text-[11px] font-semibold">Start Date</label>
                            <input
                              type="date"
                              value={editStart}
                              onChange={(e) => setEditStart(e.target.value)}
                              className="mt-1 w-full border border-border bg-background px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold">End Date</label>
                            <input
                              type="date"
                              value={editEnd}
                              min={editStart}
                              onChange={(e) => setEditEnd(e.target.value)}
                              className="mt-1 w-full border border-border bg-background px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold">Vehicle</label>
                            <select
                              value={editVehicleId}
                              onChange={(e) => setEditVehicleId(e.target.value)}
                              className="mt-1 w-full border border-border bg-background px-2.5 py-1.5 text-xs"
                            >
                              <option value="">-- Unassigned --</option>
                              {editAvailability?.vehicles.map((v) => (
                                <option key={v.id} value={v.id} disabled={!v.available}>
                                  {v.name} ({v.registrationNumber}){' '}
                                  {v.available ? '✓ Free' : `✗ Busy (${v.conflict?.reference})`}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold">Driver</label>
                            <select
                              value={editDriverId}
                              onChange={(e) => setEditDriverId(e.target.value)}
                              className="mt-1 w-full border border-border bg-background px-2.5 py-1.5 text-xs"
                            >
                              <option value="">-- Unassigned --</option>
                              {editAvailability?.drivers.map((d) => (
                                <option key={d.id} value={d.id} disabled={!d.available}>
                                  {d.fullName}{' '}
                                  {d.available ? '✓ Free' : `✗ Busy (${d.conflict?.reference})`}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold">Tour Guide</label>
                            <select
                              value={editGuideId}
                              onChange={(e) => setEditGuideId(e.target.value)}
                              className="mt-1 w-full border border-border bg-background px-2.5 py-1.5 text-xs"
                            >
                              <option value="">-- None --</option>
                              {editAvailability?.guides.map((g) => (
                                <option key={g.id} value={g.id} disabled={!g.available}>
                                  {g.fullName}{' '}
                                  {g.available ? '✓ Free' : `✗ Busy (${g.conflict?.reference})`}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="mt-3 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingBookingId(null)}
                            className="cursor-pointer border border-border bg-card px-4 py-1.5 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingAssign}
                            onClick={() => void handleSaveAssignment(b.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            {savingAssign && <Loader2 className="size-3.5 animate-spin" />}
                            Save Assignment
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: LIVE DRIVER, VEHICLE & GUIDE AVAILABILITY MATRIX ───────── */}
      {activeTab === 'availability' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end gap-4 border border-border bg-card p-5">
            <div>
              <label className="block text-xs font-semibold text-foreground">From Date</label>
              <input
                type="date"
                value={availStart}
                onChange={(e) => setAvailStart(e.target.value)}
                className="mt-1 border border-border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground">To Date</label>
              <input
                type="date"
                value={availEnd}
                min={availStart}
                onChange={(e) => setAvailEnd(e.target.value)}
                className="mt-1 border border-border bg-background px-3 py-2 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadAvailability()}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white"
            >
              {availLoading ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
              Check Availability
            </button>
          </div>

          {availability && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Drivers Column */}
              <div className="border border-border bg-card p-5">
                <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
                  <UserCheck className="size-4 text-brand dark:text-[#f5c542]" />
                  Drivers ({availability.drivers.filter((d) => d.available).length}/{availability.drivers.length} Free)
                </h2>
                <ul className="mt-4 space-y-3 text-xs">
                  {availability.drivers.map((d) => (
                    <li key={d.id} className="border border-border/80 bg-background/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-foreground">{d.fullName}</span>
                        <span
                          className={cn(
                            'px-2 py-0.5 text-[10px] font-bold uppercase',
                            d.available
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          )}
                        >
                          {d.available ? 'Available' : 'Assigned'}
                        </span>
                      </div>
                      {d.conflict ? (
                        <div className="mt-1.5 space-y-0.5 text-[11px] text-muted-foreground">
                          <p className="font-semibold text-foreground">
                            {d.conflict.reference} &middot; {d.conflict.title}
                          </p>
                          <p>
                            Dates: {d.conflict.startDate} to {d.conflict.endDate}
                          </p>
                          {d.conflict.pairedVehicleName && (
                            <p>Vehicle: {d.conflict.pairedVehicleName}</p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="size-3" />
                          Ready for assignment ({d.experienceYears} yrs exp)
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Vehicles Column */}
              <div className="border border-border bg-card p-5">
                <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
                  <Car className="size-4 text-brand dark:text-[#f5c542]" />
                  Vehicles ({availability.vehicles.filter((v) => v.available).length}/{availability.vehicles.length} Free)
                </h2>
                <ul className="mt-4 space-y-3 text-xs">
                  {availability.vehicles.map((v) => (
                    <li key={v.id} className="border border-border/80 bg-background/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-foreground">
                          {v.name}{' '}
                          <span className="font-mono text-[10px] text-muted-foreground">
                            ({v.registrationNumber})
                          </span>
                        </span>
                        <span
                          className={cn(
                            'px-2 py-0.5 text-[10px] font-bold uppercase',
                            v.available
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : v.conflict?.type === 'MAINTENANCE'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          )}
                        >
                          {v.available
                            ? 'Available'
                            : v.conflict?.type === 'MAINTENANCE'
                              ? 'Maintenance'
                              : 'On Tour'}
                        </span>
                      </div>
                      {v.conflict ? (
                        <div className="mt-1.5 space-y-0.5 text-[11px] text-muted-foreground">
                          <p className="font-semibold text-foreground">
                            {v.conflict.reference} &middot; {v.conflict.title}
                          </p>
                          <p>
                            Dates: {v.conflict.startDate} to {v.conflict.endDate}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                          {v.make} {v.model} &middot; {v.passengerCapacity} seats
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Guides Column */}
              <div className="border border-border bg-card p-5">
                <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
                  <Award className="size-4 text-brand dark:text-[#f5c542]" />
                  Tour Guides ({availability.guides.filter((g) => g.available).length}/{availability.guides.length} Free)
                </h2>
                <ul className="mt-4 space-y-3 text-xs">
                  {availability.guides.map((g) => (
                    <li key={g.id} className="border border-border/80 bg-background/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-foreground">{g.fullName}</span>
                        <span
                          className={cn(
                            'px-2 py-0.5 text-[10px] font-bold uppercase',
                            g.available
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          )}
                        >
                          {g.available ? 'Available' : 'Assigned'}
                        </span>
                      </div>
                      {g.conflict ? (
                        <div className="mt-1.5 space-y-0.5 text-[11px] text-muted-foreground">
                          <p className="font-semibold text-foreground">
                            {g.conflict.reference} &middot; {g.conflict.title}
                          </p>
                          <p>
                            Dates: {g.conflict.startDate} to {g.conflict.endDate}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Languages: {g.languages.join(', ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
