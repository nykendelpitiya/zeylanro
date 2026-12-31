'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  EMAIL_NOTIFICATION_STATUSES,
  type AdminNotificationsResponseDto,
  type EmailNotificationStatus,
} from '@zeylanro/shared';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  RefreshCw,
  RotateCw,
} from 'lucide-react';
import {
  DashboardStatCard,
  SwipeableStatStrip,
  SwipeableTabStrip,
} from '@/features/dashboard/components/DashboardUiPrimitives';
import {
  cancelAdminNotification,
  fetchAdminNotifications,
  resendAdminNotification,
  runNotificationCycleNow,
} from '@/lib/notifications-api';
import { cn } from '@/lib/utils';

export function AdminNotificationsManager() {
  const [data, setData] = useState<AdminNotificationsResponseDto | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | EmailNotificationStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [runningCycle, setRunningCycle] = useState(false);
  const [cycleMessage, setCycleMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminNotifications(statusFilter);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load email notifications.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let cancelled = false;
    void fetchAdminNotifications(statusFilter)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load email notifications.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const handleResend = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await resendAdminNotification(id);
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend email.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Cancel this queued reminder email?')) return;
    setBusyId(id);
    setError(null);
    try {
      await cancelAdminNotification(id);
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel notification.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRunCycle = async () => {
    setRunningCycle(true);
    setError(null);
    setCycleMessage(null);
    try {
      const res = await runNotificationCycleNow();
      setCycleMessage(
        `Cycle finished: ${res.alertsQueued} new staff alerts queued, ${res.sent} sent, ${res.failed} failed.`
      );
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run scheduler cycle.');
    } finally {
      setRunningCycle(false);
    }
  };

  const counts = data?.counts ?? { total: 0, queued: 0, sent: 0, failed: 0, cancelled: 0 };
  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="dashboard-panel flex flex-col items-center gap-4 p-5 text-center sm:items-start sm:text-left lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Email Delivery &amp; Scheduled Reminders
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Admin-only PostgreSQL email queue powered by Brevo SMTP &amp; node-cron with automatic booking lifecycle sync.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={runningCycle}
            onClick={() => void handleRunCycle()}
            className="btn-dash-primary"
          >
            <span>Run Cron Check Now</span>
            {runningCycle ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <ArrowRight className="size-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void loadNotifications()}
            className="btn-dash-secondary"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip (Horizontally swipeable on mobile & iPad) */}
      <SwipeableStatStrip columns={4}>
        <DashboardStatCard
          label="Sent Successfully"
          value={counts.sent}
          detail="Delivered via Brevo SMTP"
          icon={CheckCircle2}
          tone="emerald"
        />
        <DashboardStatCard
          label="Queued / Scheduled"
          value={counts.queued}
          detail="Awaiting cron dispatch window"
          icon={Clock}
          tone="gold"
        />
        <DashboardStatCard
          label="Failed (Retryable)"
          value={counts.failed}
          detail="Click Resend to retry delivery"
          icon={AlertTriangle}
          tone="rose"
        />
        <DashboardStatCard
          label="Cancelled"
          value={counts.cancelled}
          detail="Auto-synced with booking changes"
          icon={Ban}
          tone="neutral"
        />
      </SwipeableStatStrip>

      {/* Swipeable Status Filter Tabs */}
      <SwipeableTabStrip
        tabs={(['ALL', ...EMAIL_NOTIFICATION_STATUSES] as const).map((st) => ({
          id: st,
          label: st,
        }))}
        activeId={statusFilter}
        onChange={setStatusFilter}
      />

      {cycleMessage && (
        <div className="border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          {cycleMessage}
        </div>
      )}

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Delivery Log Table */}
      <div className="dashboard-panel overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-brand" />
            Loading email delivery logs...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-xs text-muted-foreground">
            No email notifications match this filter yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/30 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Template &amp; Subject</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Scheduled / Sent</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => {
                const isBusy = busyId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-muted/20">
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                          item.status === 'SENT'
                            ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : item.status === 'QUEUED'
                              ? 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                              : item.status === 'FAILED'
                                ? 'border-rose-500/40 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                : 'border-border bg-muted text-muted-foreground'
                        )}
                      >
                        {item.status === 'SENT' && <CheckCircle2 className="size-3" />}
                        {item.status === 'QUEUED' && <Clock className="size-3" />}
                        {item.status === 'FAILED' && <AlertTriangle className="size-3" />}
                        {item.status === 'CANCELLED' && <Ban className="size-3" />}
                        {item.status}
                      </span>
                      {item.retryCount > 0 && (
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          Retries: {item.retryCount}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 align-top">
                      <p className="font-mono text-[10px] font-bold text-brand dark:text-[#f5c542]">
                        {item.templateKey}
                      </p>
                      <p className="mt-0.5 font-semibold text-foreground">{item.subject}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {item.maskedSummary}
                      </p>
                      {item.errorMessage && (
                        <p className="mt-1 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                          Note: {item.errorMessage}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      <span className="inline-flex items-center gap-1 text-foreground">
                        <Mail className="size-3 text-muted-foreground" />
                        {item.recipientEmail}
                      </span>
                      {(item.bookingReference || item.quoteNumber) && (
                        <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                          {item.bookingReference || item.quoteNumber}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top text-[11px] text-muted-foreground">
                      <p>Scheduled: {new Date(item.scheduledFor).toLocaleString()}</p>
                      {item.sentAt && (
                        <p className="mt-0.5 text-emerald-700 dark:text-emerald-300">
                          Sent: {new Date(item.sentAt).toLocaleString()}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleResend(item.id)}
                          className="btn-dash-secondary !px-2.5 !py-1.5 !text-[11px]"
                        >
                          <RotateCw className={cn('size-3', isBusy && 'animate-spin')} />
                          <span>Resend</span>
                        </button>
                        {item.status === 'QUEUED' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleCancel(item.id)}
                            className="btn-dash-danger !px-2.5 !py-1.5 !text-[11px]"
                          >
                            <Ban className="size-3" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
