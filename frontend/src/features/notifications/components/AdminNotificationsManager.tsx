'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  EMAIL_NOTIFICATION_STATUSES,
  type AdminNotificationsResponseDto,
  type EmailNotificationStatus,
} from '@zeylanro/shared';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Play,
  RefreshCw,
  RotateCw,
} from 'lucide-react';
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
    void loadNotifications();
  }, [loadNotifications]);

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
      <div className="flex flex-col gap-4 border border-border bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Email Delivery &amp; Scheduled Reminders
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Admin-only PostgreSQL email queue powered by Brevo SMTP &amp; node-cron with automatic booking lifecycle sync.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={runningCycle}
            onClick={() => void handleRunCycle()}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
          >
            {runningCycle ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Play className="size-3.5" />
            )}
            Run Cron Check Now
          </button>
          <button
            type="button"
            onClick={() => void loadNotifications()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Sent Successfully
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {counts.sent}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Queued / Scheduled
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-amber-700 dark:text-amber-300">
            {counts.queued}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Failed (Retryable)
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-rose-700 dark:text-rose-400">
            {counts.failed}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Cancelled
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-muted-foreground">
            {counts.cancelled}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', ...EMAIL_NOTIFICATION_STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={cn(
              'cursor-pointer border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
              statusFilter === st
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-card text-foreground hover:border-brand hover:text-brand'
            )}
          >
            {st}
          </button>
        ))}
      </div>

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
      <div className="overflow-x-auto border border-border bg-card">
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
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleResend(item.id)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-brand hover:text-brand disabled:opacity-50"
                        >
                          <RotateCw className={cn('size-3', isBusy && 'animate-spin')} />
                          Resend
                        </button>
                        {item.status === 'QUEUED' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleCancel(item.id)}
                            className="inline-flex cursor-pointer items-center gap-1 border border-rose-500/40 bg-background px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-300"
                          >
                            <Ban className="size-3" />
                            Cancel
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
