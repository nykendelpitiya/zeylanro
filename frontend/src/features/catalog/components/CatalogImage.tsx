'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface CatalogImageProps {
  src: string | null | undefined;
  fallbackSrc?: string | null;
  alt: string;
  sizes: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}

/**
 * Renders catalog photography with explicit dimensions.
 * If `src` is missing or not yet placed on disk, seamlessly falls back to `fallbackSrc`
 * before rendering a luxury maroon-gold gradient.
 */
export function CatalogImage({
  src,
  fallbackSrc,
  alt,
  sizes,
  width = 1200,
  height = 900,
  priority = false,
  className,
}: CatalogImageProps) {
  const sourceKey = `${src ?? ''}|${fallbackSrc ?? ''}`;
  const [override, setOverride] = useState<{
    key: string;
    stage: 'fallback' | 'gradient';
  } | null>(null);

  const baseStage: 'primary' | 'fallback' | 'gradient' = src
    ? 'primary'
    : fallbackSrc
      ? 'fallback'
      : 'gradient';
  const stage = override && override.key === sourceKey ? override.stage : baseStage;

  const activeSrc =
    stage === 'primary' ? src : stage === 'fallback' ? fallbackSrc : null;

  if (!activeSrc || stage === 'gradient') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,197,66,0.24),_transparent_58%),linear-gradient(145deg,_#5e151d_0%,_#7b1e28_48%,_#1a0709_100%)]"
      />
    );
  }

  return (
    <Image
      src={activeSrc}
      alt={alt}
      width={width}
      height={height}
      quality={90}
      priority={priority}
      sizes={sizes}
      onError={() => {
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
          setOverride({ key: sourceKey, stage: 'fallback' });
        } else {
          setOverride({ key: sourceKey, stage: 'gradient' });
        }
      }}
      className={cn(
        'absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700',
        className
      )}
    />
  );
}
