'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type {
  AdminNotificationsResponseDto,
  AdminReviewDto,
  BookingDto,
  InquiryDto,
  StaffUserDto,
} from '@zeylanro/shared';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Star,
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
import { fetchAdminUsers } from '@/lib/admin-api';
import { fetchAdminBookings } from '@/lib/bookings-api';
import { fetchAdminReviews } from '@/lib/crm-api';
import { fetchAdminInquiries } from '@/lib/inquiries-api';
import { fetchAdminNotifications } from '@/lib/notifications-api';
import { cn } from '@/lib/utils';
import {
  DASHBOARD_TOOLTIP_ITEM_STYLE,
  DASHBOARD_TOOLTIP_LABEL_STYLE,
  DASHBOARD_TOOLTIP_STYLE,
  SegmentedVerticalBar,
  ZEYLANRO_CHART_COLORS,
  ZEYLANRO_SERIES_PALETTE,
} from './DashboardChartShapes';

type InsightsRole = 'SUPER_ADMIN' | 'AGENCY_ADMIN' | 'MANAGER';

interface RoleInsightsState {
  inquiries: InquiryDto[];
  bookings: BookingDto[];
  notifications: AdminNotificationsResponseDto | null;
  reviews: AdminReviewDto[] | null;
  staffUsers: StaffUserDto[] | null;
}

const PIPELINE_COLORS = ZEYLANRO_SERIES_PALETTE;

const EMAIL_COLORS = [
  ZEYLANRO_CHART_COLORS.maroon,
  ZEYLANRO_CHART_COLORS.gold,
  ZEYLANRO_CHART_COLORS.wine,
  ZEYLANRO_CHART_COLORS.slate,
];

const emptySubscribe = () => () => {};

/**
 * Tailored Executive, Agency, and Operations Insights Panel (Client Component).
 * Strictly fetches only the endpoints authorized for the active role.
 */
export function RoleInsightsPanel({ role }: { role: InsightsRole }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RoleInsightsState | null>(null);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;

    const isAdminUp = role === 'SUPER_ADMIN' || role === 'AGENCY_ADMIN';

    void Promise.all([
      fetchAdminInquiries({ status: 'ALL', type: 'ALL' }).catch(() => [] as InquiryDto[]),
      fetchAdminBookings('ALL').catch(() => [] as BookingDto[]),
      isAdminUp ? fetchAdminNotifications('ALL').catch(() => null) : Promise.resolve(null),
      isAdminUp ? fetchAdminReviews('ALL').catch(() => null) : Promise.resolve(null),
      isAdminUp ? fetchAdminUsers().catch(() => null) : Promise.resolve(null),
    ])
      .then(([inquiries, bookings, notifications, reviews, staffUsers]) => {
        if (cancelled) return;
        setData({ inquiries, bookings, notifications, reviews, staffUsers });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mounted, role]);

  if (!mounted || loading) {
    return (
      <div className="dashboard-panel flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-brand" />
        Loading live operational intelligence...
      </div>
    );
  }

  if (!data) return null;

  // Pipeline chart data (Inquiries + Bookings lifecycle)
  const inquiryCounts = [
    {
      stage: 'Pending',
      count: data.inquiries.filter((i) => i.status === 'PENDING').length,
    },
    {
      stage: 'Reviewing',
      count: data.inquiries.filter((i) => i.status === 'REVIEWING').length,
    },
    {
      stage: 'Quoted',
      count: data.inquiries.filter((i) => i.status === 'QUOTED').length,
    },
    {
      stage: 'Confirmed',
      count: data.bookings.filter((b) => b.status === 'CONFIRMED').length,
    },
    {
      stage: 'Completed',
      count: data.bookings.filter((b) => b.status === 'COMPLETED').length,
    },
  ];

  // Email delivery donut data (Admin+)
  const emailCounts = data.notifications?.counts;
  const emailChartData = emailCounts
    ? [
        { name: 'Sent', value: emailCounts.sent },
        { name: 'Queued', value: emailCounts.queued },
        { name: 'Failed', value: emailCounts.failed },
        { name: 'Cancelled', value: emailCounts.cancelled },
      ].filter((d) => d.value > 0)
    : [];

  // Reviews summary (Admin+)
  const reviews = data.reviews ?? [];
  const pendingReviews = reviews.filter((r) => r.status === 'PENDING').length;
  const approvedReviews = reviews.filter((r) => r.status === 'APPROVED').length;
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  // Staff summary (Admin+)
  const staffUsers = data.staffUsers ?? [];
  const activeStaffCount = staffUsers.filter((u) => u.isActive).length;

  // Upcoming bookings + dispatch readiness
  const upcomingBookings = data.bookings
    .filter((b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS')
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  const fullyAssignedTrips = upcomingBookings.filter(
    (b) => b.assignment?.vehicle && b.assignment?.driver
  ).length;
  const needsDispatchTrips = upcomingBookings.length - fullyAssignedTrips;

  const dispatchChartData = [
    { name: 'Fully Assigned', value: fullyAssignedTrips },
    { name: 'Needs Vehicle/Driver', value: needsDispatchTrips },
  ].filter((d) => d.value > 0);

  const pendingQuotes = data.inquiries
    .filter((i) => i.inquiryType === 'CUSTOM_QUOTE' && (i.status === 'PENDING' || i.status === 'REVIEWING'))
    .slice(0, 5);

  const pendingContactMessages = data.inquiries
    .filter((i) => i.inquiryType === 'GENERAL_CONTACT' && i.status !== 'CLOSED')
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Row 1: Pipeline Bar Chart + Role-Specific Health Donut */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Conversion & Operations Funnel */}
        <div className="dashboard-panel p-5 xl:col-span-7">
          <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground">
                Inquiry-to-Booking Pipeline
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Live conversion flow from incoming inquiries to confirmed &amp; completed tours.
              </p>
            </div>
            <Link
              href="/dashboard/inquiries"
              className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
            >
              Open Inbox →
            </Link>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height={288}>
              <BarChart
                data={inquiryCounts}
                margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0db" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={DASHBOARD_TOOLTIP_STYLE}
                  labelStyle={DASHBOARD_TOOLTIP_LABEL_STYLE}
                  itemStyle={DASHBOARD_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: 'rgba(123, 30, 40, 0.06)' }}
                />
                <Bar dataKey="count" name="Records" shape={<SegmentedVerticalBar />}>
                  {inquiryCounts.map((entry, idx) => (
                    <Cell
                      key={entry.stage}
                      fill={PIPELINE_COLORS[idx % PIPELINE_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Panel: Admin+ Email & Reputation Health OR Manager Dispatch Readiness */}
        {role !== 'MANAGER' ? (
          <div className="dashboard-panel flex flex-col justify-between p-5 xl:col-span-5">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Email Queue &amp; Reputation
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Brevo SMTP delivery health, guest reviews &amp; active staff.
                </p>
              </div>
              <Link
                href="/dashboard/notifications"
                className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
              >
                Logs →
              </Link>
            </div>

            {emailChartData.length === 0 ? (
              <div className="flex h-44 items-center justify-center text-xs text-muted-foreground">
                No email deliveries logged yet.
              </div>
            ) : (
              <div className="mt-2 h-48 w-full">
                <ResponsiveContainer width="100%" height={192}>
                  <PieChart>
                    <Pie
                      data={emailChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={42}
                      outerRadius={70}
                      paddingAngle={2}
                    >
                      {emailChartData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={EMAIL_COLORS[idx % EMAIL_COLORS.length]}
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

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
              <div className="border border-border/80 bg-background/60 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Avg Rating
                </p>
                <p className="mt-0.5 inline-flex items-center justify-center gap-1 font-serif text-lg font-bold text-foreground">
                  <Star className="size-3.5 fill-[#c99738] text-[#c99738]" />
                  {avgRating}
                </p>
              </div>
              <div className="border border-border/80 bg-background/60 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Pending Rev.
                </p>
                <p className="mt-0.5 font-serif text-lg font-bold text-brand dark:text-[#f5c542]">
                  {pendingReviews}
                </p>
              </div>
              <div className="border border-border/80 bg-background/60 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Staff
                </p>
                <p className="mt-0.5 font-serif text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {activeStaffCount}/{staffUsers.length}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="dashboard-panel flex flex-col justify-between p-5 xl:col-span-5">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Dispatch Readiness
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Upcoming confirmed trips with vehicle &amp; driver assigned.
                </p>
              </div>
              <Link
                href="/dashboard/bookings"
                className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
              >
                Dispatch →
              </Link>
            </div>

            {dispatchChartData.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-xs text-muted-foreground">
                No upcoming confirmed trips scheduled yet.
              </div>
            ) : (
              <div className="mt-2 h-48 w-full">
                <ResponsiveContainer width="100%" height={192}>
                  <PieChart>
                    <Pie
                      data={dispatchChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={44}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      <Cell fill={ZEYLANRO_CHART_COLORS.maroon} />
                      <Cell fill={ZEYLANRO_CHART_COLORS.gold} />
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

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-3 text-center">
              <div className="border border-border/80 bg-background/60 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Ready to Depart
                </p>
                <p className="mt-0.5 font-serif text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {fullyAssignedTrips}
                </p>
              </div>
              <div className="border border-border/80 bg-background/60 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Needs Team
                </p>
                <p className="mt-0.5 font-serif text-lg font-bold text-amber-700 dark:text-amber-300">
                  {needsDispatchTrips}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Row 2: Role-Specific Actionable Feeds (Agency Admin & Manager) */}
      {role === 'AGENCY_ADMIN' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Pending Inquiries & Contact Messages */}
          <div className="dashboard-panel p-5">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Open Contact Messages &amp; Inquiries
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  {pendingQuotes.length} open quote requests · {pendingContactMessages.length} open contact messages
                </p>
              </div>
              <Link
                href="/dashboard/messages"
                className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
              >
                Messages →
              </Link>
            </div>

            {pendingQuotes.length === 0 && pendingContactMessages.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                All inquiries and contact messages have been addressed.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {[...pendingContactMessages, ...pendingQuotes].slice(0, 6).map((inq) => (
                  <li key={inq.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                          {inq.referenceCode}
                        </span>
                        <span className="truncate font-semibold text-foreground">{inq.fullName}</span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {inq.inquiryType === 'GENERAL_CONTACT'
                          ? `Contact: ${inq.packageTitle || 'General Question'}`
                          : inq.packageTitle || 'Custom Sri Lanka Tour'}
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

          {/* Guest Reviews Moderation Queue */}
          <div className="dashboard-panel p-5">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Reviews &amp; Testimonials Summary
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  {approvedReviews} published · {pendingReviews} awaiting moderation
                </p>
              </div>
              <Link
                href="/dashboard/reviews"
                className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
              >
                Moderate →
              </Link>
            </div>

            {reviews.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                No guest reviews submitted yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {reviews.slice(0, 5).map((rev) => (
                  <li key={rev.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-foreground">
                          {rev.reviewerName}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#b58424] dark:text-[#f5c542]">
                          <Star className="size-3 fill-current" />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 border px-2 py-0.5 text-[10px] font-bold uppercase',
                        rev.status === 'APPROVED'
                          ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                      )}
                    >
                      {rev.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {role === 'MANAGER' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Upcoming Departures & Team Assignment Check */}
          <div className="dashboard-panel p-5">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Upcoming Departures &amp; Assignments
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Verify vehicle &amp; driver allocation before each departure date.
                </p>
              </div>
              <Link
                href="/dashboard/bookings"
                className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
              >
                Manage All →
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                No upcoming confirmed trips scheduled yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {upcomingBookings.slice(0, 6).map((bk) => {
                  const hasTeam = Boolean(bk.assignment?.vehicle && bk.assignment?.driver);
                  return (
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
                          {bk.startDate} → {bk.endDate} ·{' '}
                          {bk.assignment?.vehicle?.name || 'No vehicle'} /{' '}
                          {bk.assignment?.driver?.fullName || 'No driver'}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'inline-flex shrink-0 items-center gap-1 border px-2 py-0.5 text-[10px] font-bold uppercase',
                          hasTeam
                            ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                        )}
                      >
                        {hasTeam ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <AlertTriangle className="size-3" />
                        )}
                        {hasTeam ? 'Assigned' : 'Needs Team'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Pending Quotations Queue */}
          <div className="dashboard-panel p-5">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Pending Quotation Requests
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Custom trip requests awaiting review or pricing.
                </p>
              </div>
              <Link
                href="/dashboard/inquiries"
                className="text-xs font-semibold text-brand hover:underline dark:text-[#f5c542]"
              >
                Open Quotes →
              </Link>
            </div>

            {pendingQuotes.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                No pending custom quote requests right now.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {pendingQuotes.map((inq) => (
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
                          (inq.routeStops.length > 0 ? inq.routeStops.join(' → ') : 'Custom Tour')}
                      </p>
                    </div>
                    <Link
                      href="/dashboard/inquiries"
                      className="btn-dash-secondary !px-2.5 !py-1 !text-[10px]"
                    >
                      Quote
                      <ArrowRight className="size-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
