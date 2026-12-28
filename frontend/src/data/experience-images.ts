import type { ImageAsset } from '@/types';

/**
 * Full-bleed atmospheric background photo for the Home Signature Experiences section.
 * Place your manual WebP image at: frontend/public/images/experiences-bg.webp
 * Recommended dimensions: 1920 x 1080 px (widescreen landscape).
 */
export const EXPERIENCES_BG_IMAGE: ImageAsset = {
  src: '/images/experiences-bg.webp',
  alt: 'Scenic Sri Lanka landscape background for Signature Experiences',
  width: 1920,
  height: 1080,
};

export type SignatureExperienceImageKey =
  | 'blueTrain'
  | 'leopardSafari'
  | 'sigiriyaSunrise'
  | 'galleSunset'
  | 'mirissaWhales';

/**
 * Framed editorial photographs for the 5 Signature Experiences on the Home page.
 * Replace any `src` path below to customize each experience photo (recommended 1200 x 900).
 */
export const SIGNATURE_EXPERIENCE_IMAGES: Record<SignatureExperienceImageKey, ImageAsset> = {
  blueTrain: {
    src: '/images/dest-ella.webp',
    alt: 'Blue train crossing the Nine Arches Bridge in Ella tea hills',
    width: 1200,
    height: 900,
  },
  leopardSafari: {
    src: '/images/dest-yala.webp',
    alt: 'Private dawn jeep safari in Yala National Park',
    width: 1200,
    height: 900,
  },
  sigiriyaSunrise: {
    src: '/images/dest-sigiriya.webp',
    alt: 'Golden sunrise over Sigiriya Lion Rock Fortress',
    width: 1200,
    height: 900,
  },
  galleSunset: {
    src: '/images/dest-galle.webp',
    alt: 'Evening sunset walk along the historic Galle Fort ramparts',
    width: 1200,
    height: 900,
  },
  mirissaWhales: {
    src: '/images/pkg-family.webp',
    alt: 'Private boat watching blue whales off the coast of Mirissa',
    width: 1200,
    height: 900,
  },
};
