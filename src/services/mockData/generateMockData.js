import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Continent details
const continents = [
  { id: 'asia', name: 'Asia', code: 'AS', count: 48, rating: 4.6, image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80', description: 'Experience the mystical temples, vibrant street food, and neon-lit modern cities.' },
  { id: 'europe', name: 'Europe', code: 'EU', count: 44, rating: 4.7, image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=80', description: 'Explore centuries of history, romantic cities, alpine peaks, and rich culture.' },
  { id: 'africa', name: 'Africa', code: 'AF', count: 54, rating: 4.5, image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80', description: 'Unleash the wild safaris, vast deserts, spectacular coastlines, and ancient wonders.' },
  { id: 'north-america', name: 'North America', code: 'NA', count: 23, rating: 4.6, image: 'https://images.unsplash.com/photo-1485081669829-bacb8c7bb1f3?auto=format&fit=crop&w=1200&q=80', description: 'Discover natural national parks, high-tech cities, and diverse climates.' },
  { id: 'south-america', name: 'South America', code: 'SA', count: 12, rating: 4.6, image: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?auto=format&fit=crop&w=1200&q=80', description: 'Behold the Amazon rainforests, ancient Inca ruins, and colorful cultural festivals.' },
  { id: 'australia-oceania', name: 'Australia/Oceania', code: 'OC', count: 14, rating: 4.8, image: 'https://images.unsplash.com/photo-1524820197278-540916411e20?auto=format&fit=crop&w=1200&q=80', description: 'Relax in tropical paradises, explore coral reefs, and experience unique wildlife.' },
  { id: 'antarctica', name: 'Antarctica', code: 'AN', count: 1, rating: 4.9, image: 'https://images.unsplash.com/photo-1516690561799-46d8f74f90f6?auto=format&fit=crop&w=1200&q=80', description: 'Embark on an expedition to the end of the world, witnessing glaciers and raw nature.' }
];

// Mapping of 195 countries to their continents
const continentCountries = {
  'asia': [
    'Afghanistan', 'Armenia', 'Azerbaijan', 'Bahrain', 'Bangladesh', 'Bhutan', 'Brunei', 'Cambodia', 'China', 'Cyprus',
    'Georgia', 'India', 'Indonesia', 'Iran', 'Iraq', 'Israel', 'Japan', 'Jordan', 'Kazakhstan', 'Kuwait',
    'Kyrgyzstan', 'Laos', 'Lebanon', 'Malaysia', 'Maldives', 'Mongolia', 'Myanmar', 'Nepal', 'North Korea', 'Oman',
    'Pakistan', 'Palestine', 'Philippines', 'Qatar', 'Saudi Arabia', 'Singapore', 'South Korea', 'Sri Lanka', 'Syria', 'Taiwan',
    'Tajikistan', 'Thailand', 'Timor-Leste', 'Turkey', 'Turkmenistan', 'UAE', 'Uzbekistan', 'Vietnam', 'Yemen'
  ],
  'europe': [
    'Albania', 'Andorra', 'Austria', 'Belarus', 'Belgium', 'Bosnia and Herzegovina', 'Bulgaria', 'Croatia', 'Czech Republic', 'Denmark',
    'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Kosovo',
    'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova', 'Monaco', 'Montenegro', 'Netherlands', 'North Macedonia',
    'Norway', 'Poland', 'Portugal', 'Romania', 'Russia', 'San Marino', 'Serbia', 'Slovakia', 'Slovenia', 'Spain',
    'Sweden', 'Switzerland', 'Ukraine', 'United Kingdom', 'Vatican City'
  ],
  'africa': [
    'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cameroon', 'Central African Republic', 'Chad',
    'Comoros', 'DR Congo', 'Republic of the Congo', 'Cote d\'Ivoire', 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini', 'Ethiopia',
    'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar',
    'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Rwanda',
    'Sao Tome and Principe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia', 'South Africa', 'South Sudan', 'Sudan', 'Tanzania', 'Togo',
    'Tunisia', 'Uganda', 'Zambia', 'Zimbabwe'
  ],
  'north-america': [
    'Antigua and Barbuda', 'Bahamas', 'Barbados', 'Belize', 'Canada', 'Costa Rica', 'Cuba', 'Dominica', 'Dominican Republic', 'El Salvador',
    'Grenada', 'Guatemala', 'Haiti', 'Honduras', 'Jamaica', 'Mexico', 'Nicaragua', 'Panama', 'Saint Kitts and Nevis', 'Saint Lucia',
    'Saint Vincent and the Grenadines', 'Trinidad and Tobago', 'United States'
  ],
  'south-america': [
    'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Guyana', 'Paraguay', 'Peru', 'Suriname',
    'Uruguay', 'Venezuela'
  ],
  'australia-oceania': [
    'Australia', 'Fiji', 'Kiribati', 'Marshall Islands', 'Micronesia', 'Nauru', 'New Zealand', 'Palau', 'Papua New Guinea', 'Samoa',
    'Solomon Islands', 'Tonga', 'Tuvalu', 'Vanuatu'
  ],
  'antarctica': [
    'Antarctica'
  ]
};

// Flags mappings for select key countries (using emojis)
const flags = {
  'India': '🇮🇳', 'Japan': '🇯🇵', 'Thailand': '🇹🇭', 'Singapore': '🇸🇬', 'Maldives': '🇲🇻',
  'France': '🇫🇷', 'Italy': '🇮🇹', 'Switzerland': '🇨🇭', 'Norway': '🇳🇴', 'Iceland': '🇮🇸', 'United Kingdom': '🇬🇧',
  'Egypt': '🇪🇬', 'Kenya': '🇰🇪', 'South Africa': '🇿🇦',
  'United States': '🇺🇸', 'Canada': '🇨🇦', 'Mexico': '🇲🇽', 'Costa Rica': '🇨🇷',
  'Brazil': '🇧🇷', 'Peru': '🇵🇪', 'Argentina': '🇦🇷',
  'Australia': '🇦🇺', 'New Zealand': '🇳🇿', 'Fiji': '🇫🇯',
  'Antarctica': '🇦🇳'
};

// Famous background images for key countries to make it look premium
const countryHeroImages = {
  'India': 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
  'Japan': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
  'Thailand': 'https://images.unsplash.com/photo-1528181304800-2f1908c39e63?auto=format&fit=crop&w=1200&q=80',
  'Singapore': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80',
  'Maldives': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
  'France': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
  'Italy': 'https://images.unsplash.com/photo-1529260830199-44552153d122?auto=format&fit=crop&w=1200&q=80',
  'Switzerland': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  'Norway': 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=1200&q=80',
  'Iceland': 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
  'United Kingdom': 'https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&w=1200&q=80',
  'Egypt': 'https://images.unsplash.com/photo-1503177119275-0aa32b31d468?auto=format&fit=crop&w=1200&q=80',
  'Kenya': 'https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?auto=format&fit=crop&w=1200&q=80',
  'South Africa': 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1200&q=80',
  'United States': 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
  'Canada': 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=1200&q=80',
  'Mexico': 'https://images.unsplash.com/photo-1512813583145-baaa340ef29f?auto=format&fit=crop&w=1200&q=80',
  'Costa Rica': 'https://images.unsplash.com/photo-1534430480872-3498386e7a08?auto=format&fit=crop&w=1200&q=80',
  'Brazil': 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1200&q=80',
  'Peru': 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1200&q=80',
  'Argentina': 'https://images.unsplash.com/photo-1589909202802-8f4aadce1849?auto=format&fit=crop&w=1200&q=80',
  'Australia': 'https://images.unsplash.com/photo-1523482596682-cd93a6e54520?auto=format&fit=crop&w=1200&q=80',
  'New Zealand': 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80',
  'Fiji': 'https://images.unsplash.com/photo-1540206395-68808572332f?auto=format&fit=crop&w=1200&q=80',
  'Antarctica': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80'
};

const defaultGenericImages = [
  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80'
];

// Rich detailed places for selected countries
const detailedPlaces = {
  // INDIA
  'india': [
    {
      id: 'taj-mahal',
      name: 'Taj Mahal, Agra',
      type: 'Historical',
      rating: 4.9,
      budget: 80,
      description: 'One of the Seven Wonders of the Ancient and Modern World. A white marble mausoleum commissioned in 1632 by the Mughal emperor Shah Jahan.',
      imageGallery: [
        'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Siddharth', rating: 5, comment: 'Breathtaking sunrise view. An absolute engineering and artistic masterpiece.' },
        { user: 'Elena', rating: 5, comment: 'Very crowded but totally worth it. The details on the marble are incredible.' }
      ],
      nearbyAttractions: ['Agra Fort', 'Mehtab Bagh', 'Fatehpur Sikri'],
      suggestedHotels: [
        { name: 'The Oberoi Amarvilas', price: 350, class: 'Luxury 5-Star' },
        { name: 'Taj Hotel Convention Centre', price: 110, class: 'Premium 4-Star' }
      ],
      suggestedTransportation: 'Express Train from Delhi, Private Cab',
      travelTips: 'Arrive early in the morning to avoid long queues and extreme heat. Cameras are allowed, but tripods are not.',
      bestMonths: 'October to March'
    },
    {
      id: 'goa-beaches',
      name: 'South Goa Beaches',
      type: 'Beaches',
      rating: 4.6,
      budget: 50,
      description: 'Stunning pristine beaches, scenic coconut groves, and relaxed shacks serving spicy seafood and local Goan port wine.',
      imageGallery: [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Rohit', rating: 4, comment: 'Palolem beach is fantastic. Calm water, great food, kayak rentals are cheap.' }
      ],
      nearbyAttractions: ['Cabo de Rama Fort', 'Dudhsagar Waterfalls', 'Anjuna Flea Market'],
      suggestedHotels: [
        { name: 'Taj Exotica Resort & Spa', price: 280, class: 'Luxury 5-Star' },
        { name: 'Caravela Beach Resort', price: 120, class: 'Premium 4-Star' }
      ],
      suggestedTransportation: 'Scooter rental (highly recommended), Prepaid Taxis',
      travelTips: 'Rent a scooter to explore hidden coves. Respect local customs and keep beaches clean.',
      bestMonths: 'November to February'
    },
    {
      id: 'leh-ladakh',
      name: 'Pangong Lake, Ladakh',
      type: 'Nature',
      rating: 4.8,
      budget: 120,
      description: 'An endorheic lake in the Himalayas situated at a height of about 4,350 m. It changes color throughout the day from blue to green and grey.',
      imageGallery: [
        'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1614092497645-cdb2e6a97825?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Meera', rating: 5, comment: 'The most surreal landscape I have ever seen. Starry nights are incredible.' }
      ],
      nearbyAttractions: ['Thiksey Monastery', 'Nubra Valley', 'Khardung La Pass'],
      suggestedHotels: [
        { name: 'The Grand Dragon Ladakh', price: 130, class: 'Premium 4-Star' },
        { name: 'Pangong Lake Luxury Camp', price: 70, class: 'Eco Camp' }
      ],
      suggestedTransportation: '4x4 SUV Rental, Shared Taxi',
      travelTips: 'Acclimatize in Leh for 48 hours to avoid high-altitude sickness. Outer Line Permit is required for foreign tourists.',
      bestMonths: 'June to September'
    }
  ],
  // JAPAN
  'japan': [
    {
      id: 'mount-fuji',
      name: 'Mount Fuji & Lake Kawaguchiko',
      type: 'Nature',
      rating: 4.9,
      budget: 110,
      description: 'The iconic snow-capped volcanic cone of Japan. Visited by millions for hikes, hot springs, and iconic photographs across the Fuji Five Lakes.',
      imageGallery: [
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1578633192903-c3900524599c?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Takeshi', rating: 5, comment: 'The view of Fuji reflection on Lake Kawaguchiko is unforgettable!' }
      ],
      nearbyAttractions: ['Chureito Pagoda', 'Fuji-Q Highland', 'Oshino Hakkai'],
      suggestedHotels: [
        { name: 'Ubuya Ryokan', price: 450, class: 'Traditional Luxury Ryokan' },
        { name: 'Fuji View Hotel', price: 180, class: 'Premium 4-Star' }
      ],
      suggestedTransportation: 'Highway Bus from Shinjuku, JR Train',
      travelTips: 'Visit in Spring for cherry blossoms or Autumn for colorful maple leaves framing the mountain.',
      bestMonths: 'March to May, September to November'
    },
    {
      id: 'kyoto-temples',
      name: 'Fushimi Inari-taisha & Arashiyama',
      type: 'Cultural',
      rating: 4.8,
      budget: 60,
      description: 'Explore the famous path of 10,000 bright vermilion torii gates winding up the sacred Mount Inari, and walk through Arashiyama bamboo forest.',
      imageGallery: [
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Sarah', rating: 5, comment: 'Walk all the way to the top of Fushimi Inari. It gets very quiet and mystical.' }
      ],
      nearbyAttractions: ['Kinkaku-ji (Golden Pavilion)', 'Kiyomizu-dera', 'Gion District'],
      suggestedHotels: [
        { name: 'Kyoto Yura Hotel', price: 240, class: 'Boutique Premium' },
        { name: 'Sora Niwa Terrace Kyoto', price: 160, class: 'Comfort 3-Star' }
      ],
      suggestedTransportation: 'Kyoto City Bus, Hankyu Railway',
      travelTips: 'Start hiking the Torii gates at 6:30 AM to beat the crowd and get empty photos.',
      bestMonths: 'October to April'
    }
  ],
  // SWITZERLAND
  'switzerland': [
    {
      id: 'interlaken',
      name: 'Jungfraujoch & Lauterbrunnen Valley',
      type: 'Nature',
      rating: 4.9,
      budget: 250,
      description: 'The Top of Europe! Lauterbrunnen is a valley of 72 waterfalls nestled between dramatic vertical cliffs. Take the cogwheel train to the high-alpine Jungfraujoch.',
      imageGallery: [
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Oliver', rating: 5, comment: 'Lauterbrunnen looks like a fairy tale. Jungfraujoch is expensive but once-in-a-lifetime.' }
      ],
      nearbyAttractions: ['Schilthorn Peak', 'Grindelwald First', 'Lake Brienz'],
      suggestedHotels: [
        { name: 'Grand Hotel Beau Rivage', price: 400, class: 'Luxury 5-Star' },
        { name: 'Hotel Staubbach', price: 180, class: 'Charming Alpine Inn' }
      ],
      suggestedTransportation: 'Swiss Travel Pass (Train & Gondola network)',
      travelTips: 'Check the live webcam feed of Jungfraujoch before buying your ticket to make sure the weather is clear.',
      bestMonths: 'June to August, December to March'
    }
  ],
  // NORWAY
  'norway': [
    {
      id: 'lofoten-islands',
      name: 'Lofoten Islands & Reine',
      type: 'Nature',
      rating: 4.8,
      budget: 200,
      description: 'Dramatic peaks rising directly from the cobalt ocean, historic red fishing cabins (rorbuer), and the ultimate spot for viewing the Northern Lights.',
      imageGallery: [
        'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'Ingrid', rating: 5, comment: 'Hiked Reinebringen. 1500 steps, but the view from the top is the best in the world.' }
      ],
      nearbyAttractions: ['Nusfjord Historic Village', 'Haukland Beach', 'Trollfjord Cruise'],
      suggestedHotels: [
        { name: 'Reine Rorbuer', price: 250, class: 'Boutique Fishermen Cabins' },
        { name: 'Eliassen Rorbuer', price: 190, class: 'Traditional Seaside Cabins' }
      ],
      suggestedTransportation: 'Rental Car (highly recommended)',
      travelTips: 'Visit in winter (Oct-March) for Northern Lights or summer (June-Aug) for Midnight Sun and hiking.',
      bestMonths: 'September to March (Aurora), June to August (Hiking)'
    }
  ],
  // THAILAND
  'thailand': [
    {
      id: 'phi-phi-islands',
      name: 'Phi Phi Islands & Maya Bay',
      type: 'Beaches',
      rating: 4.7,
      budget: 65,
      description: 'Lush limestone cliffs rising from turquoise waters, soft white-sand beaches, and spectacular snorkeling spots filled with colorful marine life.',
      imageGallery: [
        'https://images.unsplash.com/photo-1528181304800-2f1908c39e63?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'
      ],
      reviews: [
        { user: 'David', rating: 4, comment: 'Maya Bay is beautiful since they restricted the number of boats. Highly recommend a sunrise tour.' }
      ],
      nearbyAttractions: ['Bamboo Island', 'Monkey Beach', 'Phi Phi Viewpoint'],
      suggestedHotels: [
        { name: 'SAii Phi Phi Island Village', price: 220, class: 'Luxury Beach Resort' },
        { name: 'Phi Phi Cliff Beach Resort', price: 75, class: 'Premium 4-Star' }
      ],
      suggestedTransportation: 'Speedboat or Ferry from Phuket/Krabi',
      travelTips: 'Book an early-morning longtail boat to beat the day-trip crowds starting from Phuket.',
      bestMonths: 'November to April'
    }
  ]
};

// Travel Packages Mock Data
const packages = [
  {
    id: 'asian-heritage-trail',
    name: 'Mystical Golden Triangle & Temples',
    countries: ['India', 'Thailand', 'Vietnam'],
    duration: '12 Days',
    budgetType: 'Budget',
    totalCost: 1450,
    tags: ['Cultural', 'Historical', 'Food'],
    image: 'https://images.unsplash.com/photo-1528181304800-2f1908c39e63?auto=format&fit=crop&w=600&q=80',
    description: 'A rich tour through historical Delhi & Agra, the golden temples of Bangkok, and the ancient towns of Vietnam.'
  },
  {
    id: 'scandinavian-aurora-fjords',
    name: 'Arctic Wonders: Fjords & Northern Lights',
    countries: ['Norway', 'Iceland', 'Sweden'],
    duration: '10 Days',
    budgetType: 'Luxury',
    totalCost: 3800,
    tags: ['Nature', 'Adventure', 'Luxury'],
    image: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=600&q=80',
    description: 'Witness the magical Aurora Borealis in Norway, dip in Iceland\'s Blue Lagoon, and stay in Sweden\'s Ice Hotel.'
  },
  {
    id: 'alpine-railways-lakes',
    name: 'Grand Alps Train & Glacier Expedition',
    countries: ['Switzerland', 'Austria', 'Italy'],
    duration: '8 Days',
    budgetType: 'Premium',
    totalCost: 2400,
    tags: ['Nature', 'Luxury', 'Historical'],
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    description: 'Travel through snow-capped Swiss mountains on the Glacier Express, explore Salzburg, and finish in romantic Venice.'
  }
];

// Helper to compile countries list
function compileAllCountries() {
  const finalCountries = [];
  let idCounter = 1;

  for (const [continentId, countryNames] of Object.entries(continentCountries)) {
    for (const name of countryNames) {
      const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const hasDetailedPlaces = !!detailedPlaces[id];
      const placesIds = hasDetailedPlaces ? detailedPlaces[id].map(p => p.id) : [];

      // Generate standard properties
      const rating = hasDetailedPlaces ? 4.8 : +(4.0 + Math.random() * 0.9).toFixed(1);
      const budget = hasDetailedPlaces 
        ? (id === 'india' || id === 'thailand' ? 900 : 2500)
        : Math.floor(600 + Math.random() * 2400);

      const tripDays = hasDetailedPlaces ? 8 : (Math.floor(Math.random() * 6) + 5);
      const bestSeason = hasDetailedPlaces 
        ? (id === 'india' || id === 'thailand' ? 'Nov - Mar' : 'Jun - Sep')
        : ['Nov - Apr', 'May - Oct', 'Dec - Feb', 'Sep - Nov'][Math.floor(Math.random() * 4)];

      const popularityScore = hasDetailedPlaces ? 95 : Math.floor(60 + Math.random() * 35);
      const adventureScore = hasDetailedPlaces ? 80 : Math.floor(40 + Math.random() * 55);
      const luxuryScore = hasDetailedPlaces ? 85 : Math.floor(40 + Math.random() * 55);

      const heroImage = countryHeroImages[name] || defaultGenericImages[idCounter % defaultGenericImages.length];
      const flag = flags[name] || '🌍';

      finalCountries.push({
        id,
        name,
        continent: continentId,
        flag,
        rating,
        budget,
        bestSeason,
        tripDays,
        heroImage,
        popularityScore,
        adventureScore,
        luxuryScore,
        places: placesIds
      });
      idCounter++;
    }
  }

  return finalCountries;
}

// Helper to compile places list
function compileAllPlaces(countries) {
  const finalPlaces = [];

  // Add detailed predefined places
  for (const [countryId, placesList] of Object.entries(detailedPlaces)) {
    placesList.forEach(place => {
      place.countryId = countryId;
    });
    finalPlaces.push(...placesList);
  }

  // Generate basic fallback places for other countries to prevent errors
  countries.forEach(country => {
    if (country.places.length === 0) {
      const placeId = `${country.id}-landmark`;
      country.places.push(placeId);

      const placeType = ['Nature', 'Historical', 'Cultural', 'Beaches'][Math.floor(Math.random() * 4)];
      
      finalPlaces.push({
        id: placeId,
        countryId: country.id,
        name: `Explore ${country.name} National Landmark`,
        type: placeType,
        rating: +(4.2 + Math.random() * 0.7).toFixed(1),
        budget: Math.floor(40 + Math.random() * 80),
        description: `Welcome to the beauty of ${country.name}. Discover its breathtaking landscapes, vibrant cultural heritage, and legendary hospitality.`,
        imageGallery: [
          country.heroImage,
          'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'
        ],
        reviews: [
          { user: 'Global Traveler', rating: 5, comment: `An absolute hidden gem in ${country.name}. Highly recommend visiting at least once.` }
        ],
        nearbyAttractions: [`Downtown ${country.name}`, 'Local Bazaar', 'Scenic Viewpoint'],
        suggestedHotels: [
          { name: `${country.name} Grand Hotel`, price: 120, class: 'Premium 4-Star' },
          { name: `Travelers Inn ${country.name}`, price: 45, class: 'Budget Cozy' }
        ],
        suggestedTransportation: 'Public shuttle, rental car',
        travelTips: 'Always carry some local cash. Respect local customs and landmarks.',
        bestMonths: country.bestSeason
      });
    }
  });

  return finalPlaces;
}

// Execution
const countries = compileAllCountries();
const places = compileAllPlaces(countries);

// Ensure the folder exists
const mockDataDir = path.join(__dirname);
if (!fs.existsSync(mockDataDir)) {
  fs.mkdirSync(mockDataDir, { recursive: true });
}

// Write the files
fs.writeFileSync(path.join(mockDataDir, 'continents.json'), JSON.stringify(continents, null, 2));
fs.writeFileSync(path.join(mockDataDir, 'countries.json'), JSON.stringify(countries, null, 2));
fs.writeFileSync(path.join(mockDataDir, 'places.json'), JSON.stringify(places, null, 2));
fs.writeFileSync(path.join(mockDataDir, 'packages.json'), JSON.stringify(packages, null, 2));

console.log('✅ Mock data successfully generated: continents.json, countries.json, places.json, packages.json');
console.log(`Total Continents: ${continents.length}`);
console.log(`Total Countries: ${countries.length}`);
console.log(`Total Places: ${places.length}`);
console.log(`Total Packages: ${packages.length}`);
