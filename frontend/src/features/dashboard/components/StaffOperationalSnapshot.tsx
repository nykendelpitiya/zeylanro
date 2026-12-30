'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { BookingDto, InquiryDto } from '@zeylanro/shared';
import {
  ArrowRight,
  CalendarCheck2,
  Inbox,
  Loader2,
  Users,
} from 'lucide-react';
import { fetchAdminBookings } from '@/lib/bookings-api';
import { fetchAdminCustomers } from '@/lib/crm-api';
import { fetchAdminInquiries } from '@/lib/inquiries-api';

interface StaffSnapshotState {
  inquiries: InquiryDto[];
  bookings: BookingDto[];
  totalCustomers: number;
}

/**
 * Live Operational Snapshot for Travel Coordinators (STAFF role).
 * Displays strictly non-financial operational queues (inquiries, upcoming trips, CRM count)
 * without exposing agency revenue, expenses, or profit figures.
 */
export function StaffOperationalSnapshot() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<StaffSnapshotState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    void Promise.all([
      fetchAdminInquiries({ status: 'ALL', type: 'ALL' }),
      fetchAdminBookings('ALL'),
      fetchAdminCustomers({ limit: 5, offset: 0 }),
    ])
      .then(([inquiries, bookings, customers]) => {
        if (cancelled) return;
        setData({
          inquiries,
          bookings,
          totalCustomers: customers.total,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load operational queues.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  if (!mounted || loading) {
    return (
      <div className="flex items-center justify-center gap-2 border border-border bg-card py-14 text-xs text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-brand" />
        Loading live operational queues...
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
        {error}
      </div>
    );
  }

  if (!data) return null;

  const pendingInquiries = data.inquiries.filter(
    (i) => i.status === 'PENDING' || i.status === 'REVIEWING'
  );
  const upcomingBookings = data.bookings.filter(
    (b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS'
  );
  const completedBookings = data.bookings.filter((b) => b.status === 'COMPLETED');

  const recentInquiries = data.inquiries.slice(0, 5);
  const nextDepartures = [...upcomingBookings]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Live Non-Financial Operational KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            New / Pending Inquiries
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-brand dark:text-[#f5c542]">
            {pendingInquiries.length}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {data.inquiries.length} total inquiries in inbox
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Upcoming Confirmed Trips
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-foreground">
            {upcomingBookings.length}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Confirmed &amp; in-progress departures
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Completed Trips
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {completedBookings.length}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Successfully completed itineraries
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Total Customers in CRM
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-foreground">
            {data.totalCustomers}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Deduplicated 360° traveler profiles
          </p>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/dashboard/inquiries"
          className="inline-flex items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
        >
          <Inbox className="size-3.5" />
          Open Inquiries
          <ArrowRight className="size-3.5" />
        </Link>
        <Link
          href="/dashboard/bookings"
          className="inline-flex items-center gap-1.5 border border-border bg-card px-4 py-2 text-xs font-semibold uppercase tracking-wider text-foreground hover:border-brand hover:text-brand"
        >
          <CalendarCheck2 className="size-3.5" />
          View Bookings
        </Link>
        <Link
          href="/dashboard/customers"
          className="inline-flex items-center gap-1.5 border border-border bg-card px-4 py-2 text-xs font-semibold uppercase tracking-wider text-foreground hover:border-brand hover:text-brand"
        >
          <Users className="size-3.5" />
          Open CRM
        </Link>
      </div>

      {/* Two-Column Live Coordination Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Inquiries */}
        <div className="border border-border bg-card p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif text-lg font-bold text-foreground">
              Recent Inquiries
            </h3>
            <Link
              href="/dashboard/inquiries"
              className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
            >
              View All →
            </Link>
          </div>

          {recentInquiries.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No inquiries received yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {recentInquiries.map((inq) => (
                <li key={inq.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                        {inq.referenceCode}
                      </span>
                      <span className="truncate font-semibold text-foreground">{inq.fullName}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {inq.packageTitle ||
                        (inq.routeStops.length > 0 ? inq.routeStops.join(' → ') : 'General Inquiry')}
                    </p>
                  </div>
                  <span className="shrink-0 border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase">
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Upcoming Confirmed Trips */}
        <div className="border border-border bg-card p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif text-lg font-bold text-foreground">
              Upcoming Confirmed Trips
            </h3>
            <Link
              href="/dashboard/bookings"
              className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
            >
              View All →
            </Link>
          </div>

          {nextDepartures.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No upcoming confirmed trips scheduled yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {nextDepartures.map((bk) => (
                <li key={bk.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                        {bk.bookingReference}
                      </span>
                      <span className="truncate font-semibold text-foreground">
                        {bk.customerName}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {bk.tourTitle} · {bk.startDate} to {bk.endDate}
                    </p>
                  </div>
                  <span className="shrink-0 border border-emerald-600/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {bk.status.replace('_', ' ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
