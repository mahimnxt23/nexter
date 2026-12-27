// The six homes. Two can be visited so far; the others are shown as drawings.
export const HOMES = [
  { id: 'country', slug: 'country-house', name: 'Cozy Country House', country: 'United Kingdom', place: 'The Cotswolds, England', rooms: 4, beds: 1, area: 250, price: 850000, lat: 51.9, lon: -1.8, open: true, side: 'left', alt: 'Honey-coloured stone house with a slate roof and a gravel drive, seen from the air' },
  { id: 'italy', slug: 'family-apartment', name: 'Modern Family Apartment', country: 'Italy', place: 'Amalfi Coast, Italy', rooms: 3, beds: 1, area: 180, price: 600000, lat: 40.6, lon: 14.6, open: true, side: 'below', alt: 'White modern house with a pool terrace above the sea, seen from the air' },
  { slug: 'family-house', name: 'Beautiful Family House', country: 'USA', place: 'Minneapolis, USA', rooms: 5, area: 325, price: 1200000, lat: 45, lon: -93.3 },
  { slug: 'glass-villa', name: 'Modern Glass Villa', country: 'Canada', place: 'Okanagan Lake, Canada', rooms: 6, area: 450, price: 2750000, lat: 49.9, lon: -119.5 },
  { slug: 'rustical-villa', name: 'Large Rustical Villa', country: 'Portugal', place: 'Alentejo, Portugal', rooms: 6, area: 480, price: 1950000, lat: 38.6, lon: -7.9 },
  { slug: 'palace-house', name: 'Majestic Palace House', country: 'Germany', place: 'Upper Bavaria, Germany', rooms: 18, area: 4230, price: 9500000, lat: 47.8, lon: 11.5 },
];
export const usd = (v) => '$' + v.toLocaleString('en-US');
export const sizeOf = (h) => h.rooms + ' rooms' + (h.beds ? ', ' + h.beds + (h.beds === 1 ? ' bedroom' : ' bedrooms') : '');
export const route = (h) => (h ? '/homes/' + h.slug : '/');
export const homeAt = (path) => HOMES.find(h => route(h) === path.replace(/\/$/, ''));

// Front views of the homes that are not built yet, drawn like the blueprint that opens each finished one
const win = (x, y, w, h, n = 1, m = 0) => { let d = `M${x} ${y}H${x + w}V${y + h}H${x}Z`; for (let i = 1; i <= n; i++) d += `M${x + w * i / (n + 1)} ${y}V${y + h}`; for (let i = 1; i <= m; i++) d += `M${x} ${y + h * i / (m + 1)}H${x + w}`; return d; };
const arch = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}ZM${x + w / 2} ${y}V${y + h}`;
const rail = (x0, x1, y0, y1, n) => { let d = ''; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += `M${x.toFixed(1)} ${y0}V${y1}`; } return d; };
export const DRAWINGS = {
  'family-house': ['M14 214H386', 'M58 214V152M344 214V152M222 152V214M336 152V214', 'M46 152L86 120H226L216 152ZM216 152H356L316 73H213', 'M108 120V77M230 120V90', 'M100 84L146 40L180 73M160 92L196 58L236 94M146 40H200L213 73', win(120, 90, 24, 22, 1, 1) + win(177, 92, 30, 22, 1, 1) + win(142, 58, 12, 12, 0, 3), win(66, 164, 46, 50, 0, 4) + win(122, 164, 90, 50, 0, 4), win(246, 168, 20, 46, 0, 1) + win(284, 166, 40, 30, 1, 1)],
  'glass-villa': ['M14 214H386', 'M92 214V166M308 214V166M168 214V166M232 214V166', 'M36 150H364Q362 165 336 166H64Q38 165 36 150Z', 'M42 150V132H358V150' + rail(66, 334, 132, 150, 9), 'M82 132V94M318 132V94' + rail(112, 288, 94, 132, 6), 'M52 94H348Q346 82 326 80H74Q54 82 52 94Z', 'M94 80V66M306 80V66' + rail(124, 276, 66, 80, 5) + 'M74 66H326Q322 54 302 52H98Q78 54 74 66Z', win(102, 176, 56, 38, 2, 1) + win(242, 176, 56, 38, 2, 1) + win(182, 174, 36, 40, 1)],
  'rustical-villa': ['M14 206H386', 'M48 206V98H134V206M262 206V130', 'M34 100L62 72H120L148 100ZM112 72V58H128V80', 'M134 130L150 106H252L264 130Z', 'M246 118L326 54L388 100M254 124L326 66L380 107', 'M282 206V96M298 206V83M366 206V96M352 206V86M290 128H360M326 66V100M298 100H352L326 74Z', win(58, 110, 66, 26, 3) + win(58, 150, 66, 26, 3) + win(150, 140, 26, 22, 1, 1) + win(222, 140, 26, 22, 1, 1) + win(184, 150, 30, 56, 1, 2), 'M40 216H360L374 236H26ZM70 226H130M168 229H238M276 225H326'],
  'palace-house': ['M14 214H386', 'M84 214V88H128V214M272 214V88H316V214', 'M128 98H272M128 214V98M272 214V98M128 150H272M84 150H128M272 150H316', 'M78 88H134L118 36H94ZM266 88H322L306 36H282ZM106 36V22M294 36V22', 'M140 98L156 70H244L260 98M176 70L182 56H218L224 70M150 74V60H160', 'M84 214V126H52V214M316 214V126H348V214M46 126H90M310 126H354', arch(97, 104, 18, 34) + arch(285, 104, 18, 34) + [138, 160, 182, 204, 226, 248].map(x => arch(x, 110, 14, 28)).join('') + arch(61, 150, 16, 40) + arch(323, 150, 16, 40), win(98, 164, 16, 26, 1) + win(286, 164, 16, 26, 1) + arch(170, 170, 18, 44) + arch(212, 170, 18, 44) + [128, 150, 236, 258].map(x => 'M' + x + ' 214A10 10 0 0 1 ' + (x + 20) + ' 214').join('')],
};
