import type { ImageAsset } from '@/types';

export const SRI_LANKA_MAP_IMAGE: ImageAsset = {
  src: '/images/sri-lanka-map.png',
  alt: 'Illustrated map of Sri Lanka showing popular travel destinations',
  width: 768,
  height: 1024,
};

export const DESTINATION_IMAGES: Record<
  'sigiriya' | 'ella' | 'kandy' | 'yala' | 'galle',
  ImageAsset
> = {
  sigiriya: {
    src: '/images/dest-sigiriya.webp',
    alt: 'Sigiriya Rock Fortress',
    width: 1000,
    height: 1200,
  },
  ella: {
    src: '/images/dest-ella.webp',
    alt: 'Ella Highlands',
    width: 900,
    height: 600,
  },
  kandy: {
    src: '/images/dest-kandy.webp',
    alt: 'Sacred Kandy',
    width: 800,
    height: 600,
  },
  yala: {
    src: '/images/dest-yala.webp',
    alt: 'Yala National Park',
    width: 800,
    height: 600,
  },
  galle: {
    src: '/images/dest-galle.webp',
    alt: 'Galle Dutch Fort',
    width: 900,
    height: 600,
  },
};
