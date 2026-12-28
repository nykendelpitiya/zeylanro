import type { ImageAsset } from '@/types';

/**
 * Lightly-blurred backdrop photo for the Home Featured Tour Packages section.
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

/**
 * Core Home page featured package images (reused across the 36 Tour Packages below).
 * Recommended dimensions: 900 x 600 px (3:2 landscape).
 */
export const PACKAGE_IMAGES: Record<PackageImageKey, ImageAsset> = {
  heritage: {
    src: '/images/pkg-heritage.webp',
    alt: 'Classic Sri Lanka Tour Package',
    width: 900,
    height: 600,
  },
  wildlife: {
    src: '/images/pkg-wildlife.webp',
    alt: 'Yala Safari & South Beaches Tour Package',
    width: 900,
    height: 600,
  },
  hills: {
    src: '/images/pkg-hills.webp',
    alt: 'Kandy, Ella & Tea Country Tour Package',
    width: 900,
    height: 600,
  },
  honeymoon: {
    src: '/images/pkg-honeymoon.webp',
    alt: 'Sri Lanka Honeymoon Escape Tour Package',
    width: 900,
    height: 600,
  },
  family: {
    src: '/images/pkg-family.webp',
    alt: 'South Coast & Whale Watching Tour Package',
    width: 900,
    height: 600,
  },
  cultural: {
    src: '/images/pkg-cultural.webp',
    alt: 'Ancient Cities & Kandy Tour Package',
    width: 900,
    height: 600,
  },
};

/**
 * Centralized image registry for all 36 Sri Lanka Tour Packages (6 per category).
 * Replace any `src` path here (e.g. `/images/packages/<slug>.webp`) to update
 * that package's card and detail hero image automatically.
 * Recommended dimensions: 900 x 600 px (cards) or 1600 x 900 px (widescreen).
 */
export const TOUR_PACKAGE_IMAGES: Record<string, ImageAsset> = {
  // ── 1. Cultural & Heritage (6) ───────────────────────────────────────────
  'grand-ceylon-heritage-highlands': {
    src: PACKAGE_IMAGES.heritage.src,
    alt: 'Classic Sri Lanka Tour',
    width: 900,
    height: 600,
  },
  'ancient-kingdoms-sacred-temples': {
    src: PACKAGE_IMAGES.cultural.src,
    alt: 'Ancient Cities & Kandy Tour',
    width: 900,
    height: 600,
  },
  'northern-heritage-east-coast': {
    src: '/images/theme-cultural.webp',
    alt: 'Jaffna & East Coast Tour',
    width: 900,
    height: 600,
  },
  'cultural-triangle-elephant-sanctuary': {
    src: '/images/dest-sigiriya.webp',
    alt: 'Sigiriya & Elephant Safari',
    width: 900,
    height: 600,
  },
  'jaffna-peninsula-wilpattu-discovery': {
    src: '/images/dest-kandy.webp',
    alt: 'Wilpattu & Jaffna Tour',
    width: 900,
    height: 600,
  },
  'royal-kandy-spice-hills-caves': {
    src: PACKAGE_IMAGES.cultural.src,
    alt: 'Kandy, Dambulla & Spice Hills',
    width: 900,
    height: 600,
  },

  // ── 2. Hill Country & Tea Trails (6) ─────────────────────────────────────
  'misty-tea-trails-wellness': {
    src: PACKAGE_IMAGES.hills.src,
    alt: 'Kandy, Ella & Tea Country',
    width: 900,
    height: 600,
  },
  'highland-peaks-cloud-forest': {
    src: '/images/theme-hills.webp',
    alt: 'Hill Country Hiking Tour',
    width: 900,
    height: 600,
  },
  'ella-scenic-train-southern-safari': {
    src: '/images/dest-ella.webp',
    alt: 'Ella Train & Yala Safari',
    width: 900,
    height: 600,
  },
  'knuckles-wilderness-matale-foothills': {
    src: PACKAGE_IMAGES.hills.src,
    alt: 'Knuckles & Nuwara Eliya Tour',
    width: 900,
    height: 600,
  },
  'adams-peak-sunrise-tea-bungalows': {
    src: '/images/theme-hills.webp',
    alt: "Adam's Peak & Tea Hills",
    width: 900,
    height: 600,
  },
  'ceylon-tea-estates-waterfall-circuit': {
    src: '/images/dest-ella.webp',
    alt: 'Tea Estates & Waterfalls Tour',
    width: 900,
    height: 600,
  },

  // ── 3. Wildlife & Nature (6) ─────────────────────────────────────────────
  'wild-south-coastal-retreat': {
    src: PACKAGE_IMAGES.wildlife.src,
    alt: 'Yala Safari & South Beaches',
    width: 900,
    height: 600,
  },
  'leopards-elephants-rainforest': {
    src: '/images/theme-wildlife.webp',
    alt: 'Sri Lanka Wildlife & Safari Tour',
    width: 900,
    height: 600,
  },
  'big-five-ceylon-safari-expedition': {
    src: '/images/dest-yala.webp',
    alt: 'Leopards, Elephants & Whales',
    width: 900,
    height: 600,
  },
  'sinharaja-rainforest-savannah-elephants': {
    src: PACKAGE_IMAGES.wildlife.src,
    alt: 'Rainforest & Elephant Safari',
    width: 900,
    height: 600,
  },
  'wilpattu-kalpitiya-wild-northwest': {
    src: '/images/theme-wildlife.webp',
    alt: 'Wilpattu Safari & Dolphins',
    width: 900,
    height: 600,
  },
  'eastern-wilderness-kumana-sinharaja': {
    src: '/images/dest-yala.webp',
    alt: 'Kumana Birds & Rainforest Tour',
    width: 900,
    height: 600,
  },

  // ── 4. Beaches & Coast (6) ───────────────────────────────────────────────
  'east-coast-summer-sun-surf': {
    src: '/images/theme-beaches.webp',
    alt: 'East Coast Beach & Surf Tour',
    width: 900,
    height: 600,
  },
  'golden-south-coast-whales': {
    src: PACKAGE_IMAGES.family.src,
    alt: 'South Coast & Whale Watching',
    width: 900,
    height: 600,
  },
  'east-coast-lagoons-polonnaruwa': {
    src: '/images/dest-galle.webp',
    alt: 'Polonnaruwa & East Beaches',
    width: 900,
    height: 600,
  },
  'southern-surf-bays-boutique-coast': {
    src: '/images/theme-beaches.webp',
    alt: 'Southern Beaches & Surf Tour',
    width: 900,
    height: 600,
  },
  'arugam-bay-pasikudah-endless-summer': {
    src: PACKAGE_IMAGES.family.src,
    alt: 'Arugam Bay & Pasikudah Escape',
    width: 900,
    height: 600,
  },
  'southwest-palms-bawa-gardens-coast': {
    src: '/images/dest-galle.webp',
    alt: 'Bentota & Southwest Coast',
    width: 900,
    height: 600,
  },

  // ── 5. Ayurveda & Wellness (6) ───────────────────────────────────────────
  'authentic-ceylon-ayurveda-retreat': {
    src: PACKAGE_IMAGES.hills.src,
    alt: 'Sri Lanka Ayurveda Retreat',
    width: 900,
    height: 600,
  },
  'forest-silence-spice-wellness': {
    src: PACKAGE_IMAGES.heritage.src,
    alt: 'Kandalama & Kandy Wellness',
    width: 900,
    height: 600,
  },
  'oceanfront-panchakarma-yoga-renewal': {
    src: '/images/theme-beaches.webp',
    alt: 'Beachfront Ayurveda & Yoga',
    width: 900,
    height: 600,
  },
  'lakeside-serenity-cinnamon-healing': {
    src: PACKAGE_IMAGES.hills.src,
    alt: 'Koggala Lake Wellness Stay',
    width: 900,
    height: 600,
  },
  'kandalama-eco-luxury-ayurveda': {
    src: PACKAGE_IMAGES.heritage.src,
    alt: 'Nature & Ayurveda Escape',
    width: 900,
    height: 600,
  },
  'botanical-foothills-tea-detox': {
    src: '/images/theme-hills.webp',
    alt: 'Hill Country Wellness Break',
    width: 900,
    height: 600,
  },

  // ── 6. Honeymoon & Luxury (6) ────────────────────────────────────────────
  'romantic-ceylon-private-villas': {
    src: PACKAGE_IMAGES.honeymoon.src,
    alt: 'Sri Lanka Honeymoon Escape',
    width: 900,
    height: 600,
  },
  'ultra-luxury-villas-lagoons': {
    src: PACKAGE_IMAGES.honeymoon.src,
    alt: 'Luxury Beach Villas & Lagoons',
    width: 900,
    height: 600,
  },
  'southern-cape-luxury-catamaran': {
    src: '/images/dest-galle.webp',
    alt: 'South Coast Luxury Honeymoon',
    width: 900,
    height: 600,
  },
  'barefoot-sandbars-lagoon-romance': {
    src: '/images/theme-beaches.webp',
    alt: 'Negombo & Kalpitiya Getaway',
    width: 900,
    height: 600,
  },
  'highland-tea-bungalows-cliffside-ocean': {
    src: PACKAGE_IMAGES.honeymoon.src,
    alt: 'Tea Hills & Ocean Luxury',
    width: 900,
    height: 600,
  },
  'intimate-ceylon-heritage-private-coast': {
    src: PACKAGE_IMAGES.heritage.src,
    alt: 'Boutique Heritage & Beach Stay',
    width: 900,
    height: 600,
  },
};

export function getTourPackageImageAsset(slug: string): ImageAsset | undefined {
  return TOUR_PACKAGE_IMAGES[slug];
}
