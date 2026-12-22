import type { ImageAsset } from '@/types';

export type TestimonialImageKey = 'main' | 'memory1' | 'memory2';

/**
 * Overlapping traveler photography for the Reviews / Testimonials section.
 * Place your manual WebP images in frontend/public/images/.
 */
export const TESTIMONIAL_IMAGES: Record<TestimonialImageKey, ImageAsset> = {
  main: {
    src: '/images/review-main.webp',
    alt: 'Travelers enjoying a golden sunrise panorama in Sri Lanka',
    width: 1200,
    height: 825,
  },
  memory1: {
    src: '/images/review-memory-1.webp',
    alt: 'Guests experiencing outdoor adventure in Sri Lanka',
    width: 600,
    height: 750,
  },
  memory2: {
    src: '/images/review-memory-2.webp',
    alt: 'Happy couple creating travel memories across Sri Lanka',
    width: 800,
    height: 600,
  },
};
