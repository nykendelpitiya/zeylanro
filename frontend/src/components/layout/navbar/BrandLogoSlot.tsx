'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';

/**
 * Combined Logo + Wordmark SVG lockup for the public navbar.
 * Place your combined SVG file at: frontend/public/images/zeylanro-logo.svg
 */
export function BrandLogoSlot() {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className="flex h-12 w-56 shrink-0 items-center justify-center gap-2 border border-dashed border-brand/35 bg-background px-4 text-center sm:h-16 sm:w-80"
        title="Place your combined SVG logo at frontend/public/images/zeylanro-logo.svg"
      >
        <ImageIcon className="size-4 text-brand dark:text-[#f29ea7]" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-brand dark:text-[#f29ea7]">
          zeylanro-logo.svg
        </span>
      </div>
    );
  }

  return (
    <Image
      src="/images/zeylanro-logo.svg"
      alt="ZEYLANRO Travels Logo"
      width={360}
      height={72}
      priority
      className="h-12 w-auto max-w-[260px] object-contain transition-transform duration-200 group-hover:scale-[1.01] sm:h-16 sm:max-w-[400px]"
      onError={() => setHasError(true)}
    />
  );
}
