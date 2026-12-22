import { EditorialLinkButton } from '@/components/common/EditorialLinkButton';
import { POPULAR_DESTINATIONS } from '../config/home-data';
import { SRI_LANKA_MAP_IMAGE } from '../data';
import { DestinationsExplorer } from './DestinationsExplorer';

/**
 * Home Section 4: Interactive Sri Lanka Island Atlas & Popular Destinations (Server Component).
 */
export function PopularDestinationsSection() {
  return (
    <section className="mx-auto max-w-7xl overflow-x-clip px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
            Iconic Sri Lanka
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Popular Destinations
          </h2>
        </div>
        <EditorialLinkButton href="/destinations">
          View all destinations
        </EditorialLinkButton>
      </div>

      <DestinationsExplorer
        destinations={POPULAR_DESTINATIONS}
        mapImage={SRI_LANKA_MAP_IMAGE}
      />
    </section>
  );
}
