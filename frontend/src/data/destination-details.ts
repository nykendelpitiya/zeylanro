import type { ImageAsset } from '@/types';
import type { DestinationImageSlug } from './destination-images';

export interface NearbyPlaceItem {
  readonly name: string;
  readonly tag: string;
  readonly distance: string;
  readonly description: string;
  readonly image: ImageAsset;
}

export interface DestinationDetailMeta {
  readonly coordsLabel: string;
  readonly nearbyPlaces: readonly [NearbyPlaceItem, NearbyPlaceItem, NearbyPlaceItem];
}

/**
 * Curated GPS coordinates and exactly 3 nearby tourist attractions
 * for each of the 36 Sri Lanka destinations.
 */
export const DESTINATION_DETAIL_META: Record<DestinationImageSlug, DestinationDetailMeta> = {
  // ── 1. Cultural & Heritage (6) ────────────────────────────────────────────
  sigiriya: {
    coordsLabel: '7.9570° N, 80.7603° E',
    nearbyPlaces: [
      {
        name: 'Pidurangala Rock',
        tag: 'Sunrise Viewpoint',
        distance: '10 mins · 2 km',
        description:
          'Ancient forest monastery climb rewarding early risers with the finest panoramic view directly facing Sigiriya Lion Rock.',
        image: {
          src: '/images/destinations/nearby/sigiriya-nearby-1.webp',
          alt: 'Pidurangala Rock',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Dambulla Royal Cave Temple',
        tag: 'UNESCO Heritage',
        distance: '25 mins · 19 km',
        description:
          'Five sacred hilltop caves adorned with over 150 gilded Buddha statues and two millennia of vibrant ceiling frescoes.',
        image: {
          src: '/images/destinations/nearby/sigiriya-nearby-2.webp',
          alt: 'Dambulla Royal Cave Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Minneriya National Park',
        tag: 'Wildlife Reserve',
        distance: '30 mins · 22 km',
        description:
          'Renowned dry-zone sanctuary around an ancient reservoir famous for dramatic afternoon herds of wild Asian elephants.',
        image: {
          src: '/images/destinations/nearby/sigiriya-nearby-3.webp',
          alt: 'Minneriya National Park',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  kandy: {
    coordsLabel: '7.2906° N, 80.6337° E',
    nearbyPlaces: [
      {
        name: 'Peradeniya Royal Botanical Gardens',
        tag: 'Botanical Heritage',
        distance: '15 mins · 6 km',
        description:
          'Expansive 147-acre royal gardens along the Mahaweli River famed for its orchid house and towering avenue of royal palms.',
        image: {
          src: '/images/destinations/nearby/kandy-nearby-1.webp',
          alt: 'Peradeniya Royal Botanical Gardens',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Bahirawakanda Vihara Buddha',
        tag: 'Hilltop Panorama',
        distance: '10 mins · 2.5 km',
        description:
          'Serene hilltop temple featuring a monumental white seated Buddha with sweeping views across Kandy Lake and the surrounding hills.',
        image: {
          src: '/images/destinations/nearby/kandy-nearby-2.webp',
          alt: 'Bahirawakanda Vihara Buddha',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Udawattakele Forest Sanctuary',
        tag: 'Royal Forest',
        distance: '10 mins · 2 km',
        description:
          'Historic royal forest reserve behind the Sacred Tooth Temple offering shaded birdwatching trails and tranquil hermitage caves.',
        image: {
          src: '/images/destinations/nearby/kandy-nearby-3.webp',
          alt: 'Udawattakele Forest Sanctuary',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  polonnaruwa: {
    coordsLabel: '7.9403° N, 81.0188° E',
    nearbyPlaces: [
      {
        name: 'Gal Vihara Rock Temple',
        tag: 'Ancient Sculpture',
        distance: '10 mins · 4 km',
        description:
          'Masterpiece of 12th-century Sinhalese stonework featuring four colossal Buddha images carved into a single granite cliff face.',
        image: {
          src: '/images/destinations/nearby/polonnaruwa-nearby-1.webp',
          alt: 'Gal Vihara Rock Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Parakrama Samudra Reservoir',
        tag: 'Ancient Engineering',
        distance: '8 mins · 3 km',
        description:
          'Immense man-made "Sea of Parakrama" built in the 12th century, ideal for breezy sunset walks along its historic bund.',
        image: {
          src: '/images/destinations/nearby/polonnaruwa-nearby-2.webp',
          alt: 'Parakrama Samudra Reservoir',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Wasgamuwa National Park',
        tag: 'Wilderness Safari',
        distance: '55 mins · 42 km',
        description:
          'Quiet, uncrowded dry-zone park inhabited by large elephant herds, sloth bears, and rich riverine birdlife.',
        image: {
          src: '/images/destinations/nearby/polonnaruwa-nearby-3.webp',
          alt: 'Wasgamuwa National Park',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  anuradhapura: {
    coordsLabel: '8.3114° N, 80.4037° E',
    nearbyPlaces: [
      {
        name: 'Mihintale Sacred Peak',
        tag: 'Pilgrimage Hill',
        distance: '20 mins · 13 km',
        description:
          'Revered granite mountain cradle of Sri Lankan Buddhism, linked by ancient stone stairways and golden sunset views.',
        image: {
          src: '/images/destinations/nearby/anuradhapura-nearby-1.webp',
          alt: 'Mihintale Sacred Peak',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Isurumuniya Rock Temple',
        tag: 'Ancient Carvings',
        distance: '10 mins · 3 km',
        description:
          'Picturesque 3rd-century BCE temple beside a lotus pond celebrated for the delicate "Isurumuniya Lovers" stone relief.',
        image: {
          src: '/images/destinations/nearby/anuradhapura-nearby-2.webp',
          alt: 'Isurumuniya Rock Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Ritigala Forest Monastery',
        tag: 'Mountain Ruins',
        distance: '45 mins · 38 km',
        description:
          'Mysterious mist-shrouded ancient monastery ruins tucked deep within a protected jungle mountain reserve.',
        image: {
          src: '/images/destinations/nearby/anuradhapura-nearby-3.webp',
          alt: 'Ritigala Forest Monastery',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  dambulla: {
    coordsLabel: '7.8742° N, 80.6511° E',
    nearbyPlaces: [
      {
        name: 'Ibbankatuwa Megalithic Tombs',
        tag: 'Prehistoric Site',
        distance: '10 mins · 5 km',
        description:
          'Fascinating 2,700-year-old ancient burial complex revealing early Iron Age Sri Lankan settlements and bead craftsmanship.',
        image: {
          src: '/images/destinations/nearby/dambulla-nearby-1.webp',
          alt: 'Ibbankatuwa Megalithic Tombs',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Popham’s Arboretum',
        tag: 'Dry-Zone Forest',
        distance: '10 mins · 4 km',
        description:
          'Tranquil restored dry-zone woodland sanctuary famous for slender loris night walks and rare native butterflies.',
        image: {
          src: '/images/destinations/nearby/dambulla-nearby-2.webp',
          alt: 'Popham’s Arboretum',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kandalama Reservoir',
        tag: 'Scenic Lake',
        distance: '20 mins · 11 km',
        description:
          'Mirror-still forest-rimmed lake reflecting the distant Sigiriya ridge, perfect for serene dawn photography.',
        image: {
          src: '/images/destinations/nearby/dambulla-nearby-3.webp',
          alt: 'Kandalama Reservoir',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  jaffna: {
    coordsLabel: '9.6615° N, 80.0255° E',
    nearbyPlaces: [
      {
        name: 'Nallur Kandaswamy Kovil',
        tag: 'Sacred Temple',
        distance: '10 mins · 3 km',
        description:
          'Iconic golden-ochre Dravidian Hindu temple renowned for its towering gopuram and deeply atmospheric daily puja rituals.',
        image: {
          src: '/images/destinations/nearby/jaffna-nearby-1.webp',
          alt: 'Nallur Kandaswamy Kovil',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Casuarina Beach (Karainagar)',
        tag: 'Northern Coast',
        distance: '35 mins · 21 km',
        description:
          'Calm, crystal-clear shallow turquoise waters lined by whispering casuarina trees on the peaceful northern peninsula.',
        image: {
          src: '/images/destinations/nearby/jaffna-nearby-2.webp',
          alt: 'Casuarina Beach (Karainagar)',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Keerimalai Sacred Springs',
        tag: 'Coastal Springs',
        distance: '35 mins · 20 km',
        description:
          'Natural freshwater mineral bathing pools separated from the northern sea by a single low limestone wall.',
        image: {
          src: '/images/destinations/nearby/jaffna-nearby-3.webp',
          alt: 'Keerimalai Sacred Springs',
          width: 800,
          height: 600,
        },
      },
    ],
  },

  // ── 2. Hill Country (6) ───────────────────────────────────────────────────
  ella: {
    coordsLabel: '6.8667° N, 81.0466° E',
    nearbyPlaces: [
      {
        name: 'Nine Arches Bridge',
        tag: 'Iconic Viaduct',
        distance: '10 mins · 2.5 km',
        description:
          'Graceful colonial-era stone railway viaduct arching through dense bamboo groves and emerald highland tea fields.',
        image: {
          src: '/images/destinations/nearby/ella-nearby-1.webp',
          alt: 'Nine Arches Bridge',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Little Adam’s Peak',
        tag: 'Scenic Ridge Walk',
        distance: '12 mins · 3 km',
        description:
          'Gentle, rewarding trail through manicured tea slopes opening onto dramatic 360-degree views of Ella Gap.',
        image: {
          src: '/images/destinations/nearby/ella-nearby-2.webp',
          alt: 'Little Adam’s Peak',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Ravana Falls',
        tag: 'Mountain Waterfall',
        distance: '15 mins · 6 km',
        description:
          'Cascading 25-meter tiered waterfall tumbling down rocky gorge walls along the scenic road descending from Ella.',
        image: {
          src: '/images/destinations/nearby/ella-nearby-3.webp',
          alt: 'Ravana Falls',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  'nuwara-eliya': {
    coordsLabel: '6.9497° N, 80.7891° E',
    nearbyPlaces: [
      {
        name: 'Pedro Tea Estate & Factory',
        tag: 'Ceylon Tea Heritage',
        distance: '10 mins · 3.5 km',
        description:
          'Historic 19th-century working tea estate offering aromatic leaf-to-cup tours amidst rolling high-grown tea slopes.',
        image: {
          src: '/images/destinations/nearby/nuwara-eliya-nearby-1.webp',
          alt: 'Pedro Tea Estate & Factory',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Hakgala Botanical Garden',
        tag: 'Highland Gardens',
        distance: '20 mins · 10 km',
        description:
          'Cool montane sanctuary beneath Hakgala Rock famous for vibrant rose gardens, giant ferns, and misty cypress avenues.',
        image: {
          src: '/images/destinations/nearby/nuwara-eliya-nearby-2.webp',
          alt: 'Hakgala Botanical Garden',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Gregory Lake Promenade',
        tag: 'Lakeside Leisure',
        distance: '5 mins · 1.5 km',
        description:
          'Crisp highland lake framed by manicured lawns, Victorian-era hill bungalows, and golden afternoon mountain light.',
        image: {
          src: '/images/destinations/nearby/nuwara-eliya-nearby-3.webp',
          alt: 'Gregory Lake Promenade',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  'horton-plains': {
    coordsLabel: '6.8096° N, 80.8024° E',
    nearbyPlaces: [
      {
        name: 'World’s End Escarpment',
        tag: 'Dramatic Cliff',
        distance: 'On-Trail · 4 km',
        description:
          'Sheer 880-meter vertical drop overlooking southern tea valleys and distant coastal plains on clear early mornings.',
        image: {
          src: '/images/destinations/nearby/horton-plains-nearby-1.webp',
          alt: 'World’s End Escarpment',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Baker’s Falls',
        tag: 'Cloud-Forest Falls',
        distance: 'On-Trail · 5.5 km',
        description:
          'Wide misty waterfall framed by wild rhododendron bushes and mossy cloud-forest boulders along the loop trail.',
        image: {
          src: '/images/destinations/nearby/horton-plains-nearby-2.webp',
          alt: 'Baker’s Falls',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Ambewela Highland Farms',
        tag: 'Alpine Meadows',
        distance: '25 mins · 14 km',
        description:
          'Rolling emerald dairy pastures and wind turbines often called "Little New Zealand" in the crisp mountain air.',
        image: {
          src: '/images/destinations/nearby/horton-plains-nearby-3.webp',
          alt: 'Ambewela Highland Farms',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  haputale: {
    coordsLabel: '6.7679° N, 80.9596° E',
    nearbyPlaces: [
      {
        name: 'Lipton’s Seat Viewpoint',
        tag: 'Five-Province Vista',
        distance: '35 mins · 16 km',
        description:
          'Highland summit where Sir Thomas Lipton once surveyed his tea empire across five Sri Lankan provinces at sunrise.',
        image: {
          src: '/images/destinations/nearby/haputale-nearby-1.webp',
          alt: 'Lipton’s Seat Viewpoint',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Adisham Hall Monastery',
        tag: 'Tudor Country House',
        distance: '12 mins · 4 km',
        description:
          '1931 stone country manor turned Benedictine monastery surrounded by peaceful hillside orchards and cypress gardens.',
        image: {
          src: '/images/destinations/nearby/haputale-nearby-2.webp',
          alt: 'Adisham Hall Monastery',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Diyaluma Falls',
        tag: 'Natural Infinity Pools',
        distance: '45 mins · 24 km',
        description:
          'Sri Lanka’s second-highest waterfall featuring natural rock-carved infinity pools perched above a vast valley.',
        image: {
          src: '/images/destinations/nearby/haputale-nearby-3.webp',
          alt: 'Diyaluma Falls',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  knuckles: {
    coordsLabel: '7.4420° N, 80.7810° E',
    nearbyPlaces: [
      {
        name: 'Riverston Peak & Gap',
        tag: 'Windy Ridge',
        distance: '20 mins · 9 km',
        description:
          'Dramatic cloud-swept highland pass offering exhilarating ridge walks and sweeping views across terraced mountain valleys.',
        image: {
          src: '/images/destinations/nearby/knuckles-nearby-1.webp',
          alt: 'Riverston Peak & Gap',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Sera Ella Waterfall',
        tag: 'Hidden Cascade',
        distance: '30 mins · 14 km',
        description:
          'Picturesque twin-curtain waterfall with a natural stone cave tucked directly behind the rushing mountain waters.',
        image: {
          src: '/images/destinations/nearby/knuckles-nearby-2.webp',
          alt: 'Sera Ella Waterfall',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Pitawala Pathana Mini World’s End',
        tag: 'Grassland Cliff',
        distance: '25 mins · 11 km',
        description:
          'Unique sloping patana grassland plateau ending in a sheer 300-meter escarpment over the Knuckles valley.',
        image: {
          src: '/images/destinations/nearby/knuckles-nearby-3.webp',
          alt: 'Pitawala Pathana Mini World’s End',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  hatton: {
    coordsLabel: '6.8916° N, 80.5955° E',
    nearbyPlaces: [
      {
        name: 'Sri Pada (Adam’s Peak)',
        tag: 'Sacred Summit',
        distance: '45 mins · 22 km',
        description:
          'Revered 2,243-meter conical peak famous for illuminated night pilgrimages and an unforgettable triangular dawn shadow.',
        image: {
          src: '/images/destinations/nearby/hatton-nearby-1.webp',
          alt: 'Sri Pada (Adam’s Peak)',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'St. Clair’s Falls',
        tag: 'Tea Country Falls',
        distance: '25 mins · 14 km',
        description:
          'Graceful wide cascade framed by bright green tea bushes, fondly known as the "Little Niagara of Sri Lanka."',
        image: {
          src: '/images/destinations/nearby/hatton-nearby-2.webp',
          alt: 'St. Clair’s Falls',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Devon Falls Viewpoint',
        tag: 'Highland Cascade',
        distance: '20 mins · 11 km',
        description:
          '97-meter tiered waterfall plunging down rocky mountain ledges alongside historic highland plantation roads.',
        image: {
          src: '/images/destinations/nearby/hatton-nearby-3.webp',
          alt: 'Devon Falls Viewpoint',
          width: 800,
          height: 600,
        },
      },
    ],
  },

  // ── 3. Wildlife & Safari (6) ──────────────────────────────────────────────
  yala: {
    coordsLabel: '6.3728° N, 81.5169° E',
    nearbyPlaces: [
      {
        name: 'Sithulpawwa Rock Monastery',
        tag: 'Jungle Heritage',
        distance: '35 mins · 18 km',
        description:
          '2,200-year-old hilltop Buddhist monastery rising out of Yala’s wilderness with panoramic views over wild elephant country.',
        image: {
          src: '/images/destinations/nearby/yala-nearby-1.webp',
          alt: 'Sithulpawwa Rock Monastery',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Bundala National Park',
        tag: 'UNESCO Wetland',
        distance: '35 mins · 25 km',
        description:
          'Coastal lagoon biosphere reserve famous for greater flamingos, painted storks, and serene golden sand dunes.',
        image: {
          src: '/images/destinations/nearby/yala-nearby-2.webp',
          alt: 'Bundala National Park',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Tissa Wewa Ancient Tank',
        tag: 'Sunset Reservoir',
        distance: '20 mins · 14 km',
        description:
          'Peaceful 3rd-century BCE reservoir lined with massive rain trees where thousands of fruit bats take flight at dusk.',
        image: {
          src: '/images/destinations/nearby/yala-nearby-3.webp',
          alt: 'Tissa Wewa Ancient Tank',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  minneriya: {
    coordsLabel: '8.0156° N, 80.8442° E',
    nearbyPlaces: [
      {
        name: 'Kaudulla National Park',
        tag: 'Elephant Corridor',
        distance: '25 mins · 18 km',
        description:
          'Connected seasonal elephant corridor where herds migrate between lush grasslands and tranquil ancient tank waters.',
        image: {
          src: '/images/destinations/nearby/minneriya-nearby-1.webp',
          alt: 'Kaudulla National Park',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Hurulu Eco Park',
        tag: 'Dry-Zone Reserve',
        distance: '25 mins · 16 km',
        description:
          'Protected evergreen forest biosphere offering peaceful open-top jeep drives through wild elephant habitats.',
        image: {
          src: '/images/destinations/nearby/minneriya-nearby-2.webp',
          alt: 'Hurulu Eco Park',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Habarana Lake',
        tag: 'Tranquil Wetland',
        distance: '15 mins · 9 km',
        description:
          'Lotus-dotted rural lake perfect for quiet sunrise walks, village birdwatching, and golden evening reflections.',
        image: {
          src: '/images/destinations/nearby/minneriya-nearby-3.webp',
          alt: 'Habarana Lake',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  udawalawe: {
    coordsLabel: '6.4740° N, 80.8987° E',
    nearbyPlaces: [
      {
        name: 'Udawalawe Elephant Transit Home',
        tag: 'Wildlife Conservation',
        distance: '10 mins · 5 km',
        description:
          'Ethical government-run sanctuary rehabilitating orphaned baby elephants before releasing them back into the wild.',
        image: {
          src: '/images/destinations/nearby/udawalawe-nearby-1.webp',
          alt: 'Udawalawe Elephant Transit Home',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Sankapala Raja Maha Viharaya',
        tag: 'Historic Temple',
        distance: '25 mins · 18 km',
        description:
          'Serene hillside rock temple rich with ancient royal history overlooking peaceful southern paddy landscapes.',
        image: {
          src: '/images/destinations/nearby/udawalawe-nearby-2.webp',
          alt: 'Sankapala Raja Maha Viharaya',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Wavulpane Limestone Cave',
        tag: 'Natural Wonder',
        distance: '45 mins · 28 km',
        description:
          'Dramatic subterranean limestone cavern featuring a hidden underground waterfall and ancient stalactites.',
        image: {
          src: '/images/destinations/nearby/udawalawe-nearby-3.webp',
          alt: 'Wavulpane Limestone Cave',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  wilpattu: {
    coordsLabel: '8.4526° N, 80.0252° E',
    nearbyPlaces: [
      {
        name: 'Kudiramalai Point',
        tag: 'Red Cliff Coast',
        distance: '50 mins · 26 km',
        description:
          'Striking ochre sandstone cliffs along Wilpattu’s wild western shoreline tied to ancient royal Sri Lankan legends.',
        image: {
          src: '/images/destinations/nearby/wilpattu-nearby-1.webp',
          alt: 'Kudiramalai Point',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Tantirimale Rock Temple',
        tag: 'Quiet Heritage',
        distance: '55 mins · 38 km',
        description:
          'Tranquil ancient granite sanctuary featuring serene rock-cut reclining and seated Buddha statues far from crowds.',
        image: {
          src: '/images/destinations/nearby/wilpattu-nearby-2.webp',
          alt: 'Tantirimale Rock Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kala Wewa Reservoir',
        tag: 'Ancient Tank',
        distance: '60 mins · 48 km',
        description:
          'Grand 5th-century reservoir and neighboring Avukana Buddha statue surrounded by wild elephant habitat.',
        image: {
          src: '/images/destinations/nearby/wilpattu-nearby-3.webp',
          alt: 'Kala Wewa Reservoir',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  sinharaja: {
    coordsLabel: '6.4050° N, 80.4600° E',
    nearbyPlaces: [
      {
        name: 'Kekuna Ella Waterfall',
        tag: 'Rainforest Pool',
        distance: 'On-Trail · 3 km',
        description:
          'Crystal-clear jungle cascade nestled deep inside the emerald canopy with cool natural rock swimming pools.',
        image: {
          src: '/images/destinations/nearby/sinharaja-nearby-1.webp',
          alt: 'Kekuna Ella Waterfall',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Brahman Ella Falls',
        tag: 'Scenic Cascade',
        distance: '25 mins · 11 km',
        description:
          'Dramatic multi-tiered waterfall surrounded by tea-draped hillsides along the southern rainforest border.',
        image: {
          src: '/images/destinations/nearby/sinharaja-nearby-2.webp',
          alt: 'Brahman Ella Falls',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Deniyaya Low-Grown Tea Estates',
        tag: 'Botanical Trails',
        distance: '20 mins · 9 km',
        description:
          'Lush lowland tea plantations bordering the rainforest where misty mornings echo with endemic birdcalls.',
        image: {
          src: '/images/destinations/nearby/sinharaja-nearby-3.webp',
          alt: 'Deniyaya Low-Grown Tea Estates',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  kumana: {
    coordsLabel: '6.5718° N, 81.6695° E',
    nearbyPlaces: [
      {
        name: 'Okanda Devalaya Shrine',
        tag: 'Coastal Shrine',
        distance: '15 mins · 8 km',
        description:
          'Revered oceanfront pilgrimage shrine perched on wind-sculpted coastal rocks right at Kumana’s northern gateway.',
        image: {
          src: '/images/destinations/nearby/kumana-nearby-1.webp',
          alt: 'Okanda Devalaya Shrine',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kudumbigala Monastery',
        tag: 'Wilderness Sanctuary',
        distance: '25 mins · 14 km',
        description:
          'Ancient forest hermitage set amid towering granite boulders with panoramic views across jungle canopies.',
        image: {
          src: '/images/destinations/nearby/kumana-nearby-2.webp',
          alt: 'Kudumbigala Monastery',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Panama Lagoon & Dunes',
        tag: 'Coastal Wetlands',
        distance: '30 mins · 19 km',
        description:
          'Untouched windswept coastal dunes and quiet crocodile-inhabited lagoons bordering eastern rice fields.',
        image: {
          src: '/images/destinations/nearby/kumana-nearby-3.webp',
          alt: 'Panama Lagoon & Dunes',
          width: 800,
          height: 600,
        },
      },
    ],
  },

  // ── 4. Beaches & Coast (6) ────────────────────────────────────────────────
  galle: {
    coordsLabel: '6.0260° N, 80.2170° E',
    nearbyPlaces: [
      {
        name: 'Galle Lighthouse & Flag Rock',
        tag: 'UNESCO Ramparts',
        distance: '5 mins · 1 km',
        description:
          'Sri Lanka’s oldest light station standing beside dramatic ocean bastions where locals gather for golden sunsets.',
        image: {
          src: '/images/destinations/nearby/galle-nearby-1.webp',
          alt: 'Galle Lighthouse & Flag Rock',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Jungle Beach & Rumassala Hill',
        tag: 'Secluded Cove',
        distance: '15 mins · 6 km',
        description:
          'Sheltered turquoise swimming cove tucked below a legendary forested headland crowned by the Japanese Peace Pagoda.',
        image: {
          src: '/images/destinations/nearby/galle-nearby-2.webp',
          alt: 'Jungle Beach & Rumassala Hill',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Unawatuna Golden Bay',
        tag: 'Coral Reef Bay',
        distance: '15 mins · 5.5 km',
        description:
          'Curved palm-lined crescent bay protected by an offshore reef, ideal for calm swimming and breezy beachside dining.',
        image: {
          src: '/images/destinations/nearby/galle-nearby-3.webp',
          alt: 'Unawatuna Golden Bay',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  bentota: {
    coordsLabel: '6.4216° N, 79.9958° E',
    nearbyPlaces: [
      {
        name: 'Lunuganga Country Estate',
        tag: 'Bawa Architecture',
        distance: '12 mins · 5 km',
        description:
          'Iconic lakeside garden sanctuary designed by legendary Sri Lankan architect Geoffrey Bawa as his private retreat.',
        image: {
          src: '/images/destinations/nearby/bentota-nearby-1.webp',
          alt: 'Lunuganga Country Estate',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Madu River Mangrove Wetlands',
        tag: 'Boat Sanctuary',
        distance: '25 mins · 16 km',
        description:
          'Tranquil Ramsar wetland of 64 small islands linked by cathedral-like mangrove tunnels and traditional cinnamon gardens.',
        image: {
          src: '/images/destinations/nearby/bentota-nearby-2.webp',
          alt: 'Madu River Mangrove Wetlands',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Brief Garden by Bevis Bawa',
        tag: 'Sculpture Garden',
        distance: '20 mins · 10 km',
        description:
          'Lush five-acre tropical modernist landscape garden blending art, fountains, and exotic botanical collections.',
        image: {
          src: '/images/destinations/nearby/bentota-nearby-3.webp',
          alt: 'Brief Garden by Bevis Bawa',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  trincomalee: {
    coordsLabel: '8.5874° N, 81.2152° E',
    nearbyPlaces: [
      {
        name: 'Pigeon Island Marine Park',
        tag: 'Coral Sanctuary',
        distance: '25 mins · 16 km',
        description:
          'Protected offshore coral island renowned for clear shallow snorkeling alongside reef sharks and hawksbill turtles.',
        image: {
          src: '/images/destinations/nearby/trincomalee-nearby-1.webp',
          alt: 'Pigeon Island Marine Park',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Thirukoneswaram Cliff Temple',
        tag: 'Sacred Cliff',
        distance: '10 mins · 3 km',
        description:
          'Ancient colorful Hindu sanctuary dramatically perched atop Swami Rock overlooking Trincomalee’s deep natural harbor.',
        image: {
          src: '/images/destinations/nearby/trincomalee-nearby-2.webp',
          alt: 'Thirukoneswaram Cliff Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Marble Beach',
        tag: 'Calm Lagoon',
        distance: '25 mins · 15 km',
        description:
          'Immaculate pale-sand cove whose glassy, calm waters shimmer like polished marble on sunny east-coast mornings.',
        image: {
          src: '/images/destinations/nearby/trincomalee-nearby-3.webp',
          alt: 'Marble Beach',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  mirissa: {
    coordsLabel: '5.9483° N, 80.4716° E',
    nearbyPlaces: [
      {
        name: 'Coconut Tree Hill',
        tag: 'Iconic Headland',
        distance: '5 mins · 1.5 km',
        description:
          'Red-earth ocean promontory crowned with swaying coconut palms offering sweeping views over Mirissa’s surf breaks.',
        image: {
          src: '/images/destinations/nearby/mirissa-nearby-1.webp',
          alt: 'Coconut Tree Hill',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Secret Beach Mirissa',
        tag: 'Hidden Cove',
        distance: '10 mins · 2.5 km',
        description:
          'Tucked-away palm-shaded lagoon sheltered by volcanic boulders, perfect for calm morning swims away from the main bay.',
        image: {
          src: '/images/destinations/nearby/mirissa-nearby-2.webp',
          alt: 'Secret Beach Mirissa',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Parrot Rock Lookout',
        tag: 'Tidal Islet',
        distance: '5 mins · 1 km',
        description:
          'Small reddish-rock islet reachable across shallow low-tide waters with dramatic sunset panoramas of Mirissa Bay.',
        image: {
          src: '/images/destinations/nearby/mirissa-nearby-3.webp',
          alt: 'Parrot Rock Lookout',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  'arugam-bay': {
    coordsLabel: '6.8404° N, 81.8368° E',
    nearbyPlaces: [
      {
        name: 'Elephant Rock Viewpoint',
        tag: 'Sunset Headland',
        distance: '15 mins · 5 km',
        description:
          'Massive coastal granite outcrop bordering a secluded beach where gentle surf meets dramatic golden-hour skies.',
        image: {
          src: '/images/destinations/nearby/arugam-bay-nearby-1.webp',
          alt: 'Elephant Rock Viewpoint',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Pottuvil Lagoon',
        tag: 'Mangrove Safari',
        distance: '10 mins · 4 km',
        description:
          'Serene dawn and dusk catamaran lagoon glides famous for wild elephants feeding along the water’s edge.',
        image: {
          src: '/images/destinations/nearby/arugam-bay-nearby-2.webp',
          alt: 'Pottuvil Lagoon',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Muhudu Maha Viharaya',
        tag: 'Ancient Sand Dunes',
        distance: '10 mins · 3.5 km',
        description:
          '2,000-year-old coastal Buddhist ruins set amid sweeping white sand dunes right beside the eastern ocean.',
        image: {
          src: '/images/destinations/nearby/arugam-bay-nearby-3.webp',
          alt: 'Muhudu Maha Viharaya',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  pasikudah: {
    coordsLabel: '7.9297° N, 81.5612° E',
    nearbyPlaces: [
      {
        name: 'Kalkudah Beach',
        tag: 'Untouched Coast',
        distance: '10 mins · 4 km',
        description:
          'Wide, serene palm-fringed neighboring shoreline offering peaceful walks and unspoiled east-coast horizons.',
        image: {
          src: '/images/destinations/nearby/pasikudah-nearby-1.webp',
          alt: 'Kalkudah Beach',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Batticaloa Dutch Fort & Lagoon',
        tag: 'Colonial Heritage',
        distance: '45 mins · 33 km',
        description:
          '17th-century lakeside fortress overlooking Batticaloa’s tranquil lagoon famed for its folklore of "singing fish."',
        image: {
          src: '/images/destinations/nearby/pasikudah-nearby-2.webp',
          alt: 'Batticaloa Dutch Fort & Lagoon',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kallady Bridge & Beach',
        tag: 'Scenic Coast',
        distance: '50 mins · 35 km',
        description:
          'Historic lagoon crossing leading to quiet eastern sands and charming local coastal fishing scenes.',
        image: {
          src: '/images/destinations/nearby/pasikudah-nearby-3.webp',
          alt: 'Kallady Bridge & Beach',
          width: 800,
          height: 600,
        },
      },
    ],
  },

  // ── 5. Ayurveda & Wellness (6) ────────────────────────────────────────────
  beruwala: {
    coordsLabel: '6.4788° N, 79.9828° E',
    nearbyPlaces: [
      {
        name: 'Kande Viharaya Temple',
        tag: 'Hilltop Sanctuary',
        distance: '10 mins · 4 km',
        description:
          'Peaceful 18th-century hillside temple renowned for its towering 48-meter seated Buddha and ornate relic chamber.',
        image: {
          src: '/images/destinations/nearby/beruwala-nearby-1.webp',
          alt: 'Kande Viharaya Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Barberyn Island Lighthouse',
        tag: 'Offshore Beacon',
        distance: '10 mins · 2 km',
        description:
          'Historic 1890 colonial lighthouse standing on a palm-dotted offshore islet visible from Beruwala’s calm shores.',
        image: {
          src: '/images/destinations/nearby/beruwala-nearby-2.webp',
          alt: 'Barberyn Island Lighthouse',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Moragalla Beach Cove',
        tag: 'Reef-Sheltered Bay',
        distance: '8 mins · 3 km',
        description:
          'Calm, gentle golden bay sheltered by a natural coral reef, ideal for restorative sunrise walks and swimming.',
        image: {
          src: '/images/destinations/nearby/beruwala-nearby-3.webp',
          alt: 'Moragalla Beach Cove',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  koggala: {
    coordsLabel: '5.9936° N, 80.3266° E',
    nearbyPlaces: [
      {
        name: 'Madol Duwa Cinnamon Island',
        tag: 'Lake Excursion',
        distance: '10 mins · 2 km',
        description:
          'Idyllic forested island inside Koggala Lake celebrated in Sri Lankan literature and traditional cinnamon peeling.',
        image: {
          src: '/images/destinations/nearby/koggala-nearby-1.webp',
          alt: 'Madol Duwa Cinnamon Island',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Martin Wickramasinghe Folk Museum',
        tag: 'Cultural Heritage',
        distance: '8 mins · 3 km',
        description:
          'Restored ancestral home showcasing traditional Sri Lankan rural life, folk art, and tranquil tropical gardens.',
        image: {
          src: '/images/destinations/nearby/koggala-nearby-2.webp',
          alt: 'Martin Wickramasinghe Folk Museum',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Koggala Sea Turtle Sanctuary',
        tag: 'Coastal Conservation',
        distance: '10 mins · 3.5 km',
        description:
          'Quiet beachfront conservation center protecting endangered sea-turtle nests along the uncrowded southern coast.',
        image: {
          src: '/images/destinations/nearby/koggala-nearby-3.webp',
          alt: 'Koggala Sea Turtle Sanctuary',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  kandalama: {
    coordsLabel: '7.8935° N, 80.7089° E',
    nearbyPlaces: [
      {
        name: 'Kaludiya Pokuna Forest Ruins',
        tag: 'Ancient Monastery',
        distance: '15 mins · 7 km',
        description:
          'Serene, rarely visited forest monastery ruins beside a dark-water boulder pond humming with jungle birdsong.',
        image: {
          src: '/images/destinations/nearby/kandalama-nearby-1.webp',
          alt: 'Kaludiya Pokuna Forest Ruins',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Dambulla Golden Rock Temple',
        tag: 'UNESCO Heritage',
        distance: '20 mins · 11 km',
        description:
          'Sacred cave sanctuary overlooking the dry zone, an effortless morning cultural pairing from Kandalama retreats.',
        image: {
          src: '/images/destinations/nearby/kandalama-nearby-2.webp',
          alt: 'Dambulla Golden Rock Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Sigiriya Water Gardens',
        tag: 'Royal Landscape',
        distance: '25 mins · 15 km',
        description:
          'Symmetrical 5th-century terraced gardens and lotus ponds spread peacefully beneath the towering Lion Rock.',
        image: {
          src: '/images/destinations/nearby/kandalama-nearby-3.webp',
          alt: 'Sigiriya Water Gardens',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  waskaduwa: {
    coordsLabel: '6.6152° N, 79.9482° E',
    nearbyPlaces: [
      {
        name: 'Richmond Castle Kalutara',
        tag: 'Heritage Mansion',
        distance: '15 mins · 7 km',
        description:
          '1910 Edwardian-Indian architectural manor set on a breezy hilltop overlooking the Kalu Ganga river valley.',
        image: {
          src: '/images/destinations/nearby/waskaduwa-nearby-1.webp',
          alt: 'Richmond Castle Kalutara',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kalutara Bodhiya & Stupa',
        tag: 'Riverside Shrine',
        distance: '12 mins · 5 km',
        description:
          'Iconic gleaming white hollow stupa standing beside the river mouth with painted interior Jataka murals.',
        image: {
          src: '/images/destinations/nearby/waskaduwa-nearby-2.webp',
          alt: 'Kalutara Bodhiya & Stupa',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Calido Beach Sandbar',
        tag: 'Sunset Peninsula',
        distance: '15 mins · 6 km',
        description:
          'Narrow golden strip of sand separating the Kalu Ganga river from the Indian Ocean, peaceful at sunset.',
        image: {
          src: '/images/destinations/nearby/waskaduwa-nearby-3.webp',
          alt: 'Calido Beach Sandbar',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  matale: {
    coordsLabel: '7.4675° N, 80.6234° E',
    nearbyPlaces: [
      {
        name: 'Aluvihare Historic Rock Temple',
        tag: 'Sacred Caves',
        distance: '10 mins · 4 km',
        description:
          'Historic cavern monastery where the Buddhist Pali Canon was first inscribed onto ola palm leaves over 2,000 years ago.',
        image: {
          src: '/images/destinations/nearby/matale-nearby-1.webp',
          alt: 'Aluvihare Historic Rock Temple',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Sembuwatta Mountain Lake',
        tag: 'Emerald Highland Lake',
        distance: '45 mins · 24 km',
        description:
          'Turquoise spring-fed mountain lake nestled amid misty pine forests and lush terraced tea plantations.',
        image: {
          src: '/images/destinations/nearby/matale-nearby-2.webp',
          alt: 'Sembuwatta Mountain Lake',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Sri Muthumariamman Kovil',
        tag: 'Ornate Architecture',
        distance: '5 mins · 1.5 km',
        description:
          'Dazzlingly sculpted multi-colored Hindu temple tower standing at the heart of historic Matale town.',
        image: {
          src: '/images/destinations/nearby/matale-nearby-3.webp',
          alt: 'Sri Muthumariamman Kovil',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  ahungalla: {
    coordsLabel: '6.3168° N, 80.0325° E',
    nearbyPlaces: [
      {
        name: 'Kosgoda Turtle Conservation',
        tag: 'Marine Sanctuary',
        distance: '10 mins · 5 km',
        description:
          'Community-backed coastal hatchery protecting five species of sea turtles along quiet southwest beaches.',
        image: {
          src: '/images/destinations/nearby/ahungalla-nearby-1.webp',
          alt: 'Kosgoda Turtle Conservation',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Madu River Mangrove Isles',
        tag: 'Eco Boat Cruise',
        distance: '15 mins · 8 km',
        description:
          'Shaded emerald waterways winding past centuries-old island temples and traditional spice cottages.',
        image: {
          src: '/images/destinations/nearby/ahungalla-nearby-2.webp',
          alt: 'Madu River Mangrove Isles',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Ambalangoda Mask Heritage',
        tag: 'Artisan Tradition',
        distance: '15 mins · 9 km',
        description:
          'Historic coastal craft town famed for hand-carved wooden Kolam dance masks and traditional puppetry.',
        image: {
          src: '/images/destinations/nearby/ahungalla-nearby-3.webp',
          alt: 'Ambalangoda Mask Heritage',
          width: 800,
          height: 600,
        },
      },
    ],
  },

  // ── 6. Honeymoon & Luxury (6) ─────────────────────────────────────────────
  tangalle: {
    coordsLabel: '6.0244° N, 80.7941° E',
    nearbyPlaces: [
      {
        name: 'Silent Beach (Amanwella Cove)',
        tag: 'Secluded Bay',
        distance: '12 mins · 5 km',
        description:
          'Sweeping, untouched crescent of powdery golden sand framed by leaning palms and turquoise Indian Ocean swells.',
        image: {
          src: '/images/destinations/nearby/tangalle-nearby-1.webp',
          alt: 'Silent Beach (Amanwella Cove)',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Mulkirigala Rock Monastery',
        tag: 'Hilltop Heritage',
        distance: '30 mins · 17 km',
        description:
          'Dramatic 205-meter natural rock outcrop terraced with ancient painted cave shrines and sweeping jungle views.',
        image: {
          src: '/images/destinations/nearby/tangalle-nearby-2.webp',
          alt: 'Mulkirigala Rock Monastery',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Rekawa Turtle Nesting Beach',
        tag: 'Nature Sanctuary',
        distance: '20 mins · 11 km',
        description:
          'Protected starlit shoreline where wild green turtles quietly come ashore at night to nest in natural silence.',
        image: {
          src: '/images/destinations/nearby/tangalle-nearby-3.webp',
          alt: 'Rekawa Turtle Nesting Beach',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  castlereagh: {
    coordsLabel: '6.8675° N, 80.5858° E',
    nearbyPlaces: [
      {
        name: 'Castlereagh Reservoir Shorelines',
        tag: 'Highland Lake',
        distance: '5 mins · 1 km',
        description:
          'Mirror-still mountain waters ringed by heritage tea bungalows, private jetties, and misty sunrise panoramas.',
        image: {
          src: '/images/destinations/nearby/castlereagh-nearby-1.webp',
          alt: 'Castlereagh Reservoir Shorelines',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Christ Church Warleigh',
        tag: '1878 Stone Chapel',
        distance: '10 mins · 4 km',
        description:
          'Charming colonial-era granite chapel tucked quietly among rolling green tea hills above the lake.',
        image: {
          src: '/images/destinations/nearby/castlereagh-nearby-2.webp',
          alt: 'Christ Church Warleigh',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Bogawantalawa Golden Valley',
        tag: 'Tea Valley',
        distance: '30 mins · 15 km',
        description:
          'Secluded high-elevation valley celebrated as the "Golden Valley of Ceylon Tea" for its aromatic single-estate harvests.',
        image: {
          src: '/images/destinations/nearby/castlereagh-nearby-3.webp',
          alt: 'Bogawantalawa Golden Valley',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  weligama: {
    coordsLabel: '5.9750° N, 80.4297° E',
    nearbyPlaces: [
      {
        name: 'Taprobane Island',
        tag: 'Private Islet',
        distance: '5 mins · 1.5 km',
        description:
          'Iconic palm-crowned private island sitting just offshore in Weligama Bay, famed for its Neo-Palladian villa.',
        image: {
          src: '/images/destinations/nearby/weligama-nearby-1.webp',
          alt: 'Taprobane Island',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Cape Weligama Headland',
        tag: 'Cliffside Vista',
        distance: '10 mins · 4 km',
        description:
          'Dramatic 40-meter ocean promontory offering sweeping twin-bay views and unforgettable Indian Ocean sunsets.',
        image: {
          src: '/images/destinations/nearby/weligama-nearby-2.webp',
          alt: 'Cape Weligama Headland',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kushtarajagala Rock Carving',
        tag: 'Ancient Heritage',
        distance: '8 mins · 2.5 km',
        description:
          'Remarkable 12-foot granite Bodhisattva relief carved into a hillside boulder dating back to the 7th century.',
        image: {
          src: '/images/destinations/nearby/weligama-nearby-3.webp',
          alt: 'Kushtarajagala Rock Carving',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  thalpe: {
    coordsLabel: '5.9985° N, 80.2815° E',
    nearbyPlaces: [
      {
        name: 'Thalpe Coral Reef Pools',
        tag: 'Natural Sea Pools',
        distance: '2 mins · 0.5 km',
        description:
          'Hand-hewn rectangular rock pools carved into the coastal reef where warm ocean waves fill calm turquoise baths.',
        image: {
          src: '/images/destinations/nearby/thalpe-nearby-1.webp',
          alt: 'Thalpe Coral Reef Pools',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Mihiripenna Palm Beach',
        tag: 'Golden Lagoon',
        distance: '5 mins · 1.5 km',
        description:
          'Reef-sheltered sandy lagoon beloved for calm morning swims, swaying palms, and golden twilight horizons.',
        image: {
          src: '/images/destinations/nearby/thalpe-nearby-2.webp',
          alt: 'Mihiripenna Palm Beach',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Yatagala Raja Maha Viharaya',
        tag: 'Quiet Rock Temple',
        distance: '12 mins · 5 km',
        description:
          'Peaceful 2,300-year-old boulder monastery surrounded by tranquil inland paddy fields just minutes from the coast.',
        image: {
          src: '/images/destinations/nearby/thalpe-nearby-3.webp',
          alt: 'Yatagala Raja Maha Viharaya',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  'negombo-lagoon': {
    coordsLabel: '7.1895° N, 79.8424° E',
    nearbyPlaces: [
      {
        name: 'Muthurajawela Marsh Sanctuary',
        tag: 'Lagoon Wetlands',
        distance: '20 mins · 10 km',
        description:
          'Lush coastal peat bog and mangrove reserve teeming with kingfishers, brahminy kites, and quiet boat channels.',
        image: {
          src: '/images/destinations/nearby/negombo-lagoon-nearby-1.webp',
          alt: 'Muthurajawela Marsh Sanctuary',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Hamilton Dutch Canal',
        tag: 'Colonial Waterway',
        distance: '10 mins · 4 km',
        description:
          'Historic 18th-century spice-trade canal winding gracefully past colorful wooden fishing boats and palm groves.',
        image: {
          src: '/images/destinations/nearby/negombo-lagoon-nearby-2.webp',
          alt: 'Hamilton Dutch Canal',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Angurukaramulla Temple',
        tag: 'Heritage Shrine',
        distance: '12 mins · 5 km',
        description:
          'Vibrant historic Buddhist temple known for its dramatic dragon-mouth entrance and centuries-old library ruins.',
        image: {
          src: '/images/destinations/nearby/negombo-lagoon-nearby-3.webp',
          alt: 'Angurukaramulla Temple',
          width: 800,
          height: 600,
        },
      },
    ],
  },
  kalpitiya: {
    coordsLabel: '8.2368° N, 79.7662° E',
    nearbyPlaces: [
      {
        name: 'Bar Reef Marine Sanctuary',
        tag: 'Coral Reef',
        distance: '30 mins · Offshore',
        description:
          'Sri Lanka’s largest coral reef system teeming with vivid tropical reef fish, sea turtles, and crystal waters.',
        image: {
          src: '/images/destinations/nearby/kalpitiya-nearby-1.webp',
          alt: 'Bar Reef Marine Sanctuary',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Kalpitiya Dutch Fort',
        tag: '1667 Fortress',
        distance: '15 mins · 7 km',
        description:
          'Atmospheric coral-stone Dutch fort guarding the entrance to Puttalam Lagoon with sweeping coastal views.',
        image: {
          src: '/images/destinations/nearby/kalpitiya-nearby-2.webp',
          alt: 'Kalpitiya Dutch Fort',
          width: 800,
          height: 600,
        },
      },
      {
        name: 'Dutch Bay Sandbars',
        tag: 'Desert-Island Sands',
        distance: '25 mins · Boat',
        description:
          'Remote, uninhabited golden sandbanks surrounded by glassy turquoise lagoon waters — pure barefoot serenity.',
        image: {
          src: '/images/destinations/nearby/kalpitiya-nearby-3.webp',
          alt: 'Dutch Bay Sandbars',
          width: 800,
          height: 600,
        },
      },
    ],
  },
};

export function getDestinationDetailMeta(slug: string): DestinationDetailMeta | null {
  const key = slug.toLowerCase() as DestinationImageSlug;
  return key in DESTINATION_DETAIL_META ? DESTINATION_DETAIL_META[key] : null;
}

const CATEGORY_NEARBY_FALLBACKS: Record<string, readonly [string, string, string]> = {
  cultural: [
    '/images/dest-sigiriya.webp',
    '/images/dest-kandy.webp',
    '/images/theme-cultural.webp',
  ],
  'hill-country': [
    '/images/dest-ella.webp',
    '/images/theme-hills.webp',
    '/images/pkg-hills.webp',
  ],
  wildlife: [
    '/images/dest-yala.webp',
    '/images/theme-wildlife.webp',
    '/images/pkg-wildlife.webp',
  ],
  beaches: [
    '/images/dest-galle.webp',
    '/images/theme-beaches.webp',
    '/images/pkg-family.webp',
  ],
  wellness: [
    '/images/theme-beaches.webp',
    '/images/pkg-hills.webp',
    '/images/pkg-heritage.webp',
  ],
  honeymoon: [
    '/images/pkg-honeymoon.webp',
    '/images/dest-galle.webp',
    '/images/theme-beaches.webp',
  ],
};

/**
 * Resolves the custom photo path for a nearby attraction
 * (/images/destinations/nearby/<slug>-nearby-<1|2|3>.webp, 800x600)
 * plus a relevant category-matched fallback photo so cards always look vivid.
 */
export function getNearbyPlaceImageConfig(
  destinationSlug: string,
  category: string,
  index: number
): { src: string; fallbackSrc: string; width: number; height: number } {
  const slot = index + 1;
  const fallbacks =
    CATEGORY_NEARBY_FALLBACKS[category] ?? CATEGORY_NEARBY_FALLBACKS.cultural!;
  const fallbackSrc = fallbacks[index % 3] ?? '/images/dest-sigiriya.webp';

  return {
    src: `/images/destinations/nearby/${destinationSlug.toLowerCase()}-nearby-${slot}.webp`,
    fallbackSrc,
    width: 800,
    height: 600,
  };
}
