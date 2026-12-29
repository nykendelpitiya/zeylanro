'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  EXPENSE_CATEGORIES,
  SUPPORTED_CURRENCIES,
  type BookingDto,
  type ExpenseCategory,
  type OperationalExpenseDto,
  type SupportedCurrency,
} from '@zeylanro/shared';
import {
  BarChart3,
  Edit3,
  Loader2,
  Plus,
  Receipt,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { fetchAdminBookings } from '@/lib/bookings-api';
import {
  createAdminExpense,
  deleteAdminExpense,
  fetchAdminExpenses,
  updateAdminExpense,
} from '@/lib/finance-api';
import { fetchAdminTeamResources, type AdminTeamResourcesDto } from '@/lib/inquiries-api';
import { cn } from '@/lib/utils';
import { AnalyticsChartsPanel } from './AnalyticsChartsPanel';

interface AdminExpensesManagerProps {
  initialTab?: 'expenses' | 'analytics';
}

export function AdminExpensesManager({ initialTab = 'expenses' }: AdminExpensesManagerProps) {
  const [activeTab, setActiveTab] = useState<'expenses' | 'analytics'>(initialTab);
  const [expenses, setExpenses] = useState<OperationalExpenseDto[]>([]);
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [resources, setResources] = useState<AdminTeamResourcesDto | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ExpenseCategory>('ALL');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add / Edit Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>('FUEL');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<SupportedCurrency>('LKR');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [receiptReference, setReceiptReference] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [guideId, setGuideId] = useState('');
  const [saving, setSaving] = useState(false);

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminExpenses({
        category: categoryFilter,
        startDate: startDateFilter || undefined,
        endDate: endDateFilter || undefined,
      });
      setExpenses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, startDateFilter, endDateFilter]);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  useEffect(() => {
    void Promise.all([
      fetchAdminBookings().then(setBookings).catch(() => {}),
      fetchAdminTeamResources().then(setResources).catch(() => {}),
    ]);
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCategory('FUEL');
    setAmount('');
    setCurrency('LKR');
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setDescription('');
    setReceiptReference('');
    setBookingId('');
    setVehicleId('');
    setDriverId('');
    setGuideId('');
  };

  const openEditForm = (exp: OperationalExpenseDto) => {
    setEditingId(exp.id);
    setCategory(exp.category);
    setAmount(String(exp.amount));
    setCurrency(
      (SUPPORTED_CURRENCIES.includes(exp.currency as SupportedCurrency)
        ? exp.currency
        : 'LKR') as SupportedCurrency
    );
    setExpenseDate(exp.expenseDate);
    setDescription(exp.description);
    setReceiptReference(exp.receiptReference ?? '');
    setBookingId(exp.booking?.id ?? '');
    setVehicleId(exp.vehicle?.id ?? '');
    setDriverId(exp.driver?.id ?? '');
    setGuideId(exp.guide?.id ?? '');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        category,
        amount: Number(amount),
        currency,
        expenseDate,
        description,
        receiptReference: receiptReference || undefined,
        bookingId: bookingId || null,
        vehicleId: vehicleId || null,
        driverId: driverId || null,
        guideId: guideId || null,
      };
      if (editingId) {
        await updateAdminExpense(editingId, payload);
      } else {
        await createAdminExpense(payload);
      }
      resetForm();
      setShowForm(false);
      await loadExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this expense entry? This action is recorded in audit logs.')) {
      return;
    }
    setError(null);
    try {
      await deleteAdminExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete expense.');
    }
  };

  const totalFilteredUsd = expenses.reduce((sum, e) => sum + e.normalizedAmountUsd, 0);

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-4 border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Expenses &amp; Financial Analytics
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manager+ finance console: track multi-currency operational costs and live Recharts revenue/profit analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('expenses')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'expenses'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
            )}
          >
            <Receipt className="size-3.5" />
            Expense Logger
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'analytics'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
            )}
          >
            <BarChart3 className="size-3.5" />
            Analytics &amp; Reports
          </button>
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <AnalyticsChartsPanel />
      ) : (
        <div className="space-y-5">
          {/* Expense Filter & Add Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ExpenseCategory)}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
              >
                <option value="ALL">All Categories</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replace('_', ' ')}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={startDateFilter}
                onChange={(e) => setStartDateFilter(e.target.value)}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
                aria-label="Filter start date"
              />
              <input
                type="date"
                value={endDateFilter}
                onChange={(e) => setEndDateFilter(e.target.value)}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
                aria-label="Filter end date"
              />
              <button
                type="button"
                onClick={() => void loadExpenses()}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground"
              >
                <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
                Refresh
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-foreground">
                Total: ${totalFilteredUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </span>
              <button
                type="button"
                onClick={() => {
                  if (showForm) {
                    setShowForm(false);
                    resetForm();
                  } else {
                    resetForm();
                    setShowForm(true);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
              >
                {showForm ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                {showForm ? 'Close' : 'Log Expense'}
              </button>
            </div>
          </div>

          {error && (
            <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Add / Edit Expense Form */}
          {showForm && (
            <form onSubmit={handleSubmit} className="border border-brand/40 bg-card p-5">
              <h2 className="border-b border-border pb-3 font-serif text-lg font-bold text-foreground">
                {editingId ? 'Edit Operational Expense (Audit Logged)' : 'Log Operational Expense'}
              </h2>

              {(category === 'MAINTENANCE' || category === 'REPAIR') && (
                <div className="mt-3 border border-amber-500/30 bg-amber-50 px-3.5 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  Tip: Link Maintenance &amp; Repair expenses to the specific vehicle below so staff can cross-reference maintenance blocks and avoid double-counting.
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Amount *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 15000"
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Currency *
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    {SUPPORTED_CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Expense Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Linked Booking (Optional)
                  </label>
                  <select
                    value={bookingId}
                    onChange={(e) => setBookingId(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    <option value="">None (General Agency Expense)</option>
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingReference} — {b.tourTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Linked Vehicle (Optional)
                  </label>
                  <select
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    <option value="">None</option>
                    {(resources?.vehicles ?? []).map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.make} {v.model})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Linked Driver (Optional)
                  </label>
                  <select
                    value={driverId}
                    onChange={(e) => setDriverId(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    <option value="">None</option>
                    {(resources?.drivers ?? []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Receipt Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={receiptReference}
                    onChange={(e) => setReceiptReference(e.target.value)}
                    placeholder="e.g. INV-2026-041"
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Diesel refill at Dambulla IOC station + Southern Expressway toll"
                  className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="cursor-pointer border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="cursor-pointer bg-brand px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Expense' : 'Record Expense'}
                </button>
              </div>
            </form>
          )}

          {/* Expense Ledger Table */}
          <div className="overflow-x-auto border border-border bg-card">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-14 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" />
                Loading operational expenses...
              </div>
            ) : expenses.length === 0 ? (
              <div className="p-12 text-center text-xs text-muted-foreground">
                No operational expenses logged for the selected filters yet.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/30 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Description &amp; Links</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">USD Eq.</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-muted/20">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-muted-foreground">
                        {exp.expenseDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase">
                          {exp.category.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{exp.description}</p>
                        <div className="mt-1 flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                          {exp.booking && (
                            <span className="font-mono font-semibold text-brand dark:text-[#f5c542]">
                              Booking: {exp.booking.bookingReference}
                            </span>
                          )}
                          {exp.vehicle && (
                            <span>
                              Vehicle: {exp.vehicle.name} ({exp.vehicle.registrationNumber})
                            </span>
                          )}
                          {exp.driver && <span>Driver: {exp.driver.fullName}</span>}
                          {exp.receiptReference && <span>Ref: {exp.receiptReference}</span>}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-bold text-foreground">
                        {exp.currency} {exp.amount.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-muted-foreground">
                        ${exp.normalizedAmountUsd.toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditForm(exp)}
                            className="cursor-pointer border border-border p-1.5 text-muted-foreground hover:border-brand hover:text-brand"
                            aria-label="Edit expense"
                          >
                            <Edit3 className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(exp.id)}
                            className="cursor-pointer border border-border p-1.5 text-rose-600 hover:border-rose-500 hover:bg-rose-50"
                            aria-label="Delete expense"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
