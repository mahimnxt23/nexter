import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rnd } from './kit.js';
import { isLeaf } from './plants.js';

// A strip that follows a curve over the terrain (roads and drives)
export const ribbonFor = (home) => (parent, curve, width, mat, lift, segs) => {
  const pos = [], uv = [], ix = [], n = segs, L = curve.getLength();
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), w = width / 2, y = home.height(p.x, p.z) + lift; for (const s of [-1, 0, 1]) { pos.push(p.x - t.z * w * s, y, p.z + t.x * w * s); uv.push((s + 1) * w, i / n * L); } if (i < n) { const a = i * 3; for (const k of [0, 1]) ix.push(a + k, a + k + 1, a + k + 3, a + k + 1, a + k + 4, a + k + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { ix.reverse(); g.setIndex(ix); g.computeVertexNormals(); } const m = new THREE.Mesh(g, mat); m.receiveShadow = true; parent.add(m); return m;
};

// One mesh per material, so a storey costs a handful of draw calls
export function bake(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group(); out.position.copy(group.position);
  group.traverse(o => { if (!o.isMesh) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); g.groups = []; const e = by.get(o.material) || by.set(o.material, { gs: [], cast: false }).get(o.material); e.gs.push(g); e.cast ||= o.castShadow; });
  for (const [mat, { gs, cast }] of by) { const m = new THREE.Mesh(mergeGeometries(gs), mat); m.castShadow = cast && !mat.transparent; m.receiveShadow = true; m.name = mat.name; out.add(m); }
  return out;
}

// ---------- The reveal: everything within R metres of the house is real, the rest is still a drawing
export const reveal = { R: { value: 1e6 }, C: { value: new THREE.Vector3() }, W: { value: 0 } };
export const lamp = { on: { value: 0 }, out: { value: 0 }, at: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, tint: { value: new THREE.Color('#ffc88f') } }, whole = { value: 1 };
// How far the curtains are drawn: 0 open, 1 closed. The fabric's own numbers say where each point goes
export const drawnShut = { value: 0 };
const drawing = (s) => { s.uniforms.shut = drawnShut; s.vertexShader = 'uniform float shut;\nvec3 pull(){return uv.y<.5?vec3(1.,0.,0.):uv.y<1.5?vec3(0.,0.,1.):uv.y<2.5?vec3(0.,1.,0.):vec3(0.00000,-0.66896,0.74329);}\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{vec3 q=pull();float r=uv.y<1.5?.3/(.3+.7*shut):.12/(.12+.88*shut);objectNormal=normalize(objectNormal+q*dot(objectNormal,q)*(r-1.));}').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=pull()*uv.x*shut;'); };
export const drapeShade = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); drapeShade.onBeforeCompile = drawing;
export function veil(m) {
  if (m.userData.veiled) return m; m.userData.veiled = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    prev?.call(m, s, r); if (isLeaf(m.name)) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.95,1.,.4)*pow(max(dot(-geometryViewDir,directionalLights[0].direction),0.),3.)*.2;\n#endif'); if (m.name === 'drape') { drawing(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.45+.55*pow(abs(dot(normal,normalize(vViewPosition))),1.5);'); } s.uniforms.rvR = reveal.R; s.uniforms.rvC = reveal.C; s.uniforms.lampOn = m.userData.outside ? { value: 0 } : m.userData.ground ? lamp.out : lamp.on; s.uniforms.lampAt = lamp.at; s.uniforms.lampTint = lamp.tint; s.uniforms.keep = m.userData.keep || whole; const near = m.userData.near; if (near) { s.uniforms.nearKeep = near.keep; s.uniforms.nearPlot = near.plot; }
    s.vertexShader = (near ? '#define NEAR ' + near.plot.value.length + '\nuniform float nearKeep[NEAR];uniform vec4 nearPlot[NEAR];varying float vKeep;\n' : '') + 'varying vec3 vRv;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvRv=(modelMatrix*q).xyz;}\n#ifdef NEAR\n{float nd=1e9;vKeep=1.;for(int i=0;i<NEAR;i++){vec4 p=nearPlot[i];vec2 e=max(max(p.xy-vRv.xz,vRv.xz-p.zw),0.);float d=dot(e,e);if(d<nd){nd=d;vKeep=nearKeep[i];}}if(vKeep<.01)gl_Position=vec4(2.,2.,2.,1.);}\n#endif');
    s.fragmentShader = (near ? '#define NEAR 1\nvarying float vKeep;\n' : '') + 'varying vec3 vRv;uniform float rvR,lampOn,keep;uniform vec3 rvC,lampTint;uniform vec4 lampAt[5];\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat rvD=distance(vRv,rvC)+.35*sin(vRv.x*2.1+vRv.y*3.)*sin(vRv.z*2.3);if(rvD>rvR)discard;if(keep<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>keep)discard;\n#ifdef NEAR\nif(vKeep<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>vKeep)discard;\n#endif').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(lampOn>.001){vec3 lN=inverseTransformDirection(normal,viewMatrix);for(int i=0;i<5;i++){vec3 lL=lampAt[i].xyz-vRv;float l2=dot(lL,lL);if(l2<72.&&lampAt[i].w>0.){float l1=max(sqrt(l2),.1),lq=l1/8.5;lq=clamp(1.-lq*lq*lq*lq,0.,1.);reflectedLight.directDiffuse+=lampTint*diffuseColor.rgb*(lampAt[i].w*lampOn*pow(l1,-1.6)*lq*lq*max(dot(lN,lL)/l1,0.)*RECIPROCAL_PI);}}}').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb+=vec3(1.,.72,.38)*2.5*smoothstep(rvR-.55,rvR,rvD);');
  };
  m.customProgramCacheKey = () => key + '|veil' + (m.name === 'drape' ? 'd' : isLeaf(m.name) ? 'l' : '') + (m.userData.near ? m.userData.near.plot.value.length : ''); return m;
}

const tint = (hex) => new THREE.Color(hex);
export function groundGeo(home) {
  const rings = [0], A = 288, cx = home.centre[0], cz = home.centre[2]; while (rings.at(-1) < 1700) { const r = rings.at(-1); rings.push(r < 26 ? r + .42 : r * 1.047); }
  const pos = [], ix = []; rings.forEach(r => { for (let i = 0; i < A; i++) { const a = i / A * Math.PI * 2, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; pos.push(x, home.height(x, z), z); } }); for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A; ix.push(a, b, a + A, b, b + A, a + A); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
export function groundMesh(g, macro, d) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, map: macro }); m.onBeforeCompile = (s) => {
    s.uniforms.gD = { value: d }; s.vertexShader = 'varying vec3 vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position;');
    s.fragmentShader = 'varying vec3 vG;uniform sampler2D gD;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec2 gq=vG.xz;vec3 gA=textureLod(gD,vec2(.5),10.).rgb;vec3 g1=texture2D(gD,gq/2.2).rgb/gA,g2=texture2D(gD,vec2(gq.y,-gq.x)/9.7).rgb/gA,g3=texture2D(gD,gq/47.).rgb/gA;float gF=smoothstep(140.,20.,length(vViewPosition));diffuseColor.rgb*=texture2D(map,vec2(gq.x,-gq.y)/1200.+.5).rgb*mix(vec3(1.),g1,.65*gF)*mix(vec3(1.),g2,.38)*mix(vec3(1.),g3,.5);');
  };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'ground'; m.userData.ground = true; return o;
}

export function grassGeo() {
  const p = [], nrm = [], ix = [], shade = []; for (let b = 0; b < 8; b++) { const a = b * 2.4 + rnd(0, .6), r = rnd(.02, .13), h = rnd(.07, .17), lean = rnd(.03, .1), w = .0075, x = Math.cos(a) * r, z = Math.sin(a) * r, dx = Math.cos(a), dz = Math.sin(a), k = p.length / 3; for (const [t, q] of [[0, 1], [.55, .8]]) for (const s of [-1, 1]) { p.push(x + dx * lean * t * t - dz * w * s * q, h * t, z + dz * lean * t * t + dx * w * s * q); shade.push(.55 + .45 * t); } p.push(x + dx * lean, h, z + dz * lean); shade.push(1.25); for (let i = 0; i < 5; i++) nrm.push(dx * .25, 1, dz * .25); ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(shade.flatMap(s => [s, s, s]), 3)); g.setIndex(ix);
  return g;
}
export function grassSpots(home, count) {
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), [g0, g1] = home.grass || ['#75893f', '#94a052'], [near, wide] = home.lawn || [4, 24], mats = new Float32Array(count * 16), cols = new Float32Array(count * 3); let n = 0;
  for (let i = 0; i < count * 6 && n < count; i++) { const a = rnd(0, 6.283), r = near + rnd() ** .7 * wide, x = home.centre[0] + Math.cos(a) * r, z = home.centre[2] + Math.sin(a) * r; if (home.mask(x, z)) continue; const s = rnd(.7, 1.5); M.compose(new THREE.Vector3(x, home.height(x, z) - .01, z), q.setFromAxisAngle(up, rnd(0, 6.28)), new THREE.Vector3(s, s * rnd(.7, 1.3), s)); M.toArray(mats, n * 16); c.set(g0).lerp(tint(g1), rnd()).multiplyScalar(rnd(.7, 1.05)); c.toArray(cols, n++ * 3); }
  return { n, m: mats.slice(0, n * 16), c: cols.slice(0, n * 3) };
}
const instances = (g, mat, { n, m, c }, most = 1e9) => { const o = new THREE.InstancedMesh(g, mat, 0); o.instanceMatrix = new THREE.InstancedBufferAttribute(m, 16); o.instanceColor = new THREE.InstancedBufferAttribute(c, 3); o.count = Math.min(n, most); o.frustumCulled = false; return o; };
export function grassMesh(spots, most) {
  const gm = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, vertexColors: true }); gm.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
  const m = instances(grassGeo(), gm, spots, most); m.receiveShadow = true; m.name = 'grass'; gm.userData.ground = true; return m;
}

// Distant trees: pictures of the real ones that always face the viewer
export function farSpots(home) {
  const f = home.far, spots = f.kinds.map(() => []); for (let i = 0; i < f.count * 4 && spots.flat().length < f.count; i++) { const p = f.pick(i, home); if (p) spots[i % f.kinds.length].push(p); }
  return f.kinds.map((k, i) => { const M = new THREE.Matrix4(), c = new THREE.Color(), n = spots[i].length, m = new Float32Array(n * 16), cs = new Float32Array(n * 3); spots[i].forEach(([x, z], j) => { const s = rnd(...f.size) * (k === 'jacaranda_tree' ? 1.25 : 1); M.makeScale(s, s, s); M.setPosition(x, home.height(x, z) - .2, z); M.toArray(m, j * 16); c.setRGB(1, 1, 1).multiplyScalar(rnd(.75, 1.05)); c.r *= rnd(.88, 1.1); c.toArray(cs, j * 3); }); return { k, n, m, c: cs }; });
}
export function farMesh(spots, t) {
  const g = new THREE.PlaneGeometry(1, 1).translate(0, .48, 0), N = g.attributes.normal; for (let j = 0; j < N.count; j++) N.setXYZ(j, 0, .9, .43);
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: .35, roughness: 1, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 iC=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 iF=cameraPosition-iC;iF.y=0.;iF=normalize(iF);vec3 iR=vec3(iF.z,0.,-iF.x);vec3 transformed=iR*position.x*sign(instanceMatrix[0][0])+vec3(0.,position.y,0.);'); };
  return instances(g, m, spots);
}

// ---------- Blueprint: the outline of every part, drawn from the ground up
export function blueprintSegs(home, parts) {
  const segs = [], a = new THREE.Vector3(), b = new THREE.Vector3(); for (const root of parts) { root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh || o.userData.tuft || o.userData.still || /^(laurel|bloom|cypress|hedge|thicket|drape)$/.test(o.material.name) || !o.geometry.attributes.position || o.geometry.attributes.position.count > 1600) return; const c = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); if (Math.hypot(c.x, c.z) > (home.drawn || 34)) return; const e = new THREE.EdgesGeometry(o.geometry, 30).attributes.position; for (let i = 0; i < e.count; i += 2) { a.fromBufferAttribute(e, i).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(e, i + 1).applyMatrix4(o.matrixWorld); if (a.distanceToSquared(b) > .012) segs.push([Math.min(a.y, b.y) + rnd(0, 1.1), a.x, a.y, a.z, b.x, b.y, b.z]); } }); }
  for (const [k, x, z, s] of home.trees) { const r = 2.6 * s; for (const y of [.03, 3.2 * s]) for (let i = 0; i < 40; i++) { const p = i / 40 * 6.283, q = (i + 1) / 40 * 6.283, w = (t) => r * (1 + .08 * Math.sin(t * 9)); segs.push([y, x + Math.cos(p) * w(p), y, z + Math.sin(p) * w(p), x + Math.cos(q) * w(q), y, z + Math.sin(q) * w(q)]); } segs.push([1, x, 0, z, x, 5 * s, z]); }
  segs.sort((p, q) => p[0] - q[0]); const f = new Float32Array(segs.length * 6); segs.forEach((s, i) => f.set(s.slice(1), i * 6)); return f;
}
export function blueprintMesh(f) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f, 3));
  const cut = 'uniform float rvR;uniform vec3 rvC;varying vec3 v;', U = { rvR: reveal.R, rvC: reveal.C }, vs = 'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}';
  const lines = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: vs, fragmentShader: cut + 'void main(){if(distance(v,rvC)<rvR)discard;gl_FragColor=vec4(.89,.75,.56,.42);}' })); lines.frustumCulled = false; lines.renderOrder = 3;
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: cut + 'float ln(vec2 p,float s,float w){vec2 q=abs(fract(p/s-.5)-.5)*s,f=fwidth(p)*w;vec2 l=1.-smoothstep(vec2(0.),f,q);return max(l.x,l.y);}void main(){float d=distance(v,rvC);if(d<rvR)discard;float f=exp(-d*.012);vec3 c=mix(vec3(.0065,.017,.035),vec3(.011,.032,.066),f);c+=vec3(.2,.32,.45)*(ln(v.xz,1.,1.1)*.16*exp(-d*.03)+ln(v.xz,5.,1.4)*.32*f);gl_FragColor=vec4(c,1.);}' })); grid.position.y = -.06;
  const o = new THREE.Group(); o.add(grid, lines); o.lines = lines; o.total = f.length / 3; return o;
}
