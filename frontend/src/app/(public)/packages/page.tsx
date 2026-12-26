import type { Metadata } from 'next';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { Compass } from '@/components/icons';
import { CatalogFilterBar } from '@/features/catalog/components/CatalogFilterBar';
import { CatalogPagination } from '@/features/catalog/components/CatalogPagination';
import { PackageCard } from '@/features/catalog/components/PackageCard';
import { fetchPublicTourPackages } from '@/lib/catalog-api';

const PAGE_SIZE = 9;

export const metadata: Metadata = {
  title: 'Sri Lanka Tour Packages',
  description:
    'Browse handcrafted multi-day Sri Lanka tour packages with private chauffeur-guides, live multi-currency starting prices, and zero-commission guarantees.',
};

interface PackagesPageProps {
  searchParams: Promise<{ q?: string; category?: string; duration?: string; page?: string }>;
}

function parseDurationBounds(duration: string): { minDays?: number; maxDays?: number } {
  if (duration === 'short') return { minDays: 1, maxDays: 5 };
  if (duration === 'medium') return { minDays: 6, maxDays: 9 };
  if (duration === 'long') return { minDays: 10 };
  return {};
}

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const category = typeof sp.category === 'string' ? sp.category.trim() : 'all';
  const duration = typeof sp.duration === 'string' ? sp.duration.trim() : 'all';
  const parsedPage = Number.parseInt(typeof sp.page === 'string' ? sp.page : '1', 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const { minDays, maxDays } = parseDurationBounds(duration);

  const { items, pagination, offline } = await fetchPublicTourPackages({
    q: q || undefined,
    category: category !== 'all' ? category : undefined,
    minDays,
    maxDays,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  return (
    <div>
      <PageHeroBanner
        page="packages"
        title="Sri Lanka Tour Packages"
        subtitle="Every itinerary is 100% private and customizable. Prices convert automatically to your selected currency in the top bar."
      />

      {/* Filter Bar & Arched Package Cards Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <CatalogFilterBar
          basePath="/packages"
          initialQuery={q}
          initialCategory={category}
          initialDuration={duration}
          showDurationFilter
          placeholder="Search honeymoon, safari, cultural, hill country..."
        />

        {/* Results Count */}
        <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{items.length}</strong> of{' '}
            <strong className="text-foreground">{pagination.total}</strong> tour packages
          </span>
        </div>

        {/* Grid or Empty State */}
        {items.length > 0 ? (
          <>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  showCategoryRibbon={category === 'all'}
                />
              ))}
            </div>

            <CatalogPagination
              basePath="/packages"
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={PAGE_SIZE}
              queryParams={{ q: q || undefined, category, duration }}
            />
          </>
        ) : (
          <div className="mt-8 border border-border bg-card p-12 text-center">
            <Compass className="mx-auto size-10 text-brand/70 dark:text-[#f29ea7]" />
            <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
              {offline
                ? 'Catalog Service Connecting'
                : 'No Tour Packages Match Your Filter'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {offline
                ? 'Ensure the Express API and PostgreSQL catalog seed are running to browse live tour packages.'
                : 'Try adjusting your duration filter or clearing your search term.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
