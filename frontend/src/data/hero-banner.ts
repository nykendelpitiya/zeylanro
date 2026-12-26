import type { ImageAsset } from '@/types';

export const PAGE_HERO_BANNERS = {
  packages: {
    src: '/images/heroes/packages-hero.webp',
    alt: 'Sri Lanka Tour Packages panoramic hero banner',
    width: 1920,
    height: 700,
  },
  destinations: {
    src: '/images/heroes/destinations-hero.webp',
    alt: 'Iconic Sri Lanka Destinations panoramic hero banner',
    width: 1920,
    height: 700,
  },
  planner: {
    src: '/images/heroes/planner-hero.webp',
    alt: 'Sri Lanka Smart Trip Planner panoramic hero banner',
    width: 1920,
    height: 700,
  },
  fleet: {
    src: '/images/heroes/fleet-hero.webp',
    alt: 'ZEYLANRO Private Chauffeur Fleet panoramic hero banner',
    width: 1920,
    height: 700,
  },
  about: {
    src: '/images/heroes/about-hero.webp',
    alt: 'About ZEYLANRO Travels Sri Lanka hero banner',
    width: 1920,
    height: 700,
  },
  contact: {
    src: '/images/heroes/contact-hero.webp',
    alt: 'Contact ZEYLANRO Travels Colombo desk hero banner',
    width: 1920,
    height: 700,
  },
  blog: {
    src: '/images/heroes/blog-hero.webp',
    alt: 'Sri Lanka Travel Journal hero banner',
    width: 1920,
    height: 700,
  },
} as const satisfies Record<string, ImageAsset>;

export type PageHeroKey = keyof typeof PAGE_HERO_BANNERS;
