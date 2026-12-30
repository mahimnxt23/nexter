import * as THREE from 'three';
import { box, cyl, mesh, rnd } from './kit.js';
import { at } from './fittings.js';
import { side, bush, rough } from './village.js';
import { foliage } from './plants.js';
import { gableX, gableZ } from './parts.js';
// Whitewashed farmhouses of the Alentejo: low, with a painted band, small windows and a very large chimney
function hatch(g, M, o, t, band) {
  const y = o.y || 0, cx = o.x + o.w / 2, F = o.kind === 'door' ? M[o.paint || 'shut1'] : M.white; for (const s of [-1, 1]) box(g, M[band], .16, o.h + (y ? .32 : .16), .03, cx + s * (o.w / 2 + .08), y - (y ? .16 : 0), t / 2 + .012); box(g, M[band], o.w + .32, .16, .03, cx, y + o.h, t / 2 + .012); if (y) box(g, M[band], o.w + .32, .16, .05, cx, y - .16, t / 2 + .018);
  if (o.kind === 'door') { box(g, F, o.w, o.h, .06, cx, y, .02); for (let i = 1; i < 6; i++) box(g, M.dark, .01, o.h - .1, .01, o.x + o.w * i / 6, y + .05, .052); box(g, M.black, .05, .12, .03, o.x + o.w - .14, 1.0, .06); return; }
  const b = (w, h, x, yy) => box(g, F, w, h, .06, x, yy, .02); b(o.w, .06, cx, y); b(o.w, .06, cx, y + o.h - .06); for (const s of [-1, 0, 1]) b(.055, o.h, cx + s * (o.w / 2 - .03), y); b(o.w, .035, cx, y + o.h * .6); const p = box(g, M.glass, o.w, o.h, .01, cx, y, .02); p.castShadow = false;
}
export function monte(parent, M, { x, z, y = 0, r = 0, w = 16, d = 6.5, band = 'shut2', wing = 0, blank = '', door = .45, paint = 'shut1', chim = -.25 }) {
  const g = at(parent, x, y, z, r), S = M.stucco, hw = w / 2, hd = d / 2, K = 3, st = { t: .4, style: (q, m, o, t) => hatch(q, m, o, t, band) }, n = Math.round(w / 3.1), os = [], back = []; box(g, M.concrete, w + .2, 1.8, d + .2, 0, -1.75, 0);
  for (let i = 0; i < n; i++) { const c = (i + .5) * w / n; os.push(i === Math.floor(door * n) ? { kind: 'door', x: c - .5, w: 1, h: 2.15, paint } : { x: c - .45, y: .95, w: .9, h: 1.15 }); if (i % 2) back.push({ x: c - .4, y: 1.1, w: .8, h: .95 }); }
  const e = [{ x: hd - .4, y: 1.05, w: .8, h: 1 }]; side(g, M, [-hw, hd], [hw, hd], K, os, S, 0, st); side(g, M, [hw, -hd], [-hw, -hd], K, back, S, 0, st); side(g, M, [hw, hd], [hw, -hd], K, /r/.test(blank) ? [] : e, S, hd * .5, st); side(g, M, [-hw, -hd], [-hw, hd], K, /l/.test(blank) ? [] : e, S, hd * .5, st); gableX(g, M.clay, S, { x0: -hw, x1: hw, half: hd, K, tan: .5, ov: .28, end: .12, gutter: false });
  for (const [bw, bd, bx, bz] of [[w + .43, .03, 0, hd + .2], [w + .43, .03, 0, -hd - .2], [.03, d + .43, hw + .2, 0], [.03, d + .43, -hw - .2, 0]]) box(g, M[band], bw, .55, bd, bx, 0, bz);
  if (wing) { const wx = wing * (hw - 2.6), f = hd + 4.2; side(g, M, [wx - 2.6, f], [wx + 2.6, f], 2.7, [{ x: 1, y: .95, w: .9, h: 1.1 }, { x: 3.3, y: .95, w: .9, h: 1.1 }], S, 1.3, st); side(g, M, [wx + 2.6, f], [wx + 2.6, hd], 2.7, wing > 0 && /r/.test(blank) ? [] : [{ x: 1.6, y: .95, w: .9, h: 1.1 }], S, 0, st); side(g, M, [wx - 2.6, hd], [wx - 2.6, f], 2.7, wing < 0 && /l/.test(blank) ? [] : [{ x: 1.6, y: .95, w: .9, h: 1.1 }], S, 0, st); gableZ(g, M.clay, S, { cx: wx, half: 2.6, K: 2.7, tan: .5, ov: .25, front: f + .15, back: hd + .3, apex: hd - 1.6 }); box(g, M[band], 5.63, .5, .03, wx, 0, f + .2); }
  const c = chim * w; box(g, S, 1.7, 5.6, .9, c, 0, .4); box(g, S, 1.9, .12, 1.1, c, 5.35, .4); for (const s of [-.55, 0, .55]) box(g, M.dark, .28, .3, .92, c + s, 5.02, .4); box(g, M[band], 1.72, .16, .92, c, 4.8, .4);
  box(g, S, w * .5, .42, .45, w * .12, 0, hd + .5); for (let i = 0; i < 5; i++) { const X = -hw + 1 + i * (w - 2) / 4; if (Math.abs(X + hw - w * door) > 1.6) { cyl(g, M.terracotta, .22, .15, .36, X, 0, hd + 1.1, 16); bush(g, M, X, .34, hd + 1.1, .3, M[i % 2 ? 'bloom' : 'laurel']); } } return g;
}
export function vines(parent, M, h, x0, x1, zs) { // trained along rows, thicker at the top, with a post here and there
  for (const z of zs) { const n = Math.round((x1 - x0) / 1.5), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w, y = h(x, z); if (rnd() < .015) continue; const m = mesh(rough(new THREE.SphereGeometry(.8, 8, 5), .13), M.thicket, parent); foliage(m, M, M.laurel, 'round', .55); m.position.set(x + rnd(-.1, .1), y + rnd(.94, 1.04), z + rnd(-.08, .08)); m.scale.set(w * rnd(.68, .86), rnd(.4, .62), rnd(.3, .46)); m.rotation.y = rnd(-.15, .15); cyl(parent, M.timber, .03, .05, .75, x, y - .05, z, 5); if (i % 4 === 0) box(parent, M.timber, .07, 1.65, .07, x - w / 2, y - .1, z); } } }
