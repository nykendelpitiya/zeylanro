import Link from 'next/link';
import type { Route } from 'next';
import { ChevronLeft, ChevronRight } from '@/components/icons';
import { cn } from '@/lib/utils';

interface CatalogPaginationProps {
  basePath: '/destinations' | '/packages';
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  queryParams?: Record<string, string | undefined>;
}

/**
 * Modern luxury editorial pagination bar inspired by ZEYLANRO's architectural language:
 * - Sharp maroon & Ceylon gold active indicator
 * - Contextual Prev / Next arrows (Prev hidden on page 1, Next hidden on last page)
 * - Subtle gold-maroon progress rail underneath
 */
export function CatalogPagination({
  basePath,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  queryParams = {},
}: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number): Route => {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(queryParams)) {
      if (value && value !== 'all') {
        sp.set(key, value);
      }
    }
    if (page > 1) {
      sp.set('page', String(page));
    }
    const qs = sp.toString();
    return (qs ? `${basePath}?${qs}` : basePath) as Route;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const progressPct = Math.round((currentPage / totalPages) * 100);

  return (
    <nav
      aria-label="Catalog pagination"
      className="mt-14 flex flex-col items-center gap-4"
    >
      {/* Floating Architectural Pagination Dock */}
      <div className="inline-flex items-center border border-border/90 bg-card p-1.5 shadow-[0_14px_34px_-16px_rgba(24,10,12,0.22)] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
        {/* Previous Arrow (appears from Page 2 onward) */}
        {hasPrev && (
          <Link
            href={buildHref(currentPage - 1)}
            aria-label="Previous page"
            className="group mr-1.5 inline-flex h-10 items-center gap-1.5 bg-brand px-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-brand-dark sm:px-4"
          >
            <ChevronLeft className="size-4 text-[#fce7a2] transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Prev</span>
          </Link>
        )}

        {/* Numbered Page Tiles */}
        <div className="flex items-center divide-x divide-border/60">
          {pages.map((page) => {
            const isActive = page === currentPage;
            const label = page < 10 ? `0${page}` : String(page);

            if (isActive) {
              return (
                <span
                  key={page}
                  aria-current="page"
                  className="relative inline-flex h-10 min-w-[44px] items-center justify-center bg-brand px-3 font-brand text-xs font-bold tracking-[0.14em] text-white shadow-xs"
                >
                  {label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-[#f5c542]"
                  />
                </span>
              );
            }

            return (
              <Link
                key={page}
                href={buildHref(page)}
                aria-label={`Go to page ${page}`}
                className={cn(
                  'relative inline-flex h-10 min-w-[44px] items-center justify-center px-3 font-brand text-xs font-semibold tracking-[0.14em] text-foreground/80 transition-all duration-200',
                  'hover:bg-brand/8 hover:text-brand dark:hover:bg-brand/20 dark:hover:text-[#fce7a2]'
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Next Arrow (hidden on last page) */}
        {hasNext && (
          <Link
            href={buildHref(currentPage + 1)}
            aria-label="Next page"
            className="group ml-1.5 inline-flex h-10 items-center gap-1.5 bg-brand px-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-brand-dark sm:px-4"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4 text-[#fce7a2] transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {/* Subtle Progress Bar & Range Caption */}
      <div className="flex flex-col items-center gap-2">
        <div className="h-[2px] w-40 overflow-hidden bg-border">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full bg-gradient-to-r from-brand via-[#f5c542] to-brand transition-all duration-500"
          />
        </div>
        <p className="text-[11px] tracking-wide text-muted-foreground">
          Showing{' '}
          <span className="font-semibold text-foreground">
            {startItem}–{endItem}
          </span>{' '}
          of <span className="font-semibold text-foreground">{totalItems}</span>{' '}
          {basePath === '/packages' ? 'tour packages' : 'destinations'} · Page{' '}
          <span className="font-semibold text-foreground">{currentPage}</span> of{' '}
          {totalPages}
        </p>
      </div>
    </nav>
  );
}
