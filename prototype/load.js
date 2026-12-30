import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { bytes } from './files.js';
export { sized, needs, Tally, bytes, forget } from './files.js';

// Long work is cut into slices, so the picture on screen keeps moving
let began = 0; const frame = () => new Promise(r => { const t = setTimeout(go, 60); function go() { clearTimeout(t); began = performance.now(); r(); } requestAnimationFrame(go); });
// Nothing heavy runs while the gate is shut (the globe is turning). While the picture stands still on purpose, slices may be longer
let gate = null, open = null, slice = 1; export const shut = () => { if (!gate) gate = new Promise(r => { open = r; }); }, ajar = () => { const o = open; gate = open = null; o?.(); }, pushOn = (on) => { slice = on ? 5 : 1; };
export const breathe = (ms = 5) => gate ? gate.then(frame) : performance.now() - began > ms * slice ? frame() : null;

// Pictures are decoded away from the main thread
export async function picture(t, path) { const file = await bytes(path); if (gate) await gate; const b = await createImageBitmap(file, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); t.image = b; t.flipY = false; t.needsUpdate = true; return t; }
export const fill = (t) => t.userData.ready ||= picture(t, t.userData.url);

MeshoptDecoder.useWorkers?.(2);
export async function unpack(id) {
  await MeshoptDecoder.ready; const file = await bytes('/homes/' + id + '.home'); if (gate) await gate; const buf = await file.arrayBuffer(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n;
  const get = async ([at, len, count, stride, tri]) => { const src = new Uint8Array(buf, base + at, len); return MeshoptDecoder.decodeGltfBufferAsync ? MeshoptDecoder.decodeGltfBufferAsync(count, stride, src.slice(), tri ? 'TRIANGLES' : 'ATTRIBUTES') : (() => { const o = new Uint8Array(count * stride); MeshoptDecoder.decodeGltfBuffer(o, count, stride, src, tri ? 'TRIANGLES' : 'ATTRIBUTES'); return o; })(); };
  const F = async (r) => { const u = await get(r); return new Float32Array(u.buffer, u.byteOffset, u.byteLength / 4); };
  const geo = async (g) => { const [p, nn, uv, ix] = await Promise.all([F(g.p), get(g.n), F(g.u), get(g.i)]), o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nn.buffer, nn.byteOffset, nn.byteLength), 4, true)); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setIndex(new THREE.BufferAttribute(new Uint32Array(ix.buffer, ix.byteOffset, ix.byteLength / 4), 1)); return o; };
  const parts = {}; await Promise.all(Object.entries(head.parts).map(async ([k, l]) => { parts[k] = await Promise.all(l.map(async m => ({ m: m.m, c: m.c, g: await geo(m) }))); }));
  const spots = async (s) => ({ k: s.k, n: s.n, m: await F(s.m), c: await F(s.c) });
  const plants = {}; for (const [k, l] of Object.entries(head.plants || {})) plants[k] = await Promise.all(l.map(async e => ({ k: e.k, m: e.m, at: await F(e.at) })));
  return { plants, fires: head.fires || [], spray: head.spray || [], drapes: head.drapes || [], near: head.near || [], y: head.y, mats: head.mats, parts, bp: await F(head.bp), ground: await geo(head.ground), grass: await spots(head.grass), far: await Promise.all(head.far.map(spots)) };
}
