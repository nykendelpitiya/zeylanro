import type { ImageAsset } from '@/types';

export const THEMES_BG_IMAGE: ImageAsset = {
  src: '/images/themes-bg.webp',
  alt: 'Scenic Sri Lanka landscape backdrop',
  width: 1920,
  height: 1080,
};

export const THEME_IMAGES: Record<'cultural' | 'hills' | 'wildlife' | 'beaches', ImageAsset> = {
  cultural: {
    src: '/images/theme-cultural.webp',
    alt: 'Cultural & Heritage tours in Sri Lanka',
    width: 800,
    height: 1000,
  },
  hills: {
    src: '/images/theme-hills.webp',
    alt: 'Misty Hill Country tea trails in Sri Lanka',
    width: 800,
    height: 1000,
  },
  wildlife: {
    src: '/images/theme-wildlife.webp',
    alt: 'Wildlife & Nature safaris in Sri Lanka',
    width: 800,
    height: 1000,
  },
  beaches: {
    src: '/images/theme-beaches.webp',
    alt: 'Beaches & Wellness retreats in Sri Lanka',
    width: 800,
    height: 1000,
  },
};
