'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { ImageAsset } from '@/types';
import { cn } from '@/lib/utils';

interface AdaptiveImageProps {
  image: ImageAsset;
  sizes: string;
  priority?: boolean;
  className?: string;
  fallbackClassName?: string;
}

/**
 * Renders a Next.js <Image> with explicit width & height from src/data/home-images/
 * and falls back gracefully to a luxury gradient until the WebP file is placed in public/images/.
 */
export function AdaptiveImage({
  image,
  sizes,
  priority = false,
  className,
  fallbackClassName,
}: AdaptiveImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,197,66,0.22),_transparent_58%),linear-gradient(145deg,_#5e151d_0%,_#7b1e28_48%,_#1a0709_100%)]',
          fallbackClassName
        )}
      />
    );
  }

  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      quality={90}
      priority={priority}
      sizes={sizes}
      className={cn('absolute inset-0 h-full w-full object-cover object-center', className)}
      onError={() => setHasError(true)}
    />
  );
}
