import type { ImageAsset } from '@/types';

/**
 * Illustrated Sri Lanka island map used on individual Destination Detail pages.
 */
export const SRI_LANKA_MAP_IMAGE: ImageAsset = {
  src: '/images/sri-lanka-map.png',
  alt: 'Illustrated map of Sri Lanka showing popular travel destinations',
  width: 768,
  height: 1024,
};

/**
 * Centralized Destination Image Registry (36 destinations — 6 per category).
 * Reuses existing Home page images without duplication and defines explicit
 * width & height dimensions for every destination image.
 */
export const ALL_DESTINATION_IMAGES = {
  // ── 1. Cultural & Heritage (6) ────────────────────────────────────────────
  sigiriya: {
    src: '/images/dest-sigiriya.webp', // Reused from Home page
    alt: 'Sigiriya Rock Fortress rising above ancient water gardens',
    width: 1000,
    height: 1200,
  },
  kandy: {
    src: '/images/dest-kandy.webp', // Reused from Home page
    alt: 'Sacred Kandy Temple of the Tooth and lake',
    width: 800,
    height: 600,
  },
  polonnaruwa: {
    src: '/images/theme-cultural.webp', // Reused from Home page
    alt: 'Ancient stone ruins of Polonnaruwa kingdom',
    width: 1200,
    height: 900,
  },
  anuradhapura: {
    src: '/images/dest-anuradhapura.webp',
    alt: 'Sacred white stupas of Anuradhapura',
    width: 1200,
    height: 900,
  },
  dambulla: {
    src: '/images/dest-dambulla.webp',
    alt: 'Golden Temple and painted caves of Dambulla',
    width: 1200,
    height: 900,
  },
  jaffna: {
    src: '/images/dest-jaffna.webp',
    alt: 'Nallur Kandaswamy Kovil and Jaffna peninsula',
    width: 1200,
    height: 900,
  },

  // ── 2. Hill Country (6) ───────────────────────────────────────────────────
  ella: {
    src: '/images/dest-ella.webp', // Reused from Home page
    alt: 'Ella Highlands and Nine Arches Bridge surrounded by tea hills',
    width: 900,
    height: 600,
  },
  'nuwara-eliya': {
    src: '/images/theme-hills.webp', // Reused from Home page
    alt: 'Misty Ceylon tea plantations of Nuwara Eliya',
    width: 1200,
    height: 900,
  },
  'horton-plains': {
    src: '/images/dest-horton-plains.webp',
    alt: 'Horton Plains cloud forest and World’s End escarpment',
    width: 1200,
    height: 900,
  },
  haputale: {
    src: '/images/dest-haputale.webp',
    alt: 'Lipton’s Seat tea ridge panorama in Haputale',
    width: 1200,
    height: 900,
  },
  knuckles: {
    src: '/images/dest-knuckles.webp',
    alt: 'Knuckles Mountain Range misty peaks and cloud forests',
    width: 1200,
    height: 900,
  },
  hatton: {
    src: '/images/dest-hatton.webp',
    alt: 'Hatton emerald tea valleys looking toward Adam’s Peak',
    width: 1200,
    height: 900,
  },

  // ── 3. Wildlife & Safari (6) ──────────────────────────────────────────────
  yala: {
    src: '/images/dest-yala.webp', // Reused from Home page
    alt: 'Sri Lankan leopard in Yala National Park',
    width: 800,
    height: 600,
  },
  minneriya: {
    src: '/images/theme-wildlife.webp', // Reused from Home page
    alt: 'Wild elephant gathering at Minneriya National Park',
    width: 1200,
    height: 900,
  },
  udawalawe: {
    src: '/images/dest-udawalawe.webp',
    alt: 'Wild elephants crossing savannah plains of Udawalawe',
    width: 1200,
    height: 900,
  },
  wilpattu: {
    src: '/images/dest-wilpattu.webp',
    alt: 'Natural villu lakes and forest trails of Wilpattu National Park',
    width: 1200,
    height: 900,
  },
  sinharaja: {
    src: '/images/dest-sinharaja.webp',
    alt: 'Lush canopy and streams of UNESCO Sinharaja Rainforest',
    width: 1200,
    height: 900,
  },
  kumana: {
    src: '/images/dest-kumana.webp',
    alt: 'Migratory birds and tranquil lagoons of Kumana National Park',
    width: 1200,
    height: 900,
  },

  // ── 4. Beaches & Coast (6) ────────────────────────────────────────────────
  galle: {
    src: '/images/dest-galle.webp', // Reused from Home page
    alt: 'Galle Dutch Fort ramparts and coastal lighthouse',
    width: 900,
    height: 600,
  },
  bentota: {
    src: '/images/theme-beaches.webp', // Reused from Home page
    alt: 'Golden palm-fringed shoreline of Bentota Coast',
    width: 1200,
    height: 900,
  },
  trincomalee: {
    src: '/images/dest-trincomalee.webp',
    alt: 'Turquoise east-coast bay of Trincomalee and Nilaveli',
    width: 1200,
    height: 900,
  },
  mirissa: {
    src: '/images/dest-mirissa.webp',
    alt: 'Coconut Tree Hill and golden bay of Mirissa',
    width: 1200,
    height: 900,
  },
  'arugam-bay': {
    src: '/images/dest-arugam-bay.webp',
    alt: 'Crescent surf break and tropical sands of Arugam Bay',
    width: 1200,
    height: 900,
  },
  pasikudah: {
    src: '/images/dest-pasikudah.webp',
    alt: 'Shallow crystal-clear turquoise lagoon at Pasikudah',
    width: 1200,
    height: 900,
  },

  // ── 5. Ayurveda & Wellness (6) ────────────────────────────────────────────
  beruwala: {
    src: '/images/dest-beruwala.webp',
    alt: 'Oceanfront Ayurveda wellness pavilion in Beruwala',
    width: 1200,
    height: 900,
  },
  koggala: {
    src: '/images/dest-koggala.webp',
    alt: 'Serene sunrise waters and cinnamon islands of Koggala Lake',
    width: 1200,
    height: 900,
  },
  kandalama: {
    src: '/images/dest-kandalama.webp',
    alt: 'Forest-wrapped wellness sanctuary overlooking Kandalama Lake',
    width: 1200,
    height: 900,
  },
  waskaduwa: {
    src: '/images/dest-waskaduwa.webp',
    alt: 'Tranquil palm-shaded coastal Ayurveda retreat in Waskaduwa',
    width: 1200,
    height: 900,
  },
  matale: {
    src: '/images/dest-matale.webp',
    alt: 'Aromatic spice and herbal gardens of the Matale foothills',
    width: 1200,
    height: 900,
  },
  ahungalla: {
    src: '/images/dest-ahungalla.webp',
    alt: 'Holistic oceanfront Ayurveda estate in Ahungalla',
    width: 1200,
    height: 900,
  },

  // ── 6. Honeymoon & Luxury (6) ─────────────────────────────────────────────
  tangalle: {
    src: '/images/pkg-honeymoon.webp', // Reused from Home page
    alt: 'Secluded luxury coastal cove and private villa in Tangalle',
    width: 1200,
    height: 800,
  },
  castlereagh: {
    src: '/images/dest-castlereagh.webp',
    alt: 'Heritage tea planter bungalow beside Castlereagh Reservoir',
    width: 1200,
    height: 900,
  },
  weligama: {
    src: '/images/dest-weligama.webp',
    alt: 'Cliffside infinity pool villa overlooking Weligama Bay',
    width: 1200,
    height: 900,
  },
  thalpe: {
    src: '/images/dest-thalpe.webp',
    alt: 'Private beachfront luxury villa on Thalpe golden sands',
    width: 1200,
    height: 900,
  },
  'negombo-lagoon': {
    src: '/images/dest-negombo-lagoon.webp',
    alt: 'Sunset luxury pavilion along Negombo Lagoon',
    width: 1200,
    height: 900,
  },
  kalpitiya: {
    src: '/images/dest-kalpitiya.webp',
    alt: 'Secluded eco-luxury beach hideaway on Kalpitiya Peninsula',
    width: 1200,
    height: 900,
  },
} as const satisfies Record<string, ImageAsset>;

export type DestinationImageSlug = keyof typeof ALL_DESTINATION_IMAGES;

/**
 * Subset reused by the Home page Popular Destinations deck (zero duplication).
 */
export const HOME_DESTINATION_IMAGES: Record<
  'sigiriya' | 'ella' | 'kandy' | 'yala' | 'galle',
  ImageAsset
> = {
  sigiriya: ALL_DESTINATION_IMAGES.sigiriya,
  ella: ALL_DESTINATION_IMAGES.ella,
  kandy: ALL_DESTINATION_IMAGES.kandy,
  yala: ALL_DESTINATION_IMAGES.yala,
  galle: ALL_DESTINATION_IMAGES.galle,
};

/**
 * Resolves the canonical ImageAsset (with explicit width & height) for a destination slug.
 */
export function getDestinationImageAsset(
  slug: string,
  fallbackSrc?: string | null,
  fallbackAlt?: string
): ImageAsset | null {
  const key = slug.toLowerCase() as DestinationImageSlug;
  if (key in ALL_DESTINATION_IMAGES) {
    return ALL_DESTINATION_IMAGES[key];
  }
  if (!fallbackSrc) return null;
  return {
    src: fallbackSrc,
    alt: fallbackAlt ?? slug,
    width: 1200,
    height: 900,
  };
}
