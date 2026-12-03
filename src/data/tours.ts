export type TourCategory =
  | 'Heritage'
  | 'Himalayas'
  | 'Nature'
  | 'Adventure'
  | 'Spiritual'
  | 'Wildlife'
  | 'Honeymoon';

export interface IndiaTour {
  id: string;
  title: string;
  circuit: string;
  summary: string;
  categories: TourCategory[];
  seasonalPick?: boolean;
  priceInr: number;
  duration: string;
  image: string;
  bestSeason: string;
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
  featured: boolean;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export const TOUR_CATEGORIES: ('All Tours' | TourCategory)[] = [
  'All Tours',
  'Heritage',
  'Himalayas',
  'Nature',
  'Adventure',
  'Spiritual',
  'Wildlife',
  'Honeymoon',
];

export const INDIA_TOURS: IndiaTour[] = [
  {
    id: 'golden-triangle-imperial',
    title: 'Golden Triangle Imperial Route',
    circuit: 'Delhi · Agra · Jaipur',
    summary:
      'Step into Mughal symphonies, sunrise marble courtyards, and hilltop Rajputana citadels on India’s classic circuit.',
    categories: ['Heritage'],
    seasonalPick: true,
    priceInr: 68500,
    duration: '6D / 5N',
    image: '/images/taj-sunrise-4k.jpg',
    bestSeason: 'Oct — Mar',
    highlights: [
      'Private sunrise entry at Taj Mahal before day crowds arrive',
      'Heritage haveli walk through Old Delhi & Amber Fort ramparts',
      'Boutique palace stays crafted around Mewar and Jaipur craft quarters',
      'Chauffeur-driven private overland circuit across Rajasthan & Agra',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Old & New Delhi Gateways', detail: 'Humayun’s Tomb sunset walk & Shahjahanabad spice heritage lanes.' },
      { day: 'Day 02–03', title: 'Agra Dawn Marble', detail: 'First-light Taj Mahal entry, Agra Fort red sandstone pavilions & Fatehpur Sikri.' },
      { day: 'Day 04–06', title: 'Pink City Courtyards', detail: 'Amber hilltop ramparts, Hawa Mahal dawn light & private textile ateliers.' },
    ],
    featured: true,
  },
  {
    id: 'ladakh-pangong-sky-pass',
    title: 'Ladakh & Pangong Sky Pass',
    circuit: 'Leh · Nubra Valley · Pangong Tso',
    summary:
      'Cross high Himalayan mountain passes above 17,000 ft between glacier valleys, whitewashed monasteries, and mirror lakes.',
    categories: ['Himalayas', 'Adventure'],
    seasonalPick: true,
    priceInr: 89000,
    duration: '7D / 6N',
    image: '/images/ladakh-4k.jpg',
    bestSeason: 'May — Sep',
    highlights: [
      'Gradual altitude acclimatization in Leh with private monastery scholars',
      'Scenic drive across Khardung La into Nubra sand dunes & alpine camps',
      'Stargazing suite evening beside iridescent waters at Pangong Tso',
      'Heated glamping pavilions & oxygen-supported SUV fleet throughout',
    ],
    itinerary: [
      { day: 'Day 01–02', title: 'Leh Acclimatization & Thiksey', detail: 'Rest & gentle walks around Shanti Stupa and dawn chanting at Thiksey.' },
      { day: 'Day 03–04', title: 'Khardung La & Nubra', detail: 'Cross high snow ridges to Diskit Monastery and Bactrian dunes.' },
      { day: 'Day 05–07', title: 'Pangong Lake & Chang La', detail: 'Shyok river route to sapphire glacial shores before returning to Leh.' },
    ],
    featured: true,
  },
  {
    id: 'royal-rajasthan-jaisalmer-udaipur',
    title: 'Thar Dunes & Udaipur Palaces',
    circuit: 'Jaisalmer · Jodhpur · Udaipur',
    summary:
      'Traverse golden sandstone desert bastions, indigo lanes, and marble lake palaces with private sunset cruises.',
    categories: ['Heritage', 'Honeymoon'],
    priceInr: 94500,
    duration: '7D / 6N',
    image: '/images/jaisalmer-4k.jpg',
    bestSeason: 'Nov — Feb',
    highlights: [
      'Living Sonar Quila sandstone battlement tour in Jaisalmer at golden hour',
      'Private desert star-deck dining amidst wind-carved Thar dunes',
      'Mehrangarh blue-city ramparts & lake barge sunset across Lake Pichola',
      'Handpicked heritage havelis and lakeside suites across Mewar & Marwar',
    ],
    itinerary: [
      { day: 'Day 01–02', title: 'Jaisalmer Golden Fortress', detail: 'Sonar Quila havelis, Gadisar Lake & twilight Thar dune camp.' },
      { day: 'Day 03–04', title: 'Jodhpur Blue Quarter', detail: 'Mehrangarh battlements & old clock-tower spice artisan quarter.' },
      { day: 'Day 05–07', title: 'Udaipur Lake Palaces', detail: 'Private twilight boat cruise around Jag Mandir & City Palace terraces.' },
    ],
    featured: true,
  },
  {
    id: 'kerala-munnar-backwaters',
    title: 'Kerala Munnar & Alleppey Sail',
    circuit: 'Kochi · Munnar · Alleppey',
    summary:
      'Drift from misty emerald tea estates in the Western Ghats down to quiet teak houseboats gliding palm-lined lagoons.',
    categories: ['Nature', 'Honeymoon'],
    priceInr: 72000,
    duration: '6D / 5N',
    image: '/images/munnar-4k.jpg',
    bestSeason: 'Sep — Mar',
    highlights: [
      'Dawn walk across mist-veiled Munnar high-range tea ridges',
      'Private staffed cedar-wood kettlevallam cruise through Vembanad channels',
      'Fort Kochi colonial lanes, spice warehouses & curated Ayurvedic rituals',
      'Farm-to-table coastal Malabar cuisine served on water at dusk',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Fort Kochi Spice Quarter', detail: 'Chinese fishing nets at dusk, Dutch Palace murals & heritage café lane.' },
      { day: 'Day 02–03', title: 'Munnar Cloud Valleys', detail: 'Sunrise ridge drive, tea tasting & Shola forest wildlife sanctuary trail.' },
      { day: 'Day 04–06', title: 'Alleppey Backwater Drift', detail: 'Overnight private rice-barge cruise past coconut villages and lotus fields.' },
    ],
    featured: true,
  },
  {
    id: 'varanasi-sacred-ganga',
    title: 'Varanasi & Sacred Ganga Dawn',
    circuit: 'Varanasi Ghats · Sarnath · Rishikesh',
    summary:
      'Witness ancient stone riverfront steps illuminated by brass lamps and tranquil dawn wooden boats along the Ganges.',
    categories: ['Spiritual', 'Heritage'],
    priceInr: 62000,
    duration: '5D / 4N',
    image: '/images/varanasi-4k.jpg',
    bestSeason: 'Oct — Mar',
    highlights: [
      'Private dawn & twilight wooden bajra boat along Dasaswamedh to Assi Ghat',
      'Intimate courtyard classical bansuri & sitar concert after Ganga Aarti',
      'Guided mindfulness retreat in Rishikesh Himalayan river foothills',
      'Sarnath stupa sanctuary excursion with historical storytellers',
    ],
    itinerary: [
      { day: 'Day 01–02', title: 'Ancient Kashi Riverfront', detail: 'Dawn ghats by boat, silk weavers quarter & private evening Aarti overlook.' },
      { day: 'Day 03', title: 'Sarnath Calm & Flight West', detail: 'Buddhist deer-park ruins before flying north to Dehradun foothills.' },
      { day: 'Day 04–05', title: 'Rishikesh Himalayan Ganga', detail: 'Suspension bridge trails, cedar canyon walks & evening river chime.' },
    ],
    featured: true,
  },
  {
    id: 'meghalaya-clouds-bridges',
    title: 'Meghalaya Clouds & Root Bridges',
    circuit: 'Shillong · Cherrapunji · Dawki',
    summary:
      'Hike living bio-engineered tree bridges, sapphire canyons, and misty plateau waterfalls in the Abode of Clouds.',
    categories: ['Adventure', 'Nature'],
    priceInr: 76500,
    duration: '6D / 5N',
    image: '/images/meghalaya-4k.jpg',
    bestSeason: 'Oct — May',
    highlights: [
      'Privately guided trek down to Nongriat’s double-decker living root bridge',
      'Nohkalikai canyon clifftop overlooks above mist-filled emerald plunges',
      'Crystal-clear Umngot river kayaking & glass-water canyon boat float in Dawki',
      'Boutique pine-forest cottages overlooking Shillong’s Khasi hills',
    ],
    itinerary: [
      { day: 'Day 01–02', title: 'Shillong & Laitlum Ridge', detail: 'Pine lakes, Khasi culinary evenings & dramatic misty gorge plateaus.' },
      { day: 'Day 03–04', title: 'Cherrapunji Root Trails', detail: 'Nohkalikai Falls cliff walk & full-day canyon trek to Nongriat bridges.' },
      { day: 'Day 05–06', title: 'Dawki & Mawlynnong', detail: 'Translucent river waters, bamboo skywalks & return via Guwahati.' },
    ],
    featured: true,
  },
  // ─── EXPANDED CATALOG FOR "EXPLORE MORE TOURS" PAGE ───────────────────────
  {
    id: 'ranthambore-bengal-trail',
    title: 'Ranthambore Royal Bengal Trail',
    circuit: 'Jaipur · Ranthambore Reserve',
    summary:
      'Track elusive Bengal tigers amidst 10th-century forest ruins, banyan groves, and tranquil padam talao lakes.',
    categories: ['Wildlife', 'Nature'],
    seasonalPick: true,
    priceInr: 58500,
    duration: '4D / 3N',
    image: '/images/ranthambore-4k.jpg',
    bestSeason: 'Nov — May',
    highlights: [
      'Private 4×4 open-gypsy game drives across prime tiger zones 1–5',
      'Veteran conservationist naturalist accompanying morning & dusk safaris',
      'Ranthambore hilltop fort exploration overlooking wild crocodile lakes',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrival at Aravalli Edge', detail: 'Evening lodge fire & briefing on Ranthambore’s tiger territories.' },
      { day: 'Day 02–03', title: 'Core Zone Safaris & Fort', detail: 'Four private safaris across lakeside meadows & ancient fort temples.' },
      { day: 'Day 04', title: 'Final Dawn Drive', detail: 'Sunrise jungle track before transfer onward to Jaipur airport.' },
    ],
    featured: false,
  },
  {
    id: 'spiti-winter-monastery',
    title: 'Spiti Valley Monastery Route',
    circuit: 'Shimla · Tabo · Kaza · Key',
    summary:
      'Journey through dramatic cold-desert plateaus to thousand-year clay monasteries perched high above frozen rivers.',
    categories: ['Himalayas', 'Adventure'],
    priceInr: 84000,
    duration: '8D / 7N',
    image: '/images/spiti-4k.jpg',
    bestSeason: 'Jun — Oct',
    highlights: [
      'Morning prayer tea with resident lamas inside cliffside Key Monastery',
      'High-altitude fossil villages of Langza, Hikkim & Komic above 14,500 ft',
      'UNESCO-era clay murals inside 1,000-year-old Tabo Monastery',
    ],
    itinerary: [
      { day: 'Day 01–03', title: 'Kinnaur Gorge & Nako', detail: 'Gradual ascent past deep Sutlej cliffs into alpine willow villages.' },
      { day: 'Day 04–06', title: 'Kaza, Key & High Villages', detail: 'Key Monastery panoramas, Kibber snow plateaus & Chicham Bridge.' },
      { day: 'Day 07–08', title: 'Pin Valley & Return', detail: 'Untouched Kungri trails before descending via Manali or Shimla.' },
    ],
    featured: false,
  },
  {
    id: 'hampi-vijayanagara-boulders',
    title: 'Hampi Vijayanagara Ruins Trail',
    circuit: 'Hampi · Badami · Aihole',
    summary:
      'Cycle and hike across surreal granite boulder valleys studded with 14th-century stone chariots and sunset temples.',
    categories: ['Heritage', 'Adventure'],
    priceInr: 54000,
    duration: '5D / 4N',
    image: '/images/hampi-4k.jpg',
    bestSeason: 'Oct — Feb',
    highlights: [
      'Matanga Hill sunrise hike above Tungabhadra river & emerald banana groves',
      'Private archaeological guide through Vittala Stone Chariot & Royal Enclosure',
      'Badami red-sandstone cave temples carved into ancient cliff amphitheatres',
    ],
    itinerary: [
      { day: 'Day 01–02', title: 'Hampi Royal Monuments', detail: 'Virupaksha gopuram, Vittala Stone Chariot & Matanga Hill dusk.' },
      { day: 'Day 03–04', title: 'Tungabhadra & Badami Caves', detail: 'Coracle river ferry to Anegundi ruins before Badami cave reliefs.' },
      { day: 'Day 05', title: 'Aihole & Departure', detail: 'Early Chalukyan temple geometry walk before Hubli airport drop.' },
    ],
    featured: false,
  },
  {
    id: 'andaman-havelock-reef',
    title: 'Andaman Emerald Reef Escape',
    circuit: 'Port Blair · Havelock · Neil',
    summary:
      'Slip away to white crescent coves, bioluminescent night kayaks, and coral walls across the Andaman Sea.',
    categories: ['Honeymoon', 'Nature'],
    priceInr: 79500,
    duration: '6D / 5N',
    image: '/images/andaman-4k.jpg',
    bestSeason: 'Nov — Apr',
    highlights: [
      'Sunset beach pavilions along Asia-renowned Radhanagar powder sands',
      'Private guided scuba or reef snorkel at Elephant & Neil coral lagoons',
      'Bioluminescent mangrove night kayak under clear island skies',
    ],
    itinerary: [
      { day: 'Day 01–03', title: 'Havelock Forest Villas', detail: 'Catamaran crossing, Radhanagar dusk & Elephant Reef sea exploration.' },
      { day: 'Day 04–05', title: 'Neil Island Slow Coral', detail: 'Natural bridge rock pools, untouched Laxmanpur beaches & starlit dinner.' },
      { day: 'Day 06', title: 'Port Blair & Beyond', detail: 'Morning harbour breeze & island market visit before outbound flight.' },
    ],
    featured: false,
  },
  {
    id: 'sikkim-kanchenjunga-circuit',
    title: 'Sikkim Kanchenjunga & Lakes',
    circuit: 'Gangtok · Lachen · Gurudongmar',
    summary:
      'Trace eastern Himalayan rhododendron passes up to sacred glacial Gurudongmar Lake beneath towering Kanchenjunga.',
    categories: ['Himalayas', 'Nature'],
    priceInr: 74500,
    duration: '6D / 5N',
    image: '/images/sikkim-4k.jpg',
    bestSeason: 'Mar — Jun',
    highlights: [
      'Dawn views of snow-walled Kanchenjunga from quiet hillside retreats',
      'Scenic alpine climb through Yumesamdong meadows to Gurudongmar Lake',
      'Organic mountain monastery stays & Sikkimese momo tasting workshops',
    ],
    itinerary: [
      { day: 'Day 01–02', title: 'Gangtok Ridges & Rumtek', detail: 'Organic craft markets & quiet Rumtek monastery courtyards.' },
      { day: 'Day 03–04', title: 'Lachen & Gurudongmar', detail: 'Morning climb to sky-high glacial waters reflecting snow walls.' },
      { day: 'Day 05–06', title: 'Yumthang & Return', detail: 'Valley of rhododendrons trail before descending back to Bagdogra.' },
    ],
    featured: false,
  },
  {
    id: 'udaipur-goa-atelier-coast',
    title: 'Udaipur Courtyard to South Goa',
    circuit: 'Udaipur Palaces · South Goa Coves',
    summary:
      'Combine regal marble courtyard evenings in Mewar with tranquil crescent beaches and Portuguese villas along Goa’s south coast.',
    categories: ['Honeymoon', 'Heritage'],
    priceInr: 86000,
    duration: '6D / 5N',
    image: '/images/udaipur-4k.jpg',
    bestSeason: 'Oct — Mar',
    highlights: [
      'Private Mewar rooftop candlelight dinner overlooking City Palace illumination',
      'Heritage Fontainhas Latin quarter walking tour & spice plantation lunch',
      'Quiet Palolem and Agonda south-coast sunset catamaran cruise',
    ],
    itinerary: [
      { day: 'Day 01–03', title: 'Udaipur Lake Tranquility', detail: 'Lake Pichola private cruise, Fateh Sagar sunset & marble suites.' },
      { day: 'Day 04–06', title: 'South Goa Coastal Drift', detail: 'Palm-shaded coves, Portuguese heritage lanes & ocean sunset sails.' },
    ],
    featured: false,
  },
];
