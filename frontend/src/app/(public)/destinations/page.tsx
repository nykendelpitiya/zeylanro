import type { Metadata } from 'next';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';
import { Compass } from '@/components/icons';
import { CatalogFilterBar } from '@/features/catalog/components/CatalogFilterBar';
import { CatalogPagination } from '@/features/catalog/components/CatalogPagination';
import { DestinationCard } from '@/features/catalog/components/DestinationCard';
import { fetchPublicDestinations } from '@/lib/catalog-api';

const PAGE_SIZE = 9;

export const metadata: Metadata = {
  title: 'Sri Lanka Destinations',
  description:
    'Explore curated Sri Lanka destinations across the Cultural Triangle, Hill Country, Wildlife Parks, and Golden Beaches with ZEYLANRO Travels.',
};

interface DestinationsPageProps {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}

export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const category = typeof sp.category === 'string' ? sp.category.trim() : 'all';
  const parsedPage = Number.parseInt(typeof sp.page === 'string' ? sp.page : '1', 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const { items, pagination, offline } = await fetchPublicDestinations({
    q: q || undefined,
    category: category !== 'all' ? category : undefined,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  return (
    <div>
      <PageHeroBanner
        page="destinations"
        title="Iconic Sri Lanka Destinations"
        subtitle="From UNESCO rock fortresses and misty tea estates to leopard-rich national parks and colonial coastal forts — vetted for authentic travel with zero commission detours."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">

      {/* Filter Bar */}
      <CatalogFilterBar
        basePath="/destinations"
        initialQuery={q}
        initialCategory={category}
        placeholder="Search Sigiriya, Ella, Yala, Galle..."
      />

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing <strong className="text-foreground">{items.length}</strong> of{' '}
          <strong className="text-foreground">{pagination.total}</strong> destinations
        </span>
      </div>

      {/* Grid or Empty State */}
      {items.length > 0 ? (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((dest) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                showCategoryRibbon={category === 'all'}
              />
            ))}
          </div>

          <CatalogPagination
            basePath="/destinations"
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={PAGE_SIZE}
            queryParams={{ q: q || undefined, category }}
          />
        </>
      ) : (
        <div className="mt-8 border border-border bg-card p-12 text-center">
          <Compass className="mx-auto size-10 text-brand/70 dark:text-[#f29ea7]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
            {offline
              ? 'Catalog Service Connecting'
              : 'No Destinations Match Your Filter'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {offline
              ? 'Ensure the Express API and PostgreSQL catalog seed are running to browse live destinations.'
              : 'Try clearing your search keyword or switching to All Categories.'}
          </p>
        </div>
      )}
      </section>
    </div>
  );
}
