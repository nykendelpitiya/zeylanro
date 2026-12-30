'use client';

import { useCallback, useEffect, useState } from 'react';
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
import { Loader2, RefreshCw, TrendingUp } from 'lucide-react';
import {
  fetchAnalyticsOverview,
  fetchAnalyticsUtilization,
  fetchMonthlyPerformance,
} from '@/lib/finance-api';
import { cn } from '@/lib/utils';

// ZEYLANRO Brand Palette per Feature 9 Spec
const COLOR_REVENUE = '#0f3d36'; // Deep Emerald
const COLOR_PROFIT = '#c59b27'; // Gold
const COLOR_EXPENSE = '#e11d48'; // Rose / Coral

const CATEGORY_COLORS = [
  '#0f3d36',
  '#c59b27',
  '#e11d48',
  '#7b1e28',
  '#2563eb',
  '#0d9488',
  '#9333ea',
  '#64748b',
];

function formatUsd(val: number): string {
  return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface AnalyticsChartsPanelProps {
  compact?: boolean;
}

export function AnalyticsChartsPanel({ compact = false }: AnalyticsChartsPanelProps) {
  const [mounted, setMounted] = useState(false);
  const [monthsWindow, setMonthsWindow] = useState<6 | 12>(6);
  const [overview, setOverview] = useState<AnalyticsOverviewDto | null>(null);
  const [monthly, setMonthly] = useState<MonthlyPerformanceDto | null>(null);
  const [utilization, setUtilization] = useState<AnalyticsUtilizationDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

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
    void loadAnalytics();
  }, [mounted, loadAnalytics]);

  if (!mounted || (loading && !overview)) {
    return (
      <div className="flex items-center justify-center gap-2 border border-border bg-card py-16 text-xs text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-brand" />
        Calculating live financial metrics &amp; charts...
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

  if (!overview || !monthly || !utilization) return null;

  return (
    <div className="space-y-6">
      {/* Live Financial & Operational KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Valid Revenue ({overview.baseCurrency})
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-[#0f3d36] dark:text-emerald-300">
            {formatUsd(overview.totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {overview.revenueByCurrency.length > 0
              ? overview.revenueByCurrency
                  .map((c) => `${c.currency} ${c.amount.toLocaleString()}`)
                  .join(' · ')
              : 'Excludes cancelled bookings'}
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Operational Expenses ({overview.baseCurrency})
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-[#e11d48] dark:text-rose-400">
            {formatUsd(overview.totalExpenses)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {overview.expensesByCurrency.length > 0
              ? overview.expensesByCurrency
                  .map((c) => `${c.currency} ${c.amount.toLocaleString()}`)
                  .join(' · ')
              : 'No expenses logged yet'}
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Net Profit &amp; Margin
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-[#c59b27] dark:text-[#f5c542]">
            {formatUsd(overview.netProfit)}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Margin: {overview.profitMarginPct}% ·{' '}
            {overview.exchangeRates.source === 'LIVE_API' ? 'Live Rate' : 'Fallback Rate'}: 1 USD ={' '}
            {overview.exchangeRates.lkrPerUsd} LKR
          </p>
        </div>

        <div className="border border-border bg-card p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Fleet Utilization ({overview.utilizationWindowDays}d)
          </p>
          <p className="mt-1.5 font-serif text-2xl font-bold text-foreground">
            {overview.fleetUtilizationPct}%
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {overview.activeAndUpcomingTrips} active trips · {overview.pendingInquiries} open inquiries
          </p>
        </div>
      </div>

      {/* Main Chart Grid: Monthly Performance + Expense Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Revenue vs Expenses & Net Profit */}
        <div className="border border-border bg-card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
                <TrendingUp className="size-4 text-brand dark:text-[#f5c542]" />
                Monthly Revenue vs. Expenses ({overview.baseCurrency})
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Gap-free calendar spine normalized to {overview.baseCurrency} via separate SQL CTEs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {([6, 12] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthsWindow(m)}
                  className={cn(
                    'cursor-pointer border px-2.5 py-1 text-[11px] font-semibold uppercase',
                    monthsWindow === m
                      ? 'border-brand bg-brand text-white'
                      : 'border-border bg-background text-foreground'
                  )}
                >
                  {m}M
                </button>
              ))}
              <button
                type="button"
                onClick={() => void loadAnalytics()}
                className="cursor-pointer border border-border bg-background p-1.5 text-muted-foreground hover:text-brand"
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
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: 0,
                    borderColor: '#d9cfc7',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Revenue" fill={COLOR_REVENUE} radius={[2, 2, 0, 0]} />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill={COLOR_EXPENSE}
                  radius={[2, 2, 0, 0]}
                />
                <Line
                  type="monotone"
                  dataKey="netProfit"
                  name="Net Profit"
                  stroke={COLOR_PROFIT}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: COLOR_PROFIT }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown by Category */}
        <div className="border border-border bg-card p-5 lg:col-span-4">
          <div className="border-b border-border pb-3">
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
                  <Tooltip formatter={(value) => formatUsd(Number(value ?? 0))} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Full Analytics Section (hidden in compact Overview mode) */}
      {!compact && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Fleet Vehicle Utilization Bar Chart */}
          <div className="border border-border bg-card p-5 lg:col-span-6">
            <div className="border-b border-border pb-3">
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
                    <Tooltip formatter={(value) => `${Number(value ?? 0)}%`} />
                    <Bar
                      dataKey="utilizationPct"
                      name="Utilization %"
                      fill={COLOR_REVENUE}
                      radius={[0, 2, 2, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Per-Booking Net Profit Table */}
          <div className="border border-border bg-card p-5 lg:col-span-6">
            <div className="border-b border-border pb-3">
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
              <div className="mt-4 max-h-80 overflow-y-auto">
                <table className="w-full text-left text-xs">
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
                          <p className="truncate text-[11px] text-muted-foreground max-w-[180px]">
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
