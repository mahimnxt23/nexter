import * as THREE from 'three';
import { box, soft, cyl, wall, slab, mesh, blind, V, rnd } from './kit.js';
// Neighbouring houses. Seen from the air and never entered, so each is a shell with a lit or dark panel behind every window.
const back = (g, M, o, i) => { // what you see through a window
  const w = o.w + .5, h = o.h + .4, x = o.x + o.w / 2, y = (o.y || 0) - .2, lit = (i * 7 + 3) % 5 < 2; box(g, lit ? M.room : M.dark, w, h, .02, x, y, -.55).castShadow = false; if (lit) blind(g, M, [x, o.y || 0, -.19], o.w - .06, o.h - .03);
  for (const s of [-1, 1]) box(g, M.linen, o.w * .2, o.h, .03, x + s * o.w * .38, o.y || 0, -.24).castShadow = false; if (i % 3 === 0) box(g, M.linen, o.w, o.h * .3, .02, x, (o.y || 0) + o.h * .7, -.22).castShadow = false;
};
let n = 0; export const side = (g, M, a, b, h, os, stone, rise = 0, more = {}) => { const q = wall(g, M, a, b, more.y || 0, h, os, { rise, outer: stone, inner: stone, ...more }); for (const o of os) if (!/door|gap/.test(o.kind)) back(q, M, o, n++); return q; };
const corner = (g, M, x, z, a, b, h) => { const k = Math.round(h / .34); for (let i = 0; i < k; i++) { const q = i % 2, w = q ? .46 : .3, d = q ? .3 : .46; box(g, M.quoin, w, h / k - .014, d, x + a * (.17 - w / 2), i * h / k, z + b * (.17 - d / 2)); } };
const sq = (w, l) => [[0, 0], [w, 0], [w, l], [0, l]];
const chimney = (g, M, stone, x, z, y0, y1, pots) => { box(g, stone, .82, y1 - y0, .56 + pots * .22, x, y0, z); box(g, M.quoin, .98, .12, .72 + pots * .22, x, y1, z); box(g, M.lead, .96, .05, .7 + pots * .22, x, y1 - .5, z); for (let i = 0; i < pots; i++) cyl(g, M.terracotta, .1, .13, .42, x, y1 + .12, z + (i - (pots - 1) / 2) * .34, 12); };

// A stone house, front facing +z. wings: [centre x, half width, how far out]
export function cottage(parent, M, { x, z, y = 0, r = 0, w = 10, d = 6.4, k = 4.5, tan = 1.05, wings = [], stone = 'stone', roof = 'roof', stacks = [[-1, 2], [1, 2]], door = .5, paint = 'door', bays, lean = 0, low = 0 }) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; parent.add(g); const st = M[stone], rf = M[roof], th = Math.atan(tan), C = Math.cos(th), S = Math.sin(th), ov = .28, hw = w / 2, hd = d / 2, rise = hd * tan, eave = k - ov * tan, two = k > 3.6, L = (hd + ov) / C;
  box(g, M.quoin, w + .36, 1.6, d + .36, 0, -1.5, 0); bays ||= Math.max(3, Math.round(w / 2.7)); const at = Math.min(bays - 1, Math.floor(door * bays)), bw = w / bays, front = [], rear = [];
  const wing = (X) => wings.some(q => Math.abs(X - q[0]) < q[1] + .5);
  for (let i = 0; i < bays; i++) { const c = (i + .5) * bw, W = Math.min(1.55, bw * .5); if (!wing(c - hw)) { front.push(i === at ? { kind: 'door', x: c - .5, w: 1, h: 2.1, paint } : { x: c - W / 2, y: .85, w: W, h: 1.3 }); if (two) front.push({ x: c - .52, y: 2.95, w: 1.04, h: 1.1 }); } rear.push({ x: c - W / 2, y: .95, w: W, h: 1.2 }); if (two && i % 2 === 0) rear.push({ x: c - .5, y: 2.95, w: 1, h: 1.05 }); }
  side(g, M, [-hw, hd], [hw, hd], k, front, st); side(g, M, [hw, -hd], [-hw, -hd], k, rear, st); const gable = [{ x: hd - .5, y: two ? 3.1 : 1, w: 1, h: 1.15 }, ...(two ? [{ x: hd * .5 - .5, y: .95, w: 1, h: 1.2 }] : [])];
  side(g, M, [hw, hd], [hw, -hd], k, gable, st, rise); side(g, M, [-hw, -hd], [-hw, hd], k, gable, st, rise);
  for (const [a, b] of [[-1, 1], [-1, -1], [1, 1], [1, -1]]) corner(g, M, a * hw, b * hd, a, b, k);
  slab(g, rf, sq(w + .7, L), [-hw - .35, eave, hd + ov], V(1, 0, 0), V(0, S, -C), .13); slab(g, rf, sq(w + .7, L), [hw + .35, eave, -hd - ov], V(-1, 0, 0), V(0, S, C), .13);
  const cap = (len, X, Y, Z, turn) => { const m = mesh(new THREE.CylinderGeometry(.13, .13, len, 8, 1, false, 0, Math.PI), M.lead, g); m.position.set(X, Y, Z); m.rotation.set(turn ? Math.PI / 2 : 0, turn ? Math.PI / 2 : 0, turn ? 0 : Math.PI / 2, 'XYZ'); }; cap(w + .7, 0, k + rise + .12, 0);
  for (const s of [-1, 1]) box(g, M.black, w + .5, .09, .1, 0, eave - .03, s * (hd + ov + .04)); for (const [a, b] of [[-1, 1], [1, -1]]) cyl(g, M.black, .035, .035, eave, a * (hw - .35), 0, b * (hd + .2), 8);
  for (const [s, pots] of stacks) chimney(g, M, st, s * (hw - .42), 0, k + rise * .5, k + rise + 1.15, pots);
  for (const [cx, h2, out] of wings) { // a gabled bay standing forward of the front
    const f = hd + out, wr = h2 * tan, wl = (h2 + ov) / C, fr = f + .3, bk = hd + ov, W = Math.min(1.9, h2 * 1.05); side(g, M, [cx - h2, f], [cx + h2, f], k, [{ x: h2 - W / 2, y: .8, w: W, h: 1.4 }, ...(two ? [{ x: h2 - .6, y: 2.95, w: 1.2, h: 1.2 }] : [])], st, wr); side(g, M, [cx + h2, f], [cx + h2, hd], k, [], st); side(g, M, [cx - h2, hd], [cx - h2, f], k, [], st); box(g, M.quoin, h2 * 2 + .36, 1.6, out + .3, cx, -1.5, hd + out / 2 + .03); corner(g, M, cx - h2, f, -1, 1, k); corner(g, M, cx + h2, f, 1, 1, k);
    slab(g, rf, [[bk, 0], [fr, 0], [fr, wl], [hd - h2, wl]], [cx - h2 - ov, eave, 0], V(0, 0, 1), V(C, S, 0), .13); slab(g, rf, [[-fr, 0], [-bk, 0], [-(hd - h2), wl], [-fr, wl]], [cx + h2 + ov, eave, 0], V(0, 0, -1), V(-C, S, 0), .13); box(g, M.lead, .2, .1, fr - hd + h2, cx, k + wr + .1, (fr + hd - h2) / 2);
  }
  { const c = (at + .5) * bw - hw; if (!wing(c)) { box(g, M.quoin, 1.6, .16, .9, c, -.12, hd + .6); slab(g, rf, sq(1.9, .95), [c - .95, 2.4, hd + 1], V(1, 0, 0), V(0, .5, -.866), .07); for (const s of [-1, 1]) { const b = box(g, M.timber, .08, .08, .85, c + s * .7, 0, 0); b.position.set(c + s * .7, 2.15, hd + .52); b.rotation.x = -.75; } } }
  if (lean) { // a lower room or garage on the gable end
    const s = Math.sign(lean), l = Math.abs(lean), a = s * hw, b = s * (hw + l), dd = d * .4, h = 2.4, q = s > 0 ? [a, b] : [b, a]; side(g, M, [q[0], dd], [q[1], dd], h, [{ x: l / 2 - .75, y: .9, w: 1.5, h: 1.15 }], st); side(g, M, [q[1], -dd], [q[0], -dd], h, [], st); s > 0 ? side(g, M, [b, dd], [b, -dd], h, [{ x: dd - .5, y: .95, w: 1, h: 1.1 }], st, dd * tan) : side(g, M, [b, -dd], [b, dd], h, [{ x: dd - .5, y: .95, w: 1, h: 1.1 }], st, dd * tan); box(g, M.quoin, l + .3, 1.6, dd * 2 + .3, (a + b) / 2, -1.5, 0);
    const len = (dd + ov) / C, e = h - ov * tan; slab(g, rf, sq(l + .3, len), [Math.min(a, b) - (s < 0 ? .3 : 0), e, dd + ov], V(1, 0, 0), V(0, S, -C), .12); slab(g, rf, sq(l + .3, len), [Math.max(a, b) + (s > 0 ? .3 : 0), e, -dd - ov], V(-1, 0, 0), V(0, S, C), .12); }
  return g;
}

// A clipped hedge or a rounded bush: uneven, so that it does not read as a box
export const rough = (geo, by) => { const p = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = by * (Math.sin(v.x * 7.1 + v.z * 4.7) * Math.cos(v.y * 6.3 + v.x * 2.2) + .6 * Math.sin(v.z * 9.7 + v.y * 8.1)); v.multiplyScalar(1 + k / Math.max(.6, v.length())); p.setXYZ(i, v.x, v.y, v.z); uv.setXY(i, v.x + v.y * .4, v.z + v.y * .8); } geo.computeVertexNormals(); return geo; };
export function bush(parent, M, x, y, z, r = .7, mat = M.hedge, by = .1) { const m = mesh(rough(new THREE.SphereGeometry(r, r < .5 && by > .1 ? 7 : 11, r < .5 && by > .1 ? 5 : 7), by), mat, parent); m.scale.set(rnd(.9, 1.25), rnd(.75, 1), rnd(.9, 1.25)); m.position.set(x, y + r * .5, z); m.rotation.y = rnd(0, 6); return m; }
const along = (h, a, b, step, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step)), r = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < k; i++) { const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = p(i / k), v = p((i + 1) / k), yu = h(...u), yv = h(...v), g = new THREE.Group(); g.position.set((u[0] + v[0]) / 2, (yu + yv) / 2, (u[1] + v[1]) / 2); g.rotation.set(0, r, Math.atan2(yv - yu, L / k), 'YXZ'); fn(g, L / k, i); } };
export function hedge(parent, M, h, a, b, tall = 1.6, wide = .9, mat = M.hedge) { along(h, a, b, 5, (g, l) => { const m = mesh(rough(new THREE.BoxGeometry(l + .2, tall + .3, wide, 9, 2, 2), .1), mat, g); m.position.y = tall / 2 - .15; parent.add(g); }); }
export function stoneWall(parent, M, h, a, b, tall = 1.1) { along(h, a, b, 3, (g, l) => { box(g, M.drystone, l + .06, tall + .4, .42, 0, -.4, 0); box(g, M.drystone, l + .06, .12, .5, 0, tall, 0); parent.add(g); }); }

// A small parish church: nave, chancel and a square tower
export function church(parent, M, { x, z, y = 0, r = 0 }) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; parent.add(g); const st = M.stone2, tan = .95, th = Math.atan(tan), C = Math.cos(th), S = Math.sin(th);
  const hall = (x0, x1, hd, k) => { const w = x1 - x0, os = [], c = Math.round(w / 3); for (let i = 0; i < c; i++) os.push({ x: (i + .5) * w / c - .5, y: 1.7, w: 1, h: 2.3 }); side(g, M, [x0, hd], [x1, hd], k, os, st); side(g, M, [x1, -hd], [x0, -hd], k, os, st); side(g, M, [x1, hd], [x1, -hd], k, [{ x: hd - .9, y: 1.8, w: 1.8, h: 3 }], st, hd * tan); side(g, M, [x0, -hd], [x0, hd], k, [], st, hd * tan); box(g, M.quoin, w + .3, 2, hd * 2 + .4, (x0 + x1) / 2, -1.9, 0); const L = (hd + .3) / C, e = k - .3 * tan; slab(g, M.roof2, sq(w + .3, L), [x0 - .15, e, hd + .3], V(1, 0, 0), V(0, S, -C), .14); slab(g, M.roof2, sq(w + .3, L), [x1 + .15, e, -hd - .3], V(-1, 0, 0), V(0, S, C), .14); for (let i = 0; i <= c; i++) for (const s of [-1, 1]) box(g, st, .5, k - .8, .7, x0 + i * w / c, 0, s * (hd + .4)); };
  hall(-6, 7, 3.9, 5.4); hall(7, 12, 3, 4.4); const T = 13.5, a = 2.6, X = -8.4; const bell = [{ x: a - .75, y: 9.8, w: 1.5, h: 2.1 }]; for (const [p, q] of [[[-a, a], [a, a]], [[a, a], [a, -a]], [[a, -a], [-a, -a]], [[-a, -a], [-a, a]]]) side(g, M, [X + p[0], p[1]], [X + q[0], q[1]], T, bell, st); box(g, M.quoin, 5.7, 2, 5.7, X, -1.9, 0); for (const y1 of [4.8, 9.1, T - .1]) for (const s of [-1, 1]) { box(g, M.quoin, 5.75, .2, .28, X, y1, s * 2.72); box(g, M.quoin, .28, .2, 5.75, X + s * 2.72, y1, 0); }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const u = (i - 2) * 1.22; box(g, st, .68, .75, .3, X + u, T, s * 2.6); box(g, st, .3, .75, .68, X + s * 2.6, T, u); } box(g, M.lead, 5, .1, 5, X, T - .1, 0); for (const i of [-1, 1]) for (const j of [-1, 1]) { const p = cyl(g, M.quoin, .02, .26, 1.7, X + i * 2.55, T + .7, j * 2.55, 4); p.rotation.y = .785; }
  return g;
}
