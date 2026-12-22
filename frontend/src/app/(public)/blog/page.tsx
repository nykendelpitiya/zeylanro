import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sri Lanka Travel Journal',
  description:
    'Seasonal guides, scenic routes, wildlife tips, and insider Sri Lanka travel stories by ZEYLANRO Travels.',
};

export default function BlogPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand dark:text-[#f29ea7]">
        Sri Lanka Travel Journal
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Stories, Routes &amp; Insider Guides
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Full articles and category filtering will be powered by PostgreSQL in the upcoming Travel
        Journal CMS branch.
      </p>
    </section>
  );
}
