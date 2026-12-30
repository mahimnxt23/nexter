import * as THREE from 'three';
import { box, cyl, mesh, soft, V, rnd } from './kit.js';
import { ring as loop, ROUND } from './sea.js';
// Parts for a villa on the Turkish coast: the channel round the house, date palms, a jetty and beach furniture
export const DEEP = 6; // the floor of the channel lies this far below the terrace, and its water .6 below it
export const ring = (d, side = 0, p, t) => { const q = loop(d, side, p, t); q.z += 14; return q; }; // the loop of the living sea, with the house in the middle
// How far a point is outside the channel's outer wall; below zero is the channel and the island
export const outside = (x, z) => Math.hypot(Math.max(Math.abs(x) - 7, 0), Math.max(Math.abs(z) - 5, 0)) - 13.5;
export const LEVEL = -.6, TURN = ROUND;

// A band that follows the loop between two distances from its middle, flat (y) or upright (y0 to y1)
export function band(parent, mat, { from = 0, to = ROUND, a, b = a, y0, y1 = y0, down = false, step = .5 }) {
  const n = Math.max(2, Math.ceil((to - from) / step)), P = [], U = [], I = [], p = V(0, 0, 0), t = V(0, 0, 0); for (let i = 0; i <= n; i++) { const d = from + (to - from) * i / n; for (const [s, y] of [[a, y0], [b, y1]]) { ring(d, s, p, t); P.push(p.x, y, p.z); U.push(a === b ? d : p.x, a === b ? y : p.z); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
  if (down) for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return mesh(g, mat, parent);
}
// Floor, walls and water of the channel, with stone edges
export function channel(g, M) {
  band(g, M.chsand, { a: -4.6, b: 4.6, y0: -DEEP }); band(g, M.chwall, { a: -4.5, y0: -DEEP, y1: 0, down: true }); band(g, M.chwall, { a: 4.5, y0: -DEEP, y1: 0 });
  const w = band(g, M.water, { a: -4.5, b: 4.5, y0: LEVEL }); w.castShadow = false; w.name = 'water';
  for (const [a, b] of [[4.42, 7.1]]) { band(g, M.limestone, { a, b, y0: .08 }); band(g, M.stonetop, { a, y0: -.16, y1: .08, down: false }); band(g, M.paving, { a: b, y0: -.7, y1: .08, down: true }); }
}
// The island: a paved plate with rounded corners
export function island(g, M, y = .1) {
  const s = new THREE.Shape(), X = 11.58, Z = 9.58, r = 4.58; s.moveTo(-X + r, -Z); s.lineTo(X - r, -Z); s.absarc(X - r, -Z + r, r, -Math.PI / 2, 0); s.lineTo(X, Z - r); s.absarc(X - r, Z - r, r, 0, Math.PI / 2); s.lineTo(-X + r, Z); s.absarc(-X + r, Z - r, r, Math.PI / 2, Math.PI); s.lineTo(-X, -Z + r); s.absarc(-X + r, -Z + r, r, Math.PI, Math.PI * 1.5);
  s.holes.push(new THREE.Path([[.2, 5.1], [5.2, 5.1], [5.2, 6.45], [.2, 6.45]].map(p => new THREE.Vector2(...p)))); // the way down to the lounge
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 14 }), M.terrace, g); m.rotation.x = -Math.PI / 2; m.position.y = y - .3;
}
// Glass balustrade along the loop, or in a straight line
export function glassRail(g, M, { from, to, side, y = .1, h = 1.05 }) {
  const n = Math.max(1, Math.round((to - from) / 1.5)), p = V(0, 0, 0), t = V(0, 0, 0), e = band(g, M.glass, { from, to, a: side, y0: y + .08, y1: y + h - .04, step: .4 }); e.castShadow = false;
  band(g, M.steel, { from, to, a: side - .03, b: side + .03, y0: y + h, step: .4 }); band(g, M.steel, { from, to, a: side - .03, y0: y + h - .035, y1: y + h, down: true, step: .4 }); band(g, M.steel, { from, to, a: side + .03, y0: y + h - .035, y1: y + h, step: .4 });
  for (let i = 0; i <= n; i++) { ring(from + (to - from) * i / n, side, p, t); const q = box(g, M.steel, .045, h - .012, .045, p.x, y, p.z); q.rotation.y = -Math.atan2(t.z, t.x); }
}
export function straightRail(g, M, [x0, z0], [x1, z1], y = .1, h = 1.05) {
  const L = Math.hypot(x1 - x0, z1 - z0), q = new THREE.Group(); q.position.set(x0, y, z0); q.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(q); const p = mesh(new THREE.PlaneGeometry(L, h - .12), M.glass, q); p.position.set(L / 2, h / 2 + .02, 0); p.castShadow = false; box(q, M.steel, L, .035, .06, L / 2, h - .035, 0); const n = Math.max(1, Math.round(L / 1.5)); for (let i = 0; i <= n; i++) box(q, M.steel, .045, h - .012, .045, L * i / n, 0, 0);
}
// A date palm: a ringed trunk that leans a little, and a crown of long feathered leaves
export function palm(g, M, x, y, z, h = 6, lean = .6) {
  const a = rnd(0, 6.28), at = (t) => V(x + Math.cos(a) * lean * t * t, y - .2 + h * t, z + Math.sin(a) * lean * t * t), P = [], U = [], I = [], R = Math.round(h / .13), C = 9;
  for (let i = 0; i <= R; i++) { const t = i / R, c = at(t), r = (.17 + .10 * Math.exp(-t * 9) + .05 * S(t, .86, .97)) * (i % 2 ? 1.13 : .94); for (let j = 0; j <= C; j++) { const b = j / C * 6.2832; P.push(c.x + Math.cos(b) * r, c.y, c.z + Math.sin(b) * r); U.push(j / C * 1.2, t * h); if (i && j) { const k = i * (C + 1) + j; I.push(k - C - 2, k - 1, k - C - 1, k - 1, k, k - C - 1); } } }
  const tr = new THREE.BufferGeometry(); tr.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tr.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); tr.setIndex(I); tr.computeVertexNormals(); mesh(tr, M.palmbark, g);
  const top = at(1), Q = [], N = [], W = [], K = [], n = 30, up = V(0, 1, 0), old = [];
  for (let f = 0; f < n; f++) { const u = f / n, b = f * 2.39996 + rnd(-.15, .15), rise = 1.25 - 1.75 * u + rnd(-.1, .1), L = rnd(2.5, 3.1) * (u < .15 ? .75 : 1), D = V(Math.cos(b), 0, Math.sin(b)), side = V(-D.z, 0, D.x), droop = 1.15 + .5 * u, pt = (s) => V(0, 0, 0).copy(top).addScaledVector(D, L * (s * Math.cos(rise) + .12 * s * s)).addScaledVector(up, L * (s * Math.sin(rise) - droop * .5 * s * s)), into = u > .9 ? old : null; const m = 30;
    for (let i = 1; i <= m; i++) { const s = i / m, c = pt(s), e = pt(Math.min(1, s + .03)).sub(pt(s - .03)).normalize(), len = .62 * Math.sin(Math.PI * Math.min(1, .16 + s * .80)) ** .7 * (1 - .25 * u); for (const k of [-1, 1]) { const dir = V(0, 0, 0).copy(side).multiplyScalar(k).addScaledVector(e, .75 + .5 * s).addScaledVector(up, .28 - .35 * s + rnd(-.12, .12)).normalize(), tip = c.clone().addScaledVector(dir, len).addScaledVector(up, -.12 * len), w = e.clone().multiplyScalar(.022 + .008 * (1 - s)), o = Q.length / 3; Q.push(c.x - w.x, c.y - w.y, c.z - w.z, c.x + w.x, c.y + w.y, c.z + w.z, tip.x, tip.y, tip.z); const nn = V(0, 0, 0).crossVectors(dir, e).multiplyScalar(-k).add(V(0, .7, 0)).normalize(); for (let j = 0; j < 3; j++) { N.push(nn.x, nn.y, nn.z); W.push(j * .1, s); } K.push(o, o + 1, o + 2); } }
    for (let i = 0; i < 8; i++) { const c = pt(i / 8), d = pt((i + 1) / 8), r = .022 * (1 - i / 9), o = Q.length / 3; for (const q of [c, d]) for (const k of [-1, 1]) { Q.push(q.x + side.x * r * k, q.y, q.z + side.z * r * k); N.push(0, 1, 0); W.push(0, 0); } K.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
  const cr = new THREE.BufferGeometry(); cr.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); cr.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); cr.setAttribute('uv', new THREE.Float32BufferAttribute(W, 2)); cr.setIndex(K); mesh(cr, M.frond, g);
  for (let i = 0; i < 5; i++) { const b = i * 1.3 + a, q = mesh(new THREE.SphereGeometry(.12, 8, 6), M.dates, g); q.scale.set(1, 2, 1); q.position.set(top.x + Math.cos(b) * .33, top.y - .28, top.z + Math.sin(b) * .33); }
}
const S = THREE.MathUtils.smoothstep;
// A lounger: long side along x, head at +x
export function lounger(site, M, x, y, z, r = 0, cloth = M.linen) { const l = new THREE.Group(); l.position.set(x, y, z); l.rotation.y = r; site.add(l); box(l, M.cedar, 1.95, .05, .68, 0, .25, 0); for (const [a, b] of [[-.85, -.28], [.85, -.28], [-.85, .28], [.85, .28]]) box(l, M.cedar, .06, .27, .06, a, 0, b); soft(l, cloth, 1.3, .1, .64, -.32, .3, 0, .04); const k = soft(l, cloth, .78, .1, .64, .62, .42, 0, .04); k.rotation.z = .55; k.position.y = .54; }
export function parasol(site, M, x, y, z, r = 1.5, h = 2.5) { cyl(site, M.beech, .028, .028, h, x, y, z, 10); const u = mesh(new THREE.ConeGeometry(r, .55, 10, 1, true), M.linen, site); u.position.set(x, y + h - .05, z); cyl(site, M.stonetop, .28, .3, .08, x, y, z, 24); }
// A wooden jetty into the sea along z
export function jetty(g, M, x, z0, z1, w, y) { box(g, M.cedar, w, .07, z1 - z0, x, y, (z0 + z1) / 2); for (const s of [-1, 1]) { box(g, M.timber, .12, .2, z1 - z0, x + s * (w / 2 - .06), y - .2, (z0 + z1) / 2); for (let z = z0 + .5; z <= z1; z += 3) cyl(g, M.timber, .11, .12, 3.4, x + s * (w / 2 - .02), y - 3.1, z, 9); } }
