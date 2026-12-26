export interface SeedPackageStop {
  destinationSlug: string;
  dayNumber: number;
  stopOrder: number;
  notes: string;
}

export interface SeedPackage {
  title: string;
  slug: string;
  category:
    | 'cultural'
    | 'hill-country'
    | 'wildlife'
    | 'beaches'
    | 'wellness'
    | 'honeymoon';
  durationDays: number;
  durationNights: number;
  startingPrice: number;
  originalPrice: number;
  summary: string;
  description: string;
  inclusions: string[];
  exclusions: string[];
  coverImageUrl: string;
  isFeatured: boolean;
  stops: SeedPackageStop[];
}

const STANDARD_INCLUSIONS = [
  'Private air-conditioned vehicle matched to your group & luggage',
  'English-speaking licensed Sri Lankan chauffeur-guide',
  'Airport meet-and-greet, fuel, expressway tolls & parking',
  'Zero-Commission Tourist Detour Pledge guarantee',
];

const STANDARD_EXCLUSIONS = [
  'International airfare & Sri Lanka ETA visa',
  'Monument entrance tickets & safari jeeps (quoted transparently)',
  'Personal expenses & lunches',
];

/**
 * 36 Handcrafted Sri Lanka Tour Packages (6 per category).
 * Carefully structured so EVERY SINGLE ONE of the 36 Sri Lanka destinations
 * is explicitly linked as a stop in at least 3 geographically relevant packages.
 */
export const CURATED_TOUR_PACKAGES: readonly SeedPackage[] = [
  // =========================================================================
  // 1. CULTURAL & HERITAGE (6 Packages)
  // =========================================================================
  {
    title: 'Classic Sri Lanka Tour',
    slug: 'grand-ceylon-heritage-highlands',
    category: 'cultural',
    durationDays: 8,
    durationNights: 7,
    startingPrice: 940,
    originalPrice: 1120,
    summary:
      'Our signature island circuit blending UNESCO ancient cities, scenic tea trails, and southern coastal charm.',
    description:
      'Designed for first-time visitors seeking the complete essence of Sri Lanka without rushed drives. Climb Sigiriya at dawn, experience sacred Kandy rituals, wind through Ella’s misty tea valleys, and unwind along Galle’s colonial ramparts.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-heritage.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'sigiriya', dayNumber: 1, stopOrder: 1, notes: 'UNESCO Lion Rock sunrise & royal water gardens' },
      { destinationSlug: 'kandy', dayNumber: 3, stopOrder: 2, notes: 'Sacred Tooth Relic Temple & Peradeniya Gardens' },
      { destinationSlug: 'ella', dayNumber: 5, stopOrder: 3, notes: 'Scenic highland train ride & Nine Arches Bridge' },
      { destinationSlug: 'galle', dayNumber: 7, stopOrder: 4, notes: 'Dutch Fort sunset & southern coast relaxation' },
    ],
  },
  {
    title: 'Ancient Cities & Kandy Tour',
    slug: 'ancient-kingdoms-sacred-temples',
    category: 'cultural',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 640,
    originalPrice: 760,
    summary:
      'Walk through 2,500 years of Sri Lankan royal architecture from Anuradhapura stupas to Polonnaruwa and Dambulla.',
    description:
      'An immersive cultural circuit for history lovers exploring Sri Lanka’s UNESCO ancient capitals, gilded cave sanctuaries, and sacred Kandy rituals with expert local storytelling.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-cultural.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'anuradhapura', dayNumber: 1, stopOrder: 1, notes: 'Sacred Bodhi tree & monumental stupas' },
      { destinationSlug: 'polonnaruwa', dayNumber: 3, stopOrder: 2, notes: 'Gal Vihara carvings & royal quadrangle' },
      { destinationSlug: 'dambulla', dayNumber: 4, stopOrder: 3, notes: 'Five painted royal cave temples' },
      { destinationSlug: 'kandy', dayNumber: 5, stopOrder: 4, notes: 'Temple of the Sacred Tooth Relic' },
    ],
  },
  {
    title: 'Jaffna & East Coast Tour',
    slug: 'northern-heritage-east-coast',
    category: 'cultural',
    durationDays: 9,
    durationNights: 8,
    startingPrice: 1020,
    originalPrice: 1190,
    summary:
      'Discover vibrant Jaffna peninsula traditions, ancient Anuradhapura ruins, and turquoise Trincomalee bays.',
    description:
      'Venture beyond the standard southern route to experience northern Tamil temples, Dutch coastal fortresses, ancient monasteries, and serene summer beaches along Sri Lanka’s northeast.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-cultural.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'anuradhapura', dayNumber: 1, stopOrder: 1, notes: 'Ancient northern capital & Mihintale' },
      { destinationSlug: 'jaffna', dayNumber: 3, stopOrder: 2, notes: 'Nallur Kovil, Jaffna Fort & northern flavors' },
      { destinationSlug: 'trincomalee', dayNumber: 6, stopOrder: 3, notes: 'Nilaveli beach & Pigeon Island reefs' },
      { destinationSlug: 'polonnaruwa', dayNumber: 8, stopOrder: 4, notes: 'Medieval stone capital en route south' },
    ],
  },
  {
    title: 'Sigiriya & Elephant Safari',
    slug: 'cultural-triangle-elephant-sanctuary',
    category: 'cultural',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 590,
    originalPrice: 710,
    summary:
      'Pair Sigiriya Lion Rock and Dambulla’s golden caves with Minneriya’s wild elephant gathering and Kandalama.',
    description:
      'A tightly paced 5-day cultural and nature highlight loop centered in Sri Lanka’s historic heartland, minimizing long road transfers while maximizing UNESCO heritage and wildlife.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-sigiriya.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'dambulla', dayNumber: 1, stopOrder: 1, notes: 'Golden Cave Temple & dry-zone vista' },
      { destinationSlug: 'kandalama', dayNumber: 2, stopOrder: 2, notes: 'Lakeside eco-sanctuary & forest trails' },
      { destinationSlug: 'sigiriya', dayNumber: 3, stopOrder: 3, notes: 'Sunrise fortress climb & village lunch' },
      { destinationSlug: 'minneriya', dayNumber: 4, stopOrder: 4, notes: 'Afternoon 4×4 elephant gathering safari' },
    ],
  },
  {
    title: 'Wilpattu & Jaffna Tour',
    slug: 'jaffna-peninsula-wilpattu-discovery',
    category: 'cultural',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 870,
    originalPrice: 1020,
    summary:
      'Journey north from Negombo Lagoon through Wilpattu leopard country and Anuradhapura to historic Jaffna.',
    description:
      'An off-the-beaten-path northern expedition combining untouched northwest wilderness, sacred ancient monasteries, and the distinctive coastal heritage of the Jaffna peninsula.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-kandy.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'negombo-lagoon', dayNumber: 1, stopOrder: 1, notes: 'Airport arrival & sunset lagoon cruise' },
      { destinationSlug: 'wilpattu', dayNumber: 2, stopOrder: 2, notes: 'Quiet villu-lake leopard safari' },
      { destinationSlug: 'anuradhapura', dayNumber: 4, stopOrder: 3, notes: 'Sacred white dagobas & Mihintale' },
      { destinationSlug: 'jaffna', dayNumber: 5, stopOrder: 4, notes: 'Nallur Kovil, Casuarina Beach & fort' },
    ],
  },
  {
    title: 'Kandy, Dambulla & Spice Hills',
    slug: 'royal-kandy-spice-hills-caves',
    category: 'cultural',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 540,
    originalPrice: 650,
    summary:
      'Trace the ancient royal road from Dambulla’s cave frescoes through Matale’s spice foothills to Kandy and Jaffna.',
    description:
      'Perfect for travelers seeking rich living traditions, botanical heritage, and authentic Sri Lankan cuisine across the central foothills and royal capitals.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-cultural.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'dambulla', dayNumber: 1, stopOrder: 1, notes: 'Five painted royal caves & stupa' },
      { destinationSlug: 'matale', dayNumber: 2, stopOrder: 2, notes: 'Aluvihare rock temple & ethical spice walk' },
      { destinationSlug: 'kandy', dayNumber: 3, stopOrder: 3, notes: 'Sacred Tooth Temple & cultural show' },
      { destinationSlug: 'jaffna', dayNumber: 4, stopOrder: 4, notes: 'Northern peninsula heritage extension' },
    ],
  },

  // =========================================================================
  // 2. HILL COUNTRY (6 Packages)
  // =========================================================================
  {
    title: 'Kandy, Ella & Tea Country',
    slug: 'misty-tea-trails-wellness',
    category: 'hill-country',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 610,
    originalPrice: 740,
    summary:
      'Cool mountain air, boutique tea planter bungalows, cascading waterfalls, and authentic highland serenity.',
    description:
      'Escape the tropical heat into Sri Lanka’s emerald central highlands. Sip single-origin Ceylon tea at historic estates, hike Little Adam’s Peak, and enjoy unhurried mountain panoramas.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-hills.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'kandy', dayNumber: 1, stopOrder: 1, notes: 'Royal city heritage & botanical stroll' },
      { destinationSlug: 'nuwara-eliya', dayNumber: 2, stopOrder: 2, notes: 'Working tea estates & Gregory Lake' },
      { destinationSlug: 'horton-plains', dayNumber: 3, stopOrder: 3, notes: 'World’s End dawn plateau walk' },
      { destinationSlug: 'ella', dayNumber: 4, stopOrder: 4, notes: 'Nine Arches Bridge & highland viewpoints' },
    ],
  },
  {
    title: 'Hill Country Hiking Tour',
    slug: 'highland-peaks-cloud-forest',
    category: 'hill-country',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 690,
    originalPrice: 820,
    summary:
      'Summit Horton Plains, trek Knuckles cloud ridges, and savor sunrise views from Haputale and Hatton.',
    description:
      'Tailored for nature lovers and active travelers eager to breathe crisp mountain air across Sri Lanka’s most dramatic tea ridges, waterfalls, and UNESCO montane forests.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-hills.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'knuckles', dayNumber: 1, stopOrder: 1, notes: 'Riverston ridge & cloud-forest trails' },
      { destinationSlug: 'hatton', dayNumber: 3, stopOrder: 2, notes: 'Tea valleys & Adam’s Peak foothills' },
      { destinationSlug: 'horton-plains', dayNumber: 4, stopOrder: 3, notes: 'World’s End escarpment dawn walk' },
      { destinationSlug: 'haputale', dayNumber: 5, stopOrder: 4, notes: 'Lipton’s Seat sunrise panorama' },
    ],
  },
  {
    title: 'Ella Train & Yala Safari',
    slug: 'ella-scenic-train-southern-safari',
    category: 'hill-country',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 730,
    originalPrice: 870,
    summary:
      'Ride the iconic blue train to Haputale and Ella before descending into Yala leopard country and Tangalle.',
    description:
      'One of Sri Lanka’s most rewarding geographic transitions: wake among misty highland tea estates, ride the legendary mountain railway while your chauffeur carries your bags, and end by the wild southern ocean.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-ella.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'haputale', dayNumber: 1, stopOrder: 1, notes: 'Lipton’s Seat & Dambatenne Tea Factory' },
      { destinationSlug: 'ella', dayNumber: 2, stopOrder: 2, notes: 'Nine Arches Bridge & Little Adam’s Peak' },
      { destinationSlug: 'yala', dayNumber: 4, stopOrder: 3, notes: 'Private dawn leopard 4×4 jeep safari' },
      { destinationSlug: 'tangalle', dayNumber: 5, stopOrder: 4, notes: 'Secluded southern beach cove unwind' },
    ],
  },
  {
    title: 'Knuckles & Nuwara Eliya Tour',
    slug: 'knuckles-wilderness-matale-foothills',
    category: 'hill-country',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 620,
    originalPrice: 740,
    summary:
      'Explore UNESCO Knuckles peaks, Matale’s aromatic spice hills, and Nuwara Eliya’s cool colonial tea estates.',
    description:
      'An invigorating mountain retreat connecting Sri Lanka’s dramatic northern massif with serene spice valleys and classic high-country tea plantations.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-hills.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'matale', dayNumber: 1, stopOrder: 1, notes: 'Sembuwatta Lake & spice foothills' },
      { destinationSlug: 'knuckles', dayNumber: 2, stopOrder: 2, notes: 'Mini World’s End & terraced village hike' },
      { destinationSlug: 'nuwara-eliya', dayNumber: 4, stopOrder: 3, notes: 'Colonial bungalows & tea tasting' },
    ],
  },
  {
    title: 'Adam’s Peak & Tea Hills',
    slug: 'adams-peak-sunrise-tea-bungalows',
    category: 'hill-country',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 760,
    originalPrice: 890,
    summary:
      'Climb sacred Adam’s Peak from Hatton, unwind at Castlereagh tea bungalows, and hike Horton Plains.',
    description:
      'A bucket-list highland itinerary balancing the unforgettable dawn ascent of Sri Pada with fireside luxury beside Castlereagh Reservoir and misty cloud-forest walks.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-hills.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'hatton', dayNumber: 1, stopOrder: 1, notes: 'St. Clair’s Falls & Sri Pada dawn climb' },
      { destinationSlug: 'castlereagh', dayNumber: 3, stopOrder: 2, notes: 'Heritage tea planter bungalow recovery' },
      { destinationSlug: 'horton-plains', dayNumber: 4, stopOrder: 3, notes: 'Baker’s Falls & World’s End cliff' },
    ],
  },
  {
    title: 'Tea Estates & Waterfalls Tour',
    slug: 'ceylon-tea-estates-waterfall-circuit',
    category: 'hill-country',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 810,
    originalPrice: 950,
    summary:
      'The ultimate hill-country grand loop across Knuckles, Nuwara Eliya, Hatton, and Haputale’s tea ridges.',
    description:
      'Designed for tea connoisseurs and landscape photographers wanting unhurried time across Sri Lanka’s four most scenic highland regions.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-ella.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'knuckles', dayNumber: 1, stopOrder: 1, notes: 'Cloud-swept peaks & Sera Ella Falls' },
      { destinationSlug: 'nuwara-eliya', dayNumber: 3, stopOrder: 2, notes: 'Pedro Tea Factory & Hakgala Gardens' },
      { destinationSlug: 'hatton', dayNumber: 5, stopOrder: 3, notes: 'Devon Falls & lakeside tea slopes' },
      { destinationSlug: 'haputale', dayNumber: 6, stopOrder: 4, notes: 'Adisham Hall & Diyaluma Falls' },
    ],
  },

  // =========================================================================
  // 3. WILDLIFE & SAFARI (6 Packages)
  // =========================================================================
  {
    title: 'Yala Safari & South Beaches',
    slug: 'wild-south-coastal-retreat',
    category: 'wildlife',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 720,
    originalPrice: 860,
    summary:
      'Private dawn jeep safaris in Yala and Udawalawe followed by relaxed oceanfront days in Galle and Bentota.',
    description:
      'Pair Sri Lanka’s premier leopard and elephant wilderness with sun-drenched southern bays. Ideal for wildlife photographers, families, and couples seeking effortless coastal drives.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-wildlife.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'udawalawe', dayNumber: 1, stopOrder: 1, notes: 'Wild elephant herds & transit home' },
      { destinationSlug: 'yala', dayNumber: 2, stopOrder: 2, notes: 'Check into wilderness lodge & dawn leopard safari' },
      { destinationSlug: 'galle', dayNumber: 4, stopOrder: 3, notes: 'Colonial fort exploration & southern beaches' },
      { destinationSlug: 'bentota', dayNumber: 5, stopOrder: 4, notes: 'Madu River mangrove cruise & golden beach unwind' },
    ],
  },
  {
    title: 'Sri Lanka Wildlife & Safari Tour',
    slug: 'leopards-elephants-rainforest',
    category: 'wildlife',
    durationDays: 8,
    durationNights: 7,
    startingPrice: 980,
    originalPrice: 1150,
    summary:
      'Track leopards in Wilpattu, witness Minneriya elephants, and walk ancient UNESCO Sinharaja rainforest.',
    description:
      'Sri Lanka’s ultimate biodiversity expedition connecting northwest villu lakes, dry-zone elephant gatherings, savannah herds in Udawalawe, and emerald lowland rainforests.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-wildlife.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'wilpattu', dayNumber: 1, stopOrder: 1, notes: 'Uncrowded leopard & villu lake safari' },
      { destinationSlug: 'minneriya', dayNumber: 3, stopOrder: 2, notes: 'Great Asian elephant gathering' },
      { destinationSlug: 'udawalawe', dayNumber: 5, stopOrder: 3, notes: 'Savannah elephant herds & reservoir' },
      { destinationSlug: 'sinharaja', dayNumber: 7, stopOrder: 4, notes: 'Guided endemic bird & rainforest trek' },
    ],
  },
  {
    title: 'Leopards, Elephants & Whales',
    slug: 'big-five-ceylon-safari-expedition',
    category: 'wildlife',
    durationDays: 9,
    durationNights: 8,
    startingPrice: 1190,
    originalPrice: 1380,
    summary:
      'Spot Sri Lanka’s iconic Big Five: leopards in Yala, elephants in Minneriya, birds in Kumana, and whales in Mirissa.',
    description:
      'A dream itinerary for wildlife enthusiasts combining Sri Lanka’s richest national parks with ethical blue-whale watching off the southern coast.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-yala.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'minneriya', dayNumber: 1, stopOrder: 1, notes: 'Dry-season elephant gathering safari' },
      { destinationSlug: 'kumana', dayNumber: 3, stopOrder: 2, notes: 'Mangrove bird lagoons & quiet jeep tracks' },
      { destinationSlug: 'yala', dayNumber: 5, stopOrder: 3, notes: 'Dawn leopard & sloth bear tracking' },
      { destinationSlug: 'mirissa', dayNumber: 7, stopOrder: 4, notes: 'Ethical blue-whale & dolphin cruise' },
    ],
  },
  {
    title: 'Rainforest & Elephant Safari',
    slug: 'sinharaja-rainforest-savannah-elephants',
    category: 'wildlife',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 640,
    originalPrice: 760,
    summary:
      'Combine UNESCO Sinharaja’s endemic rainforest canopy with Udawalawe’s elephant plains and Koggala Lake.',
    description:
      'A nature-first southern loop showcasing Sri Lanka’s extraordinary ecological contrast — from misty primary rainforests to open elephant savannahs and tranquil coastal lakes.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-wildlife.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'sinharaja', dayNumber: 1, stopOrder: 1, notes: 'Naturalist canopy walk & Kekuna Falls' },
      { destinationSlug: 'udawalawe', dayNumber: 3, stopOrder: 2, notes: 'Guaranteed family elephant safari' },
      { destinationSlug: 'koggala', dayNumber: 4, stopOrder: 3, notes: 'Lakeside birding & quiet south beach' },
    ],
  },
  {
    title: 'Wilpattu Safari & Dolphins',
    slug: 'wilpattu-kalpitiya-wild-northwest',
    category: 'wildlife',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 790,
    originalPrice: 930,
    summary:
      'Track elusive leopards around Wilpattu’s natural lakes before sailing alongside Kalpitiya’s wild dolphin pods.',
    description:
      'Escape the crowds in Sri Lanka’s wild northwest corner — pairing private jeep safaris in the island’s largest national park with marine wildlife and reef snorkeling.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-wildlife.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'negombo-lagoon', dayNumber: 1, stopOrder: 1, notes: 'Muthurajawela marsh birding arrival' },
      { destinationSlug: 'wilpattu', dayNumber: 2, stopOrder: 2, notes: 'Two private jeep drives through villu lakes' },
      { destinationSlug: 'kalpitiya', dayNumber: 4, stopOrder: 3, notes: 'Spinner-dolphin cruise & Bar Reef snorkel' },
    ],
  },
  {
    title: 'Kumana Birds & Rainforest Tour',
    slug: 'eastern-wilderness-kumana-sinharaja',
    category: 'wildlife',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 860,
    originalPrice: 990,
    summary:
      'Birdwatchers’ and photographers’ dream linking Kumana’s coastal wetlands, Arugam Bay lagoons, and Sinharaja.',
    description:
      'Travel from Sri Lanka’s serene southeastern mangrove sanctuaries through Arugam Bay’s elephant-lined lagoons into the lush rainforest interior of Sinharaja.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-yala.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'arugam-bay', dayNumber: 1, stopOrder: 1, notes: 'Pottuvil Lagoon elephant catamaran' },
      { destinationSlug: 'kumana', dayNumber: 3, stopOrder: 2, notes: 'Kumana Villu nesting bird sanctuary' },
      { destinationSlug: 'sinharaja', dayNumber: 5, stopOrder: 3, notes: 'Endemic rainforest birdwatching trek' },
    ],
  },

  // =========================================================================
  // 4. BEACHES & COAST (6 Packages)
  // =========================================================================
  {
    title: 'East Coast Beach & Surf Tour',
    slug: 'east-coast-summer-sun-surf',
    category: 'beaches',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 790,
    originalPrice: 920,
    summary:
      'Follow the summer sunshine across Trincomalee coral bays, Pasikudah lagoons, Arugam Bay surf, and Kumana.',
    description:
      'Designed specifically for May-to-September travelers seeking glassy east-coast turquoise waters, world-class surf breaks, and quiet coastal wildlife sanctuaries.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-beaches.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'trincomalee', dayNumber: 1, stopOrder: 1, notes: 'Nilaveli beach & Pigeon Island snorkeling' },
      { destinationSlug: 'pasikudah', dayNumber: 3, stopOrder: 2, notes: 'Shallow reef-protected turquoise lagoon' },
      { destinationSlug: 'arugam-bay', dayNumber: 5, stopOrder: 3, notes: 'Surf coves & Pottuvil lagoon safari' },
      { destinationSlug: 'kumana', dayNumber: 6, stopOrder: 4, notes: 'Quiet mangrove bird & wildlife sanctuary' },
    ],
  },
  {
    title: 'South Coast & Whale Watching',
    slug: 'golden-south-coast-whales',
    category: 'beaches',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 560,
    originalPrice: 670,
    summary:
      'Colonial Galle ramparts, Mirissa blue-whale cruises, and golden sunset beaches from Bentota to Thalpe.',
    description:
      'A relaxed southern coastal getaway ideal for couples and families wanting warm ocean swims, heritage walks, and effortless expressway transfers from Colombo.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-family.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'bentota', dayNumber: 1, stopOrder: 1, notes: 'Golden shoreline & Madu River mangroves' },
      { destinationSlug: 'galle', dayNumber: 2, stopOrder: 2, notes: 'UNESCO Dutch Fort & lighthouse sunset' },
      { destinationSlug: 'thalpe', dayNumber: 3, stopOrder: 3, notes: 'Coral reef pools & boutique beach sands' },
      { destinationSlug: 'mirissa', dayNumber: 4, stopOrder: 4, notes: 'Coconut Tree Hill & blue-whale cruise' },
    ],
  },
  {
    title: 'Polonnaruwa & East Beaches',
    slug: 'east-coast-lagoons-polonnaruwa',
    category: 'beaches',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 710,
    originalPrice: 840,
    summary:
      'Blend medieval Polonnaruwa heritage with calm turquoise swimming in Pasikudah and Trincomalee.',
    description:
      'The ultimate summer family and couples holiday combining easy morning cultural explorations with lazy afternoons floating in reef-sheltered eastern bays.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-galle.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'polonnaruwa', dayNumber: 1, stopOrder: 1, notes: 'Ancient stone kingdom cycling tour' },
      { destinationSlug: 'pasikudah', dayNumber: 2, stopOrder: 2, notes: 'Shallow turquoise bay & sunset catamaran' },
      { destinationSlug: 'trincomalee', dayNumber: 4, stopOrder: 3, notes: 'Koneswaram cliff temple & Marble Beach' },
    ],
  },
  {
    title: 'Southern Beaches & Surf Tour',
    slug: 'southern-surf-bays-boutique-coast',
    category: 'beaches',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 680,
    originalPrice: 810,
    summary:
      'Hop effortlessly between Weligama’s mellow surf bay, Mirissa’s palm headlands, and Tangalle’s secret coves.',
    description:
      'Sun-drenched southern living at its finest — morning surf lessons, reef snorkeling, cliffside sunset cocktails, and coastal drives with your private chauffeur.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-beaches.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'weligama', dayNumber: 1, stopOrder: 1, notes: 'Mellow surf bay & Taprobane Island view' },
      { destinationSlug: 'mirissa', dayNumber: 3, stopOrder: 2, notes: 'Secret Beach & Coconut Tree Hill sunset' },
      { destinationSlug: 'tangalle', dayNumber: 5, stopOrder: 3, notes: 'Silent Beach & Rekawa turtle coast' },
    ],
  },
  {
    title: 'Arugam Bay & Pasikudah Escape',
    slug: 'arugam-bay-pasikudah-endless-summer',
    category: 'beaches',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 740,
    originalPrice: 880,
    summary:
      'Pair Arugam Bay’s world-famous surf breaks with Pasikudah’s mirror-calm turquoise lagoon.',
    description:
      'Built for ocean lovers visiting between May and September: ride iconic eastern point breaks, explore tranquil mangrove lagoons, and unwind on powdery pale sands.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-family.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'pasikudah', dayNumber: 1, stopOrder: 1, notes: 'Calm reef lagoon & Kalkudah shoreline' },
      { destinationSlug: 'arugam-bay', dayNumber: 4, stopOrder: 2, notes: 'Main Point surf & Elephant Rock sunset' },
    ],
  },
  {
    title: 'Bentota & Southwest Coast',
    slug: 'southwest-palms-bawa-gardens-coast',
    category: 'beaches',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 630,
    originalPrice: 750,
    summary:
      'Discover Geoffrey Bawa’s coastal architecture across Waskaduwa, Bentota’s Lunuganga, and Ahungalla.',
    description:
      'A stylish design-and-beach getaway tracing Sri Lanka’s tropical modernist heritage along the golden southwest coastline.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-galle.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'waskaduwa', dayNumber: 1, stopOrder: 1, notes: 'Richmond Castle & quiet sunset sands' },
      { destinationSlug: 'bentota', dayNumber: 2, stopOrder: 2, notes: 'Lunuganga Estate & Brief Garden tour' },
      { destinationSlug: 'ahungalla', dayNumber: 4, stopOrder: 3, notes: 'Bawa beachfront estate & turtle coast' },
    ],
  },

  // =========================================================================
  // 5. AYURVEDA & WELLNESS (6 Packages)
  // =========================================================================
  {
    title: 'Sri Lanka Ayurveda Retreat',
    slug: 'authentic-ceylon-ayurveda-retreat',
    category: 'wellness',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 1090,
    originalPrice: 1280,
    summary:
      'Restore body and mind with doctor-led Ayurveda along Beruwala, Koggala Lake, and Ahungalla’s serene coast.',
    description:
      'An unhurried wellness journey combining Sri Lanka’s finest beachfront Ayurveda sanctuaries, lakeside meditation, and gentle cultural excursions without rushed schedules.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-hills.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'waskaduwa', dayNumber: 1, stopOrder: 1, notes: 'Gentle coastal arrival & sunset unwind' },
      { destinationSlug: 'beruwala', dayNumber: 2, stopOrder: 2, notes: 'Physician-led Ayurveda & ocean yoga' },
      { destinationSlug: 'ahungalla', dayNumber: 4, stopOrder: 3, notes: 'Bawa architecture & coastal healing' },
      { destinationSlug: 'koggala', dayNumber: 6, stopOrder: 4, notes: 'Lakeside meditation & cinnamon islands' },
    ],
  },
  {
    title: 'Kandalama & Kandy Wellness',
    slug: 'forest-silence-spice-wellness',
    category: 'wellness',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 740,
    originalPrice: 880,
    summary:
      'Reconnect with nature across Kandalama jungle sanctuaries, Matale’s aromatic herbal hills, and sacred Kandy.',
    description:
      'Escape urban noise into Sri Lanka’s tranquil forest lakes and botanical foothills. Designed for slow mornings, herbal spa therapies, and authentic organic Ceylon cuisine.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-heritage.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'kandalama', dayNumber: 1, stopOrder: 1, notes: 'Forest sanctuary & dawn lake birdwatching' },
      { destinationSlug: 'matale', dayNumber: 3, stopOrder: 2, notes: 'Organic spice hills & rock temple serenity' },
      { destinationSlug: 'kandy', dayNumber: 4, stopOrder: 3, notes: 'Botanical gardens & highland relaxation' },
    ],
  },
  {
    title: 'Beachfront Ayurveda & Yoga',
    slug: 'oceanfront-panchakarma-yoga-renewal',
    category: 'wellness',
    durationDays: 8,
    durationNights: 7,
    startingPrice: 1240,
    originalPrice: 1450,
    summary:
      'Deep holistic rejuvenation uniting Beruwala’s Ayurveda physicians with Waskaduwa’s tranquil palm coast.',
    description:
      'Designed for solo travelers and couples seeking genuine stress relief, dosha-balanced dining, sunrise ocean yoga, and restorative herbal therapies.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-beaches.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'waskaduwa', dayNumber: 1, stopOrder: 1, notes: 'Digital detox & gentle herbal arrival' },
      { destinationSlug: 'beruwala', dayNumber: 3, stopOrder: 2, notes: '5-day guided Panchakarma & yoga program' },
    ],
  },
  {
    title: 'Koggala Lake Wellness Stay',
    slug: 'lakeside-serenity-cinnamon-healing',
    category: 'wellness',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 890,
    originalPrice: 1040,
    summary:
      'Slow-paced wellness across Ahungalla’s coastal estates, Koggala’s lotus lake, and Thalpe’s quiet reefs.',
    description:
      'Trade sightseeing rush for restorative silence: morning meditation overlooking Koggala Lake, authentic herbal steam rituals, and barefoot sunset strolls.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-hills.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'ahungalla', dayNumber: 1, stopOrder: 1, notes: 'Thalassotherapy & oceanfront infinity pools' },
      { destinationSlug: 'koggala', dayNumber: 3, stopOrder: 2, notes: 'Madol Duwa cinnamon island & lake yoga' },
      { destinationSlug: 'thalpe', dayNumber: 5, stopOrder: 3, notes: 'Quiet reef-pool beach sanctuary' },
    ],
  },
  {
    title: 'Nature & Ayurveda Escape',
    slug: 'kandalama-eco-luxury-ayurveda',
    category: 'wellness',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 920,
    originalPrice: 1090,
    summary:
      'Pair jungle-wrapped forest spa suites in Kandalama with Beruwala’s oceanfront Ayurveda sanctuaries.',
    description:
      'Experience both sides of Sri Lankan holistic healing — dry-zone forest tranquility beside mirror-still lakes followed by sea-breeze herbal renewal.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-heritage.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'kandalama', dayNumber: 1, stopOrder: 1, notes: 'Forest herbal spa & Kaludiya Pokuna walk' },
      { destinationSlug: 'beruwala', dayNumber: 4, stopOrder: 2, notes: 'Coastal Ayurveda physician consultation' },
    ],
  },
  {
    title: 'Hill Country Wellness Break',
    slug: 'botanical-foothills-tea-detox',
    category: 'wellness',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 680,
    originalPrice: 800,
    summary:
      'Breathe fresh mountain air across Matale’s medicinal herb valleys and Castlereagh’s quiet lakeside bungalows.',
    description:
      'A refreshing highland wellness circuit focusing on organic tea-country cuisine, guided forest bathing, and serene lakeside reading afternoons.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-hills.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'matale', dayNumber: 1, stopOrder: 1, notes: 'Ethical herbal garden & mountain air' },
      { destinationSlug: 'castlereagh', dayNumber: 3, stopOrder: 2, notes: 'Lakeside tea bungalow & slow mornings' },
    ],
  },

  // =========================================================================
  // 6. HONEYMOON & LUXURY (6 Packages)
  // =========================================================================
  {
    title: 'Sri Lanka Honeymoon Escape',
    slug: 'romantic-ceylon-private-villas',
    category: 'honeymoon',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 1180,
    originalPrice: 1390,
    summary:
      'Candlelit tea-estate dinners, scenic mountain journeys, and secluded beachfront pool villas in Tangalle.',
    description:
      'Crafted exclusively for honeymooners and couples celebrating special milestones. Unhurried pacing, private chauffeured transfers, and Sri Lanka’s most intimate boutique hideaways.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-honeymoon.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'sigiriya', dayNumber: 1, stopOrder: 1, notes: 'Secluded jungle retreat & sunrise rock views' },
      { destinationSlug: 'castlereagh', dayNumber: 3, stopOrder: 2, notes: 'Heritage tea planter bungalow stay' },
      { destinationSlug: 'tangalle', dayNumber: 5, stopOrder: 3, notes: 'Private coastal pool villa & sunset dinner' },
    ],
  },
  {
    title: 'Luxury Beach Villas & Lagoons',
    slug: 'ultra-luxury-villas-lagoons',
    category: 'honeymoon',
    durationDays: 8,
    durationNights: 7,
    startingPrice: 1450,
    originalPrice: 1690,
    summary:
      'Private cliffside pools in Weligama, Thalpe’s millionaires’ mile, Negombo lagoons, and Kalpitiya sandbars.',
    description:
      'Our flagship bespoke luxury itinerary for honeymooners and anniversary travelers seeking Sri Lanka’s most exclusive private-beach villas, sunset yacht sails, and zero-rush elegance.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-honeymoon.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'negombo-lagoon', dayNumber: 1, stopOrder: 1, notes: 'Private sunset lagoon pavilion arrival' },
      { destinationSlug: 'kalpitiya', dayNumber: 2, stopOrder: 2, notes: 'Barefoot sandbars & spinner dolphins' },
      { destinationSlug: 'thalpe', dayNumber: 5, stopOrder: 3, notes: 'Beachfront pool villa & Galle Fort dining' },
      { destinationSlug: 'weligama', dayNumber: 7, stopOrder: 4, notes: 'Cliffside infinity pool & sunset catamaran' },
    ],
  },
  {
    title: 'South Coast Luxury Honeymoon',
    slug: 'southern-cape-luxury-catamaran',
    category: 'honeymoon',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 1320,
    originalPrice: 1540,
    summary:
      'Sunset champagne sails off Weligama, private reef pools in Thalpe, and secluded Tangalle cliff suites.',
    description:
      'Pure southern-coast romance uniting Sri Lanka’s three most coveted boutique villa enclaves with private chef dinners and golden Indian Ocean sunsets.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/dest-galle.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'thalpe', dayNumber: 1, stopOrder: 1, notes: 'Private beach villa & Galle evening stroll' },
      { destinationSlug: 'weligama', dayNumber: 3, stopOrder: 2, notes: 'Cape headland infinity pool & yacht sail' },
      { destinationSlug: 'tangalle', dayNumber: 5, stopOrder: 3, notes: 'Silent Beach candlelit starlight dinner' },
    ],
  },
  {
    title: 'Negombo & Kalpitiya Getaway',
    slug: 'barefoot-sandbars-lagoon-romance',
    category: 'honeymoon',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 990,
    originalPrice: 1160,
    summary:
      'Begin with a romantic Negombo Lagoon pavilion before escaping to Kalpitiya’s desert-island sandbars.',
    description:
      'Effortless barefoot luxury with minimal driving — ideal for short luxury escapes featuring private sandbank picnics, turquoise lagoons, and wild dolphin encounters.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/theme-beaches.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'negombo-lagoon', dayNumber: 1, stopOrder: 1, notes: 'Sunset lagoon sail & seafood dinner' },
      { destinationSlug: 'kalpitiya', dayNumber: 2, stopOrder: 2, notes: 'Private eco-luxury chalet & sandbank picnic' },
    ],
  },
  {
    title: 'Tea Hills & Ocean Luxury',
    slug: 'highland-tea-bungalows-cliffside-ocean',
    category: 'honeymoon',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 1380,
    originalPrice: 1590,
    summary:
      'Butler-serviced tea bungalows at Castlereagh paired with dramatic oceanfront cliff villas in Weligama.',
    description:
      'A classic "hills-to-ocean" luxury honeymoon pairing fireside colonial elegance in Sri Lanka’s golden tea valley with sweeping Indian Ocean cliffside suites.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-honeymoon.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'castlereagh', dayNumber: 1, stopOrder: 1, notes: 'Private butler, high tea & lake kayaking' },
      { destinationSlug: 'ella', dayNumber: 3, stopOrder: 2, notes: 'Boutique ridge hideaway & Nine Arches' },
      { destinationSlug: 'weligama', dayNumber: 5, stopOrder: 3, notes: 'Cliffside pool suite & sunset cocktails' },
    ],
  },
  {
    title: 'Boutique Heritage & Beach Stay',
    slug: 'intimate-ceylon-heritage-private-coast',
    category: 'honeymoon',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 1120,
    originalPrice: 1310,
    summary:
      'Private boutique stays across Kandalama’s tranquil forest, Galle’s cobblestone fort, and Bentota sands.',
    description:
      'A curated romantic blend of serene jungle luxury, colonial evening charm, and private palm-lined beachfront relaxation.',
    inclusions: STANDARD_INCLUSIONS,
    exclusions: STANDARD_EXCLUSIONS,
    coverImageUrl: '/images/pkg-heritage.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'kandalama', dayNumber: 1, stopOrder: 1, notes: 'Forest-canopy luxury suite & lake sunset' },
      { destinationSlug: 'galle', dayNumber: 3, stopOrder: 2, notes: 'Boutique fort mansion & candlelit dining' },
      { destinationSlug: 'bentota', dayNumber: 5, stopOrder: 3, notes: 'Private river cruise & sunset beach villa' },
    ],
  },
];
