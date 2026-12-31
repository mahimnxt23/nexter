import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { N8AOPass } from 'n8ao';
import { materials } from './kit.js';
import { reveal, veil, lamp, drawnShut, drapeShade, groundMesh, grassMesh, farMesh, blueprintMesh } from './world.js';
import { tuft } from './plants.js';
import { clock, daylight, flames, lick, spray } from './alive.js';
import { Globe, CloudBank, dirOf } from './globe.js';
import { sized, needs, Tally, bytes, sweep, breathe, shut, ajar, pushOn, picture, fill, unpack, strips, keyOf } from './load.js';
import { housePic, progress, fresh, stage, EARTH } from './preload.js';
import { HOMES as LIST, usd, sizeOf, route, homeAt } from './homes.js';
import { small as narrowPage, land, direct, frame as globeFrame, place as putPin } from './landing.js';
import MODELS from './catalog.json'; // what each home is, without the code that builds it: tools/pack.mjs writes this

const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, S0 = THREE.MathUtils.smoothstep, wait = (s) => new Promise(r => setTimeout(r, s * 1000));
const renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: false, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = location.hash === '#check'; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.AgXToneMapping;
// While something moves, slower graphics cards draw fewer pixels: one of a few fixed steps, remembered for the next visit. A resting picture is always sharp
const STEPS = [1, .84, .72, .62], TOP = Math.min(devicePixelRatio, 1.5), keep = (k, v) => { try { if (v === undefined) return +localStorage.getItem(k) || 0; localStorage.setItem(k, v); } catch { return 0; } }; let grain = Math.min(STEPS.length - 1, keep('nexter-step')), ratio = TOP * STEPS[grain], mode = 'globe', home = null, W = null;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .4, 7000), M = materials(), globe = new Globe(), bank = new CloudBank();

globe.frame = globeFrame; land.face((h) => globe.face(h)); globe.still = calm; for (const m of MODELS) m.slug = LIST.find(h => h.id === m.id).slug;

// ---------- Sky and light
const sky = new Sky(), SU = sky.material.uniforms, look = { sky: { value: 1 }, gain: { value: 1 }, night: { value: new THREE.Color() } }; sky.scale.setScalar(5000); sky.renderOrder = 5; scene.add(sky);
Object.assign(SU, { uMix: look.sky, uGain: look.gain, uNight: look.night }); SU.cloudCoverage.value = .36; SU.cloudDensity.value = .5; SU.cloudElevation.value = .5; SU.rayleigh.value = 2; SU.mieCoefficient.value = .006; SU.mieDirectionalG.value = .78;
sky.material.fragmentShader = 'uniform float uMix,uGain;uniform vec3 uNight,uHaze;\n' + sky.material.fragmentShader.replace('0.015 + 0.03 * cloudElevation', '0.13').replace('gl_FragColor = vec4( texColor, 1.0 );', 'float up=max(direction.y,0.);vec3 st=vec3(step(.9985,fract(sin(dot(floor(direction*260.),vec3(12.9,78.2,37.7)))*43758.5)))*smoothstep(.02,.4,up)*smoothstep(.02,.05,uNight.b)*.35;texColor=min(texColor*uGain,vec3(30.))+uNight*(1.25-.7*up)+st;texColor=mix(uHaze,texColor,smoothstep(0.,.07,up));gl_FragColor=vec4(mix(mix(vec3(.011,.03,.06),vec3(.005,.013,.028),up),texColor,uMix),1.);');
const envScene = new THREE.Scene(), envSky = new THREE.Mesh(sky.geometry, sky.material), bounce = new THREE.Mesh(new THREE.CircleGeometry(900, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); envSky.scale.setScalar(5000); bounce.position.y = -4; envScene.add(envSky, bounce);
const pmrem = new THREE.PMREMGenerator(renderer), hazeRT = new THREE.WebGLRenderTarget(8, 2, { type: THREE.FloatType }), hazeCam = new THREE.PerspectiveCamera(6, 4, .1, 9000), px = new Float32Array(64); let envRT;
scene.fog = new THREE.FogExp2('#cfd8df', .0008);
const sun = new THREE.DirectionalLight('#fff', 4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 5, far: 190 }); sun.shadow.normalBias = .04; sun.shadow.bias = -.0003; sun.shadow.radius = 2.2; scene.add(sun, sun.target);
scene.environmentIntensity = .72; const state = { t: 17.25 }; let glow = 0, haze = new THREE.Color(), envDue = 0, dirty = true; SU.uHaze = { value: haze }; const col = new THREE.Color(), navy = new THREE.Color(.006, .016, .033);
// Curtains close as the lamps come on and open after sunrise. They always glide there, also when the time jumps
const drawnAt = (t) => Math.max(S0(t, 17.75, 19.25), 1 - S0(t, 5.75, 7)); let folds = 0;
function curtainsMove(dt) {
  const to = drawnAt(state.t), v = drawnShut.value; if (v === to) return false; const step = calm ? 1 : dt / 1.3; drawnShut.value = Math.abs(to - v) <= step ? to : v + Math.sign(to - v) * step; if (drawnShut.value === to || ++folds % 4 === 0) renderer.shadowMap.needsUpdate = true; lamp.out.value = lamp.on.value * (1 - .8 * drawnShut.value); return true;
}
function setTime(t) {
  state.t = t; const day = (t - 5) / 15.2, moon = t > 20.6, e = moon ? .8 : Math.sin(Math.min(1.04, day) * Math.PI) * 1.0, az = (moon ? 1.1 : -.25 + 3 * day) + (home?.sunTurn || 0), se = moon ? -.12 : e;
  const d = new THREE.Vector3(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)), c = home ? home.centre : [0, 0, 0]; SU.sunPosition.value.set(Math.cos(az) * Math.cos(se), Math.sin(se), Math.sin(az) * Math.cos(se));
  const low = S0(e, .02, .55), dusk = 1 - S0(e, .0, .22); sun.color.set('#ff8f45').lerp(col.set('#fff1dc'), Math.pow(low, .6)); sun.intensity = moon ? .55 : 6.2 * S0(e, -.01, .3); if (moon) sun.color.set('#9fb9ff');
  sun.target.position.set(c[0], 0, c[2]); sun.position.copy(sun.target.position).addScaledVector(d.y < .06 ? d.clone().setY(.06).normalize() : d, 90);
  look.gain.value = moon ? .3 : .27 + .3 * dusk; look.night.value.set('#15203a').multiplyScalar(moon ? .8 : S0(t, 19.2, 20.6) * .8); glow = Math.max(S0(t, 17.6, 19.6), 1 - S0(t, 5.6, 7)); bounce.material.color.set(home?.bounce || '#6f7a48').multiplyScalar(moon ? .03 : .05 + .75 * S0(e, 0, .6));
  renderer.toneMappingExposure = 1.12 + .45 * dusk + (moon ? .5 : 0); applyGlow(); daylight.value = moon ? .1 : .08 + .92 * S0(e, -.05, .45) + .14 * glow * (1 - S0(e, 0, .3)); renderer.shadowMap.needsUpdate = true; dirty = true; panoLight();
  const h = Math.floor(t), m = Math.floor((t - h) * 4) * 15; $('#clock').textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); $('#time').classList.toggle('night', t > 20 || t < 5.8);
}
function refreshEnv() {
  dirty = false; const s = look.sky.value, show = SU.showSunDisc.value; look.sky.value = 1; SU.showSunDisc.value = 0; const old = envRT; envRT = pmrem.fromScene(envScene, 0, .1, 9000, { size: 128 }); old?.dispose(); scene.environment = envRT.texture;
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; const p = SU.sunPosition.value; hazeCam.position.set(0, 0, 0); hazeCam.lookAt(-p.z, .035, p.x); hazeCam.updateMatrixWorld(); renderer.setRenderTarget(hazeRT); renderer.render(envScene, hazeCam); renderer.setRenderTarget(null); renderer.toneMapping = tm; look.sky.value = s; SU.showSunDisc.value = show;
  const my = ++reads; renderer.readRenderTargetPixelsAsync(hazeRT, 0, 0, 8, 2, px).then(() => { if (my === reads) { hazeNow(); wake(); } }).catch(() => {}); // asking for the pixels without waiting keeps the slider smooth
}
let reads = 0; function hazeNow() {
  let r = 0, g = 0, b = 0; for (let i = 0; i < 16; i++) { r += px[i * 4]; g += px[i * 4 + 1]; b += px[i * 4 + 2]; } haze.setRGB(r / 16, g / 16, b / 16); fogNow();
}
const fogNow = () => scene.fog.color.copy(navy).lerp(haze, look.sky.value);
const applyGlow = () => { for (const m of W?.lampMats || []) m.emissiveIntensity = m.name === 'fire' ? 2.5 : glow * ({ room: 1.5, drape: .42 }[m.name] || 3.2); if (home) { lamp.on.value = glow * 1.15; lamp.out.value = lamp.on.value * (1 - .8 * drawnShut.value); lamp.at.value.forEach((l, i) => { const q = home.lights[i]; q ? l.set(q[0], q[1] + W.house.position.y, q[2], q[3]) : l.set(0, 0, 0, 0); }); } };

// ---------- Building a home
const SHELL = /^(stone[23]?|quoin|roof|stucco|cedar|terracotta|clay|lime[1-4]|siding[2-5]?|batten|shingle2?|ledge|rubble|barn2?|render|ochrewall)$/, TINY = /apple|lemon|croissant|tea_set|bottles|brass_|bowl|cutting|kettle|vase|mirror|pillows|desk_lamp/; // solid outer parts; things too small to see from the air
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = {}, model = (k) => cache[k] ||= bytes('/models/' + k + '.glb').then(async b => { await breathe(); return b.arrayBuffer(); }).then(b => gltf.parseAsync(b, '')).then(g => { g.scene.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material; if (m.transmission) { m.transmission = 0; m.thickness = 0; m.roughness = .12; } /* real see-through glass makes three.js draw the whole scene twice, and these are wine bottles */ if (/^leaf/.test(m.name)) leafy(o, k); else { if (m.transparent || m.alphaTest) { m.transparent = false; m.alphaTest = .45; } if (/^bark/.test(m.name)) m.roughness = .95; if (k === 'covered_car') m.color.setScalar(3); } veil(m); }); return g.scene; });
function leafy(o, k) {
  const m = o.material; m.transparent = false; m.depthWrite = true; m.alphaTest = .36; m.side = THREE.DoubleSide; m.map.colorSpace = THREE.NoColorSpace; m.map.needsUpdate = true; m.roughness = .62; m.color.set({ island_tree_01: '#dfe6cf', tree_small_02: '#e4ead0', jacaranda_tree: '#d5e0c4', fir_tree_01: '#9fc983', fir_tree_02: '#9fc983' }[k]).multiplyScalar(1.5);
  const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, a = new Float32Array(p.count * 3), v = new THREE.Vector3(), q = new THREE.Vector3(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); c.y -= (g.boundingBox.max.y - g.boundingBox.min.y) * .25;
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(n, i).normalize(); v.fromBufferAttribute(p, i).sub(c).normalize().multiplyScalar(1.3).add(q).normalize().toArray(a, i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(a, 3));
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(.9,1.,.35)*pow(max(dot(-geometryViewDir,directionalLights[0].direction),0.),3.)*.22;\n#endif'); };
}
const grown = (p, m) => { const n = p.at.length / 16, q = new THREE.InstancedMesh(tuft(p.k), m, 0); q.instanceMatrix = new THREE.InstancedBufferAttribute(p.at, 16); q.count = n; q.computeBoundingSphere(); q.castShadow = q.receiveShadow = true; q.renderOrder = 2; q.name = p.m; return q; };
const built = {}, tallies = {}, small = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType }), primer = new THREE.PerspectiveCamera(90, 1, .1, 9000); primer.position.set(0, 400, 0); primer.lookAt(0, 0, 1); primer.layers.set(31); sun.layers.enable(31);
const tallyOf = (h) => tallies[h.id] ||= new Tally(.7), macros = {};
const marks = [], mark = (n) => marks.push([n, Math.round(performance.now()), renderer.info.programs?.length]);
// The living water of a home that has a channel. Its code and shapes only load with that home
let aqua = null, pool = null; const channelOf = () => aqua ||= import('./aquarium.js').then(async ({ aquarium }) => { const q = await aquarium(renderer, { calm, reveal }); await q.warm(); return q; }).catch((e) => { aqua = null; throw e; });
const make = (h) => built[h.id] ||= (async () => {
  const T = tallyOf(h); await sized; const files = T.expect(needs(h.id)), lake = h.channel && channelOf(); lake?.catch?.(() => {}); const d = await unpack(h.id), live = await lake, g = new THREE.Group(), house = new THREE.Group(), st = {}, fade = {}; house.position.y = d.y;
  const used = new Set(d.mats.flatMap(n => [M[n].map, M[n].normalMap, M[n].roughnessMap]).filter(t => t?.userData.url)); await Promise.all([files, ...[...used].map(fill)]); mark('fetched'); await breathe();
  for (const k of ['site', 'low', 'up', 'top']) {
    const o = st[k] = new THREE.Group(), own = new Map(), keep = { value: 1 }; if (k === 'up' || k === 'top') fade[k] = { keep, mats: [] };
    for (const p of d.parts[k]) { let m = live && k === 'site' ? p.m === 'water' ? live.surface(M.water) : live.skins[p.m] || M[p.m] : M[p.m]; if (fade[k]) { const c = m.clone(); c.name = m.name; c.userData = { base: m.opacity, keep }; fade[k].mats.push(c); m = c; } const q = new THREE.Mesh(p.g, m); q.castShadow = !!p.c; q.receiveShadow = true; q.renderOrder = SHELL.test(p.m) ? -2 : k === 'site' ? -1 : 1; q.name = p.m; if (p.m === 'drape') { q.frustumCulled = false; q.customDepthMaterial = drapeShade; } o.add(q); }
    for (const p of d.plants[k] || []) { let m = M[p.m]; if (fade[k]) { const c = m.clone(); c.name = m.name; c.userData = { base: 1, keep }; fade[k].mats.push(c); m = c; } o.add(grown(p, m)); } if (k !== 'site') house.add(o);
    const burn = d.fires.filter(f => f.in === k); if (burn.length) o.add(flames(burn));
  }
  const bp = blueprintMesh(d.bp), near = d.near, hood = new THREE.Group(), about = { keep: { value: near.map(() => 1) }, plot: { value: near.map(q => new THREE.Vector4(...q.plot)) } }; for (const p of d.parts.near || []) { const s = new THREE.Mesh(p.g, Object.assign(M[p.m].clone(), { name: p.m, userData: { near: about, outside: true } })); s.castShadow = !!p.c; s.receiveShadow = true; s.renderOrder = 1; s.name = p.m; hood.add(s); } for (const p of d.plants.near || []) hood.add(grown(p, Object.assign(M[p.m].clone(), { name: p.m, userData: { near: about, outside: true } }))); g.add(hood); const wet = d.spray.map(spray); if (wet.length) g.add(...wet); g.add(st.site, house, bp); if (live) g.add(live.outside); await breathe(); const pic = async (path, srgb = true) => { const t = await picture(new THREE.Texture(), path); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.addEventListener('dispose', () => { for (const k in macros) if (macros[k].tex === t) delete macros[k]; }); return t; }, shared = (path) => { if (macros[path]) return macros[path]; const p = macros[path] = pic(path); p.then(t => { p.tex = t; }, () => { delete macros[path]; }); return p; };
  const macro = await pic('/homes/' + h.id + '_ground.webp'); macro.wrapS = macro.wrapT = THREE.MirroredRepeatWrapping; macro.anisotropy = 4; const dirt = '/tex/' + (h.dirt || 'leafy_grass') + '_diff.webp', lawn = await shared(dirt); lawn.wrapS = lawn.wrapT = THREE.RepeatWrapping; lawn.anisotropy = 4;
  g.add(groundMesh(d.ground, macro, lawn), grassMesh(d.grass, innerWidth < 800 ? 3500 : 9000)); for (const f of d.far) g.add(farMesh(f, await shared('/sprites/' + f.k + '.webp')));
  if (h.sea != null) { const s = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), live ? live.beach(M.sea, h.shore) : M.sea); const u = s.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 9000, u.getY(i) * 9000); s.position.y = h.sea; g.add(s); } T.at(.15);
  g.traverse(o => { if (o.isMesh && /^(stone|quoin|roof|stucco|terracotta|clay|lime[1-4]|siding[2-5]?|batten|shingle2?|render|ochrewall|leadroof|sheet)$/.test(o.name) || o.name === 'frame' && o.parent === st.top) o.material.userData.outside = true; if (o.isMesh && !o.material.isShaderMaterial) veil(o.material); if (/^(asphalt|gravel|line)$/.test(o.material?.name)) { o.material.polygonOffset = true; o.material.polygonOffsetFactor = o.material.name === 'line' ? -4 : -2; o.material.polygonOffsetUnits = -2; } });
  const jobs = [...h.trees.map(([m, x, z, s, r, y]) => ({ m, p: [x, y, z], r, s, f: 'site' })), ...h.furniture], extra = { low: new THREE.Group(), up: new THREE.Group(), site: g }, small2 = {}; for (const e of [extra.low, extra.up]) e.name = 'extra'; st.low.add(extra.low); st.up.add(extra.up); st.up.userData.extra = extra.up; let n = 0;
  for (const k of new Set(jobs.map(j => j.m))) { const src = await model(k); await breathe(); for (const f of ['low', 'up', 'site']) { const js = jobs.filter(j => j.m === k && j.f === f); if (!js.length) continue; n += js.length; let into = extra[f]; if (TINY.test(k) && f !== 'site') { if (!small2[f]) { small2[f] = new THREE.Group(); into.add(small2[f]); } into = small2[f]; }
      const put = (o, j) => { o.position.set(...j.p); o.rotation.y = j.r; o.scale.setScalar(j.s); return o; }; if (js.length < 2 || /tree/.test(k)) { for (const j of js) into.add(put(src.clone(), j)); continue; }
      const spots = js.map(j => { const o = put(new THREE.Object3D(), j); o.updateMatrix(); return o.matrix; }); src.updateMatrixWorld(true); src.traverse(q => { if (!q.isMesh) return; const im = new THREE.InstancedMesh(q.geometry, q.material, js.length); spots.forEach((m, i) => im.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(m, q.matrixWorld))); im.computeBoundingSphere(); im.castShadow = im.receiveShadow = true; into.add(im); }); } T.at(.15 + .25 * n / jobs.length); }
  const mats = new Set(); g.traverse(o => { if (o.isMesh && /^(lamp|fire|room|drape)$/.test(o.material.name)) mats.add(o.material); if (o.isMesh) { o.updateMatrix(); o.matrixAutoUpdate = false; if (o.name === 'ground') o.renderOrder = 3; else if (o.name === 'grass') o.renderOrder = 4; } }); for (const e of [extra.low, extra.up]) e.traverse(o => { if (o.isMesh) o.renderOrder = 2; }); g.visible = false; scene.add(g); g.updateMatrixWorld(true);
  mark('built'); await prime(g, T); if (live) await rehearse(live); return { home: h, g, house, near, fires: d.fires, live, wet: d.spray.map(f => new THREE.Sphere(new THREE.Vector3(f.p[0], 3, f.p[2]), 6)), drapes: d.drapes, keeps: about.keep.value, tiny: Object.values(small2), low: st.low, up: st.up, top: st.top, site: st.site, fade, bp, water: st.site.children.find(o => o.name === 'water'), lampMats: [...mats] };
})();
// Hand everything to the graphics card a little at a time: pictures, then shaders, then shapes
async function prime(g, T) {
  await effects(); firstLight(); const all = []; g.traverse(o => { if (o.isMesh || o.isLine) all.push(o); }); const ms = [...new Set(all.map(o => o.material))], tx = new Set(ms.flatMap(m => [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.alphaMap, m.aoMap, m.emissiveMap]).filter(t => t?.image)); let n = 0; const steps = tx.size + ms.length * 1.2 + 12, on = (k = 1) => T.at(.4 + .6 * Math.min(1, (n += k) / steps));
  const into = (fn) => { const o = renderer.getRenderTarget(); renderer.setRenderTarget(small); try { return fn(); } finally { renderer.setRenderTarget(o); } };
  for (const t of tx) { await breathe(); renderer.initTexture(t); on(); } mark('textures'); const ready = []; const kinds = new Map(all.map(o => [o.material.uuid + !!o.isInstancedMesh + o.receiveShadow + Object.keys(o.geometry.attributes), o])); for (const o of kinds.values()) { await breathe(); const v = g.visible; g.visible = true; ready.push(into(() => renderer.compileAsync(o, camera, scene))); g.visible = v; on(); } await Promise.all(ready);
  mark('shaders'); const size = Math.ceil(all.length / 12); for (let i = 0; i < all.length; i += size) { await breathe(0); const some = all.slice(i, i + size); for (const o of some) { o.layers.enable(31); o.userData.fc = o.frustumCulled; o.frustumCulled = false; } g.visible = true; into(() => renderer.render(scene, primer)); g.visible = false; for (const o of some) { o.layers.disable(31); o.frustumCulled = o.userData.fc; } on(); } mark('shapes'); T.at(1);
}
// The first drawing of anything is slow, so rooms are drawn once, unseen, before the visitor gets there
async function rehearse(live) { await breathe(0); live.step(0, 'tunnel'); live.render('tunnel', camera, null, { o: { value: 0 }, blink: RU.blink, dim: RU.dim }, 0, 0, STEPS[deep.grain]); hide(); }
async function select(h) {
  const w = await make(h); if (W) W.g.visible = false; W = w; home = h; pool = null; RU.pond.value = 0; gsap.killTweensOf(RU.o); RU.o.value = 0; w.g.visible = true; shown.up = shown.top = 1; applyStorey('up'); applyStorey('top'); reveal.C.value.set(h.centre[0], 0, h.centre[2]); { const s = sun.shadow.camera, k = h.shade || 27; if (s.right !== k) { Object.assign(s, { left: -k, right: k, top: k, bottom: -k, far: 190 }); s.updateProjectionMatrix(); } } drawnShut.value = drawnAt(state.t); setTime(state.t);
  $('#hName').textContent = h.name; $('#hBlurb').textContent = h.blurb; { const l = LIST.find(l => l.id === h.id); $('#hPlace').textContent = l.place; $('#hFacts').textContent = sizeOf(l) + ','; $('#hArea').textContent = h.area.toLocaleString('en-US') + ' m²'; } $('#hPrice').textContent = usd(h.price); $('#panel').setAttribute('aria-label', h.name); $('#stage').setAttribute('aria-label', '3D model of the ' + h.name); roomButtons();
}

// ---------- Storeys
const shown = { up: 1, top: 1 };
function applyStorey(name) {
  const g = W[name], p = shown[name], f = W.fade[name], solid = p > .6; g.visible = p > .01; g.position.y = (1 - p) * (name === 'up' ? 3 : 4); if (g.userData.extra) g.userData.extra.visible = solid; f.keep.value = p >= .999 ? 1 : p;
  for (const m of f.mats) if (m.userData.base < 1) m.opacity = m.userData.base * p; if (g.userData.solid !== solid) { g.userData.solid = solid; g.traverse(o => { if (o.isMesh) { o.userData.casts ??= o.castShadow; o.castShadow = solid && o.userData.casts; } }); renderer.shadowMap.needsUpdate = true; } if (p >= .999 || p < .01) renderer.shadowMap.needsUpdate = true;
}
function open(m, dur = 1.4) {
  const want = { top: m === 'all' ? 1 : 0, up: m === 'low' ? 0 : 1 }; if (calm) dur = .01;
  ['top', 'up'].forEach((n, i) => { gsap.killTweensOf(shown, n); if (shown[n] !== want[n]) gsap.to(shown, { [n]: want[n], duration: dur, delay: calm ? 0 : (want[n] ? 1 - i : i) * .2, ease: 'power2.inOut', onUpdate: () => applyStorey(n), onComplete: () => applyStorey(n) }); });
}

// ---------- Path-traced rooms
// The day picture has the curtains open, the evening picture has them closed, and a third one marks where the closed fabric is. While they move, the fabric is drawn at its place in between
const roomScene = new THREE.Scene(), RU = { a: { value: null }, b: { value: null }, s: { value: null }, k: { value: 0 }, dim: { value: 1 }, blink: { value: 1 }, o: { value: 0 }, shut: drawnShut, n: { value: 0 }, outside: { value: 0 }, F: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, lick: { value: .5 }, pond: { value: 0 }, eye: { value: new THREE.Vector3() }, O: { value: Array.from({ length: 16 }, () => new THREE.Vector3()) }, A: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, B: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, K: { value: Array.from({ length: 16 }, () => new THREE.Vector2()) } }, panos = {};
const ball = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: RU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D a,b,s;uniform float k,dim,blink,o,shut,outside,pond;uniform int n;uniform vec3 eye,O[16];uniform vec4 A[16],B[16],F[3];uniform float lick;uniform vec2 K[16];varying vec3 d;
vec2 at(vec3 v){v=normalize(v);return vec2(atan(v.x,-v.z)/6.2831853+.5,asin(v.y)/3.14159265+.5);}
float clear(vec2 v){vec2 e=vec2(.0009,.0018);return min(min(textureLod(s,v+e,0.).r,textureLod(s,v-e,0.).r),min(textureLod(s,v+vec2(e.x,-e.y),0.).r,textureLod(s,v+vec2(-e.x,e.y),0.).r));}
vec3 soft(vec3 p,vec3 q){vec4 c=vec4(0.);for(int j=-3;j<=3;j++){vec2 v=at(p+q*float(j));float w=textureLod(s,v,0.).r>.9?1.:.0001;c+=vec4(textureLod(b,v,0.).rgb*w,w);}return c.rgb/c.w;}
void main(){vec2 u=at(d);vec3 day=textureLod(a,u,0.).rgb,eve=textureLod(b,u,0.).rgb,c=mix(day,eve,k);vec2 g=textureLod(s,u,0.).rg;float m=g.r;
if(m>.02&&shut<.999){vec3 r=normalize(d),bare=mix(day*mix(vec3(1.),vec3(.92,.7,.5),k),outside>.5?mix(day,vec3(.8,.55,.32),k*.75):day*mix(vec3(1.),vec3(.2,.27,.42),k),g.g),cloth=eve;float near=1e6,over=0.;vec3 from=d,aside=vec3(0.),here=d,fold=vec3(0.);
for(int i=0;i<16;i++){if(i>=n)break;vec3 N=cross(A[i].xyz,B[i].xyz);float q=dot(r,N);if(abs(q)<1e-4)continue;float t=dot(O[i]-eye,N)/q;if(t<=0.||t>=near)continue;vec3 p=eye+r*t-O[i];float x=dot(p,A[i].xyz),y=dot(p,B[i].xyz),w=A[i].w,h=B[i].w;if(x<-.08||y<-.08||x>w+.08||y>h+.08)continue;near=t;here=r*t;
if(K[i].x<.5){float f=w*.5,e=f*mix(K[i].y,1.,shut),l=min(x,w-x);over=1.-smoothstep(e-.012,e+.012,l);float z=l*f/e;from=O[i]+A[i].xyz*(x<f?z:w-z)+B[i].xyz*y-eye;aside=B[i].xyz*(h-y)*.16;fold=A[i].xyz*.05;}
else{float e=h*mix(K[i].y,1.,shut);over=1.-smoothstep(e-.012,e+.012,y);from=O[i]+A[i].xyz*x+B[i].xyz*(y*h/e)-eye;aside=A[i].xyz*(w*.5-x)*.3;fold=B[i].xyz*.08;}}
if(near<1e5){for(int j=0;j<7;j++){vec2 v=at(from);if(clear(v)>.95){cloth=soft(here,fold)*clamp(textureLod(b,v,0.).rgb/max(soft(from,fold),.02),.75,1.35);break;}from+=aside;} /* where furniture stands in front, take the folds beside it. The folds travel, the light on them stays */cloth=mix(day,cloth,max(smoothstep(0.,.25,k),smoothstep(0.,.1,shut)));c=mix(c,mix(bare,cloth,over),m);}}
/* the light of a fire flickers on whatever is round it */for(int i=0;i<3;i++)if(F[i].w>0.){float q=max(dot(normalize(d),F[i].xyz),0.);c*=1.+(lick-.5)*F[i].w*(.55*pow(q,60.)+.3*pow(q,9.)+.07);}
/* over a channel the living water of the model shows through the picture */gl_FragColor=vec4(c*dim*blink,o*(1.-pond*smoothstep(.3,.7,g.g)*dim*blink));}` })); roomScene.add(ball);
const pano = async (id, v, t, small) => { return strips(renderer, '/pano/' + (small ? 's/' : '') + id + '_' + v + '_' + t + '.webp', t === 'cover'); };
const layers = (v) => ['day', 'dusk', home.views.find(q => q.id === v)?.deep ? 'cover' : 'shade'];
const pair = (id, v, small) => { if (v === 'shark') return Promise.resolve([null, null, null]); const k = id + v + (small || ''); if (panos[k]) return panos[k]; const p = panos[k] = Promise.all(layers(v).map(t => pano(id, v, t, small))); p.then(l => { p.pics = l; }, () => {}); const shown = (q) => panos[q].pics?.some(x => x && (x === RU.a.value || x === RU.b.value || x === RU.s.value)); p.catch(() => { delete panos[k]; }); if (!small) { const full = Object.keys(panos).filter(q => !q.endsWith('1')); if (full.length > 3) { const old = full.find(q => q !== k && q !== room?.key && !shown(q)), gone = panos[old]; if (gone) { delete panos[old]; gone.then(l => l.forEach(x => { if (RU.a.value !== x && RU.b.value !== x && RU.s.value !== x) x.dispose(); })).catch(() => {}); } } } return p; };
const roomFiles = (id, v) => v === 'shark' ? [] : layers(v).map(t => '/pano/' + id + '_' + v + '_' + t + '.webp'), peek = (v) => sized.then(() => new Tally().expect(roomFiles(home.id, v.id))).catch(() => {});
function panoLight() { const t = state.t; RU.k.value = Math.max(S0(t, 16.8, 19.6), 1 - S0(t, 5.5, 7.5)); RU.dim.value = 1 - .22 * S0(t, 20.5, 22.5); }

// ---------- Camera
let hot = 0; const wake = (ms = 260) => { hot = Math.max(hot, performance.now() + ms); }; document.addEventListener('visibilitychange', () => wake());
const ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true; ctl.enablePan = false;
const centre = new THREE.Vector3(), tgt = new THREE.Vector3(), pt = new THREE.Vector3(); let plan = 'low', view = 'drone', moved = false, busy = true, room = null, token = 0;
const narrow = () => (camera.aspect < 1 ? 1.75 : camera.aspect < 1.4 ? 1.2 : 1);
function path(t, out) { const o = home.orbit, a = o.start + t * Math.PI * 2 / 62, back = .5 - .5 * Math.sin(a - .3), r = (o.r + 2.5 * Math.sin(a * 2 + .6)) * narrow(); centre.set(...home.centre); return out.set(centre.x + Math.cos(a) * r, o.low + (o.high - o.low) * back + (narrow() - 1) * 7, centre.z + Math.sin(a) * r); }
// The view makes room for what lies over it: the panel at the side, or the sheet at the foot of a small screen
const off = { x: 0, y: 0 }, lens = () => camera.setViewOffset(innerWidth, innerHeight, off.x, off.y, innerWidth, innerHeight), folded = () => document.body.classList.contains('folded');
const shift = (now) => { const small = narrowPage(), x = mode === 'globe' || small || folded() ? 0 : -174, y = room || mode === 'globe' ? 0 : small ? $('.dock').offsetHeight * .4 : 26; gsap.to(off, { x, y, duration: now || calm || mode === 'globe' ? 0 : .8, ease: 'power2.inOut', overwrite: true, onUpdate: lens }); if (now) { off.x = x; off.y = y; lens(); } };
function outerLimits() { ctl.enableZoom = true; ctl.minDistance = 13; ctl.maxDistance = (home?.reach || 46) * narrow(); ctl.minPolarAngle = .15; ctl.maxPolarAngle = 1.47; ctl.rotateSpeed = .6; camera.near = .4; camera.updateProjectionMatrix(); }
function roomLimits() { ctl.enableZoom = false; ctl.minDistance = 0; ctl.maxDistance = 1; ctl.minPolarAngle = .75; ctl.maxPolarAngle = 2.3; ctl.rotateSpeed = -.32; }
function fly(pos, look, dur, done) {
  busy = true; ctl.enabled = false; gsap.killTweensOf(camera.position); gsap.killTweensOf(tgt); if (calm) dur = .01;
  gsap.to(camera.position, { x: pos[0], z: pos[2], duration: dur, ease: 'power2.inOut' }); if (room && !calm) gsap.timeline().to(camera.position, { y: Math.max(camera.position.y, 11), duration: dur * .45, ease: 'sine.inOut' }).to(camera.position, { y: pos[1], duration: dur * .55, ease: 'power2.inOut' }); else gsap.to(camera.position, { y: pos[1], duration: dur, ease: 'power2.inOut' }); gsap.to(tgt, { x: look[0], y: look[1], z: look[2], duration: dur, ease: 'power2.inOut', onComplete: () => { busy = false; ctl.enabled = true; if (done) done(); else { ctl.target.copy(tgt); ctl.update(); } syncButtons(); } });
}
const fov = (v, d = 1.2) => gsap.to(camera, { fov: v, duration: calm ? .01 : d, ease: 'power2.inOut', overwrite: 'auto', onUpdate: () => camera.updateProjectionMatrix() }), baseFov = 34;
function leaveRoom() { token++; room = null; roomLoad(null, false); document.body.classList.remove('in-room'); gsap.killTweensOf(RU.o); gsap.to(RU.o, { value: 0, duration: calm ? .01 : .5 }); $('#roomNote').hidden = true; }
function setView(v) {
  finish(); if (v === 'drone' && room && !calm) { stepOut(); syncButtons(); return; } leaveRoom(); view = v; shift(); fov(baseFov);
  if (v === 'drone') { open('all', 1.4); outerLimits(); rest(2.1); } else { const n = narrow() * (camera.aspect < 1 ? 1.15 : 1), at = plan === 'up' && home.inside.up || home.inside, c = at.cam; const hi = plan === 'up' ? 2 : 0; open(plan); outerLimits(); fly([c[0], c[1] * n + hi, c[2] * n], [at.look[0], at.look[1] + hi, at.look[2]], 2.1); } syncButtons();
}
// The camera rests at one good view of the home until the visitor moves it
function atRest(out) { const v = home.view; path(3, out); if (v) out.set(centre.x + Math.cos(v[0]) * v[1] * narrow(), v[2] * (narrow() + 1) / 2, centre.z + Math.sin(v[0]) * v[1] * narrow()); return out; }
function rest(dur = 1.7) { moved = false; atRest(pt); fly(pt.toArray(), centre.toArray(), dur); syncButtons(); }
function missing() { $('#roomNote').textContent = 'This room did not load. Pick it again to retry.'; $('#roomNote').hidden = false; }
// Tell the room picture where the curtains hang
function hang(r, cam) {
  const y = W.house.position.y, l = W.drapes.filter(d => r.out || (d.in === 'low') === (r.storey === 'low')).map(d => ({ d, q: Math.hypot(d.o[0] + d.a[0] * d.w / 2 - cam[0], d.o[2] + d.a[2] * d.w / 2 - cam[2]) })).sort((p, q) => p.q - q.q).slice(0, 16); RU.n.value = l.length; RU.outside.value = r.out ? 1 : 0; RU.eye.value.set(...cam);
  l.forEach(({ d }, i) => { RU.O.value[i].set(d.o[0], d.o[1] + y, d.o[2]); RU.A.value[i].set(...d.a, d.w); RU.B.value[i].set(...d.b, d.h); RU.K.value[i].set(d.k, d.open); });
}
// Flames in a room picture: every hearth on this floor that can be seen from where the visitor stands
let blaze = null; function kindle(r, cam) {
  if (blaze) { roomScene.remove(blaze); blaze.geometry.dispose(); blaze.material.dispose(); blaze = null; } const l = r.out ? [] : W.fires.filter(f => (f.in === 'low') === (r.storey === 'low')).map(f => ({ ...f, q: Math.hypot(f.p[0] - cam[0], f.p[2] - cam[2]) })).filter(f => f.q < 18).sort((p, q) => p.q - q.q).slice(0, 3);
  RU.F.value.forEach((v, i) => { const f = l[i]; f ? v.set(f.p[0] - cam[0], f.p[1] + f.h * .4 - cam[1], f.p[2] - cam[2], 0).normalize().setW(Math.min(1, 6 / f.q)) : v.set(0, 0, 0, 0); }); if (l.length) roomScene.add(blaze = flames(l, { s: RU.s, o: RU.o, dim: RU.dim, blink: RU.blink }));
}
function enter(r) {
  finish(); const inRoom = room, my = ++token; view = 'inside'; room = r; document.body.classList.add('in-room'); const id = home.id, y = r.out || r.deep ? 0 : W.house.position.y, cam = [r.cam[0], r.cam[1] + y, r.cam[2]], lookAt = [r.look[0], r.look[1] + y, r.look[2]], end = new THREE.Vector3(...lookAt).sub(new THREE.Vector3(...cam)).normalize().multiplyScalar(.002).add(new THREE.Vector3(...cam)); // the camera turns round a point 2 mm ahead: standing still keeps living water in line with the picture
  r.key = id + r.id; const pics = pair(id, r.id), rough = pair(id, r.id, 1); let got = false; pics.then(() => { got = true; }, () => {}); rough.catch(() => {}); const put = ([a, b, s]) => { RU.a.value = a; RU.b.value = b; RU.s.value = s; RU.pond.value = r.out && W.live ? 1 : 0; pool = r.deep ? { id: r.id, pics: a && [a, b, s] } : null; if (r.deep) kindle({ out: true }, cam); else { hang(r, cam); kindle(r, cam); } wake(); }, sharpen = () => { if (got) return; roomLoad(r, true); pics.then(p => { if (my === token) put(p); }, () => { if (my === token) $('#roomNote').textContent = 'This picture did not load. Pick the room again to retry.'; }).finally(() => { if (my === token) roomLoad(r, false); }); }; $('#roomNote').textContent = 'Drag to look around, ' + TO + ' to zoom'; roomLoad(r, false); const settle = () => { roomLimits(); camera.position.set(...cam); ctl.target.copy(end); tgt.copy(end); ctl.enableDamping = false; ctl.update(); ctl.enableDamping = true; };
  camera.near = .06; ctl.minDistance = 0; fov(camera.aspect < 1 ? 76 : 60); shift();
  if (inRoom && RU.o.value > .9) { busy = true; Promise.all([Promise.race([pics, rough]), gsap.to(RU.blink, { value: 0, duration: calm ? .01 : .35 })]).then(async ([p]) => { if (my !== token) { RU.blink.value = 1; return; } put(got ? await pics : p); sharpen(); busy = false; ctl.enabled = true; settle(); open(r.out || r.deep ? 'all' : r.storey, .01); gsap.to(RU.blink, { value: 1, duration: calm ? .01 : .5 }); }).catch(() => { if (my !== token) return; gsap.killTweensOf(RU.blink); RU.blink.value = 1; busy = false; ctl.enabled = true; missing(); }); syncButtons(); return; }
  open(r.out || r.deep ? 'all' : r.storey, .9); const dive = r.deep && [cam[0] + 1.5, .3, 15.5]; // under water the camera stops at the surface, and the picture takes over
  fly(dive || cam, dive ? [dive[0] - 1, -4, 13] : lookAt, 2.4, async () => { settle(); try { const p = await Promise.race([pics, rough]); if (my !== token) return; put(got ? await pics : p); sharpen(); gsap.to(RU.o, { value: 1, duration: calm ? .01 : .9 }); $('#roomNote').hidden = false; } catch { if (my === token) missing(); } }); syncButtons();
}
// Two fingers in a room: closer or wider
const hands = new Map(), apart = () => { const [a, b] = [...hands.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, lift = (e) => hands.delete(e.pointerId);
{ const el = renderer.domElement; el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') hands.set(e.pointerId, [e.clientX, e.clientY]); }); el.addEventListener('pointermove', (e) => { if (!hands.has(e.pointerId)) return; const was = hands.size === 2 && apart(); hands.set(e.pointerId, [e.clientX, e.clientY]); if (was && room && !busy) { camera.fov = THREE.MathUtils.clamp(camera.fov * was / Math.max(1, apart()), 38, 80); camera.updateProjectionMatrix(); wake(); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, lift); }
ctl.addEventListener('start', () => { $('#roomNote').hidden = !room; if (view === 'drone' && !moved) { moved = true; syncButtons(); } });
renderer.domElement.addEventListener('wheel', (e) => { if (room && !busy) { e.preventDefault(); camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * .03, 38, 80); camera.updateProjectionMatrix(); } }, { passive: false });

// ---------- From a drawing to a finished house
const TO = matchMedia('(pointer: coarse)').matches ? 'pinch' : 'scroll'; let hinted = false; const hint = () => { if (hinted || view !== 'drone') return; hinted = true; $('#roomNote').textContent = 'Drag to look around the house, ' + TO + ' to come closer'; $('#roomNote').hidden = false; };
let show; const finish = () => { if (show?.isActive()) show.progress(1); };
function painted() { reveal.R.value = 1e6; look.sky.value = 1; W.bp.visible = false; fogNow(); }
let drewIn = false; function drawHome(arriving, quick) {
  if (arriving) drewIn = !quick; show?.kill(); const w = W; view = 'drone'; leaveRoom(); shown.up = shown.top = 1; applyStorey('up'); applyStorey('top'); outerLimits(); shift(); fov(baseFov, .01); syncButtons();
  moved = false; if (calm) { painted(); rest(0); hint(); return Promise.resolve(); }
  const s = { a: 0, n: 0 }, from = new THREE.Vector3(); atRest(pt); const to = pt.clone(); from.set(centre.x + (to.x - centre.x) * 1.5, 105, centre.z + (to.z - centre.z) * 1.5); if (!arriving) from.copy(to).multiplyScalar(1.12);
  const landed = (done) => () => { painted(); w.bp.lines.geometry.setDrawRange(0, Infinity); camera.position.copy(to); busy = false; ctl.enabled = true; ctl.target.copy(tgt); ctl.update(); syncButtons(); hint(); done(); };
  if (quick) { painted(); busy = true; ctl.enabled = false; from.lerpVectors(to, from, .45); tgt.copy(centre); camera.position.copy(from); const s = { a: 0 }; return new Promise(done => { show = gsap.timeline({ onComplete: landed(done) }).to(s, { a: 1, duration: 2.6, ease: 'power3.out', onUpdate: () => camera.position.lerpVectors(from, to, s.a) }); }); }
  busy = true; ctl.enabled = false; reveal.R.value = 0; look.sky.value = 0; fogNow(); w.bp.visible = true; w.bp.lines.geometry.setDrawRange(0, 0); tgt.copy(centre); camera.position.copy(from);
  return new Promise(done => { show = gsap.timeline({ onComplete: landed(done) });
    show.to(s, { a: 1, duration: 4.6, ease: 'power3.out', onUpdate: () => camera.position.lerpVectors(from, to, s.a) }, 0).to(s, { n: 1, duration: 2.9, ease: 'power1.inOut', onUpdate: () => w.bp.lines.geometry.setDrawRange(0, Math.floor(s.n * w.bp.total / 2) * 2) }, .7)
      .to(reveal.R, { value: 16, duration: 2.2, ease: 'power1.inOut' }, 3.9).to(reveal.R, { value: 1500, duration: 1.7, ease: 'power3.in' }, 6.1).to(look.sky, { value: 1, duration: 1.8, ease: 'power1.inOut', onUpdate: fogNow }, 5.4); });
}

// ---------- The journey
const P = bank.u.p, clouds = (v, d) => gsap.to(P, { value: v, duration: calm ? .01 : d, ease: v ? 'power2.in' : 'power2.out', overwrite: true }).then(() => {}); let going = false, skip = null, where = null, flown = 0, tuned = false; const visited = new Set();
const place = (h, on) => { $('#place').textContent = h ? h.place : ''; $('#place').classList.toggle('on', !!on); $('#place').classList.remove('bad'); };
function ui(on) { if (on) $('#allHomes').hidden = !where; document.body.classList.toggle('travel', !on); $('.top__right').inert = !on; $('.dock').inert = !on || !where; }
const address = (h, push) => { if (push && location.pathname !== route(h)) history.pushState(null, '', route(h)); document.title = h ? h.name + ' | Nexter' : 'Nexter, homes you can fly to'; };
const model3d = () => MODELS.find(m => route(m) === location.pathname) || null, follow = () => { if (going) return; const h = model3d(); if (h !== where) h ? visit(h, false) : allHomes(false); }; addEventListener('popstate', follow);
let globeOn = false; housePic($('#roomLoad')); housePic($('#placeLoad'));
// Effects for the homes, all prepared at the same time. If they are late, the last step waits for the first home instead of holding up the globe
let fx, late = false; const effects = () => fx ||= (async () => {
  size(); const quads = new Set(), seek = (o, d = 0) => { if (!o || typeof o !== 'object' || d > 3) return; if (o.isMaterial) { quads.add(o); return; } if (o.isTexture || o.isWebGLRenderTarget || o.isObject3D && !o.isMesh || ArrayBuffer.isView(o)) return; if (o.isMesh) return seek(o.material, d + 1); for (const v of Array.isArray(o) ? o : Object.values(o)) seek(v, d + 1); }; for (const p of [ao, bloom, grade]) seek(p);
  const flat = new THREE.PlaneGeometry(2, 2).deleteAttribute('normal'), stageFor = (ms) => { const sc = new THREE.Scene(); for (const m of ms) sc.add(new THREE.Mesh(flat, m)); return sc; }, cam = new THREE.Camera(), jobs = [], go = (target, sc, c = cam) => { renderer.setRenderTarget(target); jobs.push(renderer.compileAsync(sc, c)); renderer.setRenderTarget(null); };
  /* no normals, like the sheet the effects draw on: otherwise all their shaders would be prepared twice */ go(small, stageFor(quads)); go(small, envScene); go(small, bank.scene); go(null, stageFor([smooth.material])); go(null, bank.out); { const f = flames([{ p: [0, 0, 0], w: 1, h: 1 }], { s: RU.s, o: RU.o, dim: RU.dim, blink: RU.blink }); f.visible = false; roomScene.add(f); } /* stays, so that its shader is never thrown away */ go(null, roomScene, camera); await Promise.all(jobs); mark('effects'); if (!late) { await breathe(0); firstLight(); }
})();
const firstLight = () => { if (!scene.environment) { setTime(state.t); refreshEnv(); } };
let earth, places = null; const loadGlobe = () => earth ||= Promise.all([globe.load(renderer, ['day', 'night', 'cloud']), renderer.compileAsync(globe.scene, globe.camera)]).catch((e) => { earth = null; throw e; });
const loadPlace = (h) => places = globe.closeUp(renderer, h, where, frozen).catch(() => {}); // a close-up; the globe manages without it
// Resolves once the picture runs evenly
const steady = () => new Promise(r => { let ok = 0, l = performance.now(); const end = l + 1500; (function look() { requestAnimationFrame(() => { const n = performance.now(); ok = n - l < 30 ? ok + 1 : 0; l = n; ok >= 6 || n > end ? r() : look(); }); })(); });
const tune = async () => { if (!tuned) { tuned = true; await warm(); mark('warm'); } };
const fly2 = (h) => visit(MODELS.find(m => m.id === h.id)); // what choosing a home on the first page does
async function start() {
  await sized; const box = $('#intro'), h = direct && MODELS.find(m => m.id === direct.id); ui(false);
  if (h) { // a shared link goes straight to its home
    const T = tallyOf(h); T.fn = (v) => progress(box, .04 + .96 * v, stage(v)); T.expect(needs(h.id)).catch(() => {}); await effects(); await make(h); await select(h); await tune(); progress(box, 1); await breathe(0); where = h; visited.add(h.id); mode = 'home'; globeOn = true; address(h); drawHome(true); ui(true); shift(); box.classList.add('gone', 'open'); setTimeout(() => { box.hidden = true; }, 1200); results(); loadGlobe().then(() => loadPlace(h)).catch(() => {}); wait(6).then(() => stock(h)); return;
  }
  const G = new Tally(.65, (v) => { if (!box.hidden) progress(box, .12 + .88 * v, v < .65 ? 'Unrolling the map' : 'Setting the globe turning'); }), ready = effects(); ready.catch(() => {});
  await G.expect(EARTH); await loadGlobe(); mark('globe'); G.at(.4); await Promise.race([ready, wait(1.2)]); late = true; G.at(.75); size(); globeOn = true; await Promise.all([steady(), Promise.race([document.fonts.ready, wait(.6)])]); mark('steady'); ui(true); results();
  const w = land.ready(fly2); if (w) { progress(box, 1); box.classList.add('open', 'gone'); setTimeout(() => { box.hidden = true; }, 1000); visit(MODELS.find(m => m.id === w.id)); return; }
  if (land.covered) { G.at(1); await wait(.45); if (land.covered) globe.arrive(); land.uncover(); mark('open'); }}
// Showing interest in a home fetches its files. Building it waits until the pointer has rested there and the page is not scrolling
let rest1 = 0; land.page.addEventListener('scroll', () => clearTimeout(rest1), { passive: true });
land.near((h) => { if (!globeOn || going) return; sized.then(() => tallyOf(h).expect(needs(h.id))).catch(() => {}); clearTimeout(rest1); if (land.top()) return; const m = MODELS.find(m => m.id === h.id); rest1 = setTimeout(() => { if (!going && !where && !land.top()) make(m).then(() => tidy(m)).catch(() => lost(m)); }, 450); });
// With a home on screen and nothing else to do, its room pictures are fetched one by one, so that a door opens at once
async function stock(h) { if (navigator.connection?.saveData) return; for (const v of h.views) for (const f of [...roomFiles(h.id, v.id).map(p => p.replace('/pano/', '/pano/s/')), ...roomFiles(h.id, v.id)]) { while (going) await wait(1); if (where !== h) return; await bytes(f).catch(() => {}); } sweep().catch(() => {}); }
// If the graphics card gives up (sleep, a driver restart), open the same page again instead of leaving a black screen
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault(); if (Date.now() - (history.state?.lost || 0) < 20000) { $('#place').textContent = 'The 3D view stopped. Reload the page to go on.'; $('#place').classList.add('on', 'bad'); return; }
  history.replaceState({ lost: Date.now() }, ''); location.reload();
});
// The globe has turned to the home. If the home is not ready, the picture stands still while the heavy work is done, with a ring that the browser moves by itself
let frozen = false; const at4 = new THREE.Vector3();
async function hold(h, ready) {
  let done = false; ready.then(() => { done = true; }); ajar(); await Promise.resolve(); if (done) return;
  const b = $('#beacon'); globe.spot(dirOf(h.lat, h.lon), innerWidth, innerHeight, at4); b.style.left = at4.x + 'px'; b.style.top = at4.y + 'px'; await new Promise(requestAnimationFrame); b.hidden = false; frozen = true; pushOn(true); await ready; pushOn(false); await steady(); b.hidden = true; frozen = false; if (places) await places;
}
const lost = (h) => { delete built[h.id]; delete tallies[h.id]; };
// Only the last few homes stay in graphics memory. An older one is let go and built again if the visitor returns
let recent = []; const KEEP = 3;
const parts = (g) => { const s = new Set(); g.traverse(o => { if (!o.isMesh && !o.isLine) return; s.add(o.geometry); s.add(o.material); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'emissiveMap']) if (o.material[k]) s.add(o.material[k]); }); return s; };
async function tidy(h) {
  recent = [h, ...recent.filter(q => q !== h)]; const extra = recent.slice(KEEP).filter(q => q !== home && q !== where); if (!extra.length || going || Object.keys(built).some(id => !recent.some(q => q.id === id))) return; recent = recent.filter(q => !extra.includes(q));
  const kept = new Set(); for (const q of recent) for (const p of parts((await built[q.id]).g)) kept.add(p); for (const q of extra) { const w = await built[q.id]; if (!w || w === W) continue; lost(q); scene.remove(w.g); for (const p of parts(w.g)) if (!kept.has(p)) p.dispose(); w.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }
}
// Fly to a home, from the first page or from another home
// Should anything break on the way, the browser opens the page there afresh, so nobody is left in the clouds
const visit = (h, push) => travel(h, push).catch((e) => { console.error(e); location.assign(route(h)); }), allHomes = (push) => homeward(push).catch((e) => { console.error(e); location.assign('/'); });
async function travel(h, push = true) {
  if (going || h === where) return; going = true; finish(); const from = where, load = $('#placeLoad'), T = tallyOf(h); let ok = true; ui(false); land.leave(); address(h, push); place(h, true); fresh(load); T.fn = (v) => progress(load, v, stage(v)); if (!calm) shut();
  const w = make(h).then(async () => { if (!from) { await select(h); await tune(); } }).catch((e) => { console.warn(String(e)); ok = false; lost(h); }), waits = setTimeout(() => { T.fn(T.value); load.hidden = T.value >= 1; }, calm ? 100 : 1500); w.then(() => { clearTimeout(waits); load.hidden = true; });
  if (calm) await w; else {
    if (from) { place(null, false); leaveRoom(); await clouds(1, .8); await loadGlobe().catch(() => {}); mode = 'globe'; globe.leave(from); place(h, true); clouds(0, 1); }
    const set = Promise.all([w, loadPlace(h)]), there = () => hold(h, set), tl = from ? globe.cross(h, there) : globe.visit(h, there, innerWidth, innerHeight), pace = flown++ ? 1.5 : 1; tl.timeScale(pace); skip = () => { tl.timeScale(9); $('#skip').hidden = true; }; $('#skip').hidden = false; await new Promise(r => tl.call(r, null, 4.2)); $('#skip').hidden = true; await clouds(1, .75 / pace); tl.kill();
  }
  if (!ok) { going = false; if (from) { mode = 'home'; address(from, true); ui(true); setView('drone'); } else { going = true; await toFirst(h); going = false; } $('#place').textContent = h.place + ' did not load. Try again in a moment.'; $('#place').classList.add('on', 'bad'); setTimeout(() => { if (!going) $('#place').classList.remove('on'); }, 6000); clouds(0, 1.5); results(); return; }
  await select(h); place(h, false); where = h; mode = 'home'; shift(true); drawHome(true, visited.has(h.id)); visited.add(h.id); if (!calm) await wait(.12); ui(true); shift(); clouds(0, 1.5); going = false; tidy(h).catch(() => {}); wait(3).then(() => stock(h)); results(); $('#hName').focus({ preventScroll: true, focusVisible: false }); follow();
}
// Back to the first page, the arrival in reverse: the house turns back into its drawing (if it was drawn on the way in) while the camera rises through the clouds, the globe draws away, and the page fades in as it settles
function rewind(fast) {
  const inside = view !== 'drone' || !!room; const flying = busy, R0 = inside ? 1500 : Math.min(1500, reveal.R.value); show?.kill(); if (inside) { painted(); stepOut(); } view = 'drone'; syncButtons(); outerLimits(); shift(); busy = true; ctl.enabled = false; $('#resume').hidden = true;
  const w = W, from = camera.position.clone(), aim = (flying && !inside ? tgt : tgt.copy(ctl.target)).clone(), s = { a: 0 }, d = from.clone().sub(centre).setY(0), top = d.lengthSq() > 1 ? d.setLength(Math.max(34, d.length() * 1.5)) : d.set(34, 0, 0); top.add(centre).setY(105);
  w.bp.lines.geometry.setDrawRange(0, Infinity); const t0 = inside ? .5 : 0;
  show = gsap.timeline().to(s, { a: 1, duration: t0 + (drewIn ? 2.4 : 1.7), ease: 'power2.in', onUpdate: () => { camera.position.lerpVectors(from, top, s.a); tgt.lerpVectors(aim, centre, Math.min(1, s.a * 3)); } }, 0);
  if (drewIn) show.add(() => { w.bp.visible = true; }, t0).fromTo(reveal.R, { value: R0 }, { value: Math.min(R0, 16), duration: .8, ease: 'power4.out', immediateRender: false }, t0).to(reveal.R, { value: 0, duration: .7, ease: 'power1.in' }, t0 + .7).to(look.sky, { value: 0, duration: 1, ease: 'power1.inOut', onUpdate: fogNow }, t0 + .1);
  if (fast()) show.timeScale(9); return new Promise(r => show.call(() => r(clouds(1, fast() ? .1 : .75)), null, t0 + (drewIn ? 1.5 : .75)));
}
// From inside to the outside view without flying through walls: the last picture stays on top and fades
function stepOut() {
  const c = document.createElement('canvas'), st = $('#stage'); c.width = st.width; c.height = st.height; c.className = 'hold'; renderer.setRenderTarget(null); if (!room || RU.pond.value) composer.render(); if (room) drawRoom(0); c.getContext('2d').drawImage(st, 0, 0); st.after(c); gsap.to(c, { opacity: 0, duration: .6, ease: 'power1.inOut', onComplete: () => c.remove() });
  leaveRoom(); for (const q of [RU.o, camera.position, tgt]) gsap.killTweensOf(q); busy = false; ctl.enabled = true; RU.o.value = 0; view = 'drone'; open('all', .01); outerLimits(); fov(baseFov, .01); moved = false; shift(); atRest(camera.position); ctl.target.copy(centre); tgt.copy(centre); ctl.update(); wake();
}
async function toFirst(h, fast = () => false) {
  where = null; mode = 'globe'; address(null, true); const l = LIST.find(l => l.id === h.id);
  if (calm) globe.settle(); else { place(h, true); const tl = globe.rise(h); if (fast()) tl.timeScale(9); skip = () => { tl.timeScale(9); $('#skip').hidden = true; }; clouds(0, 1.3); await new Promise(r => tl.call(r, null, 2.7)); place(h, false); }
  $('#skip').hidden = true; land.enter(l); ui(true);
}
async function homeward(push = true) {
  if (going || !where) return; going = true; $('#roomNote').hidden = true; if (calm) finish(); ui(false); address(null, push); let fast = false; const h = where, ok = loadGlobe().then(() => true, () => false);
  if (calm) { leaveRoom(); view = 'drone'; syncButtons(); await clouds(1, .01); } else { skip = () => { fast = true; show?.timeScale(9); $('#skip').hidden = true; }; $('#skip').hidden = false; await rewind(() => fast); show.kill(); }
  const live = await ok; painted(); busy = false; ctl.enabled = true; if (live) land.ready(fly2); else land.failed(); await toFirst(h, () => fast); if (calm) clouds(0, .01); going = false; results(); follow();
}
$('#allHomes').onclick = () => allHomes(); $('#brand').onclick = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); where ? allHomes() : land.page.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
// Pins, and turning the globe by hand on the first page
const dirs = LIST.map(h => dirOf(h.lat, h.lon)), at3 = new THREE.Vector3(); let pinsOn = false;
function pins(w, h) { const on = !going && !where && globe.mix > .98; if (!on && !pinsOn) return; pinsOn = on; dirs.forEach((d, i) => { const vis = on && globe.spot(d, w, h, at3); putPin(i, at3.x, at3.y, vis); }); }
{ let x = null; const el = land.hero; el.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a,button')) return; x = e.clientX; globe.held = true; el.setPointerCapture(e.pointerId); el.classList.add('held'); }); el.addEventListener('pointermove', (e) => { if (x === null) return; globe.turn -= (e.clientX - x) * .16; x = e.clientX; }); const end = () => { x = null; globe.held = false; el.classList.remove('held'); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }
// The room pictures are large: a soft version shows first, with the drawing on top until the sharp one lands
let roomTally = null; function roomLoad(r, on) { const box = $('#roomLoad'); if (roomTally) { roomTally.fn = () => {}; roomTally = null; } box.hidden = true; if (!on) return; fresh(box); const T = roomTally = new Tally(1, (v) => progress(box, v, 'Opening the ' + r.name.toLowerCase())); setTimeout(() => { if (roomTally === T) { box.hidden = false; T.expect(roomFiles(home.id, r.id)).catch(() => {}); } }, 180); }
// Upload everything once while the globe is still on screen, so that arriving does not stutter. These test pictures land on the same canvas, so the globe is drawn over them before the browser shows anything
const hide = () => { if (globeOn && mode === 'globe') { drawGlobe(0); bank.render(renderer, 0, innerWidth, innerHeight); } };
async function warm() { size(); outerLimits(); atRest(camera.position); camera.lookAt(centre); if (dirty) refreshEnv(); W.bp.visible = false; sky.position.copy(camera.position); hide();
  const o = renderer.getRenderTarget(), gl = renderer.getContext(), b = new Uint8Array(4), go = () => { composer.render(); renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); hide(); }; await breathe(0); go(); await breathe(0); go(); await breathe(0); const t = performance.now(); go(); go(); const ms = (performance.now() - t) / 2; if (ms > 20) { air2.gpu = ms; air2.grain = Math.max(air2.grain, fits(air2, 15)); ratio = TOP * STEPS[air2.grain]; size(); hide(); } renderer.setRenderTarget(o); }

// ---------- Controls
function segment(el, items, value, fn) {
  const bs = items.map(([id, name]) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = name; b.dataset.id = id; el.append(b); return b; });
  const set = (id, fire) => { bs.forEach((b, i) => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on || !i && !items.some(q => q[0] === id) ? 0 : -1; }); fire && fn(id); };
  bs.forEach((b, i) => { b.onclick = () => set(b.dataset.id, true); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); set(n.dataset.id, true); } }; });
  set(value); return set;
}
function slider(el, { min, max, step, values, labels, text, fn }) {
  el.innerHTML = '<div class="track"></div><div class="fill"></div>'; const fill = el.querySelector('.fill');
  const th = values.map((_, i) => { const t = document.createElement('div'); t.className = 'thumb'; t.tabIndex = 0; t.setAttribute('role', 'slider'); t.setAttribute('aria-label', labels[i]); el.append(t); return t; });
  const draw = () => { th.forEach((t, i) => { t.style.left = (values[i] - min) / (max - min) * 100 + '%'; t.setAttribute('aria-valuemin', i ? values[0] : min); t.setAttribute('aria-valuemax', values.length > 1 && !i ? values[1] : max); t.setAttribute('aria-valuenow', values[i]); t.setAttribute('aria-valuetext', text(values[i])); }); const p = (v) => (v - min) / (max - min) * 100; fill.style.left = (values.length > 1 ? p(values[0]) : 0) + '%'; fill.style.right = 100 - p(values.at(-1)) + '%'; };
  const put = (i, v) => { v = Math.round(v / step) * step; const lo = i ? values[i - 1] : min, hi = i < values.length - 1 ? values[i + 1] : max; values[i] = Math.min(hi, Math.max(lo, v)); draw(); fn(values); };
  let drag = -1; const at = (e) => { const r = el.getBoundingClientRect(); return min + (e.clientX - r.left) / r.width * (max - min); };
  el.onpointerdown = (e) => { const v = at(e); drag = values.reduce((b, x, i) => Math.abs(x - v) < Math.abs(values[b] - v) || (x === values[b] && v > x) ? i : b, 0); el.setPointerCapture(e.pointerId); th[drag].focus({ focusVisible: false }); put(drag, v); e.preventDefault(); };
  el.onpointermove = (e) => { if (drag >= 0) put(drag, at(e)); }; el.onpointerup = el.onpointercancel = () => { drag = -1; };
  th.forEach((t, i) => { t.onkeydown = (e) => { const big = (max - min) / 8, d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big, Home: -1e12, End: 1e12 }[e.key]; if (d) { e.preventDefault(); put(i, values[i] + d); } }; });
  draw();
}

const setViewSeg = segment($('#views'), [['drone', 'Outside'], ['low', 'Ground floor'], ['up', 'Upper floor']], 'drone', (v) => { if (v !== 'drone') plan = v; setView(v === 'drone' ? v : 'inside'); });
slider($('#time'), { min: 5, max: 23, step: .25, values: [state.t], labels: ['Time of day'], text: () => $('#clock').textContent, fn: ([v]) => { setTime(v); } });
// Every door shows a piece of its own room, cut from the soft version of the picture in the direction the visitor will look
function roomButtons() {
  plan = 'low'; $('#roomList').replaceChildren(...home.views.map(v => {
    const b = document.createElement('button'), i = document.createElement('i'), s = i.style, W2 = 400; b.className = 'door'; b.type = 'button'; b.append(i, v.name); b.onclick = () => enter(v); b.room = v; b.onpointerenter = b.onfocus = () => peek(v);
    if (v.deep) { s.backgroundImage = 'url(/land/s/' + home.id + '_' + v.id + '.webp)'; s.backgroundSize = 'cover'; s.backgroundPosition = 'center'; } else { const u = Math.atan2(v.look[0] - v.cam[0], v.cam[2] - v.look[2]) / 6.2831853 + .5; s.backgroundImage = 'url(' + keyOf('/pano/s/' + home.id + '_' + v.id + '_day.webp') + ')'; s.backgroundSize = W2 + 'px auto'; s.backgroundPosition = 'calc(50% ' + (u < .5 ? '+ ' : '- ') + Math.abs(u - .5) * W2 + 'px) 52%'; } return b;
  }));
}
$('#fold').onclick = (e) => { const f = document.body.classList.toggle('folded'), b = e.currentTarget; b.setAttribute('aria-expanded', !f); b.setAttribute('aria-label', f ? 'Show the panel' : 'Hide the panel'); reach(); shift(); wake(1000); };
const reach = () => { $('#panel').inert = folded() && !narrowPage(); }; addEventListener('resize', reach);
function syncButtons() { $('#resume').hidden = !(view === 'drone' && moved && !busy); $('#replay').hidden = calm || view !== 'drone' || !$('#resume').hidden; [...$('#roomList').children].forEach(b => b.setAttribute('aria-pressed', b.room === room)); setViewSeg(room ? '' : view === 'drone' ? 'drone' : plan); }
$('#resume').onclick = () => rest(); $('#replay').onclick = () => { finish(); drawHome(false); }; $('#skip').onclick = () => skip?.(); if (calm) $('#replay').hidden = true;

// Find a home
const HOMES = LIST.map(h => ({ ...h, model: MODELS.find(m => m.id === h.id) }));
const f = { country: 'Any country', lo: 500000, hi: 10000000, rooms: 1, fav: false, favs: new Set() };
function results() {
  const r = HOMES.filter(h => (f.country === 'Any country' || h.country === f.country) && h.price >= f.lo && h.price <= f.hi && h.rooms >= f.rooms && (!f.fav || f.favs.has(h.name))).sort((a, b) => !!b.model - !!a.model);
  $('#priceOut').textContent = usd(f.lo) + ' to ' + usd(f.hi); $('#count').textContent = r.length ? r.length + (r.length === 1 ? ' home matches' : ' homes match') : 'No homes match. Try a wider price or fewer rooms.';
  $('#results').replaceChildren(...r.map(h => { const li = document.createElement('li'); li.innerHTML = '<img alt="" width="104" height="72" src="/land/s/' + h.id + '.webp"><div><strong></strong><small></small></div><button class="heart"><svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/></svg></button>'; li.querySelector('strong').textContent = h.name; li.querySelector('small').textContent = h.country + ', ' + sizeOf(h) + ', ' + usd(h.price); const b = li.querySelector('button'); if (h.model) { const v = document.createElement('button'); v.className = 'link'; v.textContent = where === h.model ? 'You are here' : 'Fly there'; v.disabled = where === h.model; v.onclick = () => { closeFind(); visit(h.model); }; li.querySelector('div').append(v); } li.append(b); b.setAttribute('aria-label', 'Favourite ' + h.name); b.setAttribute('aria-pressed', f.favs.has(h.name)); b.onclick = () => { f.favs.has(h.name) ? f.favs.delete(h.name) : f.favs.add(h.name); f.fav ? results() : b.setAttribute('aria-pressed', f.favs.has(h.name)); }; return li; }));
}
(function select(el, opts) {
  el.innerHTML = '<button type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="cList" aria-labelledby="cLabel cBtn" id="cBtn"></button><ul role="listbox" id="cList" aria-labelledby="cLabel" hidden></ul>'; const [b, ul] = el.children; let i = 0, cur = 0; b.textContent = opts[0];
  ul.append(...opts.map((o, k) => { const li = document.createElement('li'); li.textContent = o; li.id = 'c' + k; li.setAttribute('role', 'option'); li.onpointerenter = () => mark(k); li.onclick = () => pick(k); return li; }));
  const mark = (k) => { i = (k + opts.length) % opts.length; [...ul.children].forEach((l, n) => { l.classList.toggle('on', n === i); l.setAttribute('aria-selected', n === cur); }); b.setAttribute('aria-activedescendant', 'c' + i); };
  const show = (v) => { ul.hidden = !v; b.setAttribute('aria-expanded', v); v ? mark(cur) : b.removeAttribute('aria-activedescendant'); }, pick = (k) => { cur = k; b.textContent = opts[k]; f.country = opts[k]; show(false); b.focus({ focusVisible: false }); results(); };
  b.onclick = () => show(ul.hidden); b.onkeydown = (e) => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); ul.hidden ? show(true) : mark(i + (e.key === 'ArrowDown' ? 1 : -1)); } else if (['Enter', ' '].includes(e.key) && !ul.hidden) { e.preventDefault(); pick(i); } else if (e.key === 'Escape' && !ul.hidden) { e.stopPropagation(); show(false); } }; b.onblur = () => setTimeout(() => show(false), 150);
})($('#country'), ['Any country', ...HOMES.map(h => h.country).sort()]);
slider($('#price'), { min: 500000, max: 10000000, step: 50000, values: [500000, 10000000], labels: ['Lowest price', 'Highest price'], text: usd, fn: ([a, b]) => { f.lo = a; f.hi = b; results(); } });
{ const s = $('#roomsMin'); s.innerHTML = '<button aria-label="Fewer rooms">&minus;</button><b aria-live="polite">1</b><button aria-label="More rooms">+</button>'; const [a, n, b] = s.children, ch = (d) => { f.rooms = Math.min(18, Math.max(1, f.rooms + d)); n.textContent = f.rooms; results(); }; a.onclick = () => ch(-1); b.onclick = () => ch(1); }
$('#fav').onclick = (e) => { f.fav = !f.fav; e.currentTarget.setAttribute('aria-checked', f.fav); results(); };
const drawer = $('#find'), closeFind = () => { drawer.hidden = true; $('#openFind').focus({ focusVisible: false }); };
$('#openFind').onclick = () => { results(); drawer.hidden = false; if (!calm) gsap.from(drawer, { x: 60, opacity: 0, duration: .35, ease: 'power2.out', clearProps: 'all' }); $('#cBtn').focus({ focusVisible: false }); }; $('#closeFind').onclick = closeFind; drawer.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFind(); }); results();


// ---------- Render loop
const shades = () => { const a = new N8AOPass(scene, camera, 1, 1); a.setQualityMode('Low'); Object.assign(a.configuration, { halfRes: true, aoRadius: 1.6, distanceFalloff: 1, intensity: 2.6, gammaCorrection: false, transparencyAware: false }); a.configuration.color = new THREE.Color('#0a0c12'); return a; };
// Bloom works at half size; tone, colour and edges are finished in two cheap passes
const blooms = () => { const b = new UnrealBloomPass(new THREE.Vector2(1, 1), .16, .5, 2); b.setSize = (w, h) => UnrealBloomPass.prototype.setSize.call(b, w / 2, h / 2); return b; };
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })), ao = shades(), bloom = blooms();
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, toneMappingExposure: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: '#include <tonemapping_pars_fragment>\nuniform sampler2D tDiffuse;varying vec2 v;void main(){vec3 c=sRGBTransferOETF(vec4(AgXToneMapping(texture2D(tDiffuse,v).rgb),1.)).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.26);c=mix(c,c*c*(3.-2.*c),.6);vec2 q=v-.5;c*=1.-dot(q,q)*.38;gl_FragColor=vec4(c,1.);}' }); grade.material.toneMapped = false;
const smooth = new FXAAPass(); for (const p of [ao, bloom, grade, smooth]) composer.addPass(p);
// Keep every moving frame inside its time budget by adjusting how many pixels are drawn. The canvas itself always has its full size: changing that, or the size of the working pictures, costs a visible stop
const gl = renderer.getContext(), timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'), pacer = (g) => ({ grain: g, gpu: 0, seen: 0, at: 0, due: -1, up: false }), air2 = pacer(grain), deep = pacer(Math.min(STEPS.length - 1, keep('nexter-deep'))); let ask = null, asked = null, count = 0;
function timed(fn, p) { if (!timer || ask || count++ % 6) return fn(); ask = gl.createQuery(); asked = p; gl.beginQuery(timer.TIME_ELAPSED_EXT, ask); fn(); gl.endQuery(timer.TIME_ELAPSED_EXT); }
const fits = (p, budget) => { const i = STEPS.findIndex(s => p.gpu * (s / STEPS[p.grain]) ** 2 < budget); return i < 0 ? STEPS.length - 1 : i; };
function pace(p, now) {
  if (ask && gl.getQueryParameter(ask, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(ask, gl.QUERY_RESULT) / 1e6; asked.gpu = asked.seen++ ? asked.gpu * .8 + ms * .2 : ms; } gl.deleteQuery(ask); ask = null; }
  if (!timer) { if (++p.seen < 90) return; p.seen = 0; if (fps < 48 && p.grain < STEPS.length - 1) p.due = p.grain + 1; else if (fps > 57 && p.grain && !p.rose && now - p.at > 20000) p.up = p.rose = true; return; }
  if (p.seen < 10) return; p.seen = 1; const down = p.gpu > 14.5 ? fits(p, 12.5) : p.grain, up = p.grain && now - p.at > 20000 ? fits(p, 9) : p.grain; p.up = up < p.grain; if (down > p.grain) p.due = down;
}
const moving = (now) => busy || now < hot;
function settle2(p, now) { if (p.due < 0 && p.up && !moving(now)) p.due = p.grain - 1; if (p.due < 0) return; p.up = false; // sharper again, but only while nothing moves
  p.grain = p.due; p.due = -1; p.seen = 0; p.at = now; if (p === air2) { ratio = TOP * STEPS[p.grain]; fit(composer, ratio); } keep('nexter-step', air2.grain); keep('nexter-deep', deep.grain); wake(); }
const fit = (c, r) => { c._pixelRatio = r; c.setSize(innerWidth, innerHeight); };
let fine = null; const sharp = () => { if (ratio >= TOP) return composer; if (!fine) { fine = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })); const a = shades(), b = blooms(); for (const p of [a, b, grade, new FXAAPass()]) fine.addPass(p); fit(fine, TOP); } return fine; }; // a second set of working pictures, for the resting view
let sized4 = '', crisp = false, drawn = 0, seenSize = ''; function size() { const w = innerWidth, h = innerHeight, r = mode === 'globe' ? Math.min(2, TOP * 1.5) : TOP; sized4 = mode; drawn = 0; camera.aspect = w / h; if (seenSize !== w + ',' + h + ',' + r) { seenSize = w + ',' + h + ',' + r; renderer.setPixelRatio(r); renderer.setSize(w, h, false); } fit(composer, ratio); if (fine) fit(fine, TOP); shift(true); camera.updateProjectionMatrix(); }
let skipped = 0, frames = 0, air = 0, wet = 0; const was = new THREE.Matrix4(), wasP = new THREE.Matrix4();
// A neighbouring house steps aside when the camera comes close to it or looks at the home through it
function stepAside(dt) {
  let busy = false; const keeps = W.keeps, cx = camera.position.x - centre.x, cz = camera.position.z - centre.z, L = cx * cx + cz * cz || 1; for (let i = 0; i < keeps.length; i++) { const n = W.near[i], x = n.x - centre.x, z = n.z - centre.z, t = (x * cx + z * cz) / L, off = Math.hypot(x - cx * t, z - cz * t), close = Math.hypot(x - cx, z - cz) < n.r + 5 && camera.position.y < 16, want = close || (t > .35 && t < 1.02 && off < n.r - 1 && centre.y + (camera.position.y - centre.y) * t < 11) ? 0 : 1, k = keeps[i]; if (k === want) continue; keeps[i] = calm ? want : want ? Math.min(1, k + dt * 2.6) : Math.max(0, k - dt * 2.6); busy = true; }
  return busy;
}
// How often a resting picture is drawn again, in ms, so that fires and fountains keep moving: 0 is never. The outside view takes at most about a third of the graphics card's time
const inView = new THREE.Frustum(), seenBy = new THREE.Matrix4();
function beat() {
  if (calm || document.hidden) return 0; if (pool && RU.o.value > .999) return 1; if (W.live && (!room || RU.pond.value)) return Math.max(24, air2.gpu / STEPS[air2.grain] ** 2 * 2.2); if (room && RU.o.value > .999) return blaze ? 30 : 0; if (W.wet.length && inView.setFromProjectionMatrix(seenBy.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)) && W.wet.some(s => inView.intersectsSphere(s))) return Math.max(33, air2.gpu / STEPS[air2.grain] ** 2 * 2.6);
  return W.water || W.fires.length && view === 'inside' ? 60 : 0;
}
const changing = () => gsap.globalTimeline.getChildren(false).some(t => t.isActive()); addEventListener('resize', () => { crisp = false; seenSize = ''; size(); wake(); }); size(); let last = performance.now(), fps = 60;
const drawRoom = (dt) => { if (pool) { const only = RU.o.value > .999, go = () => W.live.render(pool.id, camera, pool.pics, RU, dt, RU.k.value, STEPS[deep.grain]); if (only) { timed(go, deep); pace(deep, last); } else go(); return; } ball.position.copy(camera.position); const a = renderer.autoClear; renderer.autoClear = false; renderer.render(roomScene, camera); renderer.autoClear = a; };
const drawGlobe = (step) => { const e = renderer.toneMappingExposure; renderer.toneMappingExposure = 1.25; globe.render(renderer, step, innerWidth, innerHeight); renderer.toneMappingExposure = e; };
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); fps += (1000 / Math.max(1, now - last) - fps) * .05; last = now; const w = innerWidth, h = innerHeight;
  if (!globeOn) return; if (frozen && mode === 'globe' && drawn) return; if (sized4 !== mode) size(); if (mode === 'globe') { if (!where && !going && P.value < .001) { if (!land.top()) return; if (globe.mix === 1 && !globe.held && now - drawn < 12) { skipped += dt; return; } } const step = dt + skipped; skipped = 0; drawn = now; drawGlobe(step); pins(w, h); }
  else {
    settle2(air2, now); settle2(deep, now); if (busy) camera.lookAt(tgt); else ctl.update(); camera.updateMatrixWorld();
    const gliding = curtainsMove(dt), swap = RU.o.value < .999 && stepAside(dt), turned = !was.equals(camera.matrixWorld) || !wasP.equals(camera.projectionMatrix); if (gliding || swap || turned || dirty || renderer.shadowMap.needsUpdate || P.value > .001 || changing()) wake(); was.copy(camera.matrixWorld); wasP.copy(camera.projectionMatrix);
    const live = now < hot, still = !live && !crisp && !room; const every = live || still ? 1 : beat(); if (!every || now - wet < every - 4) return; const gone = Math.min(.06, (now - wet) / 1000); air += Math.min(.1, (now - wet) / 1000); wet = now; frames++; clock.value = calm ? 1.7 : air; if (blaze) RU.lick.value = calm ? .5 : lick();
    if (live) crisp = false; else if (still) crisp = true; // a resting picture is drawn once at full sharpness
    if (W.live) { W.live.step(gone, pool && RU.o.value > .001 ? pool.id : null, Math.atan2(camera.position.x - ctl.target.x, camera.position.z - ctl.target.z)); if (RU.o.value < .999 || RU.pond.value) { W.live.sky(sun, haze, scene.environmentIntensity * 1.2, glow); W.live.caustics(); } }
    if (dirty && now > envDue) { envDue = now + 120; refreshEnv(); } sky.position.copy(camera.position); if (W.water || home?.sea != null) { M.water.normalMap.offset.set(air * .018, air * .025); M.sea.normalMap.offset.set(air * .006, air * .01); } SU.time.value = air;
    for (const t of W.tiny) t.visible = shown.top < .99; if (RU.o.value < .999 || RU.pond.value) { grade.uniforms.toneMappingExposure.value = renderer.toneMappingExposure; if (crisp) sharp().render(); else { timed(() => composer.render(), air2); pace(air2, now); } } if (RU.o.value > .001) drawRoom(gone);
  }
  bank.render(renderer, dt, w, h);
}
requestAnimationFrame(frame); start().catch((e) => { console.error(e); ui(true); if (!direct) return land.failed(); const i = $('#intro'); i.querySelector('.say').textContent = 'This home did not load. Check your connection and reload the page.'; i.querySelector('.pct').textContent = ''; });
if (import.meta.env.DEV) window.proto = { setTime, setView, enter: (i) => enter(home.views[i]), finish, visit: (i) => visit(MODELS[i]), allHomes, stats: () => ({ mode, going, where: where?.id, home: home?.id, fps: Math.round(fps), ratio, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, room: RU.o.value, shut: drawnShut.value }), at: (t) => { path(t, camera.position); ctl.target.copy(centre); tgt.copy(centre); ctl.update(); wake(); }, rest: (v) => { home.view = v; atRest(camera.position); ctl.target.copy(centre); tgt.copy(centre); ctl.update(); wake(); }, wake, frames: () => frames, near: () => [...W.keeps], THREE, scene, camera, globe, W: () => W, reveal, look, sun, renderer, ctl, composer, ao, bloom, smooth, grade, sky, M, gpu: () => air2.gpu, pacers: { air2, deep }, marks, make: (i) => make(MODELS[i]), size, setGrain: (g) => { air2.due = deep.due = g; wake(); }, state: () => state };
