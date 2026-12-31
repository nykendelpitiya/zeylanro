'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type {
  AnalyticsOverviewDto,
  AnalyticsUtilizationDto,
  MonthlyPerformanceDto,
} from '@zeylanro/shared';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Gauge,
  Loader2,
  Receipt,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  DASHBOARD_TOOLTIP_ITEM_STYLE,
  DASHBOARD_TOOLTIP_LABEL_STYLE,
  DASHBOARD_TOOLTIP_STYLE,
  SegmentedHorizontalBar,
  SegmentedVerticalBar,
  ZEYLANRO_CHART_COLORS,
  ZEYLANRO_SERIES_PALETTE,
} from '@/features/dashboard/components/DashboardChartShapes';
import {
  DashboardStatCard,
  SwipeableStatStrip,
} from '@/features/dashboard/components/DashboardUiPrimitives';
import {
  fetchAnalyticsOverview,
  fetchAnalyticsUtilization,
  fetchMonthlyPerformance,
} from '@/lib/finance-api';
import { cn } from '@/lib/utils';

// ZEYLANRO Brand Chart Palette
const COLOR_REVENUE = ZEYLANRO_CHART_COLORS.maroon;
const COLOR_PROFIT = ZEYLANRO_CHART_COLORS.gold;
const COLOR_EXPENSE = ZEYLANRO_CHART_COLORS.wine;

const CATEGORY_COLORS = ZEYLANRO_SERIES_PALETTE;

function formatUsd(val: number): string {
  return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface AnalyticsChartsPanelProps {
  compact?: boolean;
  overlapBanner?: boolean;
}

const emptySubscribe = () => () => {};

export function AnalyticsChartsPanel({
  compact = false,
  overlapBanner = false,
}: AnalyticsChartsPanelProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [monthsWindow, setMonthsWindow] = useState<6 | 12>(6);
  const [overview, setOverview] = useState<AnalyticsOverviewDto | null>(null);
  const [monthly, setMonthly] = useState<MonthlyPerformanceDto | null>(null);
  const [utilization, setUtilization] = useState<AnalyticsUtilizationDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, mo, ut] = await Promise.all([
        fetchAnalyticsOverview(),
        fetchMonthlyPerformance(monthsWindow),
        fetchAnalyticsUtilization(),
      ]);
      setOverview(ov);
      setMonthly(mo);
      setUtilization(ut);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load financial analytics.');
    } finally {
      setLoading(false);
    }
  }, [monthsWindow]);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    void Promise.all([
      fetchAnalyticsOverview(),
      fetchMonthlyPerformance(monthsWindow),
      fetchAnalyticsUtilization(),
    ])
      .then(([ov, mo, ut]) => {
        if (cancelled) return;
        setOverview(ov);
        setMonthly(mo);
        setUtilization(ut);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load financial analytics.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mounted, monthsWindow]);

  if (!mounted || (loading && !overview)) {
    return (
      <div
        className={cn(
          'dashboard-panel flex items-center justify-center gap-2 py-16 text-xs text-muted-foreground',
          overlapBanner && 'relative z-10 mx-3 -mt-11 sm:mx-5 sm:-mt-14'
        )}
      >
        <Loader2 className="size-4 animate-spin text-brand" />
        Calculating live financial metrics &amp; charts...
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

  if (!overview || !monthly || !utilization) return null;

  return (
    <div className="space-y-6">
      {/* Live Financial & Operational KPI Strip (Horizontally swipeable on mobile & iPad) */}
      <SwipeableStatStrip
        columns={4}
        className={cn(
          overlapBanner && 'relative z-10 -mt-11 sm:-mt-14 xl:px-5'
        )}
      >
        <DashboardStatCard
          label={`Valid Revenue (${overview.baseCurrency})`}
          value={formatUsd(overview.totalRevenue)}
          detail={
            overview.revenueByCurrency.length > 0
              ? overview.revenueByCurrency
                  .map((c) => `${c.currency} ${c.amount.toLocaleString()}`)
                  .join(' · ')
              : 'Excludes cancelled bookings'
          }
          icon={Wallet}
          tone="emerald"
        />

        <DashboardStatCard
          label={`Expenses (${overview.baseCurrency})`}
          value={formatUsd(overview.totalExpenses)}
          detail={
            overview.expensesByCurrency.length > 0
              ? overview.expensesByCurrency
                  .map((c) => `${c.currency} ${c.amount.toLocaleString()}`)
                  .join(' · ')
              : 'No expenses logged yet'
          }
          icon={Receipt}
          tone="rose"
        />

        <DashboardStatCard
          label="Net Profit & Margin"
          value={formatUsd(overview.netProfit)}
          detail={`Margin: ${overview.profitMarginPct}% · 1 USD = ${overview.exchangeRates.lkrPerUsd} LKR`}
          icon={TrendingUp}
          tone="gold"
        />

        <DashboardStatCard
          label={`Fleet Utilization (${overview.utilizationWindowDays}d)`}
          value={`${overview.fleetUtilizationPct}%`}
          detail={`${overview.activeAndUpcomingTrips} active trips · ${overview.pendingInquiries} open inquiries`}
          icon={Gauge}
          tone="brand"
        />
      </SwipeableStatStrip>

      {/* Main Chart Grid: Monthly Performance + Expense Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Monthly Revenue vs Expenses & Net Profit */}
        <div className="dashboard-panel p-5 xl:col-span-8">
          <div className="flex flex-col items-center justify-between gap-3 border-b border-border pb-3 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="font-serif text-lg font-bold text-foreground">
                Monthly Revenue vs. Expenses ({overview.baseCurrency})
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Gap-free calendar spine normalized to {overview.baseCurrency} via separate SQL CTEs.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {([6, 12] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthsWindow(m)}
                  className={cn(
                    monthsWindow === m ? 'btn-dash-primary' : 'btn-dash-secondary',
                    '!px-3 !py-1.5 !text-[11px]'
                  )}
                >
                  {m}M
                </button>
              ))}
              <button
                type="button"
                onClick={() => void loadAnalytics()}
                className="btn-dash-secondary !p-1.5"
                aria-label="Refresh charts"
              >
                <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
              </button>
            </div>
          </div>

          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height={320}>
              <ComposedChart
                data={monthly.series}
                margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e0db" />
                <XAxis dataKey="monthLabel" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) => formatUsd(Number(value ?? 0))}
                  contentStyle={DASHBOARD_TOOLTIP_STYLE}
                  labelStyle={DASHBOARD_TOOLTIP_LABEL_STYLE}
                  itemStyle={DASHBOARD_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: 'rgba(123, 30, 40, 0.06)' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill={COLOR_REVENUE}
                  shape={<SegmentedVerticalBar />}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill={COLOR_EXPENSE}
                  shape={<SegmentedVerticalBar />}
                />
                <Line
                  type="monotone"
                  dataKey="netProfit"
                  name="Net Profit"
                  stroke={COLOR_PROFIT}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: COLOR_PROFIT, stroke: '#1c0d10', strokeWidth: 1.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown by Category */}
        <div className="dashboard-panel p-5 xl:col-span-4">
          <div className="border-b border-border pb-3 text-center sm:text-left">
            <h2 className="font-serif text-lg font-bold text-foreground">
              Expenses by Category
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Normalized to {overview.baseCurrency} across all logged categories.
            </p>
          </div>

          {utilization.expenseByCategory.length === 0 ? (
            <div className="flex h-80 items-center justify-center text-center text-xs text-muted-foreground">
              Log operational expenses to view category distribution.
            </div>
          ) : (
            <div className="mt-4 h-80 w-full">
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={utilization.expenseByCategory}
                    dataKey="totalAmountUsd"
                    nameKey="category"
                    cx="50%"
                    cy="46%"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={2}
                  >
                    {utilization.expenseByCategory.map((entry, idx) => (
                      <Cell
                        key={entry.category}
                        fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatUsd(Number(value ?? 0))}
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

      {/* Full Analytics Section (hidden in compact Overview mode) */}
      {!compact && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Fleet Vehicle Utilization Bar Chart */}
          <div className="dashboard-panel p-5 xl:col-span-6">
            <div className="border-b border-border pb-3 text-center sm:text-left">
              <h2 className="font-serif text-lg font-bold text-foreground">
                Fleet Vehicle Utilization ({utilization.periodDays} Days)
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Window: {utilization.periodStart} to {utilization.periodEnd} ·{' '}
                {utilization.totalBookedVehicleDays} booked vehicle-days across{' '}
                {utilization.totalAvailableVehicles} active vehicles.
              </p>
            </div>

            {utilization.vehicles.length === 0 ? (
              <div className="flex h-80 items-center justify-center text-xs text-muted-foreground">
                No vehicles registered yet.
              </div>
            ) : (
              <div className="mt-4 h-80 w-full">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={utilization.vehicles}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e0db" />
                    <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={120}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value) => `${Number(value ?? 0)}%`}
                      contentStyle={DASHBOARD_TOOLTIP_STYLE}
                      labelStyle={DASHBOARD_TOOLTIP_LABEL_STYLE}
                      itemStyle={DASHBOARD_TOOLTIP_ITEM_STYLE}
                      cursor={{ fill: 'rgba(123, 30, 40, 0.06)' }}
                    />
                    <Bar
                      dataKey="utilizationPct"
                      name="Utilization %"
                      fill={COLOR_REVENUE}
                      shape={<SegmentedHorizontalBar />}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Per-Booking Net Profit Table */}
          <div className="dashboard-panel p-5 xl:col-span-6">
            <div className="border-b border-border pb-3 text-center sm:text-left">
              <h2 className="font-serif text-lg font-bold text-foreground">
                Per-Booking Net Profit ({overview.baseCurrency})
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Valid bookings matched with linked trip expenses (zero Cartesian duplication).
              </p>
            </div>

            {utilization.topBookingsProfit.length === 0 ? (
              <div className="flex h-80 items-center justify-center text-xs text-muted-foreground">
                No confirmed or completed bookings yet.
              </div>
            ) : (
              <div className="mt-4 max-h-80 overflow-x-auto overflow-y-auto">
                <table className="w-full min-w-[420px] text-left text-xs">
                  <thead className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-2">Booking</th>
                      <th className="py-2 px-2 text-right">Revenue</th>
                      <th className="py-2 px-2 text-right">Expenses</th>
                      <th className="py-2 pl-2 text-right">Net Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {utilization.topBookingsProfit.map((b) => (
                      <tr key={b.bookingId}>
                        <td className="py-2.5 pr-2">
                          <span className="font-mono font-bold text-brand dark:text-[#f5c542]">
                            {b.bookingReference}
                          </span>
                          <p className="max-w-[180px] truncate text-[11px] text-muted-foreground">
                            {b.tourTitle}
                          </p>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#0f3d36] dark:text-emerald-300">
                          {formatUsd(b.revenueUsd)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#e11d48] dark:text-rose-400">
                          {formatUsd(b.expensesUsd)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-bold text-foreground">
                          {formatUsd(b.netProfitUsd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
