import type { ImageAsset } from '@/types';

export type JournalImageKey =
  | 'monsoonGuide'
  | 'trainGuide'
  | 'safariCompare'
  | 'localTips';

/**
 * Editorial photography for the Sri Lanka Travel Journal (Blog) section.
 * Place your manual WebP images in frontend/public/images/.
 */
export const JOURNAL_IMAGES: Record<JournalImageKey, ImageAsset> = {
  monsoonGuide: {
    src: '/images/blog-monsoon-guide.webp',
    alt: 'Best time to visit Sri Lanka across south, west, and east coasts',
    width: 1200,
    height: 750,
  },
  trainGuide: {
    src: '/images/blog-train-guide.webp',
    alt: 'Kandy to Ella scenic blue train crossing hill country tea estates',
    width: 600,
    height: 450,
  },
  safariCompare: {
    src: '/images/blog-safari-compare.webp',
    alt: 'Sri Lankan wildlife safari comparing Yala, Udawalawe, and Minneriya',
    width: 600,
    height: 450,
  },
  localTips: {
    src: '/images/blog-local-tips.webp',
    alt: 'Authentic Sri Lankan temple heritage, spices, and local hospitality',
    width: 600,
    height: 450,
  },
};
