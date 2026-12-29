'use client';

import { useCallback, useEffect, useState } from 'react';
import { REVIEW_STATUSES, type AdminReviewDto, type ReviewStatus } from '@zeylanro/shared';
import {
  BadgeCheck,
  CheckCircle2,
  EyeOff,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deleteAdminReview,
  fetchAdminReviews,
  moderateAdminReviewStatus,
} from '@/lib/crm-api';
import { cn } from '@/lib/utils';

export function AdminReviewsManager() {
  const [reviews, setReviews] = useState<AdminReviewDto[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReviewStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminReviews(statusFilter);
      setReviews(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const handleModerate = async (reviewId: string, nextStatus: ReviewStatus) => {
    setBusyId(reviewId);
    setError(null);
    try {
      const updated = await moderateAdminReviewStatus(reviewId, nextStatus);
      setReviews((prev) =>
        statusFilter === 'ALL'
          ? prev.map((r) => (r.id === reviewId ? updated : r))
          : prev.filter((r) => r.id !== reviewId)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update review status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm('Permanently delete this review?')) return;
    setBusyId(reviewId);
    setError(null);
    try {
      await deleteAdminReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review.');
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = reviews.filter((r) => r.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Reviews &amp; Testimonials Moderation
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Admin-only moderation queue. Public submissions always start as Pending until approved here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', ...REVIEW_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'cursor-pointer border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                statusFilter === st
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
              )}
            >
              {st}
              {st === 'PENDING' && pendingCount > 0 && statusFilter === 'ALL'
                ? ` (${pendingCount})`
                : ''}
            </button>
          ))}

          <button
            type="button"
            onClick={() => void loadReviews()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 border border-border bg-card py-16 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-brand" />
          Loading moderation queue...
        </div>
      ) : reviews.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          No reviews in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isBusy = busyId === review.id;
            return (
              <div key={review.id} className="border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-lg font-bold text-foreground">
                        {review.reviewerName}
                      </span>
                      {review.country && (
                        <span className="text-xs text-muted-foreground">· {review.country}</span>
                      )}
                      {review.isVerifiedTraveler && (
                        <span className="inline-flex items-center gap-1 border border-emerald-600/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <BadgeCheck className="size-3" />
                          Verified Traveler
                          {review.verifiedBookingReference
                            ? ` (${review.verifiedBookingReference})`
                            : ''}
                        </span>
                      )}
                      <span
                        className={cn(
                          'border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                          review.status === 'APPROVED'
                            ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : review.status === 'PENDING'
                              ? 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                              : 'border-border bg-muted text-muted-foreground'
                        )}
                      >
                        {review.status}
                      </span>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={cn(
                            'size-3.5',
                            idx < review.rating
                              ? 'fill-[#d4a017] text-[#d4a017]'
                              : 'text-border'
                          )}
                        />
                      ))}
                      <span className="ml-1.5 text-[11px] text-muted-foreground">
                        Submitted {new Date(review.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Moderation Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {review.status !== 'APPROVED' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleModerate(review.id, 'APPROVED')}
                        className="inline-flex cursor-pointer items-center gap-1.5 bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        <CheckCircle2 className="size-3.5" />
                        Approve
                      </button>
                    )}
                    {review.status !== 'HIDDEN' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleModerate(review.id, 'HIDDEN')}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:border-brand hover:text-brand disabled:opacity-50"
                      >
                        <EyeOff className="size-3.5" />
                        Hide
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(review.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-rose-500/40 bg-background px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-300"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                <p className="mt-3.5 border-l-2 border-brand/40 pl-3.5 text-sm leading-relaxed text-foreground">
                  &ldquo;{review.comment}&rdquo;
                </p>

                {review.verifiedTourTitle && (
                  <p className="mt-2.5 text-[11px] text-muted-foreground">
                    Matched Confirmed Tour: <strong className="text-foreground">{review.verifiedTourTitle}</strong>
                  </p>
                )}
                {!review.isVerifiedTraveler && review.bookingReferenceInput && (
                  <p className="mt-2.5 text-[11px] text-amber-700 dark:text-amber-300">
                    Entered reference ({review.bookingReferenceInput}) did not match an existing confirmed booking.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
