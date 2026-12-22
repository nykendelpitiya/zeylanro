'use client';

import { useState } from 'react';
import Image from 'next/image';

const FOOTER_BANNER_SOURCES = [
  '/images/footer-banner.webp',
  ] as const;

const FOOTER_BANNER_DIMENSIONS = {
  width: 1920,
  height: 600,
} as const;


export function FooterBannerImage() {
  const [sourceIndex, setSourceIndex] = useState(0);
  const currentSrc = FOOTER_BANNER_SOURCES[sourceIndex];

  if (!currentSrc) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(197,155,67,0.22),_transparent_60%),linear-gradient(135deg,_#4e1018_0%,_#7b1e28_45%,_#24070b_100%)]"
      />
    );
  }

  return (
    <Image
      src={currentSrc}
      alt="Scenic Sri Lanka landscape"
      width={FOOTER_BANNER_DIMENSIONS.width}
      height={FOOTER_BANNER_DIMENSIONS.height}
      quality={90}
      sizes="100vw"
      className="absolute inset-0 h-full w-full object-cover object-center"
      onError={() => setSourceIndex((prev) => prev + 1)}
    />
  );
}
