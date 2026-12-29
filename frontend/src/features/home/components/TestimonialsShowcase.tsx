'use client';

import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, CheckCircle2, Loader2, PenLine, X } from 'lucide-react';
import { CarouselArrowButton } from '@/components/common/CarouselArrowButton';
import { Quote, Star } from '@/components/icons';
import { fetchPublicReviews, submitPublicReview } from '@/lib/crm-api';
import { cn } from '@/lib/utils';
import type { TestimonialItem } from '../config/home-data';

const PAGE_TURN_DURATION_MS = 720;

interface DisplayReviewItem extends Omit<TestimonialItem, 'travelerType'> {
  isVerifiedTraveler?: boolean;
}

interface TestimonialsShowcaseProps {
  reviews: readonly TestimonialItem[];
}

function ReviewPageSheet({ review }: { review: DisplayReviewItem }) {
  return (
    <div className="flex h-full flex-col justify-between border border-border/80 bg-card p-6 shadow-xs sm:p-7">
      <div className="space-y-5">
        {/* Top Row: Quote Mark + 5-Star Rating */}
        <div className="flex items-center justify-between gap-4">
          <Quote className="size-8 text-brand/35 dark:text-[#f5c542]/40" />
          <div
            className="flex items-center gap-1"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {Array.from({ length: review.rating }).map((_, idx) => (
              <Star
                key={idx}
                className="size-3.5 fill-[#e5a928] text-[#e5a928]"
              />
            ))}
          </div>
        </div>

        {/* Editorial Pull-Quote with Maroon Left Rule */}
        <blockquote className="border-l-2 border-brand pl-5 font-serif text-lg leading-relaxed text-foreground sm:text-xl lg:text-[21px] lg:leading-relaxed">
          &ldquo;{review.quote}&rdquo;
        </blockquote>
      </div>

      {/* Guest Attribution (Slash separator, no dots) */}
      <div className="mt-6 space-y-1 border-t border-border/70 pt-4 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <p className="text-sm font-bold tracking-wide text-foreground">
            {review.name}
          </p>
          {review.isVerifiedTraveler && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <BadgeCheck className="size-3.5" />
              Verified Traveler
            </span>
          )}
        </div>
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground sm:justify-start">
          <span className="font-semibold text-brand dark:text-[#f29ea7]">
            {review.origin}
          </span>
          <span aria-hidden="true" className="text-muted-foreground/45">
            /
          </span>
          <span>{review.tripTitle}</span>
        </p>
      </div>
    </div>
  );
}

/**
 * Interactive Guest Testimonial Slider (Client Leaf).
 * Loads live approved testimonials from PostgreSQL (falling back to curated stories)
 * and lets past travelers submit new reviews for admin moderation.
 */
export function TestimonialsShowcase({ reviews }: TestimonialsShowcaseProps) {
  const [liveReviews, setLiveReviews] = useState<DisplayReviewItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingState, setLeavingState] = useState<{
    index: number;
    direction: 'next' | 'prev';
    turnId: number;
  } | null>(null);
  const turnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Public Review Submission Modal state
  const [showModal, setShowModal] = useState(false);
  const [reviewerName, setReviewerName] = useState('');
  const [country, setCountry] = useState('');
  const [rating, setRating] = useState(5);
  const [bookingReference, setBookingReference] = useState('');
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchPublicReviews(12)
      .then((items) => {
        if (cancelled || items.length === 0) return;
        const mapped: DisplayReviewItem[] = items.map((r) => ({
          id: r.id,
          name: r.reviewerName,
          origin: r.country || 'Sri Lanka Guest',
          tripTitle: r.isVerifiedTraveler ? 'Verified Private Tour' : 'Sri Lanka Private Tour',
          quote: r.comment,
          rating: r.rating,
          isVerifiedTraveler: r.isVerifiedTraveler,
        }));
        setLiveReviews(mapped);
        setActiveIndex(0);
      })
      .catch(() => {
        // Keep curated fallback reviews if API is offline
      });
    return () => {
      cancelled = true;
      if (turnTimerRef.current) clearTimeout(turnTimerRef.current);
    };
  }, []);

  const allReviews: readonly DisplayReviewItem[] =
    liveReviews.length > 0 ? [...liveReviews, ...reviews] : reviews;

  const total = allReviews.length;
  const active = allReviews[activeIndex] ?? allReviews[0];
  if (!active) return null;

  const leaving =
    leavingState !== null ? allReviews[leavingState.index] : undefined;

  const navigate = (direction: 'next' | 'prev') => {
    if (total <= 1) return;
    const nextIndex =
      direction === 'next'
        ? (activeIndex + 1) % total
        : (activeIndex - 1 + total) % total;

    if (turnTimerRef.current) clearTimeout(turnTimerRef.current);

    setLeavingState({
      index: activeIndex,
      direction,
      turnId: Date.now(),
    });
    setActiveIndex(nextIndex);

    turnTimerRef.current = setTimeout(() => {
      setLeavingState(null);
    }, PAGE_TURN_DURATION_MS);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitPublicReview({
        reviewerName,
        country,
        rating,
        comment,
        bookingReference,
        zey_hp_review: honeypot,
      });
      setSubmitSuccess(res.message);
      setReviewerName('');
      setCountry('');
      setRating(5);
      setBookingReference('');
      setComment('');
      setHoneypot('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit review right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col justify-between">
      {/* 3D Page-Turn Stage */}
      <div className="relative grid min-h-[295px] [perspective:1800px] sm:min-h-[310px]">
        {/* Underlying Incoming Review Page */}
        <div
          key={`active-${active.id}`}
          className={cn(
            'col-start-1 row-start-1 h-full',
            leavingState && 'animate-atlas-reveal'
          )}
        >
          <ReviewPageSheet review={active} />
        </div>

        {/* Turning Outgoing Review Page Overlay */}
        {leaving && leavingState && (
          <div
            key={`leaving-${leaving.id}-${leavingState.turnId}`}
            aria-hidden="true"
            className={cn(
              'pointer-events-none col-start-1 row-start-1 h-full z-20 [transform-style:preserve-3d]',
              leavingState.direction === 'next'
                ? 'animate-atlas-turn-next'
                : 'animate-atlas-turn-prev'
            )}
          >
            <ReviewPageSheet review={leaving} />
            {/* Soft Paper Fold Shadow */}
            <div
              className={cn(
                'animate-atlas-fold-shadow pointer-events-none absolute inset-0',
                leavingState.direction === 'next'
                  ? 'bg-gradient-to-r from-black/30 via-black/10 to-transparent'
                  : 'bg-gradient-to-l from-black/30 via-black/10 to-transparent'
              )}
            />
          </div>
        )}
      </div>

      {/* Controls Bar: Share a Review + Arrow Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-between">
        <button
          type="button"
          onClick={() => {
            setSubmitError(null);
            setSubmitSuccess(null);
            setShowModal(true);
          }}
          className="btn-architectural inline-flex cursor-pointer items-center gap-2.5 bg-brand px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          <PenLine className="size-3.5" />
          Share Your Review
        </button>

        <div className="flex items-center gap-2.5">
          <CarouselArrowButton
            direction="prev"
            onClick={() => navigate('prev')}
            ariaLabel="Previous guest review"
            className="border border-border"
          />
          <CarouselArrowButton
            direction="next"
            onClick={() => navigate('next')}
            ariaLabel="Next guest review"
            className="border border-border"
          />
        </div>
      </div>

      {/* Public Testimonial Submission Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-lg border border-border bg-card p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand dark:text-[#f5c542]">
                  Traveler Feedback
                </p>
                <h3
                  id="review-modal-title"
                  className="mt-1 font-serif text-2xl font-bold text-foreground"
                >
                  Share Your Sri Lanka Story
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close review modal"
                className="cursor-pointer p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto size-10 text-emerald-600 dark:text-emerald-400" />
                <p className="mt-3 font-serif text-xl font-bold text-foreground">
                  Thank You!
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{submitSuccess}</p>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="mt-6 cursor-pointer bg-brand px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
                {submitError && (
                  <div className="border border-rose-500/40 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                    {submitError}
                  </div>
                )}

                {/* Non-autofillable Honeypot for Bot Protection */}
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="zey_hp_review"
                    tabIndex={-1}
                    autoComplete="new-password"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-foreground">
                      Your Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="e.g. Sarah Mitchell"
                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-foreground">
                      Country (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. United Kingdom"
                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-foreground">
                      Your Rating <span className="text-rose-600">*</span>
                    </label>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="cursor-pointer p-0.5"
                        >
                          <Star
                            className={cn(
                              'size-6 transition-colors',
                              star <= rating
                                ? 'fill-[#e5a928] text-[#e5a928]'
                                : 'text-border hover:text-[#e5a928]/60'
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground">
                      Booking Code (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={bookingReference}
                      onChange={(e) => setBookingReference(e.target.value)}
                      placeholder="e.g. ZB-4757"
                      className="mt-1 w-full border border-border bg-background px-3 py-2 font-mono text-sm text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-foreground">
                      Your Experience <span className="text-rose-600">*</span>
                    </label>
                    <span className="text-[11px] text-muted-foreground">
                      {comment.length}/500
                    </span>
                  </div>
                  <textarea
                    required
                    rows={4}
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell future travelers about your route, vehicle comfort, and chauffeur..."
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="cursor-pointer border border-border bg-background px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-architectural inline-flex cursor-pointer items-center gap-2 bg-brand px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="size-3.5 animate-spin" />}
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
