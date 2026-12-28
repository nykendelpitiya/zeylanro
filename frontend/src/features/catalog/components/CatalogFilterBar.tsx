'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { CATALOG_CATEGORIES, CATALOG_CATEGORY_LABELS } from '@zeylanro/shared';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface CatalogFilterBarProps {
  basePath: '/destinations' | '/packages';
  initialQuery: string;
  initialCategory: string;
  initialDuration?: string;
  showDurationFilter?: boolean;
  placeholder: string;
}

const DURATION_OPTIONS = [
  { value: 'all', label: 'Any Duration' },
  { value: 'short', label: '1–5 Days' },
  { value: 'medium', label: '6–9 Days' },
  { value: 'long', label: '10+ Days' },
] as const;

export function CatalogFilterBar({
  basePath,
  initialQuery,
  initialCategory,
  initialDuration = 'all',
  showDurationFilter = false,
  placeholder,
}: CatalogFilterBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const navigateWith = (next: { q?: string; category?: string; duration?: string }) => {
    const sp = new URLSearchParams();
    const qVal = (next.q ?? query).trim();
    const catVal = next.category ?? initialCategory;
    const durVal = next.duration ?? initialDuration;

    if (qVal) sp.set('q', qVal);
    if (catVal && catVal !== 'all') sp.set('category', catVal);
    if (showDurationFilter && durVal && durVal !== 'all') sp.set('duration', durVal);

    const qs = sp.toString();
    router.push((qs ? `${basePath}?${qs}` : basePath) as Route);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateWith({ q: query });
  };

  const hasFilters =
    Boolean(initialQuery) ||
    (initialCategory && initialCategory !== 'all') ||
    (showDurationFilter && initialDuration !== 'all');

  return (
    <div className="space-y-4 border border-border/80 bg-card/70 p-4 sm:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <form onSubmit={handleSubmit} className="relative flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="h-10 rounded-none border-border bg-background pl-9 pr-3 text-sm"
            />
          </div>
          <Button
            type="submit"
            className="btn-architectural h-10 cursor-pointer rounded-none bg-brand px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
          >
            Search
          </Button>
        </form>

        {showDurationFilter && (
          <div className="relative">
            <div
              role="tablist"
              aria-label="Filter by trip duration"
              className="flex snap-x snap-mandatory touch-pan-x items-center gap-2.5 overflow-x-auto pb-1.5 pl-2 pr-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible md:pb-0 md:pr-0"
            >
              {DURATION_OPTIONS.map((opt) => {
                const active = initialDuration === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => navigateWith({ duration: opt.value })}
                    className={cn(
                      'inline-flex h-9 shrink-0 snap-start cursor-pointer items-center justify-center whitespace-nowrap px-3.5 text-xs font-semibold tracking-wide',
                      active
                        ? 'btn-architectural bg-brand text-white'
                        : 'btn-architectural-outline border border-border bg-background text-muted-foreground hover:border-brand hover:text-brand'
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-card to-transparent md:hidden"
            />
          </div>
        )}

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setQuery('');
              router.push(basePath as Route);
            }}
            className="h-10 cursor-pointer rounded-none px-3 text-xs text-muted-foreground hover:text-brand"
          >
            <X className="mr-1 size-3.5" />
            Reset
          </Button>
        )}
      </div>

      {/* Category Filter Pills — Horizontally swipeable single row on Mobile & iPads, inline wrap on Desktop */}
      <div className="relative">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex snap-x snap-mandatory touch-pan-x items-center gap-3 overflow-x-auto pb-1.5 pl-2 pr-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:flex-wrap xl:overflow-visible xl:pb-0 xl:pr-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!initialCategory || initialCategory === 'all'}
            onClick={() => navigateWith({ category: 'all' })}
            className={cn(
              'inline-flex h-9 shrink-0 snap-start cursor-pointer items-center justify-center whitespace-nowrap px-4 text-xs font-semibold tracking-wide',
              !initialCategory || initialCategory === 'all'
                ? 'btn-architectural bg-brand text-white'
                : 'btn-architectural-outline border border-border bg-background text-foreground/80 hover:border-brand hover:text-brand'
            )}
          >
            All Categories
          </button>

          {CATALOG_CATEGORIES.map((cat) => {
            const active = initialCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => navigateWith({ category: cat })}
                className={cn(
                  'inline-flex h-9 shrink-0 snap-start cursor-pointer items-center justify-center whitespace-nowrap px-4 text-xs font-semibold tracking-wide',
                  active
                    ? 'btn-architectural bg-brand text-white'
                    : 'btn-architectural-outline border border-border bg-background text-foreground/80 hover:border-brand hover:text-brand'
                )}
              >
                {CATALOG_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        {/* Subtle right-edge fade cue on mobile & iPads indicating horizontal swipe */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-card to-transparent xl:hidden"
        />
      </div>
    </div>
  );
}
