export interface IndiaDestination {
  id: string;
  name: string;
  region: string;
  terrain: 'Himalayas' | 'Heritage' | 'Monsoon & Backwaters' | 'Islands';
  tagline: string;
  description: string;
  dmsCoords: string;
  elevation: string;
  bestSeason: string;
  duration: string;
  image: string;
  highlights: string[];
}

export const FLAGSHIP_DESTINATIONS: IndiaDestination[] = [
  {
    id: 'ladakh',
    name: 'LADAKH',
    region: 'Trans-Himalaya · Jammu & Kashmir',
    terrain: 'Himalayas',
    tagline: 'High-altitude lunar passes, cobalt Pangong waters, and timeless cliffside gompas.',
    description:
      'Trace wind-carved mountain passes above 5,000 meters where prayer flags cut across vast ochre valleys and glass-still glacial lakes reflect the thin Himalayan sky.',
    dmsCoords: `[ 34° 09' 09" N, 77° 34' 37" E ]`,
    elevation: '3,500m – 5,359m',
    bestSeason: 'Jun – Sep',
    duration: '6 – 9 Days',
    image: '/images/ladakh-4k.jpg',
    highlights: ['Pangong Tso Dawn Camp', 'Khardung La Ridge Traverse', 'Thiksey Dawn Chant'],
  },
  {
    id: 'spiti',
    name: 'SPITI VALLEY',
    region: 'Cold Desert · Himachal Pradesh',
    terrain: 'Himalayas',
    tagline: 'Thousand-year-old mud monasteries perched above wild silver riverbeds.',
    description:
      'Enter one of Earth’s highest inhabited cold deserts—where fossil-rich ridges meet stark starlit plateaus and quiet Himalayan hamlets suspended in clouds.',
    dmsCoords: `[ 32° 14' 46" N, 78° 02' 05" E ]`,
    elevation: '3,810m – 4,580m',
    bestSeason: 'May – Oct',
    duration: '7 Days',
    image: '/images/spiti-4k.jpg',
    highlights: ['Key Monastery Terrace', 'Chandratal Glacial Basin', 'Pin Valley Wildlife Corridor'],
  },
  {
    id: 'jaipur',
    name: 'JAIPUR',
    region: 'Aravalli Foothills · Rajasthan',
    terrain: 'Heritage',
    tagline: 'Rose-terracotta palaces, geometric astronomical sundials, and royal stepwells.',
    description:
      'Step inside carved sandstone ramparts glowing warm amber at twilight, linking centuries-old Rajput forts with intimate courtyard craft ateliers.',
    dmsCoords: `[ 26° 55' 26" N, 75° 49' 36" E ]`,
    elevation: '431m Elevation',
    bestSeason: 'Oct – Mar',
    duration: '3 – 4 Days',
    image: '/images/jaipur-4k.jpg',
    highlights: ['Amer Fort Hilltop Walk', 'Jantar Mantar Equinox Deck', 'Panna Meena Kund Steps'],
  },
  {
    id: 'udaipur',
    name: 'UDAIPUR',
    region: 'Mewar Lake Basin · Rajasthan',
    terrain: 'Heritage',
    tagline: 'Floating white-marble lake pavilions framed by misty Aravalli hills.',
    description:
      'Drift across twilight waters toward carved lakeside stone terraces, hidden garden havelis, and centuries-old miniature art traditions.',
    dmsCoords: `[ 24° 34' 46" N, 73° 41' 09" E ]`,
    elevation: '598m Elevation',
    bestSeason: 'Sep – Mar',
    duration: '3 – 4 Days',
    image: '/images/udaipur-4k.jpg',
    highlights: ['Lake Pichola Dusk Sail', 'City Palace Crystal Gallery', 'Monsoon Palace Ridge'],
  },
  {
    id: 'hampi',
    name: 'HAMPI',
    region: 'Tungabhadra Gorge · Karnataka',
    terrain: 'Heritage',
    tagline: 'Sunlit monolithic boulder horizons and carved Vijaynagara stone colonnades.',
    description:
      'Explore an otherworldly valley strewn with giant granite tors and 14th-century sacred architecture rising cleanly beside banana groves and winding granite rivers.',
    dmsCoords: `[ 15° 20' 06" N, 76° 27' 36" E ]`,
    elevation: '467m Elevation',
    bestSeason: 'Nov – Feb',
    duration: '3 Days',
    image: '/images/hampi-4k.jpg',
    highlights: ['Vittala Musical Pillars', 'Matanga Hill Sunrise', 'Coracle River Crossing'],
  },
  {
    id: 'kerala',
    name: 'KERALA',
    region: 'Malabar Backwaters & Munnar · South India',
    terrain: 'Monsoon & Backwaters',
    tagline: 'Emerald palm-lined water labyrinths and cool spice-scented tea ridges.',
    description:
      'Glide aboard a teak Kettuvallam houseboat through mirror-still lagoons before climbing into cloud-wrapped Western Ghats plantations.',
    dmsCoords: `[ 09° 29' 53" N, 76° 20' 19" E ]`,
    elevation: 'Sea Level – 2,100m',
    bestSeason: 'Sep – Mar',
    duration: '5 – 7 Days',
    image: '/images/kerala-4k.jpg',
    highlights: ['Alleppey Backwater Dawn', 'Munnar Mist Trails', 'Fort Kochi Spice Harbor'],
  },
  {
    id: 'meghalaya',
    name: 'MEGHALAYA',
    region: 'East Khasi Hills · Northeast India',
    terrain: 'Monsoon & Backwaters',
    tagline: 'Hand-woven living root bridges suspended above emerald canyon waterfalls.',
    description:
      'Walk among the cloud forests of the Khasi Plateau where ancient banyan roots span roaring monsoon rivers and crystal karst pools glow beneath rainforest canopies.',
    dmsCoords: `[ 25° 16' 13" N, 91° 43' 51" E ]`,
    elevation: '1,490m Plateau',
    bestSeason: 'Oct – Apr',
    duration: '5 Days',
    image: '/images/meghalaya-4k.jpg',
    highlights: ['Nongriat Double-Decker Roots', 'Dawki Glass River', 'Nohkalikai Cloud Cliff'],
  },
  {
    id: 'andaman',
    name: 'ANDAMAN',
    region: 'Swaraj Dweep · Bay of Bengal',
    terrain: 'Islands',
    tagline: 'Untouched white-sand crescents framed by ancient rainforest and coral reefs.',
    description:
      'Step off India’s mainland grid into turquoise island waters rich with bioluminescent lagoons, pelagic reefs, and quiet coastal palms.',
    dmsCoords: `[ 11° 59' 56" N, 92° 58' 51" E ]`,
    elevation: 'Bay of Bengal',
    bestSeason: 'Nov – Apr',
    duration: '4 – 6 Days',
    image: '/images/andaman-4k.jpg',
    highlights: ['Radhanagar Sunset Crescent', 'Havelock Reef Drift', 'Mangrove Bioluminescence'],
  },
];
