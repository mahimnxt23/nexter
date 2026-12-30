// The homes, in the order the first page lists them. `side` is where the name stands beside the pin on the globe
export const HOMES = [
  { id: 'country', slug: 'country-house', name: 'Cozy Country House', country: 'United Kingdom', place: 'The Cotswolds, England', rooms: 4, beds: 1, area: 250, price: 850000, lat: 51.9, lon: -1.8, side: 'left', alt: 'Honey-coloured stone house with a slate roof and a gravel drive, seen from the air' },
  { id: 'italy', slug: 'family-apartment', name: 'Modern Family Apartment', country: 'Italy', place: 'Amalfi Coast, Italy', rooms: 3, beds: 1, area: 180, price: 600000, lat: 40.6, lon: 14.6, side: 'below', alt: 'White modern house with a pool terrace above the sea, seen from the air' },
  { id: 'usa', slug: 'family-house', name: 'Beautiful Family House', country: 'USA', place: 'Minneapolis, USA', rooms: 5, beds: 2, side: 'right', alt: 'Grey family house with two front gables, a garage and a yellow door, seen from the air', area: 325, price: 1200000, lat: 45, lon: -93.3 },
  { id: 'canada', slug: 'glass-villa', name: 'Modern Glass Villa', country: 'Canada', place: 'Okanagan Lake, Canada', rooms: 6, beds: 2, side: 'right', alt: 'Round two-storey villa with a ring of glass and a balcony all the way round, beside a lake, seen from the air', area: 450, price: 2750000, lat: 49.9, lon: -119.5 },
  { id: 'portugal', slug: 'rustical-villa', name: 'Large Rustical Villa', country: 'Portugal', place: 'Alentejo, Portugal', rooms: 6, beds: 2, side: 'left', alt: 'Timber and stone villa with an open roof truss and a long pool among vines, seen from the air', area: 480, price: 1950000, lat: 38.6, lon: -7.9 },
  { id: 'turkey', slug: 'shark-villa', name: 'Hidden Shark Villa', country: 'Turkey', place: 'Bodrum coast, Turkey', rooms: 7, beds: 3, side: 'below', alt: 'White flat-roofed villa on an island in a ring of sea water, with a beach and palms, seen from the air', area: 520, price: 9800000, lat: 37, lon: 27.4 },
  { id: 'germany', slug: 'palace-house', name: 'Majestic Palace House', country: 'Germany', place: 'Upper Bavaria, Germany', rooms: 18, beds: 6, side: 'above', alt: 'Yellow palace with four corner towers, hedges and a fountain in front of the Alps, seen from the air', area: 4230, price: 9500000, lat: 47.8, lon: 11.5 },
];
export const usd = (v) => '$' + v.toLocaleString('en-US');
export const sizeOf = (h) => h.rooms + ' rooms' + (h.beds ? ', ' + h.beds + (h.beds === 1 ? ' bedroom' : ' bedrooms') : '');
export const route = (h) => (h ? '/homes/' + h.slug : '/');
export const homeAt = (path) => HOMES.find(h => route(h) === path.replace(/\/$/, ''));
