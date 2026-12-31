'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { BookingDto, InquiryDto } from '@zeylanro/shared';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Inbox,
  Loader2,
  MessageSquare,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchAdminBookings } from '@/lib/bookings-api';
import { fetchAdminCustomers } from '@/lib/crm-api';
import { fetchAdminInquiries } from '@/lib/inquiries-api';
import { cn } from '@/lib/utils';
import {
  DASHBOARD_TOOLTIP_ITEM_STYLE,
  DASHBOARD_TOOLTIP_LABEL_STYLE,
  DASHBOARD_TOOLTIP_STYLE,
  SegmentedVerticalBar,
  ZEYLANRO_CHART_COLORS,
  ZEYLANRO_SERIES_PALETTE,
} from './DashboardChartShapes';
import { DashboardStatCard, SwipeableStatStrip } from './DashboardUiPrimitives';

interface StaffSnapshotState {
  inquiries: InquiryDto[];
  bookings: BookingDto[];
  totalCustomers: number;
}

interface StaffOperationalSnapshotProps {
  overlapBanner?: boolean;
}

const INQUIRY_STAGE_COLORS = ZEYLANRO_SERIES_PALETTE;
const TRIP_STATUS_COLORS = [
  ZEYLANRO_CHART_COLORS.maroon,
  ZEYLANRO_CHART_COLORS.gold,
  ZEYLANRO_CHART_COLORS.wine,
  ZEYLANRO_CHART_COLORS.slate,
];

const emptySubscribe = () => () => {};

/**
 * Live Operational Snapshot for Travel Coordinators (STAFF role).
 * Displays strictly non-financial operational KPIs, Recharts workload charts,
 * and live coordination queues without exposing agency revenue, expenses, or profit figures.
 */
export function StaffOperationalSnapshot({
  overlapBanner = false,
}: StaffOperationalSnapshotProps = {}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [data, setData] = useState<StaffSnapshotState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;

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
        setError(null);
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
      <div
        className={cn(
          'dashboard-panel flex items-center justify-center gap-2 py-14 text-xs text-muted-foreground',
          overlapBanner && 'relative z-10 mx-3 -mt-11 sm:mx-5 sm:-mt-14'
        )}
      >
        <Loader2 className="size-4 animate-spin text-brand" />
        Loading live operational queues...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-panel border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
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

  const inquiryPipeline = [
    { status: 'Pending', count: data.inquiries.filter((i) => i.status === 'PENDING').length },
    { status: 'Reviewing', count: data.inquiries.filter((i) => i.status === 'REVIEWING').length },
    { status: 'Quoted', count: data.inquiries.filter((i) => i.status === 'QUOTED').length },
    { status: 'Converted', count: data.inquiries.filter((i) => i.status === 'CONVERTED').length },
    { status: 'Closed', count: data.inquiries.filter((i) => i.status === 'CLOSED').length },
  ];

  const tripBreakdown = [
    { name: 'Confirmed', value: data.bookings.filter((b) => b.status === 'CONFIRMED').length },
    { name: 'In Progress', value: data.bookings.filter((b) => b.status === 'IN_PROGRESS').length },
    { name: 'Completed', value: completedBookings.length },
    { name: 'Cancelled', value: data.bookings.filter((b) => b.status === 'CANCELLED').length },
  ].filter((d) => d.value > 0);

  const customQuoteCount = data.inquiries.filter((i) => i.inquiryType === 'CUSTOM_QUOTE').length;
  const contactMsgCount = data.inquiries.filter((i) => i.inquiryType === 'GENERAL_CONTACT').length;

  const recentInquiries = data.inquiries.slice(0, 5);
  const nextDepartures = [...upcomingBookings]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Live Non-Financial Operational KPI Strip (Overlapping Banner + Swipeable on Mobile/iPad) */}
      <SwipeableStatStrip
        columns={4}
        className={cn(overlapBanner && 'relative z-10 -mt-11 sm:-mt-14 xl:px-5')}
      >
        <DashboardStatCard
          label="Pending Inquiries"
          value={pendingInquiries.length}
          detail={`${data.inquiries.length} total inquiries in inbox`}
          icon={Inbox}
          tone="brand"
        />
        <DashboardStatCard
          label="Upcoming Trips"
          value={upcomingBookings.length}
          detail="Confirmed & in-progress departures"
          icon={CalendarCheck2}
          tone="gold"
        />
        <DashboardStatCard
          label="Completed Trips"
          value={completedBookings.length}
          detail="Successfully completed itineraries"
          icon={CheckCircle2}
          tone="emerald"
        />
        <DashboardStatCard
          label="CRM Travelers"
          value={data.totalCustomers}
          detail="Deduplicated 360° traveler profiles"
          icon={Users}
          tone="neutral"
        />
      </SwipeableStatStrip>

      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1 sm:justify-start">
        <Link href="/dashboard/inquiries" className="btn-dash-primary">
          <span>Open Inquiries</span>
          <ArrowRight className="size-3.5" />
        </Link>
        <Link href="/dashboard/messages" className="btn-dash-secondary">
          <MessageSquare className="size-3.5" />
          <span>Contact Messages</span>
        </Link>
        <Link href="/dashboard/bookings" className="btn-dash-secondary">
          <CalendarCheck2 className="size-3.5" />
          <span>View Bookings</span>
        </Link>
        <Link href="/dashboard/customers" className="btn-dash-secondary">
          <Users className="size-3.5" />
          <span>Open CRM</span>
        </Link>
      </div>

      {/* Live Operational Workload Charts (Non-Financial) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Inquiry Workload by Status */}
        <div className="dashboard-panel p-5 xl:col-span-7">
          <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground">
                Inquiry Workload by Status
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {customQuoteCount} Smart Trip Planner quotes · {contactMsgCount} Contact Us messages
              </p>
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height={256}>
              <BarChart
                data={inquiryPipeline}
                margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0db" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={DASHBOARD_TOOLTIP_STYLE}
                  labelStyle={DASHBOARD_TOOLTIP_LABEL_STYLE}
                  itemStyle={DASHBOARD_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: 'rgba(123, 30, 40, 0.06)' }}
                />
                <Bar dataKey="count" name="Inquiries" shape={<SegmentedVerticalBar />}>
                  {inquiryPipeline.map((entry, idx) => (
                    <Cell
                      key={entry.status}
                      fill={INQUIRY_STAGE_COLORS[idx % INQUIRY_STAGE_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trip Lifecycle Breakdown */}
        <div className="dashboard-panel p-5 xl:col-span-5">
          <div className="border-b border-border pb-3 text-center sm:text-left">
            <h3 className="font-serif text-lg font-bold text-foreground">
              Trip Lifecycle Breakdown
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Distribution of active, completed &amp; cancelled tours.
            </p>
          </div>

          {tripBreakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
              No bookings recorded yet.
            </div>
          ) : (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height={256}>
                <PieChart>
                  <Pie
                    data={tripBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="46%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {tripBreakdown.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={TRIP_STATUS_COLORS[idx % TRIP_STATUS_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={DASHBOARD_TOOLTIP_STYLE}
                    labelStyle={DASHBOARD_TOOLTIP_LABEL_STYLE}
                    itemStyle={DASHBOARD_TOOLTIP_ITEM_STYLE}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Two-Column Live Coordination Queues */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Inquiries */}
        <div className="dashboard-panel p-5">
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
        <div className="dashboard-panel p-5">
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
