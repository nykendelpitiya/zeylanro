'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';

/**
 * Dedicated PNG logo slot.
 * Renders frontend/public/images/zeylanro-logo.png via next/image with priority loading.
 */
export function BrandLogoSlot() {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className="flex h-12 w-28 sm:h-16 sm:w-40 shrink-0 flex-col items-center justify-center rounded-md border border-dashed border-brand/35 bg-background px-2 text-center"
        title="Place your PNG logo at frontend/public/images/zeylanro-logo.png"
      >
        <ImageIcon className="size-4 text-brand dark:text-[#f29ea7]" />
        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand dark:text-[#f29ea7]">
          Logo PNG
        </span>
      </div>
    );
  }

  return (
    <div className="relative h-12 w-28 sm:h-16 sm:w-40 shrink-0">
      <Image
        src="/images/zeylanro-logo.png"
        alt="ZEYLANRO Travels Logo"
        fill
        priority
        sizes="(max-width: 640px) 112px, 160px"
        className="object-contain object-right"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
