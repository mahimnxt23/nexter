import * as THREE from 'three';
import { LEAF } from './plants.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 7; export const reseed = (n = 7) => { seed = n; };
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// name: [texture set, size in metres, tint, extras]
export const MATS = {
  stone: ['white_sandstone_bricks_03', 2, '#fff3df'], quoin: ['painted_plaster_wall', 2, '#e6d8ba'], roof: ['roof_slates_03', 3, '#b4b7bf'], timber: ['weathered_plank_siding', 1.57, '#ded0bd', { bright: 1.25 }],
  floor: ['oak_wood_planks', 1.9, '#dde6f0', { bright: 1.45 }], parquet: ['herringbone_parquet', 3.4, '#e6ebf2', { bright: 1.25 }], plaster: ['beige_wall_001', 3, '#eef3ff', { bright: 1.6 }], sage: ['beige_wall_001', 3, '#d3e0da', { bright: 1.6 }], blue: ['beige_wall_001', 3, '#bdcbd8', { bright: 1.45 }],
  stucco: ['painted_plaster_wall', 2, '#ffffff', { bright: 1.55 }], cedar: ['japanese_cedar_planks', 1.13, '#c4bdb2', { bright: 1.15 }], granite: ['granite_tile', 2.3, '#ffffff'], marble: ['marble_01', 1.5, '#dde6fb', { bright: 1.25 }], tiles: ['long_white_tiles', 1.27, '#ffffff'],
  flag: ['large_floor_tiles_02', 1.9, '#ffe9d0', { bright: 1.8 }], checker: ['floor_tiles_06', 1.7, '#fff6ea', { bright: 1.35 }], slate: ['stone_tile_wall', 2, '#cfcac2', { bright: 1.05 }],
  gravel: ['gravel_floor_02', 2, '#efe0c4'], asphalt: ['asphalt_04', 4, '#8f9196'], paving: ['precast_stone_paving', 2.24, '#f2ead8', { bright: 1.5 }], terrace: ['large_floor_tiles_02', 3, '#ffffff', { bright: 1.5 }], deck: ['wood_floor_deck', 1.8, '#cdb79c', { bright: 1.5 }], stone2: ['white_sandstone_bricks_03', 2, '#e3dccb', { bright: .95 }], stone3: ['white_sandstone_bricks_03', 2, '#f6e2bd', { bright: 1.02 }], roof2: ['roof_slates_03', 3, '#c9b795', { bright: 1.1 }], hedge: ['leafy_grass', 1.1, '#86ad4e', { bright: 1.15 }], drystone: ['rustic_stone_wall_02', 1.5, '#efe4d0', { bright: 1.6 }], terracotta: ['roof_slates_03', 3, '#d98a62', { bright: 1.5 }], pool: ['long_white_tiles', 1.27, '#9fdbe2'],
  siding: ['exterior_wall_cladding_03', 1.96, '#a5a7a4', { bright: 1.3 }], siding2: ['exterior_wall_cladding_03', 1.96, '#cfc7b4', { bright: 1.2 }], siding3: ['exterior_wall_cladding_03', 1.96, '#8fa096', { bright: 1.1 }], siding4: ['exterior_wall_cladding_03', 1.96, '#93a5b3', { bright: 1.2 }], siding5: ['exterior_wall_cladding_03', 1.96, '#ece8df', { bright: 1.35 }], batten: ['weathered_plank_siding', 1.57, '#7c675c', { bright: 1.05 }],
  shingle: ['grey_roof_01', 5, '#8c9099', { bright: .9 }], shingle2: ['grey_roof_01', 5, '#a08c78', { bright: 1 }], ledge: ['stone_wall_04', 1.9, '#d9cdbc', { bright: 1.15 }], rubble: ['rock_wall_13', 2, '#e6d3b8', { bright: 1.9 }], barn: ['weathered_brown_planks', 1.8, '#e0bfa0', { bright: 1.35 }], barn2: ['weathered_brown_planks', 1.8, '#cba673', { bright: 1.55 }], beam: ['weathered_plank_siding', 1.57, '#c59b6b', { bright: 1.75 }], walnut: ['dark_wood', 2, '#a3ab98', { bright: 1.15 }],
  damask: ['quatrefoil_jacquard_fabric', .84, '#c9b0a8', { bright: .9 }], silkred: ['silk', .8, '#a32a30', { bright: 1.5 }], silkgreen: ['silk', .8, '#5f8a68', { bright: 1.5 }], silkblue: ['silk', .8, '#5a80b4', { bright: 1.5 }], silkgold: ['silk', .8, '#d3a954', { bright: 1.5 }], plaid: ['fabric_pattern_05', .5, '#ffffff', { bright: 1 }], render: ['painted_plaster_wall', 2, '#d99a5e', { bright: 1.25 }], ochrewall: ['painted_plaster_wall', 2, '#f4d88a', { bright: 1.42 }], greenwall: ['painted_plaster_wall', 2, '#93a68f', { bright: 1.25 }], skywall: ['painted_plaster_wall', 2, '#b9cfda', { bright: 1.4 }], dove: ['painted_plaster_wall', 2, '#ebe9e4', { bright: 1.5 }], marble2: ['marble_01', 2.4, '#dbe5fc', { bright: 1.4 }],
  chsand: ['sand_03', 2, '#4fb0a8', { bright: 1.6 }], chwall: ['beige_wall_001', 3, '#6fa79f', { bright: 1.05 }], beach: ['sand_03', 2, '#f3dfb8', { bright: 2.6 }], limestone: ['precast_stone_paving', 2.24, '#f1eff0', { bright: 2.1 }], palmbark: ['weathered_plank_siding', .8, '#b9b3a6', { bright: 2.1 }],
  clay: ['clay_roof_tiles_02', 3.4, '#f0d9c8', { bright: 1.35 }], lime1: ['painted_plaster_wall', 2, '#f7ead0', { bright: 1.45 }], lime2: ['painted_plaster_wall', 2, '#efc68a', { bright: 1.35 }], lime3: ['painted_plaster_wall', 2, '#e6ab95', { bright: 1.3 }], lime4: ['painted_plaster_wall', 2, '#f3dc9d', { bright: 1.35 }], plum: ['leaves', 1.6, '#8a4048', { bright: 1.05 }], rose: ['leaves', 1.3, '#d8323a', { bright: 1.3 }], cypress: ['leaves', 1.7, '#5c7342', { bright: 1.05 }], laurel: ['leaves', 1.9, '#7d9c4c', { bright: 1.15 }], bloom: ['leaves', 1.5, '#e0479a', { bright: 1.35 }], thicket: ['leaves', 1.1, '#4a6330'],
};
export const PLAIN = {
  frame: ['#dcd6c9', .55], paint: ['#f1ede5', .82], black: ['#1b1c1e', .42, .35], steel: ['#a9adb0', .3, .85], brass: ['#b08a4c', .32, .9], dark: ['#26221f', .7], white: ['#f4f1ea', .38], cabinet: ['#53645a', .5], cabinet2: ['#ece9e3', .35], door: ['#2f4a44', .45], stonetop: ['#e4e0d8', .22], soil: ['#4b3a2c', 1], lead: ['#6d7176', .7, .1], door2: ['#7a2f2a', .45], door3: ['#33506b', .45], concrete: ['#b9b5ac', .85], shut1: ['#47695a', .55], shut2: ['#557c98', .55], shut3: ['#7a5540', .6], frost: ['#d3dedd', .3], line: ['#e8e6df', .8], screen: ['#08090b', .12], log: ['#6d4d33', .95], ceramic: ['#e9e5dc', .25], ash: ['#2a2624', 1], cream: ['#e9dfc6', .3], glaze: ['#5d7f8c', .2], copper: ['#b8683f', .28, .95], amber: ['#7a4316', .15], mirror: ['#e9edee', .03, 1],
  linen: ['#e4dccd', .95, 0, 'cloth'], oat: ['#cfc3ae', .95, 0, 'cloth'], rust: ['#93604b', .95, 0, 'cloth'], navy: ['#33465a', .95, 0, 'cloth'], ochre: ['#b98c4c', .95, 0, 'cloth'], moss: ['#66705a', .95, 0, 'cloth'], charcoal: ['#45474a', .95, 0, 'cloth'], drape: ['#efe9dd', .95, 0, 'cloth'],
  bronze: ['#5a4334', .45, .5], sheet: ['#6a4d3c', .5, .55], tin: ['#5f6468', .45, .55], patina: ['#7fa090', .6, .3], leadroof: ['#3b4047', .5, .45], sun: ['#e2ac36', .42], garage: ['#8e9296', .5], gilt: ['#d8b25c', .28, .85], crimson: ['#7c1f26', .9, 0, 'cloth'], emerald: ['#245844', .9, 0, 'cloth'], sapphire: ['#274a7d', .9, 0, 'cloth'], ambersilk: ['#b88637', .85, 0, 'cloth'], royal: ['#1f3557', .38], cyclegreen: ['#1f4a3c', .22, .15], tyrewall: ['#b9a27c', .75], saddle: ['#7a4524', .5], lampred: ['#8d1713', .15], beech: ['#d3ab78', .55], paintred: ['#a5392c', .38], paintblue: ['#35648a', .38], paintyellow: ['#d6a13c', .4], paintgreen: ['#55784c', .4], dollpink: ['#e2c9b8', .6], shingledark: ['#6d4a3a', .8], plush: ['#a47a4e', 1, 0, 'cloth'], plushpale: ['#d8bd94', 1, 0, 'cloth'], teal: ['#2f6470', .95, 0, 'cloth'], blush: ['#d9a79a', .95, 0, 'cloth'], leather: ['#5c3a28', .45], hoop: ['#d3582a', .4, .4], rubber: ['#2a2b2d', .9], toy1: ['#c8483b', .4], toy2: ['#3f7fae', .4], toy3: ['#e0b040', .4], toy4: ['#5b9a63', .4],
  charch: ['#20272a', .4, .5], chdeck: ['#5f8f8b', .7], frond: ['#6f8a3c', .55], dates: ['#a8692a', .6], sofa: ['#d9d3c6', .95, 0, 'cloth'], sage2: ['#8a9a86', .95, 0, 'cloth'], deepteal: ['#1f4a52', .95, 0, 'cloth'], lacquer: ['#efece6', .22], bronze2: ['#6b5138', .38, .6],
  book1: ['#7b3b2e', .8], book2: ['#2f4358', .8], book3: ['#b69a62', .8], book4: ['#d9d2c3', .8], book5: ['#4f5f4b', .8],
};
export function materials() {
  const cache = {}, out = {};
  const tex = (f, size, srgb) => { const id = f + size; if (cache[id]) return cache[id]; const t = new THREE.Texture(); t.userData.url = '/tex/' + f + '.webp'; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / size); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return cache[id] = t; };
  for (const [name, [k, size, tint, x = {}]] of Object.entries(MATS)) {
    const m = new THREE.MeshStandardMaterial({ map: tex(k + '_diff', size, true), normalMap: tex(k + '_nor', size), roughnessMap: tex(k + '_arm', size), roughness: 1, color: new THREE.Color(tint).multiplyScalar(x.bright || 1) }); m.name = name; out[name] = m;
  }
  for (const [name, [c, r, metal = 0, cloth]] of Object.entries(PLAIN)) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal }); if (name === 'drape') { m.side = THREE.DoubleSide; m.emissive.set('#ffab5e'); m.emissiveIntensity = 0; } else if (cloth) { m.normalMap = tex('denim_fabric_nor', .3); m.normalScale.setScalar(.7); m.side = THREE.DoubleSide; } if (name === 'frond') m.side = THREE.DoubleSide; m.name = name; out[name] = m; }
  const mk = (name, o, T = THREE.MeshStandardMaterial) => { const m = new T(o); m.name = name; out[name] = m; };
  for (const [n, c] of Object.entries(LEAF)) { const t = tex('sprig_diff', 1, true); mk(n, { map: t, color: c, roughness: .7, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true }); }
  mk('glass', { color: '#dfe9ec', roughness: .03, metalness: 0, transparent: true, opacity: .16, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false, forceSinglePass: true });
  for (const [n, f] of [['print1', 'italy'], ['print2', 'uk'], ['print3', 'usa'], ['print4', 'canada'], ['print5', 'portugal'], ['print6', 'germany']]) { const t = new THREE.Texture(); t.userData.url = '/earth/' + f + '.jpg'; t.colorSpace = THREE.SRGBColorSpace; mk(n, { map: t, roughness: .35 }); }
  mk('lamp', { color: '#fff1d8', emissive: '#ffc27a', emissiveIntensity: 0, roughness: .6, side: THREE.DoubleSide }); mk('room', { color: '#241f1a', emissive: '#ffad5e', emissiveIntensity: 0, roughness: 1 }); mk('fire', { color: '#ff9a4a', emissive: '#ff7a22', emissiveIntensity: 2 });
  mk('water', { color: '#2b9fb0', roughness: .04, transparent: true, opacity: .62, normalMap: waves(), envMapIntensity: 1.3 }); out.water.normalMap.repeat.setScalar(1 / 5); out.water.normalScale.setScalar(.09);
  mk('sea', { color: '#0c4a63', roughness: .2, normalMap: waves(), envMapIntensity: 1.1 }); out.sea.normalMap.repeat.setScalar(1 / 21); out.sea.normalScale.setScalar(.1);
  return out;
}
function waves() {
  const n = 256, h = new Float32Array(n * n), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), W = [];
  for (let i = 0; i < 26; i++) W.push([Math.round(rnd(-7, 7)), Math.round(rnd(-7, 7)), rnd(0, 6.28)]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (const [a, b, p] of W) s += Math.sin((a * x + b * y) / n * 6.2832 + p) / (1 + Math.hypot(a, b) * .35); h[y * n + x] = s; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], k = 1 / Math.hypot(dx * 1.4, dy * 1.4, 1), o = (y * n + x) * 4; im.data[o] = 127 - dx * 1.4 * k * 127; im.data[o + 1] = 127 - dy * 1.4 * k * 127; im.data[o + 2] = 127 + k * 127; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function mesh(geo, mat, parent) { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent && parent.add(m); return m; }
function metres(g, dim) { const uv = g.attributes.uv, n = uv.count / 6; for (let i = 0; i < uv.count; i++) { const [a, b] = dim[Math.floor(i / n)]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); } return g; }
export function box(parent, mat, w, h, d, x = 0, y = 0, z = 0) {
  const g = metres(new THREE.BoxGeometry(w, h, d), [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]); if (/^(timber|beam|batten|walnut)$/.test(mat.name) && h > 2 * Math.min(w, d) && h > w * .9 || mat.name === 'cedar' && w > h * 1.5) { const a = g.attributes.uv.array; for (let i = 0; i < a.length; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
  const m = mesh(g, mat, parent); m.position.set(x, y + h / 2, z); return m;
}
export function soft(parent, mat, w, h, d, x = 0, y = 0, z = 0, r = .08) {
  const g = new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.05, h / 2.05, d / 2.05)); const p = g.attributes.position, u = new Float32Array(p.count * 2), n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) { u[i * 2] = p.getX(i); u[i * 2 + 1] = p.getZ(i); } else if (ax > az) { u[i * 2] = p.getZ(i); u[i * 2 + 1] = p.getY(i); } else { u[i * 2] = p.getX(i); u[i * 2 + 1] = p.getY(i); } }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); const m = mesh(g, mat, parent); m.position.set(x, y + h / 2, z); return m;
}
export function cyl(parent, mat, r1, r2, h, x, y, z, seg = 20) { const m = mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, parent); m.position.set(x, y + h / 2, z); return m; }
// Curtains and blinds that can open and close. The shape is built open; the first texture number holds how far each point travels
// when it closes, the second the direction: 0 along x, 1 along z, 2 up and down, 3 down the slope of a rooflight
export const SLOPE = [0, -Math.sin(Math.atan(.9)), Math.cos(Math.atan(.9))], OPEN = .3, STACK = .15;
const cloth = (nu, nv, at) => {
  const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = at(i / nu, j / nv); p.push(...q.p); uv.push(...q.uv); if (i < nu && j < nv) { const a = j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const note = (parent, d) => (parent.userData.drapes ||= []).push(d);
// A pair on a pole: middle of the bottom edge, closed width, height, and whether it runs along x or z
export function curtains(parent, M, [x, y, z], w, h, along = 'x', pole = M.brass, fold = .15) {
  const X = along === 'x', half = w / 2, ow = half * OPEN, folds = Math.max(4, Math.round(half / fold)); note(parent, { o: X ? [x - half, y, z] : [x, y, z - half], a: X ? [1, 0, 0] : [0, 0, 1], b: [0, 1, 0], w, h, k: 0, open: OPEN });
  for (const s of [-1, 1]) mesh(cloth(folds * 8, 5, (u, v) => { const t = s * (half - u * ow), n = Math.sin(u * folds * 6.2832 + s) * (.032 + .014 * (1 - v)) + Math.sin(u * folds * 1.9 + s * 2) * .012, q = X ? [x + t, y + v * h, z + n] : [x + n, y + v * h, z + t]; return { p: q, uv: [-s * u * (half - ow + .018), X ? 0 : 1] }; }), M.drape, parent);
  const r = cyl(parent, pole, .013, .013, w + .16, 0, 0, 0, 10); r.position.set(x, y + h + .015, z); X ? r.rotation.z = Math.PI / 2 : r.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.026, 12, 8), pole, parent); e.position.set(x + (X ? s * (half + .09) : 0), y + h + .015, z + (X ? 0 : s * (half + .09))); }
}
// A cloth blind that folds up under the head of the window. along can also be an angle, for walls that are neither
export function blind(parent, M, [x, y, z], w, h, along = 'x', head = M.frame) {
  if (typeof along === 'number') return blindAt(parent, M, [x, y, z], w, h, along, head); const X = along === 'x', top = y + h, n = Math.max(3, Math.round(h / .24)); note(parent, { o: X ? [x - w / 2, top, z] : [x, top, z - w / 2], a: X ? [1, 0, 0] : [0, 0, 1], b: [0, -1, 0], w, h, k: 1, open: STACK / h });
  mesh(cloth(1, n * 5, (u, v) => { const t = (u - .5) * w, d = Math.abs(Math.sin(v * n * Math.PI)) * .02; return { p: X ? [x + t, top - v * STACK, z + d] : [x + d, top - v * STACK, z + t], uv: [-v * (h - STACK), 2] }; }), M.drape, parent); X ? box(parent, head, w, .035, .05, x, top - .005, z) : box(parent, head, .05, .035, w, x, top - .005, z);
}
function blindAt(parent, M, [x, y, z], w, h, a, head) {
  const c = Math.cos(a), s = Math.sin(a), top = y + h, n = Math.max(3, Math.round(h / .24)); note(parent, { o: [x - c * w / 2, top, z - s * w / 2], a: [c, 0, s], b: [0, -1, 0], w, h, k: 1, open: STACK / h });
  mesh(cloth(1, n * 5, (u, v) => { const t = (u - .5) * w, d = Math.abs(Math.sin(v * n * Math.PI)) * .02; return { p: [x + c * t - s * d, top - v * STACK, z + s * t + c * d], uv: [-v * (h - STACK), 2] }; }), M.drape, parent); box(parent, head, w, .035, .05, x, top - .005, z).rotation.y = -a;
}
// The same under a rooflight, drawn down the slope from its upper edge
export function roofBlind(parent, M, [x, y, z], w, h) {
  note(parent, { o: [x - w / 2, y, z], a: [1, 0, 0], b: SLOPE, w, h, k: 1, open: STACK / h });
  mesh(cloth(1, 20, (u, v) => { const d = Math.abs(Math.sin(v * 4 * Math.PI)) * -.015; return { p: [x + (u - .5) * w, y + SLOPE[1] * v * STACK + d * SLOPE[2], z + SLOPE[2] * v * STACK - d * SLOPE[1]], uv: [v * (h - STACK), 3] }; }), M.drape, parent);
}

// A framed print, facing +z before it is turned by r
export function poster(parent, M, print, x, y, z, w, h, r = 0, frame = M.black) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; parent.add(g); box(g, frame, w, h, .03, 0, -h / 2, 0); const m = mesh(new THREE.PlaneGeometry(w - .05, h - .05), M.white, g); m.position.z = .017; const p = mesh(new THREE.PlaneGeometry(w - .22, h - .22), print, g); p.position.z = .019; const u = p.geometry.attributes.uv, k = (w - .22) / (h - .22); for (let i = 0; i < u.count; i++) k < 1 ? u.setX(i, .5 + (u.getX(i) - .5) * k) : u.setY(i, .5 + (u.getY(i) - .5) / k);
}

// A round-headed opening has arch: true; its height includes the arch
function wallShape(w, h, openings, rise, outline) {
  const s = new THREE.Shape(); s.moveTo(0, 0);
  for (const o of openings.filter(o => !o.y).sort((a, b) => a.x - b.x)) { s.lineTo(o.x, 0); if (o.arch) { s.lineTo(o.x, o.h - o.w / 2); s.absarc(o.x + o.w / 2, o.h - o.w / 2, o.w / 2, Math.PI, 0, true); } else { s.lineTo(o.x, o.h); s.lineTo(o.x + o.w, o.h); } s.lineTo(o.x + o.w, 0); }
  if (outline) for (const p of outline) s.lineTo(...p); else {
  s.lineTo(w, 0); if (h) s.lineTo(w, h); if (rise) s.lineTo(w / 2, h + rise); s.lineTo(0, h); } s.closePath();
  for (const o of openings.filter(o => o.y)) { const p = new THREE.Path(); p.moveTo(o.x, o.y); if (o.arch) { p.lineTo(o.x, o.y + o.h - o.w / 2); p.absarc(o.x + o.w / 2, o.y + o.h - o.w / 2, o.w / 2, Math.PI, 0, true); } else { p.lineTo(o.x, o.y + o.h); p.lineTo(o.x + o.w, o.y + o.h); } p.lineTo(o.x + o.w, o.y); p.closePath(); s.holes.push(p); }
  return s;
}
export function wall(parent, M, a, b, y, h, openings = [], { rise = 0, outer = M.stone, inner = M.plaster, t = .3, style = 'cottage', outline } = {}) { // outline: the corners after (0, 0), for walls that are not rectangles. style can also be a function that fills an opening
  const g = new THREE.Group(), dx = b[0] - a[0], dz = b[1] - a[1], w = Math.hypot(dx, dz); g.position.set(a[0], y, a[1]); g.rotation.y = -Math.atan2(dz, dx); parent.add(g);
  const s = wallShape(w, h, openings, rise, outline);
  mesh(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), outer, g).position.z = -t / 2;
  if (inner !== outer) mesh(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), inner, g).position.z = -t / 2 - .045;
  for (const o of openings) if (o.kind !== 'gap') (typeof style === 'function' ? style : style === 'modern' ? modernOpening : opening)(g, M, o, t);
  return g;
}
const round = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, (h - w) / 2); s.absarc(0, (h - w) / 2, w / 2, 0, Math.PI, false); s.closePath(); return new THREE.ShapeGeometry(s, 12); };
export const pane = (g, M, o, z = 0) => { const p = mesh(o.arch ? round(o.w, o.h) : new THREE.PlaneGeometry(o.w, o.h), M.glass, g); p.position.set(o.x + o.w / 2, (o.y || 0) + o.h / 2, z); p.castShadow = false; };
function opening(g, M, o, t) {
  const y = o.y || 0, f = .06, cx = o.x + o.w / 2;
  if (o.kind === 'door') { const M0 = M; M = { ...M, door: M0[o.paint || 'door'] };
    box(g, M.door, o.w, o.h, .06, cx, y, 0); for (const [px, py, pw, ph] of [[-.24, .15, .36, .75], [.24, .15, .36, .75], [-.24, 1.05, .36, .95], [.24, 1.05, .36, .95]]) for (const s of [-1, 1]) box(g, M.door, pw * o.w / 1.15, ph, .02, cx + px * o.w / 1.15, y + py, s * .035);
    cyl(g, M.brass, .03, .03, .05, o.x + o.w - .2, 1.02, .07, 14).rotation.x = Math.PI / 2; for (const s of [-1, 1]) box(g, M.frame, .08, o.h, t + .04, cx + s * o.w / 2, y, 0); box(g, M.quoin, o.w + .4, .24, t + .06, cx, o.h, 0); return;
  }
  const bar = (w, h, x, yy, d = .07) => box(g, M.frame, w, h, d, x, yy, .03);
  bar(o.w, f, cx, y); bar(o.w, f, cx, y + o.h - f); bar(f, o.h - 2 * f, o.x + f / 2, y + f, .078); bar(f, o.h - 2 * f, o.x + o.w - f / 2, y + f, .078);
  const n = Math.max(2, Math.round(o.w / .55)); for (let i = 1; i < n; i++) bar(i % 2 ? .028 : .05, o.h - 2 * f, o.x + o.w * i / n, y + f, i % 2 ? .05 : .056); for (const k of [.34, .67]) bar(o.w - 2 * f, .028, cx, y + o.h * k, .043);
  const rd = t / 2 + .05, rz = -rd / 2 - .008, e = .012; box(g, M.frame, e, o.h, rd, o.x + e / 2, y, rz); box(g, M.frame, e, o.h, rd, o.x + o.w - e / 2, y, rz); box(g, M.frame, o.w - 2 * e, e, rd, cx, y + o.h - e, rz);
  pane(g, M, o, .03);
  if (y) { box(g, M.quoin, o.w + .3, .09, t + .16, cx, y - .09, .06); box(g, M.frame, o.w + .1, .035, .22, cx, y, -t / 2 - .02); }
  box(g, M.quoin, o.w + .36, .22, t + .03, cx, y + o.h, .01);
}
function modernOpening(g, M, o, t) {
  const y = o.y || 0, f = .055, cx = o.x + o.w / 2, bar = (w, h, x, yy) => box(g, M.black, w, h, .1, x, yy, o.kind === 'door' ? 0 : -.04);
  if (o.kind === 'door') { box(g, M.cedar, o.w - .1, o.h - .06, .07, cx, y, 0); box(g, M.black, .035, o.h * .55, .05, o.x + o.w - .22, y + .5, .07); }
  bar(o.w, f, cx, y + o.h - f); bar(f, o.h, o.x + f / 2, y); bar(f, o.h, o.x + o.w - f / 2, y); if (o.kind === 'door') return;
  bar(o.w, f, cx, y); const n = Math.max(1, Math.round(o.w / (o.step || 1.7))); for (let i = 1; i < n; i++) bar(f, o.h, o.x + o.w * i / n, y); pane(g, M, o, -.04);
}
export function slab(parent, mat, pts, origin, u, v, th = .16, holes = []) {
  const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); for (const q of holes) { const [a, b, c, d] = q; sh.holes.push(new THREE.Path((a.length ? q : [[a, c], [a, d], [b, d], [b, c]]).map(p => new THREE.Vector2(...p)))); } // a hole is a rectangle, or a list of corners
  const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }), mat, parent), n = new THREE.Vector3().crossVectors(u, v).normalize();
  m.matrixAutoUpdate = false; m.matrix.makeBasis(u, v, n).setPosition(...origin); m.matrix.decompose(m.position, m.quaternion, m.scale); return m;
}
// A run of cabinets along +x, fronts facing +z
export function cabinets(parent, M, n, w, { front = M.cabinet, top = M.stonetop, h = .86, d = .6, handle = M.brass, gap = null, under = false } = {}) {
  const g = new THREE.Group(); parent.add(g); const W = n * w; box(g, M.dark, W - .04, .1, d - .08, W / 2, 0, -.03); const cut = gap ? [[0, gap[0]], [gap[1], W]] : [[0, W]]; for (const [a, b] of cut) box(g, front, b - a, h - .1, d - .03, (a + b) / 2, .1, -.015); if (gap) box(g, front, gap[1] - gap[0], h - .36, d - .03, (gap[0] + gap[1]) / 2, .1, -.015);
  for (let i = 0; i < n; i++) { const drawers = i % 3 === 1, mid = (i + .5) * w, low = gap && !under && mid > gap[0] && mid < gap[1], parts = low ? [h - .39] : drawers ? [.22, .24, .27] : [h - .13]; let y = .115; for (const p of parts.reverse()) { box(g, front, w - .012, p - .008, .022, (i + .5) * w, y, d / 2); if (handle) drawers && !low ? box(g, handle, .16, .012, .02, (i + .5) * w, y + p - .05, d / 2 + .025) : box(g, handle, .012, .16, .02, (i + (i % 2 ? .1 : .9)) * w, y + p - .24, d / 2 + .025); y += p; } }
  for (const [a, b] of cut) box(g, top, b - a + (gap ? 0 : .02), .035, d + .04, (a + b) / 2, h, .01); if (gap) box(g, top, gap[1] - gap[0], .035, .07, (gap[0] + gap[1]) / 2, h, .045 - d / 2); return g;
}
export function lampStand(g, M, x, y, z, h = 1.45, r = .2) { cyl(g, M.brass, .011, .011, h, x, y, z, 10); cyl(g, M.brass, .13, .14, .025, x, y, z, 28); const m = mesh(new THREE.CylinderGeometry(r * .72, r, r * 1.35, 32, 1, true), M.lamp, g); m.position.set(x, y + h, z); m.castShadow = false; }
export function tableLamp(g, M, x, y, z) { cyl(g, M.ceramic, .05, .085, .26, x, y, z, 24); cyl(g, M.brass, .01, .01, .12, x, y + .26, z, 8); const m = mesh(new THREE.CylinderGeometry(.11, .16, .2, 32, 1, true), M.lamp, g); m.position.set(x, y + .43, z); m.castShadow = false; }
export function bookcase(g, M, x, y, z, w, h, r, wood) {
  const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = r; g.add(b); box(b, wood, w, h, .02, 0, 0, -.15); for (const s of [-1, 1]) box(b, wood, .03, h, .32, s * w / 2, 0, 0); const n = Math.round(h / .38), cs = [M.book1, M.book2, M.book3, M.book4, M.book5];
  for (let i = 0; i <= n; i++) box(b, wood, w, .028, .31, 0, i * (h - .028) / n, 0);
  for (let i = 0; i < n; i++) { let u = -w / 2 + .03; const gap = rnd(.2, .8), y0 = i * (h - .028) / n + .028; while (u < w / 2 - .07) { const t = rnd(.018, .05), f = (u / w + .5); if (Math.abs(f - gap) > .13) { const m = box(b, cs[Math.floor(rnd(0, 5))], t, rnd(.19, .3), rnd(.15, .2), u + t / 2, y0, .02); if (rnd() > .9) m.rotation.z = -.12; } u += t + .003; } if (rnd() > .45) cyl(b, M.ceramic, .035, .06, rnd(.1, .2), (gap - .5) * w, y0, .03, 20); }
}
