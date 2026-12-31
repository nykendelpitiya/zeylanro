'use client';

import { useCallback, useEffect, useState } from 'react';
import { REVIEW_STATUSES, type AdminReviewDto, type ReviewStatus } from '@zeylanro/shared';
import {
  ArrowRight,
  BadgeCheck,
  EyeOff,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react';
import { SwipeableTabStrip } from '@/features/dashboard/components/DashboardUiPrimitives';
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
    let cancelled = false;
    void fetchAdminReviews(statusFilter)
      .then((data) => {
        if (!cancelled) {
          setReviews(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load reviews.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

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
      {/* Header & Swipeable Filter Tabs */}
      <div className="dashboard-panel space-y-4 p-5">
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div>
            <h1 className="font-serif text-2xl font-bold text-foreground">
              Reviews &amp; Testimonials Moderation
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Admin-only moderation queue. Public submissions always start as Pending until approved here.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadReviews()}
            className="btn-dash-secondary w-fit"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            <span>Refresh</span>
          </button>
        </div>

        <SwipeableTabStrip
          tabs={(['ALL', ...REVIEW_STATUSES] as const).map((st) => ({
            id: st,
            label: st,
            count:
              st === 'PENDING' && pendingCount > 0 && statusFilter === 'ALL'
                ? pendingCount
                : undefined,
          }))}
          activeId={statusFilter}
          onChange={setStatusFilter}
        />
      </div>

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="dashboard-panel flex items-center justify-center gap-2 py-16 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-brand" />
          Loading moderation queue...
        </div>
      ) : reviews.length === 0 ? (
        <div className="dashboard-panel p-12 text-center text-sm text-muted-foreground">
          No reviews in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isBusy = busyId === review.id;
            return (
              <div key={review.id} className="dashboard-panel p-5">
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
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {review.status !== 'APPROVED' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleModerate(review.id, 'APPROVED')}
                        className="btn-dash-primary"
                      >
                        <span>Approve</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    )}
                    {review.status !== 'HIDDEN' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleModerate(review.id, 'HIDDEN')}
                        className="btn-dash-secondary"
                      >
                        <EyeOff className="size-3.5" />
                        <span>Hide</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(review.id)}
                      className="btn-dash-danger"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <p className="mt-3.5 border-l-2 border-brand/40 pl-3.5 text-sm leading-relaxed text-foreground">
                  &ldquo;{review.comment}&rdquo;
                </p>

                {review.verifiedTourTitle && (
                  <p className="mt-2.5 text-[11px] text-muted-foreground">
                    Matched Confirmed Tour:{' '}
                    <strong className="text-foreground">{review.verifiedTourTitle}</strong>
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
