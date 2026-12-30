import * as THREE from 'three';
import { box, mesh, pane, V } from './kit.js';
import { at } from './fittings.js';
// Round buildings. Angles are in degrees: 0 points along +x, 90 along +z
const R = Math.PI / 180;
export const polar = (a, r) => [Math.cos(a * R) * r, Math.sin(a * R) * r];
const lay = (g, mat, shape, y, h, seg) => { const o = mesh(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: seg }), mat, g); o.rotation.x = -Math.PI / 2; o.position.y = y; return o; };
// A round slab. holes: rectangles [x0, x1, z0, z1], or a radius for a round one
export function disc(g, mat, r, y, h, holes = [], seg = 60) { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); for (const q of holes) { const p = new THREE.Path(); if (q.length) { const [a, b, c, d] = q; p.moveTo(a, -c); p.lineTo(b, -c); p.lineTo(b, -d); p.lineTo(a, -d); p.closePath(); } else p.absarc(0, 0, q, 0, Math.PI * 2, true); s.holes.push(p); } return lay(g, mat, s, y, h, seg); }
// A piece of round wall between two radii and two angles
export function arc(g, mat, r0, r1, a0, a1, y, h) { const s = new THREE.Shape(); s.absarc(0, 0, r1, -a0 * R, -a1 * R, true); s.absarc(0, 0, r0, -a1 * R, -a0 * R, false); s.closePath(); return lay(g, mat, s, y, h, Math.max(3, Math.round((a1 - a0) / 4))); }
// Stands a part on the circle, facing outward. Its x runs along the chord between the two angles
export const chord = (g, r, a0, a1, y = 0) => { const m = (a0 + a1) / 2, d = r * Math.cos((a1 - a0) / 2 * R), [x, z] = polar(m, d), q = at(g, x, y, z, Math.PI / 2 - m * R); q.w = 2 * r * Math.sin((a1 - a0) / 2 * R); return q; };
// A tall window or a door in a frame. n: how many lights wide, bars: heights of the rails
export function bay(g, M, w, h, { n = 3, bars = [], door = false, m = M.bronze, d = .11, f = .06 } = {}) {
  const b = (W, H, x, y, D = d) => box(g, m, W, H, D, x, y, 0); b(w, f, 0, h - f); b(w, door ? .025 : f, 0, 0); for (let i = 0; i <= n; i++) b(f, h - f, -w / 2 + f / 2 + (w - f) * i / n, 0, d + .004); for (const y of bars) b(w, f * .8, 0, y, d - .01); pane(g, M, { x: -w / 2, y: 0, w, h }, 0);
  if (door) for (const s of [-1, 1]) for (const z of [-1, 1]) { const k = box(g, M.steel, .022, .5, .022, s * .07, .85, z * .11); k.castShadow = false; }
}
export const facing = (a) => Math.PI / 2 - a * R, along = (a) => a * R + Math.PI / 2;
