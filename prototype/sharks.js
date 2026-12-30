import * as THREE from 'three';
import { ring, ROUND, SPINE } from './sea.js';
// How the sharks behave. Each one steers towards a point ahead of it, as an animal does, and its body follows the trail its head has made.
// Mostly they cruise round the house. Now and then one comes to the tunnel to look at the visitor, or chases a fish
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, S0 = THREE.MathUtils.smoothstep, near = (d) => ((d + ROUND / 2) % ROUND + ROUND) % ROUND - ROUND / 2; // distance along the loop from the tunnel, below zero before it
// Up to the glass, along it past the visitor, a turn away, and back over the roof. [x, y, z, speed]
const LOOK = [[-7, 1.72, -2.3, .85], [-4.9, 1.6, -1.5, .6], [-2.05, 1.56, .0, .42], [-1.98, 1.6, 1.6, .46], [-2.6, 1.75, 2.6, .6], [-4.1, 2.05, 3.1, .75], [-5.9, 2.5, 2.1, .85], [-6.5, 2.85, .3, .9], [-5.0, 3.05, -1.1, .9]].map(q => ({ p: new THREE.Vector3(...q), v: q[3] }));
const height = (s, x) => { const a = Math.abs(near(s)); return THREE.MathUtils.lerp(x, 3.08, 1 - S0(a, 3.4, 7.5)); }; // everything passes over the tunnel, never through it
export function pack(list, rnd = Math.random) {
  const A = list.map(({ L, d, side }, i) => { const o = { L, d, side, i, pos: V(), yaw: 0, pitch: 0, turn: 0, climb: 0, v: .95, trail: [], beat: i * 2, bite: .1, roll: 0, amp: 1, job: null, plain: 0, spine: Array.from({ length: SPINE }, V), T: V() }; const t = V(); for (let k = 0; k < 160; k++) { const p = ring(d - k * .03, side, V(), t); p.y = height(d - k * .03, 1.8); o.trail.push(p); if (!k) { o.pos.copy(p); o.yaw = Math.atan2(t.z, t.x); } } body(o); return o; });
  const prey = { on: false, pos: V(), aim: V().set(1, 0, 0), d: 0, side: 0, y: 0, flee: 0, by: null }, puff = { at: V(), n: 0 }, a = V(), b = V(), c = V(), t = V(); let time = 0, rest = 0;
  function body(o) { let i = 0, left = 0; const l = o.trail, q = o.pos.clone(); for (let k = 0; k < SPINE; k++) { while (i < l.length - 1) { const s = q.distanceTo(l[i]); if (s >= left) { if (s > 1e-6) q.lerp(l[i], left / s); break; } left -= s; q.copy(l[i++]); } o.spine[k].copy(q); left = o.L / (SPINE - 1); } }
  const start = (o, kind) => { if (kind === 'look') o.job = { kind, k: 0, at: 0 }; else { o.job = { kind: 'hunt', at: 0, shake: 0 }; Object.assign(prey, { on: true, by: o, d: o.d + 23, side: -1.7, y: 2.1, flee: 0 }); ring(prey.d, prey.side, prey.pos); prey.pos.y = height(prey.d, prey.y); prey.aim.set(0, 0, 0); } o.plain = 0; };
  function step(dt, view) { // view: { watch: is somebody in the tunnel, right: do they look away to the right, follow: the shark the camera swims with }
    time += dt; rest -= dt;
    for (const o of A) {
      const mate = A[1 - o.i]; ring(o.d, 0, a, t); b.copy(o.pos).sub(a); o.d += b.dot(t); const s = near(o.d); let want = .95 * (1 + clamp((((mate ? mate.d - o.d : ROUND / 2) % ROUND + ROUND) % ROUND / (ROUND / 2) - 1) * .5, -.12, .12)), sharp = .85;
      if (!o.job && rest <= 0 && !A.some(q => q.job)) { const gate = view.watch ? s > -13 && s < -12.4 : view.follow === o; if (gate) { const x = rnd(); if (view.watch && !o.passed) { o.passed = true; if (x < .5 && !view.right) start(o, 'look'); else if (x < .92 || o.plain > 0) start(o, 'hunt'); else o.plain++; } else if (!view.watch && x < dt / 14) start(o, 'hunt'); } } if (s > 0) o.passed = false;
      ring(o.d + 2.6, clamp(o.side + .7 * Math.sin(o.d * .19 + o.i * 2 + time * .05), -2.5, 2.5), c); c.y = height(o.d + 2.6, 1.8 + .3 * Math.sin(o.d * .16 + o.i * 3)); let open = .09 + .05 * Math.sin(time * .9 + o.i);
      if (mate) { const q = o.pos.distanceTo(mate.pos); if (q < 3.2) { const k = 1 - q / 3.2; c.y += (o.i ? -1 : 1) * .5 * k; b.copy(o.pos).sub(mate.pos).setY(0).normalize(); c.addScaledVector(b, 1.6 * k); if (((mate.d - o.d) % ROUND + ROUND) % ROUND < ROUND / 2) want *= .8; } }
      const j = o.job; if (j) j.at += dt;
      if (j && j.kind === 'look') { const w = LOOK[j.k]; c.copy(w.p); want = w.v; sharp = 1.05; if (o.pos.distanceTo(w.p) < .75 || (b.copy(w.p).sub(o.pos).dot(o.T) < 0 && o.pos.distanceTo(w.p) < 1.6)) j.k++; if (j.k >= LOOK.length || j.at > 40) { o.job = null; rest = 4; } }
      else if (j) {
        if (prey.on) { const q = o.pos.distanceTo(prey.pos); if (q < 5.5) { c.copy(prey.pos); want = q < 3 ? 2.7 : 1.5; sharp = 2.2; } if (q < 1.1) open = clamp(1.25 - q * .45, .3, 1); b.copy(prey.pos).sub(o.pos); if (q < .16 || (q < .5 && b.dot(o.T) < .05)) { prey.on = false; puff.at.copy(o.pos).addScaledVector(o.T, .06); puff.n++; j.shake = 1.4; } else if (j.at > 40) { prey.on = false; o.job = null; rest = 10; } }
        else { j.shake -= dt; want = 1.1; open = j.shake > 1.15 ? 0 : .10 + .30 * Math.max(0, Math.sin(j.shake * 9)) * S0(j.shake, 0, .5); if (j.shake < 0) { o.job = null; rest = view.watch ? 4 : 16; } }
      }
      if (!j || j.kind !== 'look') c.y = Math.max(c.y, THREE.MathUtils.lerp(.8, 3.05, 1 - S0(Math.abs(s + .6), 3, 5.5))); // never dip into the tunnel, whatever it is after
      c.sub(o.pos); const yaw = Math.atan2(c.z, c.x), up = clamp(Math.atan2(c.y, Math.hypot(c.x, c.z)), -.6, .6), e = Math.atan2(Math.sin(yaw - o.yaw), Math.cos(yaw - o.yaw));
      o.v += (want - o.v) * Math.min(1, dt * (want > 1.4 ? 3.2 : 1.1)); o.turn += (clamp(e * 1.9, -sharp, sharp) - o.turn) * Math.min(1, dt * (sharp > 2 ? 9 : 3.2)); o.climb += (clamp((up - o.pitch) * 2, -.8, .8) - o.climb) * Math.min(1, dt * 5);
      o.yaw += o.turn * dt; o.pitch += o.climb * dt; o.T.set(Math.cos(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.sin(o.yaw) * Math.cos(o.pitch)); o.pos.addScaledVector(o.T, o.v * dt);
      if (o.pos.distanceToSquared(o.trail[0]) > .0009) { o.trail.unshift(o.pos.clone()); while (o.trail.length > 140) o.trail.pop(); }
      const shake = j && j.shake > 0 ? S0(j.shake, 0, .5) : 0; o.beat += dt * (1.7 + 2.9 * o.v + 5 * shake); o.amp += (clamp(.72 + .32 * o.v, .8, 1.5) + .3 * shake - o.amp) * Math.min(1, dt * 3); o.bite += (open - o.bite) * Math.min(1, dt * (open > .3 || o.bite > .3 ? 13 : 2)); o.roll += (clamp(o.turn * .42, -.5, .5) - o.roll) * Math.min(1, dt * 3); body(o);
    }
    if (prey.on) { const o = prey.by, q = o.pos.distanceTo(prey.pos); if (q < 2.4) prey.flee = Math.min(1, prey.flee + dt * 3); const f = prey.flee; ring(prey.d, 0, a, t); b.copy(t).multiplyScalar(-(1 - f) + f * 1.25).multiplyScalar(1); if (f) { b.addScaledVector(c.set(-t.z, 0, t.x), f * .55 * Math.sin(time * 7)); b.y = f * .25 * Math.sin(time * 5.3); } else b.y = (height(prey.d - .6, 2.1 + .2 * Math.sin(time * .8)) - prey.pos.y) * 1.1; prey.pos.addScaledVector(b, dt * (.85 + f * .55)); prey.pos.y = clamp(prey.pos.y, Math.abs(near(prey.d)) < 3 ? 2.9 : .5, 4.6); prey.d += b.dot(t) * dt * (.85 + f * .55); if (b.lengthSq() > 1e-5) prey.aim.lerp(b.normalize(), Math.min(1, dt * 9)).normalize(); }
  }
  return { sharks: A, prey, puff, step, start };
}
