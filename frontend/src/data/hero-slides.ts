import type { ImageAsset } from '@/types';

/**
 * Home page full-bleed hero slider images.
 * Place your manual WebP images in frontend/public/images/ (recommended 1920 x 1080).
 */
export const HERO_IMAGES: Record<
  'hero1' | 'hero2' | 'hero3' | 'hero4' | 'hero5' | 'hero6',
  ImageAsset
> = {
  hero1: {
    src: '/images/hero-1.webp',
    alt: 'Sigiriya Rock Fortress & Sri Lanka Cultural Triangle',
    width: 1920,
    height: 1080,
  },
  hero2: {
    src: '/images/hero-2.webp',
    alt: 'Ella Highlands & Misty Sri Lanka Tea Estates',
    width: 1920,
    height: 1080,
  },
  hero3: {
    src: '/images/hero-3.webp',
    alt: 'Galle Dutch Fort & Southern Coastline Sunset',
    width: 1920,
    height: 1080,
  },
  hero4: {
    src: '/images/hero-4.webp',
    alt: 'Yala National Park Wildlife & Safari Adventures',
    width: 1920,
    height: 1080,
  },
  hero5: {
    src: '/images/hero-5.webp',
    alt: 'Sacred Kandy & Temple of the Tooth Heritage',
    width: 1920,
    height: 1080,
  },
  hero6: {
    src: '/images/hero-6.webp',
    alt: 'Golden Sri Lankan Beaches & Tropical Coast',
    width: 1920,
    height: 1080,
  },
};
