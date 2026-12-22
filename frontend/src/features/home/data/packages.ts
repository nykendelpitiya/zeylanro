import type { ImageAsset } from '@/types';

/**
 * Lightly-blurred backdrop photo for the Featured Tour Packages section.
 * Place your manual WebP image at: frontend/public/images/packages-bg.webp
 */
export const PACKAGES_BG_IMAGE: ImageAsset = {
  src: '/images/packages-bg.webp',
  alt: 'Scenic Sri Lanka landscape backdrop for Featured Tour Packages',
  width: 1920,
  height: 1080,
};

export type PackageImageKey =
  | 'heritage'
  | 'wildlife'
  | 'hills'
  | 'honeymoon'
  | 'family'
  | 'cultural';

export const PACKAGE_IMAGES: Record<PackageImageKey, ImageAsset> = {
  heritage: {
    src: '/images/pkg-heritage.webp',
    alt: 'Grand Ceylon Heritage & Highlands Tour Package',
    width: 900,
    height: 600,
  },
  wildlife: {
    src: '/images/pkg-wildlife.webp',
    alt: 'Wild South & Coastal Retreat Tour Package',
    width: 900,
    height: 600,
  },
  hills: {
    src: '/images/pkg-hills.webp',
    alt: 'Misty Tea Trails & Wellness Escape Tour Package',
    width: 900,
    height: 600,
  },
  honeymoon: {
    src: '/images/pkg-honeymoon.webp',
    alt: 'Romantic Ceylon Honeymoon & Boutique Villas',
    width: 900,
    height: 600,
  },
  family: {
    src: '/images/pkg-family.webp',
    alt: 'Sri Lanka Family Discovery & Coastal Fun',
    width: 900,
    height: 600,
  },
  cultural: {
    src: '/images/pkg-cultural.webp',
    alt: 'Ancient Kingdoms & Sacred Temples Expedition',
    width: 900,
    height: 600,
  },
};
