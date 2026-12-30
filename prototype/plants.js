import * as THREE from 'three';
// Leaves for shrubs, hedges, clipped trees and vines. Each plant is a dark core with small pictures of leaf clusters standing out from it.
// A home's file only says where the plants stand; the leaves themselves are made here, in the visitor's browser
export const LEAF = { fhedge: '#718f42', flaurel: '#5f8139', fcypress: '#4f6d38', fplum: '#6e3a40', fbloom: '#e2509c', frose: '#d42a34' }, isLeaf = (n) => n in LEAF;
const CELL = { box: [0, .5], laurel: [.5, .5], flower: [0, 0], yew: [.5, 0] }, cache = new Map();
// The outline of a clipped yew, from the ground to the tip
const yew = (t) => Math.min(1, .72 + t * 2.2) * Math.pow(Math.max(0, 1 - t), .72) * (1 + .5 * t);
// and of an Italian cypress: narrow at the foot, widest at a third of its height
const spire = (t) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, t ** .62))), .75);
// kind: shape, leaf picture, size of a cluster, how many times the surface is covered, then the shape's own sizes
export function tuft(kind) {
  if (cache.has(kind)) return cache.get(kind); const [shape, leaf, S, C, A, B] = kind.split(':').map((v, i) => i > 1 ? +v : v), [cu, cv] = CELL[leaf]; let q = 11; const r = (a = 0, b = 1) => { q = q * 16807 % 2147483647; return a + (b - a) * q / 2147483647; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), edge = shape === 'spire' ? spire : yew, body = [A * B * 4.6, () => { let t; do t = r(.02, 1); while (r() > edge(t)); const a = r(0, 6.2832), k = edge(t) * B, d = (edge(t + .02) - edge(t)) * B / (.02 * A); return [V(k * Math.cos(a), t * A, k * Math.sin(a)), V(Math.cos(a), -d, Math.sin(a)).normalize()]; }], on = { // a point on the shape and the way it faces
    round: [10.5, () => { const y = 1 - 1.72 * r(), a = r(0, 6.2832), k = Math.sqrt(1 - y * y), n = V(k * Math.cos(a), y, k * Math.sin(a)); return [n.clone().multiplyScalar(r(.72, 1)), n]; }],
    clipped: [11.4, () => { const y = 1 - 1.9 * r(), a = r(0, 6.2832), k = Math.sqrt(1 - y * y), n = V(k * Math.cos(a), y, k * Math.sin(a)); return [n.clone().multiplyScalar(r(.88, .99)), n]; }],
    cone: body, spire: body, end: [A * B, () => [V(0, r() * A, r(-.5, .5) * B), V(1, 0, 0)]],
    hedge: [2 * A + B, () => { const u = r() * (2 * A + B), x = r(-.5, .5); return u < B ? [V(x, A, u - B / 2), V(0, 1, 0)] : u < B + A ? [V(x, u - B, B / 2), V(0, 0, 1)] : [V(x, u - B - A, -B / 2), V(0, 0, -1)]; }] }[shape];
  const N = Math.max(8, Math.round(on[0] * C / (S * S * .55))), P = [], NN = [], U = [], K = [], X = [], top = shape === 'round' || shape === 'clipped' ? 1 : A, tight = shape === 'round' ? 1 : .7, f = V(), a = V(), b = V();
  for (let i = 0; i < N; i++) {
    const [p, n] = on[1](), s = S * r(.75, 1.2) / 2; f.set(r(-1, 1), r(-1, 1), r(-1, 1)).multiplyScalar(1.15 * tight).add(n).normalize(); a.set(r(-1, 1), r(-1, 1), r(-1, 1)).cross(f).normalize(); b.crossVectors(f, a); const up = shape === 'round' || shape === 'clipped' ? (p.y + 1) / 2 : Math.max(0, p.y / top), deep = shape === 'round' ? (p.length() - .72) / .28 : r(), lit = (.42 + .5 * Math.pow(up, .7) + .16 * deep) * r(.82, 1.16), out = V().copy(n).addScaledVector(f, .35).add(V(0, .25, 0)).normalize(), o = P.length / 3;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(p.x + (a.x * x + b.x * y) * s, p.y + (a.y * x + b.y * y) * s, p.z + (a.z * x + b.z * y) * s); NN.push(out.x, out.y, out.z); U.push(cu + (x + 1) / 4, cv + (y + 1) / 4); K.push(lit, lit, lit); } X.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', NN, 3], ['uv', U, 2], ['color', K, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setIndex(X); cache.set(kind, g); return g;
}
// Far from the home the clusters are larger and fewer
export const thinner = (kind) => { const l = kind.split(':'); l[2] = Math.min(l[0] === 'hedge' || l[0] === 'end' ? .8 : .95, +(l[2] * 1.8).toFixed(3)); l[3] = +(l[3] * .6).toFixed(2); return l.join(':'); };
export const leaves = (parent, mat, kind, scale = 1) => { const m = new THREE.Mesh(tuft(kind), mat); m.userData.tuft = kind; m.scale.setScalar(scale); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
// Every plant under a group, away from the rest: one list of places for each shape and colour
export function gather(root, [cx, , cz], near = 30) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), all = [], by = {}, v = new THREE.Vector3(); root.traverse(o => { if (o.userData.tuft) all.push(o); });
  for (const o of all) { v.setFromMatrixPosition(o.matrixWorld); const kind = Math.hypot(v.x - cx, v.z - cz) > near ? thinner(o.userData.tuft) : o.userData.tuft, e = by[kind + '|' + o.material.name] ||= { k: kind, m: o.material.name, at: [] }; new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).toArray(e.at, e.at.length); o.geometry = tuft(kind); }
  return { all, lists: Object.values(by) };
}
// What grows on a plant of each colour
const GROWS = { hedge: [['fhedge', 'box']], laurel: [['flaurel', 'laurel']], cypress: [['fcypress', 'box']], plum: [['fplum', 'box']], bloom: [['flaurel', 'laurel', .8], ['fbloom', 'flower', 1.15]], rose: [['flaurel', 'laurel'], ['frose', 'flower', .5]] };
export function foliage(parent, M, mat, shape, size, scale = 1, more = '') { for (const [m, leaf, cover = 1] of GROWS[mat.name] || GROWS.laurel) leaves(parent, M[m], [shape, leaf, +(size * (leaf === 'flower' ? .7 : .84)).toFixed(3), cover * 2.3].join(':') + more, scale); }
