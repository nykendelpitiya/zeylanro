import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand dark:text-[#f29ea7]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">
        We couldn&apos;t find that destination
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for may have moved or no longer exists.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button render={<Link href="/" />} nativeButton={false}>
          Return Home
        </Button>
        <Button render={<Link href="/planner" />} nativeButton={false} variant="outline">
          Smart Trip Planner
        </Button>
      </div>
    </div>
  );
}
