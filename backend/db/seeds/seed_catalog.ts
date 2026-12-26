import path from 'path';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { CURATED_TOUR_PACKAGES } from './catalog-packages.data';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Error: DATABASE_URL is not set in backend/.env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

interface SeedDestination {
  name: string;
  slug: string;
  category: string;
  region: string;
  driveFromColombo: string;
  bestSeason: string;
  idealStay: string;
  summary: string;
  description: string;
  highlights: string[];
  attractions: string[];
  imageUrl: string;
  isFeatured: boolean;
}

const DESTINATIONS: readonly SeedDestination[] = [
  // ── 1. Cultural & Heritage (6) ───────────────────────────────────────────
  {
    name: 'Sigiriya',
    slug: 'sigiriya',
    category: 'cultural',
    region: 'Cultural Triangle',
    driveFromColombo: '4 hrs from Airport',
    bestSeason: 'Jan – Sep',
    idealStay: '2 Nights',
    summary:
      '5th-century sky palace rising dramatically above royal water gardens and lush jungle canopy.',
    description:
      'A UNESCO World Heritage masterpiece built by King Kashyapa, Sigiriya pairs ancient hydraulic water gardens, vivid cloud-maiden frescoes, and panoramic summit views over central Sri Lanka. Ideal as the anchor of any Cultural Triangle circuit.',
    highlights: [
      'UNESCO Lion Rock Summit & Frescoes',
      'Pidurangala Rock Sunrise Panorama',
      'Ancient Royal Water Gardens',
    ],
    attractions: ['Sigiriya Lion Rock', 'Pidurangala Rock', 'Dambulla Cave Temple', 'Minneriya Safari'],
    imageUrl: '/images/dest-sigiriya.webp',
    isFeatured: true,
  },
  {
    name: 'Kandy',
    slug: 'kandy',
    category: 'cultural',
    region: 'Hill Capital',
    driveFromColombo: '3 hrs from Colombo',
    bestSeason: 'Dec – Apr',
    idealStay: '1 – 2 Nights',
    summary:
      'Home to the Temple of the Sacred Tooth Relic, misty lake walks, and royal botanical gardens.',
    description:
      'Nestled amidst emerald hills, Sri Lanka’s last royal capital blends living Buddhist heritage, colonial-era avenues around Kandy Lake, and the famed Peradeniya Royal Botanical Gardens.',
    highlights: [
      'Temple of the Sacred Tooth Relic',
      'Peradeniya Royal Botanical Gardens',
      'Kandy Lake & Kandyan Cultural Show',
    ],
    attractions: ['Sri Dalada Maligawa', 'Peradeniya Gardens', 'Bahirawakanda Viewpoint', 'Kandy Lake'],
    imageUrl: '/images/dest-kandy.webp',
    isFeatured: true,
  },
  {
    name: 'Polonnaruwa',
    slug: 'polonnaruwa',
    category: 'cultural',
    region: 'Cultural Triangle',
    driveFromColombo: '4.5 hrs from Airport',
    bestSeason: 'Jan – Sep',
    idealStay: '1 Night',
    summary:
      'Medieval royal capital featuring monumental granite Buddha carvings, royal palaces, and cycling trails.',
    description:
      'Explore Sri Lanka’s remarkably preserved 12th-century capital by bicycle or private vehicle. Highlights include the serene rock-cut statues of Gal Vihara, the Royal Quadrangle, and vast Parakrama Samudra reservoir.',
    highlights: [
      'Gal Vihara Granite Buddha Statues',
      'Royal Palace & Audience Hall Ruins',
      'Cycling Through UNESCO Archaeological Park',
    ],
    attractions: ['Gal Vihara', 'Vatadage', 'Rankoth Vehera', 'Parakrama Samudra'],
    imageUrl: '/images/theme-cultural.webp',
    isFeatured: false,
  },
  {
    name: 'Anuradhapura',
    slug: 'anuradhapura',
    category: 'cultural',
    region: 'North Central',
    driveFromColombo: '4 hrs from Airport',
    bestSeason: 'Jan – Sep',
    idealStay: '1 – 2 Nights',
    summary:
      'Sri Lanka’s first ancient kingdom, home to towering white dagobas and the 2,200-year-old Jaya Sri Maha Bodhi.',
    description:
      'One of the oldest continuously inhabited cities in the world, Anuradhapura captivates visitors with colossal brick stupas, tranquil monastery ponds, and living Buddhist devotion at the sacred Bodhi tree.',
    highlights: [
      'Jaya Sri Maha Bodhi Sacred Fig Tree',
      'Ruwanwelisaya & Jetavanaramaya Stupas',
      'Mihintale Sunset Rock Monastery',
    ],
    attractions: ['Ruwanwelisaya', 'Sri Maha Bodhi', 'Isurumuniya', 'Mihintale'],
    imageUrl: '/images/dest-anuradhapura.webp',
    isFeatured: false,
  },
  {
    name: 'Dambulla',
    slug: 'dambulla',
    category: 'cultural',
    region: 'Cultural Triangle',
    driveFromColombo: '3.5 hrs from Airport',
    bestSeason: 'Jan – Sep',
    idealStay: '1 Night',
    summary:
      'Five ancient painted rock caves housing over 150 gilded Buddha statues and vibrant ceiling murals.',
    description:
      'Perched atop a towering granite outcrop, the UNESCO-listed Dambulla Cave Temple complex is Sri Lanka’s largest and best-preserved cave sanctuary, spanning more than two millennia of royal patronage.',
    highlights: [
      'UNESCO Five Painted Cave Sanctuaries',
      'Over 150 Ancient Buddha Statues',
      'Panoramic Views Across the Dry Zone',
    ],
    attractions: ['Rangiri Dambulla Caves', 'Golden Temple', 'Ibbankatuwa Megalithic Tombs'],
    imageUrl: '/images/dest-dambulla.webp',
    isFeatured: false,
  },
  {
    name: 'Jaffna',
    slug: 'jaffna',
    category: 'cultural',
    region: 'Northern Peninsula',
    driveFromColombo: '6.5 hrs Drive',
    bestSeason: 'Feb – Sep',
    idealStay: '2 Nights',
    summary:
      'Vibrant Tamil culture, ornate golden Hindu kovils, Dutch colonial fortresses, and coastal island causeways.',
    description:
      'Rich in northern heritage and distinct coastal cuisine, Jaffna invites curious travelers to experience the crimson-and-gold Nallur Kandaswamy Kovil, historic Jaffna Fort, and remote islands like Delft.',
    highlights: [
      'Nallur Kandaswamy Kovil Ceremonies',
      '17th-Century Jaffna Dutch Fort',
      'Authentic Northern Crab Curry & Palmyrah Culture',
    ],
    attractions: ['Nallur Kovil', 'Jaffna Fort', 'Casuarina Beach', 'Delft Island'],
    imageUrl: '/images/dest-jaffna.webp',
    isFeatured: false,
  },

  // ── 2. Hill Country (6) ──────────────────────────────────────────────────
  {
    name: 'Ella',
    slug: 'ella',
    category: 'hill-country',
    region: 'Central Highlands',
    driveFromColombo: '5.5 hrs Scenic Drive',
    bestSeason: 'Jan – May',
    idealStay: '2 Nights',
    summary:
      'Cloud-kissed ridges, Nine Arches Bridge, and panoramic tea estate viewpoints.',
    description:
      'Surrounded by misty tea slopes and cascading waterfalls, Ella is the heart of Sri Lanka’s hill country. Pair the iconic Kandy-to-Ella blue train with effortless luggage transfers by your private ZEYLANRO chauffeur.',
    highlights: [
      'Nine Arches Bridge & Scenic Train',
      'Little Adam’s Peak Sunrise Hike',
      'Ceylon Tea Estate Tasting Tour',
    ],
    attractions: ['Nine Arches Bridge', 'Little Adam’s Peak', 'Ella Rock', 'Ravana Falls'],
    imageUrl: '/images/dest-ella.webp',
    isFeatured: true,
  },
  {
    name: 'Nuwara Eliya',
    slug: 'nuwara-eliya',
    category: 'hill-country',
    region: 'Central Highlands',
    driveFromColombo: '5 hrs Scenic Drive',
    bestSeason: 'Jan – Apr',
    idealStay: '2 Nights',
    summary:
      'Cool mountain air, emerald Ceylon tea plantations, and historic colonial hill bungalows.',
    description:
      'Perched at 1,868 meters, Nuwara Eliya offers crisp highland mornings, working tea factories, Gregory Lake promenades, and easy access to Horton Plains National Park.',
    highlights: [
      'Guided Ceylon Tea Factory & Tasting',
      'Horton Plains & World’s End Trek',
      'Gregory Lake & Colonial Bungalows',
    ],
    attractions: ['Pedro Tea Estate', 'Horton Plains', 'Gregory Lake', 'Hakgala Botanical Garden'],
    imageUrl: '/images/theme-hills.webp',
    isFeatured: false,
  },
  {
    name: 'Horton Plains',
    slug: 'horton-plains',
    category: 'hill-country',
    region: 'Central Highlands',
    driveFromColombo: '5.5 hrs Scenic Drive',
    bestSeason: 'Jan – Apr',
    idealStay: '1 Night',
    summary:
      'High-altitude cloud-forest plateau plunging 880 meters at World’s End with Baker’s Falls and sambar deer.',
    description:
      'Set above 2,100 meters, UNESCO-listed Horton Plains National Park rewards early-morning walkers with sweeping montane grasslands, misty waterfalls, and dramatic cliff-edge panoramas before the clouds roll in.',
    highlights: [
      'World’s End 880m Sheer Escarpment',
      'Baker’s Falls & Cloud Forest Loop',
      'Wild Sambar Deer & Endemic Highland Birds',
    ],
    attractions: ['World’s End', 'Mini World’s End', 'Baker’s Falls', 'Chimney Pool'],
    imageUrl: '/images/dest-horton-plains.webp',
    isFeatured: false,
  },
  {
    name: 'Haputale',
    slug: 'haputale',
    category: 'hill-country',
    region: 'Uva Highlands',
    driveFromColombo: '5 hrs Scenic Drive',
    bestSeason: 'Jan – May',
    idealStay: '1 – 2 Nights',
    summary:
      'Quiet ridge-top tea town boasting Sir Thomas Lipton’s favorite five-province sunrise viewpoint.',
    description:
      'Less crowded than Ella yet equally breathtaking, Haputale sits on a dramatic mountain rim where clouds drift right through historic tea estates, Benedictine monasteries, and winding highland roads.',
    highlights: [
      'Sunrise Views From Lipton’s Seat',
      'Dambatenne Historic Tea Factory Tour',
      'Adisham Hall Stone Monastery Gardens',
    ],
    attractions: ['Lipton’s Seat', 'Dambatenne Factory', 'Adisham Hall', 'Diyaluma Falls'],
    imageUrl: '/images/dest-haputale.webp',
    isFeatured: false,
  },
  {
    name: 'Knuckles Mountains',
    slug: 'knuckles',
    category: 'hill-country',
    region: 'Central Highlands',
    driveFromColombo: '4 hrs from Colombo',
    bestSeason: 'Feb – Sep',
    idealStay: '2 Nights',
    summary:
      'UNESCO conservation wilderness of rugged peaks, terraced remote villages, and hidden river pools.',
    description:
      'Named for its five-peak silhouette resembling a clenched fist, the Knuckles Range is Sri Lanka’s premier trekking sanctuary, spanning five distinct climate zones, rare wildlife, and untouched highland trails.',
    highlights: [
      'Guided UNESCO Cloud Forest Treks',
      'Mini World’s End & Riverston Ridge',
      'Remote Terraced Rice Village Walks',
    ],
    attractions: ['Riverston Peak', 'Sera Ella Falls', 'Mini World’s End', 'Meemure Village'],
    imageUrl: '/images/dest-knuckles.webp',
    isFeatured: false,
  },
  {
    name: 'Hatton',
    slug: 'hatton',
    category: 'hill-country',
    region: 'Central Highlands',
    driveFromColombo: '4 hrs Scenic Drive',
    bestSeason: 'Dec – May',
    idealStay: '2 Nights',
    summary:
      'Lush tea valleys overlooking Castlereagh Lake and the sacred sunrise summit of Sri Pada (Adam’s Peak).',
    description:
      'Hatton blends serene tea-country heritage with one of Asia’s most iconic pilgrimage climbs. Stay beside mirror-like highland reservoirs and wake to mist curling over emerald tea terraces.',
    highlights: [
      'Sacred Sunrise Ascent of Adam’s Peak',
      'Ceylon Tea Trails & Reservoir Kayaking',
      'Devon & St. Clair’s Waterfalls',
    ],
    attractions: ['Sri Pada (Adam’s Peak)', 'Castlereagh Reservoir', 'St. Clair’s Falls', 'Devon Falls'],
    imageUrl: '/images/dest-hatton.webp',
    isFeatured: false,
  },

  // ── 3. Wildlife & Safari (6) ─────────────────────────────────────────────
  {
    name: 'Yala',
    slug: 'yala',
    category: 'wildlife',
    region: 'Deep South',
    driveFromColombo: '4.5 hrs via Expressway',
    bestSeason: 'Feb – Jul',
    idealStay: '1 – 2 Nights',
    summary:
      'Highest density of leopards in the world alongside wild elephants, sloth bears, and coastal lagoons.',
    description:
      'Sri Lanka’s flagship wilderness sanctuary spans dry monsoon forest, granite outcrops, and wild Indian Ocean dunes. Enjoy private dawn 4×4 jeep safaris led by experienced wildlife trackers.',
    highlights: [
      'Private Dawn Leopard Jeep Safari',
      'Wild Elephant Herds & Sloth Bears',
      'Coastal Lagoons & Birdwatching',
    ],
    attractions: ['Yala Block 1 Safari', 'Sithulpawwa Rock Temple', 'Bundala Bird Sanctuary'],
    imageUrl: '/images/dest-yala.webp',
    isFeatured: true,
  },
  {
    name: 'Minneriya',
    slug: 'minneriya',
    category: 'wildlife',
    region: 'Cultural Triangle',
    driveFromColombo: '4 hrs from Airport',
    bestSeason: 'Jul – Oct',
    idealStay: '1 Night',
    summary:
      'Home to the world-famous dry-season gathering of up to 300 wild Asian elephants around an ancient reservoir.',
    description:
      'Pair your Sigiriya stay with an unforgettable afternoon safari in Minneriya National Park. During the dry season, receding tank waters reveal lush grasslands that draw massive elephant herds to graze and bathe.',
    highlights: [
      'The Great Asian Elephant Gathering',
      'Afternoon 4×4 Jeep Safari Along Tank Shore',
      'Seamless Add-On From Sigiriya Hotels',
    ],
    attractions: ['Minneriya Tank', 'Kaudulla National Park', 'Hurulu Eco Park'],
    imageUrl: '/images/theme-wildlife.webp',
    isFeatured: false,
  },
  {
    name: 'Udawalawe',
    slug: 'udawalawe',
    category: 'wildlife',
    region: 'Sabaragamuwa & South',
    driveFromColombo: '3.5 hrs via Expressway',
    bestSeason: 'Year-round',
    idealStay: '1 – 2 Nights',
    summary:
      'Open savannah grasslands offering guaranteed year-round close encounters with wild elephant families.',
    description:
      'Unlike dense jungle parks, Udawalawe’s wide open plains around its vast reservoir make spotting wild elephants, water buffalo, crocodiles, and eagles effortless in every season — ideal for families.',
    highlights: [
      'Guaranteed Wild Elephant Sightings',
      'Elephant Transit Home Rehabilitation Visit',
      'Open Savannah Photography & Birdlife',
    ],
    attractions: ['Udawalawe Safari', 'Elephant Transit Home', 'Udawalawe Reservoir'],
    imageUrl: '/images/dest-udawalawe.webp',
    isFeatured: false,
  },
  {
    name: 'Wilpattu',
    slug: 'wilpattu',
    category: 'wildlife',
    region: 'Northwest Wilderness',
    driveFromColombo: '3.5 hrs from Airport',
    bestSeason: 'Feb – Oct',
    idealStay: '2 Nights',
    summary:
      'Sri Lanka’s largest and quietest national park, famed for natural sand-rimmed villu lakes and elusive leopards.',
    description:
      'For travelers seeking uncrowded wilderness, Wilpattu offers peaceful forest tracks winding between dozens of natural rainwater lakes where leopards, sloth bears, and spotted deer come to drink.',
    highlights: [
      'Uncrowded Leopard & Sloth Bear Tracking',
      'Scenic Natural Villu Lake Landscapes',
      'Luxury Tented Safari Camps Nearby',
    ],
    attractions: ['Wilpattu Villus', 'Kudiramalai Point', 'Kali Villu'],
    imageUrl: '/images/dest-wilpattu.webp',
    isFeatured: false,
  },
  {
    name: 'Sinharaja',
    slug: 'sinharaja',
    category: 'wildlife',
    region: 'Southwest Lowlands',
    driveFromColombo: '3.5 hrs Drive',
    bestSeason: 'Dec – Apr',
    idealStay: '1 – 2 Nights',
    summary:
      'UNESCO biodiversity hotspot sheltering rare endemic birds, purple-faced langurs, and ancient canopy giants.',
    description:
      'Step into Sri Lanka’s last viable primary tropical rainforest with a specialist naturalist guide. Walk shaded trails to discover colorful mixed-species bird flocks, forest waterfalls, and towering dipterocarp trees.',
    highlights: [
      'Guided Naturalist Rainforest Walks',
      'Over 95% of Sri Lanka’s Endemic Birds',
      'Secluded Forest Waterfall Swims',
    ],
    attractions: ['Moulawella Trail', 'Kekuna Ella', 'Deniyaya Rainforest Lodges'],
    imageUrl: '/images/dest-sinharaja.webp',
    isFeatured: false,
  },
  {
    name: 'Kumana',
    slug: 'kumana',
    category: 'wildlife',
    region: 'Southeast Coast',
    driveFromColombo: '6.5 hrs Drive',
    bestSeason: 'Apr – Jul',
    idealStay: '1 – 2 Nights',
    summary:
      'Peaceful mangrove lagoons and nesting wetlands bordering Arugam Bay with rich birdlife and leopards.',
    description:
      'Also known as Yala East, Kumana National Park is a serene paradise for wildlife photographers and birdwatchers, hosting tens of thousands of nesting waterbirds alongside elephants and coastal leopards.',
    highlights: [
      'Kumana Villu Mangrove Bird Nesting Grounds',
      'Quiet Jeep Tracks Far From Crowds',
      'Easy Pairing With Arugam Bay Beach Stays',
    ],
    attractions: ['Kumana Villu', 'Bambaragasthalawa Ruins', 'Okanda Coast'],
    imageUrl: '/images/dest-kumana.webp',
    isFeatured: false,
  },

  // ── 4. Beaches & Coast (6) ───────────────────────────────────────────────
  {
    name: 'Galle Fort',
    slug: 'galle',
    category: 'beaches',
    region: 'Southern Coast',
    driveFromColombo: '2 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 Nights',
    summary:
      'Cobblestone bastions, boutique galleries, ocean ramparts, and golden sunset skies.',
    description:
      'A living 17th-century UNESCO fortress where Dutch-colonial architecture meets independent cafes, artisan studios, and dramatic Indian Ocean sunset walks along Flag Rock and the Galle Lighthouse.',
    highlights: [
      'UNESCO Dutch Ramparts & Lighthouse',
      'Boutique Galleries & Colonial Streets',
      'Unawatuna & Mirissa Coastal Drives',
    ],
    attractions: ['Galle Lighthouse', 'Dutch Reformed Church', 'Flag Rock Bastion', 'Unawatuna Bay'],
    imageUrl: '/images/dest-galle.webp',
    isFeatured: true,
  },
  {
    name: 'Bentota',
    slug: 'bentota',
    category: 'beaches',
    region: 'Southwest Coast',
    driveFromColombo: '1.5 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 – 3 Nights',
    summary:
      'Golden palm-fringed beaches, tranquil mangrove river safaris, and authentic Ayurveda sanctuaries.',
    description:
      'Ideal for relaxing at the end of an island round-trip, Bentota offers wide golden sands, Geoffrey Bawa’s Lunuganga estate, Madu River mangrove cruises, and boutique beachfront resorts.',
    highlights: [
      'Golden Beachfront & Sunset Walks',
      'Madu River Mangrove Boat Safari',
      'Brief Garden & Geoffrey Bawa Estate',
    ],
    attractions: ['Bentota Beach', 'Lunuganga Estate', 'Madu River', 'Kosgoda Turtle Hatchery'],
    imageUrl: '/images/theme-beaches.webp',
    isFeatured: false,
  },
  {
    name: 'Trincomalee',
    slug: 'trincomalee',
    category: 'beaches',
    region: 'East Coast',
    driveFromColombo: '5.5 hrs Drive',
    bestSeason: 'May – Sep',
    idealStay: '2 – 3 Nights',
    summary:
      'Crystal-clear east-coast waters, Pigeon Island coral reefs, and cliffside Koneswaram Temple.',
    description:
      'Sri Lanka’s premier summer beach escape from May to September, featuring calm turquoise bays at Nilaveli and Uppuveli, snorkeling around Pigeon Island Marine Park, and historic Fort Frederick.',
    highlights: [
      'Nilaveli & Uppuveli Turquoise Bays',
      'Pigeon Island Snorkeling Excursion',
      'Cliffside Koneswaram Temple Views',
    ],
    attractions: ['Nilaveli Beach', 'Pigeon Island', 'Koneswaram Temple', 'Marble Beach'],
    imageUrl: '/images/dest-trincomalee.webp',
    isFeatured: false,
  },
  {
    name: 'Mirissa',
    slug: 'mirissa',
    category: 'beaches',
    region: 'Southern Coast',
    driveFromColombo: '2.5 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 Nights',
    summary:
      'Palm-studded Coconut Tree Hill, ethical blue-whale watching cruises, and lively golden crescent bays.',
    description:
      'Mirissa pairs postcard-perfect southern beaches with some of the world’s best blue-whale and spinner-dolphin encounters, plus laid-back seafood dining right on the sand.',
    highlights: [
      'Ethical Blue Whale & Dolphin Cruises',
      'Sunrise & Sunset at Coconut Tree Hill',
      'Secret Beach Cove & Reef Snorkeling',
    ],
    attractions: ['Coconut Tree Hill', 'Mirissa Bay', 'Parrot Rock', 'Secret Beach'],
    imageUrl: '/images/dest-mirissa.webp',
    isFeatured: false,
  },
  {
    name: 'Arugam Bay',
    slug: 'arugam-bay',
    category: 'beaches',
    region: 'East Coast',
    driveFromColombo: '6 hrs Drive',
    bestSeason: 'May – Sep',
    idealStay: '2 – 3 Nights',
    summary:
      'World-renowned right-hand point breaks, bohemian coastal cafes, and tranquil lagoon safaris.',
    description:
      'During the May-to-September summer season, Arugam Bay transforms into Asia’s premier laid-back surf village, offering waves for both beginners and pros alongside wild elephant sightings at Pottuvil Lagoon.',
    highlights: [
      'Iconic Main Point & Whiskey Point Surf',
      'Pottuvil Lagoon Sunset Boat Safari',
      'Relaxed East-Coast Summer Sunshine',
    ],
    attractions: ['Main Point', 'Elephant Rock', 'Pottuvil Lagoon', 'Muhudu Maha Viharaya'],
    imageUrl: '/images/dest-arugam-bay.webp',
    isFeatured: false,
  },
  {
    name: 'Pasikudah',
    slug: 'pasikudah',
    category: 'beaches',
    region: 'East Coast',
    driveFromColombo: '5.5 hrs Drive',
    bestSeason: 'May – Sep',
    idealStay: '2 – 3 Nights',
    summary:
      'Reef-protected shallow turquoise bay where you can wade hundreds of meters into calm, warm waters.',
    description:
      'Ideal for families and unhurried beach lovers during the northern summer, Pasikudah boasts one of the longest stretches of shallow reef-sheltered coastline in the world with luxury beachfront resorts.',
    highlights: [
      'Calm Reef-Sheltered Swimming Lagoon',
      'Snorkeling, Paddleboarding & Sunset Catamarans',
      'Easy Access From Polonnaruwa & Sigiriya',
    ],
    attractions: ['Pasikudah Bay', 'Kalkudah Beach', 'Batticaloa Lagoon'],
    imageUrl: '/images/dest-pasikudah.webp',
    isFeatured: false,
  },

  // ── 5. Ayurveda & Wellness (6) ───────────────────────────────────────────
  {
    name: 'Beruwala',
    slug: 'beruwala',
    category: 'wellness',
    region: 'Southwest Coast',
    driveFromColombo: '1.5 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '3 – 7 Nights',
    summary:
      'Sri Lanka’s renowned sanctuary for authentic doctor-led Panchakarma programs beside calm golden beaches.',
    description:
      'Home to Sri Lanka’s most celebrated dedicated Ayurveda resorts, Beruwala pairs personalized herbal therapies, dosha-balanced cuisine, and ocean-breeze yoga pavilions for true holistic renewal.',
    highlights: [
      'Certified Ayurveda Physician Consultations',
      'Daily Herbal Oil Therapies & Panchakarma',
      'Sunrise Yoga Over the Indian Ocean',
    ],
    attractions: ['Barberyn Reef & Ayurveda Sanctuaries', 'Moragalla Beach', 'Kande Viharaya'],
    imageUrl: '/images/dest-beruwala.webp',
    isFeatured: false,
  },
  {
    name: 'Koggala',
    slug: 'koggala',
    category: 'wellness',
    region: 'Southern Coast',
    driveFromColombo: '2.5 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 – 4 Nights',
    summary:
      'Tranquil lakeside wellness villas surrounded by cinnamon islands, lotus wetlands, and quiet south-coast sands.',
    description:
      'Tucked just inland from Koggala’s uncrowded shoreline, peaceful lakeside sanctuaries offer meditation decks, organic farm-to-table dining, and gentle boat excursions to traditional cinnamon peelers.',
    highlights: [
      'Lakeside Yoga & Guided Meditation Decks',
      'Cinnamon Island & Bird Sanctuary Boat Rides',
      'Quiet Uncrowded Southern Beachfront',
    ],
    attractions: ['Koggala Lake', 'Madol Duwa', 'Martin Wickramasinghe Museum', 'Koggala Beach'],
    imageUrl: '/images/dest-koggala.webp',
    isFeatured: false,
  },
  {
    name: 'Kandalama',
    slug: 'kandalama',
    category: 'wellness',
    region: 'Cultural Triangle',
    driveFromColombo: '3.5 hrs from Airport',
    bestSeason: 'Jan – Sep',
    idealStay: '2 – 3 Nights',
    summary:
      'Eco-luxury jungle retreats overlooking mirror-still Kandalama Lake with forest spa rituals and birdlife.',
    description:
      'Wrapped in dry-zone forest near Sigiriya and Dambulla, Kandalama’s iconic eco-resorts blend tropical modernist architecture with herbal steam baths, lakeside cycling, and restorative silence.',
    highlights: [
      'Forest-Canopy Ayurveda & Herbal Spa Suites',
      'Dawn Birdwatching Along Kandalama Lake',
      'Architectural Heritage & Eco-Luxury Living',
    ],
    attractions: ['Kandalama Lake', 'Kaludiya Pokuna Forest', 'Dambulla Rock'],
    imageUrl: '/images/dest-kandalama.webp',
    isFeatured: false,
  },
  {
    name: 'Waskaduwa',
    slug: 'waskaduwa',
    category: 'wellness',
    region: 'West Coast',
    driveFromColombo: '1 hr from Colombo',
    bestSeason: 'Nov – Apr',
    idealStay: '2 – 5 Nights',
    summary:
      'Serene palm-groved beachfront retreats near Colombo designed for restorative Ayurveda and digital detoxes.',
    description:
      'Just an hour south of Colombo, Waskaduwa’s quiet, wide golden beaches offer effortless access to physician-guided stress relief, herbal baths, and slow oceanfront sunsets without long transfers.',
    highlights: [
      'Effortless 1-Hour Transfer From Colombo',
      'Personalized Stress-Relief & Herbal Programs',
      'Wide Quiet Beachfront for Evening Walks',
    ],
    attractions: ['Waskaduwa Beach', 'Kalutara Bodhiya', 'Richmond Castle'],
    imageUrl: '/images/dest-waskaduwa.webp',
    isFeatured: false,
  },
  {
    name: 'Matale',
    slug: 'matale',
    category: 'wellness',
    region: 'Central Foothills',
    driveFromColombo: '3.5 hrs Drive',
    bestSeason: 'Dec – Apr',
    idealStay: '1 – 2 Nights',
    summary:
      'Aromatic foothill estates growing authentic Ceylon cinnamon, cardamom, nutmeg, and medicinal herbs.',
    description:
      'Set between Kandy and the Cultural Triangle, Matale’s verdant valleys are Sri Lanka’s historic botanical heartland — offering vetted ethical herbal walks, mountain retreats, and wholesome organic cuisine.',
    highlights: [
      'Vetted Ethical Organic Spice & Herb Estates',
      'Cool Foothill Boutique Wellness Lodges',
      'Aluvihare Historic Rock Temple Visit',
    ],
    attractions: ['Aluvihare Rock Temple', 'Sembuwatta Lake', 'Riverston Foothills'],
    imageUrl: '/images/dest-matale.webp',
    isFeatured: false,
  },
  {
    name: 'Ahungalla',
    slug: 'ahungalla',
    category: 'wellness',
    region: 'Southwest Coast',
    driveFromColombo: '1.5 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '3 – 7 Nights',
    summary:
      'Architectural beachfront estates uniting timeless Sri Lankan hospitality with deep holistic wellness.',
    description:
      'Famous for its sweeping infinity pools and tranquil coastal gardens, Ahungalla provides a refined setting for multi-day Ayurveda rejuvenation, sea-breeze mindfulness, and restorative sleep.',
    highlights: [
      'Holistic Ayurveda & Thalassotherapy Rituals',
      'Iconic Geoffrey Bawa Coastal Architecture',
      'Tranquil Turtles & Mangrove Excursions Nearby',
    ],
    attractions: ['Ahungalla Beach', 'Kosgoda Lagoon', 'Balapitiya Coast'],
    imageUrl: '/images/dest-ahungalla.webp',
    isFeatured: false,
  },

  // ── 6. Honeymoon & Luxury (6) ────────────────────────────────────────────
  {
    name: 'Tangalle',
    slug: 'tangalle',
    category: 'honeymoon',
    region: 'Deep South Coast',
    driveFromColombo: '3 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 – 3 Nights',
    summary:
      'Untouched palm-framed coves, cliffside infinity pools, and candlelit beachfront pool villas.',
    description:
      'Sri Lanka’s ultimate romantic hideaway, Tangalle trades crowds for sweeping golden bays, ultra-private boutique resorts, sea-turtle nesting beaches, and private sunset dining under the stars.',
    highlights: [
      'Secluded Luxury Pool Villas & Cliff Suites',
      'Private Candlelit Beachfront Dinners',
      'Rekawa Turtle Conservation Night Walks',
    ],
    attractions: ['Silent Beach', 'Goyambokka Cove', 'Rekawa Beach', 'Mulkirigala Rock Temple'],
    imageUrl: '/images/pkg-honeymoon.webp',
    isFeatured: true,
  },
  {
    name: 'Castlereagh',
    slug: 'castlereagh',
    category: 'honeymoon',
    region: 'Central Highlands',
    driveFromColombo: '4 hrs Scenic Drive',
    bestSeason: 'Dec – Apr',
    idealStay: '2 Nights',
    summary:
      'Restored colonial tea-planter bungalows with personal butlers, crackling fireplaces, and lake panoramas.',
    description:
      'Overlooking the mirror-like waters of Castlereagh Reservoir, heritage planter bungalows deliver old-world romance — complete with afternoon high tea on manicured lawns and private seaplane access.',
    highlights: [
      'Heritage Planter Bungalows With Private Butlers',
      'High Tea & Gourmet Dining Overlooking the Lake',
      'Private Scenic Tea-Trail Walks & Kayaking',
    ],
    attractions: ['Castlereagh Reservoir', 'Norwood Tea Estate', 'Bogawantalawa Valley'],
    imageUrl: '/images/dest-castlereagh.webp',
    isFeatured: false,
  },
  {
    name: 'Weligama',
    slug: 'weligama',
    category: 'honeymoon',
    region: 'Southern Coast',
    driveFromColombo: '2.5 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 – 3 Nights',
    summary:
      'Dramatic cape-top luxury villas with panoramic Indian Ocean views, private yachts, and sunset cocktails.',
    description:
      'Home to Sri Lanka’s most celebrated headland resorts, Weligama pairs dramatic ocean-cliff architecture with private sunset catamaran cruises, couples’ spa rituals, and golden surf bays.',
    highlights: [
      'Headland Infinity Pools Overlooking Two Bays',
      'Private Sunset Catamaran & Champagne Cruises',
      'Fine Coastal Dining & Couples’ Spa Suites',
    ],
    attractions: ['Cape Weligama Headland', 'Taprobane Island', 'Weligama Bay'],
    imageUrl: '/images/dest-weligama.webp',
    isFeatured: false,
  },
  {
    name: 'Thalpe',
    slug: 'thalpe',
    category: 'honeymoon',
    region: 'Southern Coast',
    driveFromColombo: '2 hrs via Expressway',
    bestSeason: 'Nov – Apr',
    idealStay: '2 – 3 Nights',
    summary:
      'Exclusive millionaires’ mile of intimate reef-protected beachfront villas just minutes from Galle Fort.',
    description:
      'Loved by honeymooners for its understated chic, Thalpe offers direct private-beach access, natural rock-carved sea pools, in-villa private chefs, and effortless evening rides into Galle Dutch Fort.',
    highlights: [
      'Direct Beachfront Boutique Pool Villas',
      'Natural Coral Reef Rock Pools at Low Tide',
      '15-Minute Chauffeur Ride to Galle Fort Dining',
    ],
    attractions: ['Thalpe Reef Pools', 'Mihiripenna Beach', 'Galle Dutch Fort'],
    imageUrl: '/images/dest-thalpe.webp',
    isFeatured: false,
  },
  {
    name: 'Negombo',
    slug: 'negombo-lagoon',
    category: 'honeymoon',
    region: 'West Coast',
    driveFromColombo: '25 mins from Airport',
    bestSeason: 'Nov – Apr',
    idealStay: '1 – 2 Nights',
    summary:
      'Serene boutique lagoon villas minutes from the airport — perfect for a romantic first or final night.',
    description:
      'Skip busy city traffic on arrival or departure. Negombo’s luxury lagoon pavilions greet couples with private sunset boat cruises, mangrove serenity, and fresh lagoon seafood dinners.',
    highlights: [
      '25-Minute Luxury Transfer From Katunayake Airport',
      'Private Sunset Catamaran Sail on the Lagoon',
      'Intimate Boutique Suites & Tropical Gardens',
    ],
    attractions: ['Negombo Lagoon', 'Muthurajawela Wetlands', 'Dutch Canal'],
    imageUrl: '/images/dest-negombo-lagoon.webp',
    isFeatured: false,
  },
  {
    name: 'Kalpitiya',
    slug: 'kalpitiya',
    category: 'honeymoon',
    region: 'Northwest Peninsula',
    driveFromColombo: '3 hrs from Airport',
    bestSeason: 'Nov – Apr',
    idealStay: '2 Nights',
    summary:
      'Barefoot eco-luxury sandbars, wild spinner-dolphin pods, and starlit desert-island dinners.',
    description:
      'For couples seeking total privacy off the beaten path, Kalpitiya’s narrow peninsula pairs tranquil turquoise lagoons with wild Indian Ocean sands, private sandbank picnics, and unforgettable dolphin safaris.',
    highlights: [
      'Barefoot Eco-Luxury Beachfront Chalets',
      'Private Sandbank Sunset Picnics',
      'Pods of Hundreds of Wild Spinner Dolphins',
    ],
    attractions: ['Kalpitiya Lagoon', 'Bar Reef Marine Sanctuary', 'Dutch Bay Sandbars'],
    imageUrl: '/images/dest-kalpitiya.webp',
    isFeatured: false,
  },
];

const ROUTES: readonly { from: string; to: string; minutes: number; km: number; notes: string }[] = [
  { from: 'sigiriya', to: 'kandy', minutes: 150, km: 90, notes: 'Via Dambulla & Matale spice region' },
  { from: 'kandy', to: 'nuwara-eliya', minutes: 150, km: 77, notes: 'Scenic tea plantation mountain road' },
  { from: 'nuwara-eliya', to: 'ella', minutes: 105, km: 56, notes: 'Highland winding ridge road' },
  { from: 'kandy', to: 'ella', minutes: 240, km: 136, notes: 'Via Nuwara Eliya or Scenic Train transfer' },
  { from: 'ella', to: 'yala', minutes: 120, km: 98, notes: 'Descending via Wellawaya & Tissamaharama' },
  { from: 'yala', to: 'galle', minutes: 165, km: 155, notes: 'Via Southern Expressway coastal stretch' },
  { from: 'galle', to: 'bentota', minutes: 70, km: 62, notes: 'Scenic coastal road or Expressway' },
  { from: 'sigiriya', to: 'trincomalee', minutes: 135, km: 108, notes: 'Direct northeast highway via Habarana' },
];

interface SeedPackage {
  title: string;
  slug: string;
  category: string;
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
  stops: { destinationSlug: string; dayNumber: number; stopOrder: number; notes: string }[];
}

const PACKAGES: readonly SeedPackage[] = [
  {
    title: 'Grand Ceylon Heritage & Highlands',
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
    inclusions: [
      'Private A/C vehicle matched to your exact luggage & group size',
      'English-speaking licensed Sri Lankan chauffeur-guide',
      'Airport meet-and-greet & all fuel, highway tolls, and parking',
      'Zero-Commission Tourist Detour Pledge guarantee',
    ],
    exclusions: [
      'International airfare & Sri Lanka ETA visa',
      'Monument entrance tickets & optional safari jeeps (quoted transparently)',
      'Personal expenses & lunches',
    ],
    coverImageUrl: '/images/pkg-heritage.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'sigiriya', dayNumber: 1, stopOrder: 1, notes: 'Arrive in the Cultural Triangle & evening village walk' },
      { destinationSlug: 'kandy', dayNumber: 3, stopOrder: 2, notes: 'Sacred Tooth Relic Temple & Peradeniya Gardens' },
      { destinationSlug: 'ella', dayNumber: 5, stopOrder: 3, notes: 'Scenic highland train ride & Nine Arches Bridge' },
      { destinationSlug: 'galle', dayNumber: 7, stopOrder: 4, notes: 'UNESCO Dutch Fort sunset & southern coast relaxation' },
    ],
  },
  {
    title: 'Wild South & Coastal Retreat',
    slug: 'wild-south-coastal-retreat',
    category: 'wildlife',
    durationDays: 6,
    durationNights: 5,
    startingPrice: 720,
    originalPrice: 860,
    summary:
      'Private dawn jeep safaris in iconic national parks followed by relaxed oceanfront days along the southern belt.',
    description:
      'Pair Sri Lanka’s premier leopard and elephant wilderness with sun-drenched southern bays. Ideal for wildlife photographers, families, and couples seeking effortless coastal drives.',
    inclusions: [
      'Private A/C SUV or High-Roof Van with dedicated luggage bay',
      'Experienced chauffeur-guide & expressway tolls',
      'Sunrise Yala 4×4 safari coordination with vetted trackers',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'International flights & travel insurance',
      'National park entry fees (paid transparently at official rates)',
      'Personal beverages & gratuities',
    ],
    coverImageUrl: '/images/pkg-wildlife.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'yala', dayNumber: 1, stopOrder: 1, notes: 'Check into wilderness lodge & dawn leopard safari' },
      { destinationSlug: 'galle', dayNumber: 3, stopOrder: 2, notes: 'Colonial fort exploration & southern beaches' },
      { destinationSlug: 'bentota', dayNumber: 5, stopOrder: 3, notes: 'Madu River mangrove cruise & golden beach unwind' },
    ],
  },
  {
    title: 'Misty Tea Trails & Wellness Escape',
    slug: 'misty-tea-trails-wellness',
    category: 'hill-country',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 610,
    originalPrice: 740,
    summary:
      'Cool mountain air, boutique tea planter bungalows, cascading waterfalls, and authentic Ayurveda wellness.',
    description:
      'Escape the tropical heat into Sri Lanka’s emerald central highlands. Sip single-origin Ceylon tea at historic estates, hike Little Adam’s Peak, and enjoy unhurried mountain panoramas.',
    inclusions: [
      'Hill-country capable private vehicle & experienced mountain chauffeur',
      'Guided Ceylon tea estate & factory tour',
      'All fuel, tolls, driver accommodation, and bottled water',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'Flights, visa & personal spa treatments',
      'Train tickets (reserved on request at face value)',
      'Meals not specified in final quotation',
    ],
    coverImageUrl: '/images/pkg-hills.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'kandy', dayNumber: 1, stopOrder: 1, notes: 'Royal city heritage & botanical stroll' },
      { destinationSlug: 'nuwara-eliya', dayNumber: 2, stopOrder: 2, notes: 'Working tea estates & Horton Plains' },
      { destinationSlug: 'ella', dayNumber: 4, stopOrder: 3, notes: 'Nine Arches Bridge & highland viewpoints' },
    ],
  },
  {
    title: 'Romantic Ceylon & Private Villas',
    slug: 'romantic-ceylon-private-villas',
    category: 'honeymoon',
    durationDays: 7,
    durationNights: 6,
    startingPrice: 1180,
    originalPrice: 1390,
    summary:
      'Candlelit tea-estate dinners, scenic mountain train journeys, and secluded beachfront pool villas.',
    description:
      'Crafted exclusively for honeymooners and couples celebrating special milestones. Unhurried pacing, private chauffeured transfers, and Sri Lanka’s most intimate boutique hideaways.',
    inclusions: [
      'Executive Sedan or Luxury SUV with private chauffeur',
      'Curated sunset & boutique villa routing',
      'Complimentary Wi-Fi & chilled refreshments on board',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'International flights & travel insurance',
      'Optional private dining upgrades & excursions',
    ],
    coverImageUrl: '/images/pkg-honeymoon.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'sigiriya', dayNumber: 1, stopOrder: 1, notes: 'Secluded jungle retreat & sunrise rock views' },
      { destinationSlug: 'castlereagh', dayNumber: 3, stopOrder: 2, notes: 'Heritage tea planter bungalow stay' },
      { destinationSlug: 'tangalle', dayNumber: 5, stopOrder: 3, notes: 'Private coastal pool villa & sunset dinner' },
    ],
  },
  {
    title: 'Ancient Kingdoms & Sacred Temples',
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
    inclusions: [
      'Private A/C sedan or SUV with licensed chauffeur-guide',
      'All fuel, highway tolls, parking & bottled water',
      'Flexible sunrise & sunset monument timing',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'International flights & ETA visa',
      'Cultural Triangle site entrance tickets (quoted transparently)',
    ],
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
    title: 'Northern Heritage & East Coast Odyssey',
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
    inclusions: [
      'Private long-distance touring vehicle & chauffeur-guide',
      'All fuel, driver accommodation & local routing',
      'Curated northern culinary recommendations',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'International airfare & travel insurance',
      'Boat charters & personal expenses',
    ],
    coverImageUrl: '/images/theme-cultural.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'anuradhapura', dayNumber: 1, stopOrder: 1, notes: 'Ancient northern capital & Mihintale' },
      { destinationSlug: 'jaffna', dayNumber: 3, stopOrder: 2, notes: 'Nallur Kovil, Jaffna Fort & northern flavors' },
      { destinationSlug: 'trincomalee', dayNumber: 6, stopOrder: 3, notes: 'Nilaveli beach & Pigeon Island reefs' },
    ],
  },
  {
    title: 'Highland Peaks & Cloud Forest Trek',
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
    inclusions: [
      'Hill-country SUV or high-clearance private van',
      'Experienced mountain chauffeur & luggage transfers',
      'All fuel, tolls & trailhead drop-offs',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'National park trekking permits (at official rates)',
      'Personal hiking gear & lunches',
    ],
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
    title: 'Leopards, Elephants & Rainforest Trail',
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
    inclusions: [
      'Private A/C SUV or KDH van with dedicated camera/luggage space',
      'Vetted ethical safari jeep coordination at each park',
      'All fuel, highway tolls & chauffeur expenses',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'Official national park entry & jeep fees',
      'International flights & personal gratuities',
    ],
    coverImageUrl: '/images/theme-wildlife.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'wilpattu', dayNumber: 1, stopOrder: 1, notes: 'Uncrowded leopard & villu lake safari' },
      { destinationSlug: 'minneriya', dayNumber: 3, stopOrder: 2, notes: 'Great Asian elephant gathering' },
      { destinationSlug: 'udawalawe', dayNumber: 5, stopOrder: 3, notes: 'Savannah elephant herds & transit home' },
      { destinationSlug: 'sinharaja', dayNumber: 7, stopOrder: 4, notes: 'Guided endemic bird & rainforest trek' },
    ],
  },
  {
    title: 'East Coast Summer Sun & Surf Escape',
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
    inclusions: [
      'Private A/C vehicle with surf/luggage storage',
      'Experienced east-coast chauffeur-guide',
      'All fuel, parking & coastal transfers',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'Snorkeling boat charters & surf board rentals',
      'Personal meals & beverages',
    ],
    coverImageUrl: '/images/theme-beaches.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'trincomalee', dayNumber: 1, stopOrder: 1, notes: 'Nilaveli beach & Pigeon Island snorkeling' },
      { destinationSlug: 'pasikudah', dayNumber: 3, stopOrder: 2, notes: 'Shallow reef-protected turquoise lagoon' },
      { destinationSlug: 'arugam-bay', dayNumber: 5, stopOrder: 3, notes: 'Surf coves & Pottuvil lagoon safari' },
      { destinationSlug: 'kumana', dayNumber: 6, stopOrder: 4, notes: 'Quiet mangrove bird & wildlife sanctuary' },
    ],
  },
  {
    title: 'Golden South Coast & Whale Discovery',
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
    inclusions: [
      'Private A/C sedan or luxury van',
      'Southern Expressway tolls, fuel & airport transfers',
      'Ethical whale-watching operator coordination',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'Whale-watching cruise tickets',
      'Personal dining & water sports',
    ],
    coverImageUrl: '/images/pkg-family.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'bentota', dayNumber: 1, stopOrder: 1, notes: 'Golden shoreline & Madu River mangroves' },
      { destinationSlug: 'galle', dayNumber: 2, stopOrder: 2, notes: 'UNESCO Dutch Fort & lighthouse sunset' },
      { destinationSlug: 'mirissa', dayNumber: 4, stopOrder: 3, notes: 'Coconut Tree Hill & blue-whale cruise' },
    ],
  },
  {
    title: 'Authentic Ceylon Ayurveda & Holistic Retreat',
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
    inclusions: [
      'Private quiet luxury transfer vehicle & chauffeur',
      'Airport VIP meet-and-greet & all coastal transfers',
      'Curated ethical herbal & wellness estate visits',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'In-resort medical Ayurveda treatment packages (quoted directly)',
      'International flights & personal expenses',
    ],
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
    title: 'Forest Silence & Spice Hills Wellness',
    slug: 'forest-silence-spice-wellness',
    category: 'wellness',
    durationDays: 5,
    durationNights: 4,
    startingPrice: 740,
    originalPrice: 880,
    summary:
      'Reconnect with nature across Kandalama jungle sanctuaries, Matale’s aromatic herbal hills, and misty lakes.',
    description:
      'Escape urban noise into Sri Lanka’s tranquil forest lakes and botanical foothills. Designed for slow mornings, herbal spa therapies, and authentic organic Ceylon cuisine.',
    inclusions: [
      'Private A/C SUV or Executive Sedan',
      'Experienced wellness-paced chauffeur-guide',
      'All fuel, tolls & bottled spring water',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'Spa treatments & personal wellness extras',
      'International airfare & visa',
    ],
    coverImageUrl: '/images/pkg-heritage.webp',
    isFeatured: false,
    stops: [
      { destinationSlug: 'kandalama', dayNumber: 1, stopOrder: 1, notes: 'Forest sanctuary & dawn lake birdwatching' },
      { destinationSlug: 'matale', dayNumber: 3, stopOrder: 2, notes: 'Organic spice hills & rock temple serenity' },
      { destinationSlug: 'kandy', dayNumber: 4, stopOrder: 3, notes: 'Botanical gardens & highland relaxation' },
    ],
  },
  {
    title: 'Ultra-Luxury Boutique Villas & Lagoons',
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
    inclusions: [
      'Chauffeured Luxury SUV or Executive Sedan',
      'VIP airport reception & private coastal transfers',
      '24/7 dedicated ZEYLANRO WhatsApp concierge',
      'Zero-Commission Tourist Detour Pledge',
    ],
    exclusions: [
      'Private yacht charters & seaplane upgrades (available on request)',
      'International flights & travel insurance',
    ],
    coverImageUrl: '/images/pkg-honeymoon.webp',
    isFeatured: true,
    stops: [
      { destinationSlug: 'negombo-lagoon', dayNumber: 1, stopOrder: 1, notes: 'Private sunset lagoon pavilion arrival' },
      { destinationSlug: 'kalpitiya', dayNumber: 2, stopOrder: 2, notes: 'Barefoot sandbars & spinner dolphins' },
      { destinationSlug: 'thalpe', dayNumber: 5, stopOrder: 3, notes: 'Beachfront pool villa & Galle Fort dining' },
      { destinationSlug: 'weligama', dayNumber: 7, stopOrder: 4, notes: 'Cliffside infinity pool & sunset catamaran' },
    ],
  },
];

async function seedCatalog(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const agencyResult = await client.query<{ id: string }>(
      `SELECT id FROM agencies WHERE slug = 'zeylanro-travels' LIMIT 1`
    );
    const agency = agencyResult.rows[0];
    if (!agency) {
      throw new Error('Default agency not found. Please run npm run db:seed first.');
    }

    const destinationIdBySlug = new Map<string, string>();

    for (const dest of DESTINATIONS) {
      const res = await client.query<{ id: string }>(
        `
        INSERT INTO destinations (
          agency_id, name, slug, category, region,
          drive_from_colombo, best_season, ideal_stay,
          summary, description, highlights, attractions,
          image_url, is_featured, is_published
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14, TRUE)
        ON CONFLICT (agency_id, slug) DO UPDATE SET
          name = EXCLUDED.name,
          category = EXCLUDED.category,
          region = EXCLUDED.region,
          drive_from_colombo = EXCLUDED.drive_from_colombo,
          best_season = EXCLUDED.best_season,
          ideal_stay = EXCLUDED.ideal_stay,
          summary = EXCLUDED.summary,
          description = EXCLUDED.description,
          highlights = EXCLUDED.highlights,
          attractions = EXCLUDED.attractions,
          image_url = EXCLUDED.image_url,
          is_featured = EXCLUDED.is_featured
        RETURNING id
        `,
        [
          agency.id,
          dest.name,
          dest.slug,
          dest.category,
          dest.region,
          dest.driveFromColombo,
          dest.bestSeason,
          dest.idealStay,
          dest.summary,
          dest.description,
          JSON.stringify(dest.highlights),
          JSON.stringify(dest.attractions),
          dest.imageUrl,
          dest.isFeatured,
        ]
      );
      if (res.rows[0]) {
        destinationIdBySlug.set(dest.slug, res.rows[0].id);
      }
    }

    for (const route of ROUTES) {
      const originId = destinationIdBySlug.get(route.from);
      const targetId = destinationIdBySlug.get(route.to);
      if (!originId || !targetId) continue;

      await client.query(
        `
        INSERT INTO destination_routes (
          agency_id, origin_destination_id, target_destination_id,
          duration_minutes, distance_km, notes
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (agency_id, origin_destination_id, target_destination_id) DO UPDATE SET
          duration_minutes = EXCLUDED.duration_minutes,
          distance_km = EXCLUDED.distance_km,
          notes = EXCLUDED.notes
        `,
        [agency.id, originId, targetId, route.minutes, route.km, route.notes]
      );
    }

    for (const pkg of CURATED_TOUR_PACKAGES) {
      const pkgRes = await client.query<{ id: string }>(
        `
        INSERT INTO tour_packages (
          agency_id, title, slug, category,
          duration_days, duration_nights, starting_price, original_price,
          summary, description, inclusions, exclusions,
          cover_image_url, is_featured, is_published
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14, TRUE)
        ON CONFLICT (agency_id, slug) DO UPDATE SET
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          duration_days = EXCLUDED.duration_days,
          duration_nights = EXCLUDED.duration_nights,
          starting_price = EXCLUDED.starting_price,
          original_price = EXCLUDED.original_price,
          summary = EXCLUDED.summary,
          description = EXCLUDED.description,
          inclusions = EXCLUDED.inclusions,
          exclusions = EXCLUDED.exclusions,
          cover_image_url = EXCLUDED.cover_image_url,
          is_featured = EXCLUDED.is_featured
        RETURNING id
        `,
        [
          agency.id,
          pkg.title,
          pkg.slug,
          pkg.category,
          pkg.durationDays,
          pkg.durationNights,
          pkg.startingPrice,
          pkg.originalPrice,
          pkg.summary,
          pkg.description,
          JSON.stringify(pkg.inclusions),
          JSON.stringify(pkg.exclusions),
          pkg.coverImageUrl,
          pkg.isFeatured,
        ]
      );

      const packageId = pkgRes.rows[0]?.id;
      if (!packageId) continue;

      await client.query(`DELETE FROM tour_package_destinations WHERE package_id = $1`, [
        packageId,
      ]);

      for (const stop of pkg.stops) {
        const destId = destinationIdBySlug.get(stop.destinationSlug);
        if (!destId) continue;
        await client.query(
          `
          INSERT INTO tour_package_destinations (
            package_id, destination_id, day_number, stop_order, notes
          )
          VALUES ($1, $2, $3, $4, $5)
          `,
          [packageId, destId, stop.dayNumber, stop.stopOrder, stop.notes]
        );
      }
    }

    await client.query('COMMIT');
    console.log(
      `Catalog seed complete: ${DESTINATIONS.length} destinations, ${ROUTES.length} routes, ${CURATED_TOUR_PACKAGES.length} tour packages.`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seedCatalog().catch((err: unknown) => {
  console.error('Catalog seed failed:', err);
  process.exit(1);
});
