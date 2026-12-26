import type { Metadata } from 'next';
import { PageHeroBanner } from '@/components/common/PageHeroBanner';

export const metadata: Metadata = {
  title: 'Sri Lanka Travel Journal',
  description:
    'Seasonal guides, scenic routes, wildlife tips, and insider Sri Lanka travel stories by ZEYLANRO Travels.',
};

export default function BlogPage() {
  return (
    <div>
      <PageHeroBanner
        page="blog"
        title="Sri Lanka Travel Journal"
        subtitle="Seasonal monsoon guides, scenic train routes, wildlife comparisons, and insider Sri Lanka travel stories."
      />

      <section className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Full articles and category filtering will be powered by PostgreSQL in the upcoming Travel
          Journal CMS branch.
        </p>
      </section>
    </div>
  );
}
