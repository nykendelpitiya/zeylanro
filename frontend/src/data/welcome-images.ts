import type { ImageAsset } from '@/types';

export const WELCOME_IMAGES: Record<'welcome1' | 'welcome2', ImageAsset> = {
  welcome1: {
    src: '/images/welcome-1.webp',
    alt: 'Welcome to Sri Lanka cultural and scenic heritage',
    width: 800,
    height: 800,
  },
  welcome2: {
    src: '/images/welcome-2.webp',
    alt: 'Tailor-made Sri Lanka travel experiences with ZEYLANRO',
    width: 800,
    height: 800,
  },
};
