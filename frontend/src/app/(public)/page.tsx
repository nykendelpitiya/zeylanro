import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="max-w-2xl space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand dark:text-[#f29ea7]">
          ZEYLANRO Travel &amp; Tour Management Platform
        </p>
        <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Discover Sri Lanka with Complete Transparency.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          The 3-tier maroon navbar and site-wide Light/Dark theme are active. Drop your PNG logo at{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
            frontend/public/images/zeylanro-logo.png
          </code>{' '}
          to display it in the header.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button render={<Link href="/planner" />} nativeButton={false} size="lg">
            Open Smart Trip Planner
          </Button>
          <Button
            render={<Link href="/packages" />}
            nativeButton={false}
            variant="outline"
            size="lg"
          >
            Explore Tour Packages
          </Button>
        </div>
      </div>
    </section>
  );
}
