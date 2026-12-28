import type { Route } from 'next';
import type { ImageAsset } from '@/types';
import {
  DESTINATION_IMAGES,
  HERO_IMAGES,
  JOURNAL_IMAGES,
  PACKAGE_IMAGES,
  THEME_IMAGES,
  VEHICLE_IMAGES,
} from '@/data';

export type HeroTransitionEffect =
  | 'grid-boxes'
  | 'vertical-slices'
  | 'horizontal-blinds'
  | '3d-flip-panels'
  | '3d-cube-turn'
  | 'zoom-columns';

export interface HeroSlide {
  readonly id: string;
  readonly image: ImageAsset;
  readonly effect: HeroTransitionEffect;
  readonly fallbackGradient: string;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'hero-1',
    image: HERO_IMAGES.hero1,
    effect: 'grid-boxes',
    fallbackGradient:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.28),transparent_50%),linear-gradient(135deg,#2a080d_0%,#7b1e28_52%,#160507_100%)]',
  },
  {
    id: 'hero-2',
    image: HERO_IMAGES.hero2,
    effect: 'vertical-slices',
    fallbackGradient:
      'bg-[radial-gradient(circle_at_25%_30%,rgba(201,151,56,0.25),transparent_52%),linear-gradient(135deg,#18231c_0%,#4b131b_55%,#140608_100%)]',
  },
  {
    id: 'hero-3',
    image: HERO_IMAGES.hero3,
    effect: '3d-flip-panels',
    fallbackGradient:
      'bg-[radial-gradient(circle_at_70%_20%,rgba(245,197,66,0.32),transparent_48%),linear-gradient(135deg,#3d1016_0%,#6e1b24_48%,#120608_100%)]',
  },
  {
    id: 'hero-4',
    image: HERO_IMAGES.hero4,
    effect: 'horizontal-blinds',
    fallbackGradient:
      'bg-[radial-gradient(circle_at_30%_70%,rgba(217,155,38,0.28),transparent_52%),linear-gradient(135deg,#4a2511_0%,#5e151d_55%,#140608_100%)]',
  },
  {
    id: 'hero-5',
    image: HERO_IMAGES.hero5,
    effect: '3d-cube-turn',
    fallbackGradient:
      'bg-[radial-gradient(circle_at_60%_30%,rgba(245,197,66,0.25),transparent_50%),linear-gradient(135deg,#5a1620_0%,#2b090e_60%,#120507_100%)]',
  },
  {
    id: 'hero-6',
    image: HERO_IMAGES.hero6,
    effect: 'zoom-columns',
    fallbackGradient:
      'bg-[radial-gradient(circle_at_50%_50%,rgba(245,197,66,0.3),transparent_50%),linear-gradient(135deg,#1a3342_0%,#6b1a23_55%,#140608_100%)]',
  },
] as const;

export interface TravelThemeItem {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly href: Route;
  readonly image: ImageAsset;
  readonly fallbackGradient: string;
  readonly iconKey: 'landmark' | 'mountain' | 'trees' | 'waves';
}

export const TRAVEL_THEMES: readonly TravelThemeItem[] = [
  {
    id: 'cultural',
    number: '01',
    title: 'Cultural & Heritage',
    subtitle: 'UNESCO Ancient Kingdoms',
    description:
      'Climb Sigiriya Lion Rock, explore Polonnaruwa ruins, and experience sacred Kandy rituals with expert local guides.',
    highlights: ['Sigiriya Fortress', 'Temple of the Tooth', 'Dambulla Caves'],
    href: '/packages?category=cultural' as Route,
    image: THEME_IMAGES.cultural,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_top,rgba(245,197,66,0.25),transparent_60%),linear-gradient(160deg,#5b161e_0%,#24070b_100%)]',
    iconKey: 'landmark',
  },
  {
    id: 'hill-country',
    number: '02',
    title: 'Misty Hill Country',
    subtitle: 'Tea Trails & Waterfalls',
    description:
      'Wind through emerald tea plantations, misty mountain passes, and colonial hill stations from Kandy to Ella.',
    highlights: ['Ella Nine Arches', 'Nuwara Eliya Estates', 'Horton Plains'],
    href: '/packages?category=hill-country' as Route,
    image: THEME_IMAGES.hills,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_top,rgba(167,201,156,0.22),transparent_60%),linear-gradient(160deg,#1f3529_0%,#14080a_100%)]',
    iconKey: 'mountain',
  },
  {
    id: 'wildlife',
    number: '03',
    title: 'Wildlife & Nature',
    subtitle: 'Private National Park Safaris',
    description:
      'Track Sri Lankan leopards in Yala, witness elephant gatherings in Minneriya, and trek ancient rainforests.',
    highlights: ['Yala Leopards', 'Udawalawe Elephants', 'Sinharaja Forest'],
    href: '/packages?category=wildlife' as Route,
    image: THEME_IMAGES.wildlife,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_top,rgba(217,155,38,0.28),transparent_60%),linear-gradient(160deg,#4a2511_0%,#19080a_100%)]',
    iconKey: 'trees',
  },
  {
    id: 'beaches',
    number: '04',
    title: 'Beaches & Wellness',
    subtitle: 'Golden Coasts & Ayurveda',
    description:
      'Unwind along Mirissa, Bentota, and Trincomalee bays with heritage fort sunsets and authentic Ayurveda retreats.',
    highlights: ['Galle Dutch Fort', 'Mirissa Whale Watch', 'Ayurveda Spas'],
    href: '/packages?category=beaches' as Route,
    image: THEME_IMAGES.beaches,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_top,rgba(245,197,66,0.26),transparent_60%),linear-gradient(160deg,#1a3342_0%,#2b0c12_100%)]',
    iconKey: 'waves',
  },
] as const;

export interface DestinationHighlight {
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly region: string;
  readonly driveFromColombo: string;
  readonly bestSeason: string;
  readonly idealStay: string;
  readonly highlights: readonly string[];
  readonly summary: string;
  readonly image: ImageAsset;
  readonly fallbackGradient: string;
  /** Geographic pin position (%) on the Sri Lanka island map */
  readonly mapPin: { readonly x: number; readonly y: number };
}

export const POPULAR_DESTINATIONS: readonly DestinationHighlight[] = [
  {
    slug: 'sigiriya',
    name: 'Sigiriya Rock Fortress',
    shortName: 'Sigiriya',
    region: 'Cultural Triangle',
    driveFromColombo: '4 hrs from Airport',
    bestSeason: 'Jan – Sep',
    idealStay: '2 Nights',
    highlights: [
      'UNESCO Lion Rock Summit & Frescoes',
      'Pidurangala Rock Sunrise Panorama',
      'Ancient Royal Water Gardens',
    ],
    summary:
      '5th-century sky palace rising dramatically above royal water gardens and lush jungle canopy.',
    image: DESTINATION_IMAGES.sigiriya,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_80%_20%,rgba(245,197,66,0.3),transparent_55%),linear-gradient(155deg,#6e1b24_0%,#1e070a_100%)]',
    mapPin: { x: 52, y: 46 },
  },
  {
    slug: 'kandy',
    name: 'Sacred Kandy',
    shortName: 'Kandy',
    region: 'Hill Capital',
    driveFromColombo: '3 hrs from Colombo',
    bestSeason: 'Dec – Apr',
    idealStay: '1 – 2 Nights',
    highlights: [
      'Temple of the Sacred Tooth Relic',
      'Peradeniya Royal Botanical Gardens',
      'Kandy Lake & Kandyan Cultural Show',
    ],
    summary:
      'Home to the Temple of the Sacred Tooth Relic, misty lake walks, and royal botanical gardens.',
    image: DESTINATION_IMAGES.kandy,
    fallbackGradient: 'bg-[linear-gradient(155deg,#5a1620_0%,#1a080b_100%)]',
    mapPin: { x: 48, y: 61 },
  },
  {
    slug: 'ella',
    name: 'Ella Highlands',
    shortName: 'Ella',
    region: 'Central Highlands',
    driveFromColombo: '5.5 hrs Scenic Drive',
    bestSeason: 'Jan – May',
    idealStay: '2 Nights',
    highlights: [
      'Nine Arches Bridge & Scenic Train',
      'Little Adam’s Peak Sunrise Hike',
      'Ceylon Tea Estate Tasting Tour',
    ],
    summary: 'Cloud-kissed ridges, Nine Arches Bridge, and panoramic tea estate viewpoints.',
    image: DESTINATION_IMAGES.ella,
    fallbackGradient: 'bg-[linear-gradient(155deg,#21382c_0%,#18080a_100%)]',
    mapPin: { x: 58, y: 71 },
  },
  {
    slug: 'yala',
    name: 'Yala National Park',
    shortName: 'Yala',
    region: 'Deep South',
    driveFromColombo: '4.5 hrs via Expressway',
    bestSeason: 'Feb – Jul',
    idealStay: '1 – 2 Nights',
    highlights: [
      'Private Dawn Leopard Jeep Safari',
      'Wild Elephant Herds & Sloth Bears',
      'Coastal Lagoons & Birdwatching',
    ],
    summary:
      'Highest density of leopards in the world alongside wild elephants, sloth bears, and coastal lagoons.',
    image: DESTINATION_IMAGES.yala,
    fallbackGradient: 'bg-[linear-gradient(155deg,#4f2a13_0%,#1b080a_100%)]',
    mapPin: { x: 69, y: 79 },
  },
  {
    slug: 'galle',
    name: 'Galle Dutch Fort',
    shortName: 'Galle',
    region: 'Southern Coast',
    driveFromColombo: '2 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 Nights',
    highlights: [
      'UNESCO Dutch Ramparts & Lighthouse',
      'Boutique Galleries & Colonial Streets',
      'Unawatuna & Mirissa Coastal Drives',
    ],
    summary: 'Cobblestone bastions, boutique galleries, ocean ramparts, and golden sunset skies.',
    image: DESTINATION_IMAGES.galle,
    fallbackGradient: 'bg-[linear-gradient(155deg,#203344_0%,#290b11_100%)]',
    mapPin: { x: 40, y: 86 },
  },
] as const;

export type PackageCategoryKey =
  | 'all'
  | 'cultural'
  | 'family'
  | 'honeymoon'
  | 'wildlife';

export interface PackageCategoryTab {
  readonly key: PackageCategoryKey;
  readonly label: string;
}

export const PACKAGE_CATEGORY_TABS: readonly PackageCategoryTab[] = [
  { key: 'all', label: 'All Tours' },
  { key: 'cultural', label: 'Cultural & Heritage' },
  { key: 'family', label: 'Family Tours' },
  { key: 'honeymoon', label: 'Honeymoon & Luxury' },
  { key: 'wildlife', label: 'Wildlife & Safari' },
] as const;

export interface FeaturedPackageItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly categoryKey: Exclude<PackageCategoryKey, 'all'>;
  readonly duration: string;
  readonly startingPrice: number;
  readonly originalPrice: number;
  readonly stops: readonly string[];
  readonly summary: string;
  readonly image: ImageAsset;
  readonly fallbackGradient: string;
  readonly href: Route;
}

export const FEATURED_PACKAGES: readonly FeaturedPackageItem[] = [
  {
    id: 'grand-ceylon-heritage',
    title: 'Classic Sri Lanka Tour',
    category: 'Cultural & Heritage',
    categoryKey: 'cultural',
    duration: '8 Days / 7 Nights',
    startingPrice: 940,
    originalPrice: 1120,
    stops: ['Sigiriya', 'Kandy', 'Ella', 'Galle Fort'],
    summary:
      'Our signature island circuit blending UNESCO ancient cities, scenic tea trails, and southern coastal charm.',
    image: PACKAGE_IMAGES.heritage,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_80%_20%,rgba(245,197,66,0.28),transparent_55%),linear-gradient(155deg,#6e1b24_0%,#1c070a_100%)]',
    href: '/packages/grand-ceylon-heritage-highlands' as Route,
  },
  {
    id: 'wild-southern-loop',
    title: 'Yala Safari & South Beaches',
    category: 'Wildlife & Safari',
    categoryKey: 'wildlife',
    duration: '6 Days / 5 Nights',
    startingPrice: 720,
    originalPrice: 860,
    stops: ['Udawalawe', 'Yala', 'Galle Fort', 'Bentota'],
    summary:
      'Private dawn jeep safaris in two iconic national parks followed by relaxed oceanfront days along the southern belt.',
    image: PACKAGE_IMAGES.wildlife,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_80%_20%,rgba(245,197,66,0.22),transparent_55%),linear-gradient(155deg,#4f2a13_0%,#1a080a_100%)]',
    href: '/packages/wild-south-coastal-retreat' as Route,
  },
  {
    id: 'misty-tea-escape',
    title: 'Kandy, Ella & Tea Country',
    category: 'Hill Country',
    categoryKey: 'honeymoon',
    duration: '5 Days / 4 Nights',
    startingPrice: 610,
    originalPrice: 740,
    stops: ['Kandy', 'Nuwara Eliya', 'Horton Plains', 'Ella'],
    summary:
      'Cool mountain air, boutique tea planter bungalows, cascading waterfalls, and authentic highland serenity.',
    image: PACKAGE_IMAGES.hills,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_80%_20%,rgba(245,197,66,0.22),transparent_55%),linear-gradient(155deg,#21382c_0%,#140709_100%)]',
    href: '/packages/misty-tea-trails-wellness' as Route,
  },
  {
    id: 'romantic-ceylon-honeymoon',
    title: 'Sri Lanka Honeymoon Escape',
    category: 'Honeymoon & Luxury',
    categoryKey: 'honeymoon',
    duration: '7 Days / 6 Nights',
    startingPrice: 1180,
    originalPrice: 1390,
    stops: ['Sigiriya', 'Castlereagh', 'Tangalle'],
    summary:
      'Candlelit tea-estate dinners, scenic mountain journeys, and secluded beachfront pool villas.',
    image: PACKAGE_IMAGES.honeymoon,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.28),transparent_55%),linear-gradient(155deg,#7b1e28_0%,#24090d_100%)]',
    href: '/packages/romantic-ceylon-private-villas' as Route,
  },
  {
    id: 'sri-lanka-family-discovery',
    title: 'South Coast & Whale Watching',
    category: 'Beaches & Coast',
    categoryKey: 'family',
    duration: '5 Days / 4 Nights',
    startingPrice: 560,
    originalPrice: 670,
    stops: ['Bentota', 'Galle Fort', 'Thalpe', 'Mirissa'],
    summary:
      'Colonial Galle ramparts, Mirissa blue-whale cruises, and golden sunset beaches from Bentota to Thalpe.',
    image: PACKAGE_IMAGES.family,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_80%_20%,rgba(245,197,66,0.24),transparent_55%),linear-gradient(155deg,#203344_0%,#1c080c_100%)]',
    href: '/packages/golden-south-coast-whales' as Route,
  },
  {
    id: 'ancient-kingdoms-expedition',
    title: 'Ancient Cities & Kandy Tour',
    category: 'Cultural & Heritage',
    categoryKey: 'cultural',
    duration: '6 Days / 5 Nights',
    startingPrice: 640,
    originalPrice: 760,
    stops: ['Anuradhapura', 'Polonnaruwa', 'Dambulla', 'Kandy'],
    summary:
      'Walk through 2,500 years of Sri Lankan royal architecture, cave murals, and living Buddhist heritage.',
    image: PACKAGE_IMAGES.cultural,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_80%_20%,rgba(245,197,66,0.26),transparent_55%),linear-gradient(155deg,#5a1620_0%,#180609_100%)]',
    href: '/packages/ancient-kingdoms-sacred-temples' as Route,
  },
] as const;

export interface FleetPreviewItem {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly notes: string;
  readonly passengers: number;
  readonly largeBags: number;
  readonly mediumBags: number;
  readonly cabinBags: number;
  readonly idealFor: string;
  readonly features: readonly string[];
  readonly image: ImageAsset;
  readonly fallbackGradient: string;
}

export const FLEET_PREVIEW_ITEMS: readonly FleetPreviewItem[] = [
  {
    id: 'sedan',
    name: 'Private Car',
    category: 'Toyota Premio / Axio',
    notes: 'Best for airport pickups, solo trips, and couples.',
    passengers: 3,
    largeBags: 2,
    mediumBags: 1,
    cabinBags: 2,
    idealFor: 'Couples & Solo',
    features: ['Full A/C', 'Free Wi-Fi', 'English Driver', 'Free Water'],
    image: VEHICLE_IMAGES['WP-CBE-4821'],
    fallbackGradient:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.22),transparent_58%),linear-gradient(155deg,#381117_0%,#140709_100%)]',
  },
  {
    id: 'suv',
    name: 'Luxury 4x4 SUV',
    category: 'Toyota Prado',
    notes: 'Strong 4x4 SUV for hill roads and mountain views.',
    passengers: 4,
    largeBags: 3,
    mediumBags: 2,
    cabinBags: 3,
    idealFor: 'Hill Country',
    features: ['4x4 Drive', 'High View', 'Phone Charger', 'Leather Seats'],
    image: VEHICLE_IMAGES['WP-CAP-9034'],
    fallbackGradient:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.22),transparent_58%),linear-gradient(155deg,#252d2a_0%,#120709_100%)]',
  },
  {
    id: 'kdh-van',
    name: 'High-Roof Van',
    category: 'Toyota KDH Super GL',
    notes: 'Extra headroom and luggage space for small groups.',
    passengers: 8,
    largeBags: 6,
    mediumBags: 4,
    cabinBags: 6,
    idealFor: 'Small Groups',
    features: ['Reclining Seats', 'Big Boot', 'Cool Box', 'Rear A/C'],
    image: VEHICLE_IMAGES['WP-KDH-5512'],
    fallbackGradient:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.22),transparent_58%),linear-gradient(155deg,#27222b_0%,#120709_100%)]',
  },
] as const;

export interface TestimonialItem {
  readonly id: string;
  readonly name: string;
  readonly origin: string;
  readonly travelerType: 'Foreign Tourist' | 'Local Resident';
  readonly tripTitle: string;
  readonly rating: number;
  readonly quote: string;
}

export const HOME_TESTIMONIALS: readonly TestimonialItem[] = [
  {
    id: 'review-1',
    name: 'Charlotte & James Thornton',
    origin: 'United Kingdom',
    travelerType: 'Foreign Tourist',
    tripTitle: '10-Day Custom Sri Lanka Trip',
    rating: 5,
    quote:
      'All 4 of our large suitcases fit easily in the KDH van, and our driver never pushed us into tourist shops. Easily the best holiday we have had in Asia.',
  },
  {
    id: 'review-2',
    name: 'Lukas Weber',
    origin: 'Germany',
    travelerType: 'Foreign Tourist',
    tripTitle: 'Hill Country & Yala Safari',
    rating: 5,
    quote:
      'Getting one clear online quote link saved us from endless messages. Our driver was always on time, polite, and showed us great viewpoints along the way.',
  },
  {
    id: 'review-3',
    name: 'Dilshan Perera',
    origin: 'Colombo, Sri Lanka',
    travelerType: 'Local Resident',
    tripTitle: 'Family Weekend to Ella & Udawalawe',
    rating: 5,
    quote:
      'Booked a high-roof van for our family weekend. Everything from bag space to pickup times matched our quote 100%.',
  },
] as const;

export interface JournalArticleItem {
  readonly id: string;
  readonly slug: string;
  readonly category: string;
  readonly publishedAt: string;
  readonly title: string;
  readonly excerpt: string;
  readonly image: ImageAsset;
  readonly fallbackGradient: string;
}

export const JOURNAL_ARTICLES: readonly JournalArticleItem[] = [
  {
    id: 'best-time-sri-lanka',
    slug: 'best-time-to-visit-sri-lanka',
    category: 'Weather Guide',
    publishedAt: 'December 2026',
    title: 'Best Time to Visit Sri Lanka: South Coast vs. East Coast Guide',
    excerpt:
      'Sri Lanka has sunny beach weather somewhere on the island every month. See which coast is best for your travel dates so you can plan your route easily.',
    image: JOURNAL_IMAGES.monsoonGuide,
    fallbackGradient:
      'bg-[radial-gradient(circle_at_75%_25%,rgba(245,197,66,0.28),transparent_55%),linear-gradient(155deg,#6e1b24_0%,#190609_100%)]',
  },
  {
    id: 'kandy-ella-train-chauffeur',
    slug: 'kandy-to-ella-scenic-train-chauffeur-guide',
    category: 'Route Guide',
    publishedAt: 'December 2026',
    title: 'Kandy to Ella Train: How to Ride Without Carrying Heavy Bags',
    excerpt:
      'Enjoy the famous hill-country train ride while your private driver carries your suitcases ahead and meets you at Ella station.',
    image: JOURNAL_IMAGES.trainGuide,
    fallbackGradient:
      'bg-[linear-gradient(155deg,#21382c_0%,#150709_100%)]',
  },
  {
    id: 'yala-udawalawe-minneriya',
    slug: 'yala-vs-udawalawe-vs-minneriya-safari',
    category: 'Wildlife',
    publishedAt: 'November 2026',
    title: 'Yala vs. Udawalawe vs. Minneriya: Which Safari Park Should You Pick?',
    excerpt:
      'Want to spot leopards in the morning or see large elephant herds by the lake? Here is a simple guide to picking the right park.',
    image: JOURNAL_IMAGES.safariCompare,
    fallbackGradient:
      'bg-[linear-gradient(155deg,#4f2a13_0%,#180709_100%)]',
  },
  {
    id: 'authentic-sri-lanka-tips',
    slug: 'temple-etiquette-cuisine-zero-detour-travel',
    category: 'Local Tips',
    publishedAt: 'November 2026',
    title: 'Temple Dress Codes, Local Food & Avoiding Tourist Traps',
    excerpt:
      'Simple tips on what to wear at temples, great Sri Lankan dishes to try, and how to enjoy your trip without commission shop stops.',
    image: JOURNAL_IMAGES.localTips,
    fallbackGradient:
      'bg-[linear-gradient(155deg,#5a1620_0%,#180609_100%)]',
  },
] as const;
