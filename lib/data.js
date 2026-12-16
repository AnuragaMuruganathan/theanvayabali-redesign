export const NAV = [
  ['resort', 'Resort'], ['rooms', 'Rooms'], ['dining', 'Dining'], ['experiences', 'Experiences'],
  ['spa', 'Spa'], ['celebrations', 'Celebrations'], ['whats-on', 'What’s on'],
];

export const ERAS = [
  { name: 'Bali Aga', img: 'r-deluxepool', alt: 'Deluxe Pool Access room with an amber wall panel and the pool outside', text: 'Deluxe rooms, in traditional Balinese motifs' },
  { name: 'Hindu Bali', img: 'r-lagoon4', shape: 'petal', alt: 'Lagoon pool running past the balconies and tropical garden', text: 'Premiere rooms and suites, with jewellery motifs' },
  { name: 'Modern Bali', img: 'r-beachfront2', shape: 'roof', alt: 'Beach Front Private Suite living room with a carved wall relief', text: 'The beachfront suites and The Anvaya Villa' },
];

export const ROOMS = [
  { name: 'Deluxe', size: '30', bed: 'Twin or king bed', img: 'r-deluxe' },
  { name: 'Deluxe Pool Access', size: '30', bed: 'Twin or king bed', img: 'r-deluxepool' },
  { name: 'Premiere', size: '35.5', bed: 'Twin or king bed', img: 'r-premiere' },
  { name: 'Premiere Lagoon Access', size: '35.5', bed: 'Twin or king bed', img: 'r-lagoon' },
  { name: 'Family Premiere', size: '62.2', bed: 'King bed and sofa bed', img: 'r-family' },
  { name: 'Deluxe Suite', size: '65.8', bed: 'King bed', img: 'r-deluxesuite' },
  { name: 'Premiere Suite', size: '85.5', bed: 'King bed', img: 'r-premieresuite' },
  { name: 'Beach Front Private Suite', size: '95', bed: 'King bed', img: 'r-beachfront' },
  { name: 'The Anvaya Suite Balcony', size: '117', bed: 'King bed', img: 'r-balcony' },
  { name: 'The Anvaya Suite Whirlpool', size: '117', bed: 'King bed', img: 'r-whirl' },
  { name: 'The Anvaya Suite Private Pool', size: '117', bed: 'King bed', img: 'r-privpool2' },
  { name: 'The Anvaya Residence', size: '133.2', bed: 'King and twin beds', img: 'r-residence' },
  { name: 'The Anvaya Villa', size: '440', bed: 'Two king beds', img: 'r-villa' },
];

export const DINING = [
  { name: 'Sands Restaurant', img: 'd-sandsf', alt: 'Sands Restaurant deck under palm trees beside the ocean', hours: '6 a.m. to 11 p.m.', text: 'Mediterranean and Californian, facing the ocean' },
  { name: 'Kunyit Restaurant', img: 'd-kecak', pos: '50% 12%', alt: 'Balinese dancers performing at Kunyit Restaurant', hours: '6 a.m. to 11 p.m.', text: 'Indonesian dishes, with Balinese dance every evening' },
  { name: 'Pool Bar', img: 'd-pool', alt: 'Pool Bar with umbrellas beside the turquoise pool', hours: 'From 10 a.m.', text: 'Cocktails and light bites, with a sunset view' },
];

export const ACTS = [
  ['e-cycling', 'Coast path cycling', 'A family cycling along the coast path at sunset', '84% 50%'],
  ['e-yoga', 'Yoga by the sea', 'Two people holding a yoga pose under palms by the sea', '62% 50%'],
  ['e-canang', 'Canang sari', 'A guest learning to make canang sari flower offerings'],
  ['e-volley', 'Water volleyball', 'Two guests playing water volleyball in the pool'],
  ['e-hat', 'Banana leaf hats', 'Guests making hats from banana leaves with local artisans'],
  ['e-cooking', 'Family cooking', 'Children in chef hats at a cooking class'],
];

export const FESTIVE = [
  { d: '24', name: 'Nocturne in Pearl', what: 'Christmas Eve dinner', where: 'Sands Restaurant', time: '6.30 PM', price: 'IDR 750,000 net per person' },
  { d: '25', name: 'The Sea Wears Silk', what: 'Christmas dinner', where: 'Sands Restaurant', time: '6.30 PM', price: 'IDR 750,000 net per person' },
  { d: '30', name: 'Afloat in Gold', what: 'Bubble party with live DJ', where: 'Leisure Pool', time: '4 PM', price: '' },
  { d: '31', name: 'The Barong Chapter', what: 'Balinese feast and dance', where: 'Kunyit Restaurant', time: '6.30 PM', price: 'From IDR 1,200,000 net for two' },
  { d: '31', name: 'Thalassa Reverie', what: 'New Year’s Eve gala', where: 'Sands Restaurant', time: '6.30 PM', price: 'IDR 1,400,000 net per person' },
];

export const OFFERS = [
  { name: 'Indulgence Plus', img: 'o-indulgence', shape: 'circle', type: 'stay', alt: 'Main pool with the ocean behind it', text: 'All-inclusive for two' },
  { name: 'Le Goût de Paris', img: 'o-paris', shape: 'petal', type: 'dining', alt: 'Beef brochettes served with two Blue Typhoon cocktails', text: 'IDR 925,000 net for two' },
  { name: 'Romance Ever After', img: 'o-romantic', shape: 'arch', type: 'stay', alt: 'A couple at dinner in front of the Kuta sunset', text: 'From IDR 14,000,000 net' },
];

export const TYPES = {
  stay: { label: 'A room stay' },
  festive: { label: 'A festive event', to: 'festive@theanvayabali.com' },
  dining: { label: 'A restaurant table', to: 'info@theanvayabali.com' },
  spa: { label: 'Sakanti Spa', to: 'info@theanvayabali.com' },
  wedding: { label: 'A wedding', to: 'sales@theanvayabali.com' },
  meeting: { label: 'A meeting or event', to: 'sales@theanvayabali.com' },
};
