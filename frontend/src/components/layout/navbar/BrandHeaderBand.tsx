import Link from 'next/link';
import { BrandLogoSlot } from './BrandLogoSlot';

export function BrandHeaderBand() {
  return (
    <div className="border-b border-border bg-background transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
        <Link
          href="/"
          aria-label="ZEYLANRO Travels Home"
          className="group flex items-center justify-center"
        >
          <BrandLogoSlot />
        </Link>
      </div>
    </div>
  );
}
