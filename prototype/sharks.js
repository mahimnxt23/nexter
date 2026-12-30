import * as THREE from 'three';
import { ring, ROUND, SPINE } from './sea.js';
// How the sharks behave. Each one steers towards a point ahead of it, as an animal does, and its body follows the trail its head has made.
// Mostly they cruise round the house. Now and then one comes to the tunnel to look at the visitor, or chases a fish
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, S0 = THREE.MathUtils.smoothstep, near = (d) => ((d + ROUND / 2) % ROUND + ROUND) % ROUND - ROUND / 2; // distance along the loop from the tunnel, below zero before it
// Up to the glass, along it past the visitor, a turn away, and back over the roof. [x, y, z, speed]
const LOOK = [[-7, 1.72, -2.3, .85], [-4.9, 1.6, -1.5, .6], [-2.05, 1.56, .0, .42], [-1.98, 1.6, 1.6, .46], [-2.6, 1.75, 2.6, .6], [-4.1, 2.05, 3.1, .75], [-5.9, 2.5, 2.1, .85], [-6.5, 2.85, .3, .9], [-5.0, 3.05, -1.1, .9]].map(q => ({ p: new THREE.Vector3(...q), v: q[3] }));
const GRIP = 1.15, GULP = .62, X = V(), Y = V(), Q = V(), R = V(); // seconds the fish is held before it is swallowed, and seconds for each gulp
const height = (s, x) => { const a = Math.abs(near(s)); return THREE.MathUtils.lerp(x, 3.08, 1 - S0(a, 3.4, 7.5)); }; // everything passes over the tunnel, never through it
export function pack(list, rnd = Math.random) {
  const A = list.map(({ L, d, side }, i) => { const o = { L, d, side, i, pos: V(), trail: [], beat: i * 2, plain: 0, spine: Array.from({ length: SPINE }, V), T: V() }; put(o, d, side); return o; });
  // Sets a shark down somewhere along the loop, swimming. Only for moments when nobody sees it happen
  function put(o, d, side = o.side) { const t = V(); Object.assign(o, { d, pitch: 0, turn: 0, climb: 0, v: .95, bite: .1, roll: 0, amp: 1, job: null, passed: false }); o.trail.length = 0; for (let k = 0; k < 160; k++) { const p = ring(d - k * .03, side, V(), t); p.y = height(d - k * .03, 1.8); o.trail.push(p); if (!k) { o.pos.copy(p); o.yaw = Math.atan2(t.z, t.x); } } body(o); }
  const prey = { on: false, len: 0.380, held: 0, from: V(), was: V(), pos: V(), aim: V().set(1, 0, 0), d: 0, side: 0, y: 0, flee: 0, by: null }, puff = { at: V(), n: 0 }, a = V(), b = V(), c = V(), t = V(); let time = 0, rest = 0;
  function body(o) { let i = 0, left = 0; const l = o.trail, q = o.pos.clone(); for (let k = 0; k < SPINE; k++) { while (i < l.length - 1) { const s = q.distanceTo(l[i]); if (s >= left) { if (s > 1e-6) q.lerp(l[i], left / s); break; } left -= s; q.copy(l[i++]); } o.spine[k].copy(q); left = o.L / (SPINE - 1); } }
  // The first moment of a view: in the tunnel the two arrive one after the other, beside a shark the other one is close
  const gather = (view) => { prey.on = false; rest = view.watch ? 0 : 6; if (view.watch) { put(A[0], -17); if (A[1]) put(A[1], -27); } else if (view.follow && A[1]) put(A[1], view.follow.d + 3.2, -1.9); };
  const start = (o, kind) => { if (kind === 'look') o.job = { kind, k: 0, at: 0 }; else { o.job = { kind: 'hunt', at: 0, eat: -1 }; Object.assign(prey, { on: true, held: 0, slim: 1, by: o, d: o.d + 23, side: -1.7, y: 2.1, flee: 0 }); ring(prey.d, prey.side, prey.pos); prey.pos.y = height(prey.d, prey.y); prey.aim.set(0, 0, 0); } o.plain = 0; };
  function step(dt, view) { // view: { watch: is somebody in the tunnel, right: do they look away to the right, follow: the shark the camera swims with }
    time += dt; rest -= dt;
    for (const o of A) {
      const mate = A[1 - o.i]; ring(o.d, 0, a, t); b.copy(o.pos).sub(a); o.d += b.dot(t); const s = near(o.d); let want = .95, sharp = .85;
      if (mate && o.i) { const lead = view.watch ? -15 : view.follow ? 3.6 + 2.6 * Math.sin(time * .07) : -13, miss = near(mate.d + lead - o.d); want *= 1 + clamp(miss * .11, -.24, .34); } // the second shark keeps company with the first
      if (view.watch && !o.job && (s > 23 || s < -30)) want = 3.4; // round the back of the house, where the tunnel cannot see it, it hurries
      if (!o.job && rest <= 0 && !A.some(q => q.job)) { const gate = view.watch ? s > -13 && s < -12.4 : view.follow === o; if (gate) { const x = rnd(); if (view.watch && !o.passed) { o.passed = true; if (x < .5 && !view.right) start(o, 'look'); else if (x < .92 || o.plain > 0) start(o, 'hunt'); else o.plain++; } else if (!view.watch && x < dt / 14) start(o, 'hunt'); } } if (s > 0) o.passed = false;
      if (mate && mate.job?.kind === 'look') { const ahead = near(mate.d - o.d); if (ahead > 0 && ahead < 12) want = .95 * clamp((ahead - 3) / 9, .4, 1); } // no crowding while the other looks at the visitor
      ring(o.d + 2.6, clamp(o.side + .7 * Math.sin(o.d * .19 + o.i * 2 + time * .05), -2.5, 2.5), c); c.y = height(o.d + 2.6, 1.8 + .3 * Math.sin(o.d * .16 + o.i * 3)); let open = .09 + .05 * Math.sin(time * .9 + o.i);
      if (mate) { const q = o.pos.distanceTo(mate.pos); if (q < 3.2) { const k = 1 - q / 3.2; c.y += (o.i ? -1 : 1) * (mate.job ? 1 : .5) * k; b.copy(o.pos).sub(mate.pos).setY(0).normalize(); c.addScaledVector(b, (mate.job ? 2.6 : 1.6) * k); if (((mate.d - o.d) % ROUND + ROUND) % ROUND < ROUND / 2) want *= .8; } }
      const j = o.job; if (j) j.at += dt;
      if (j && j.kind === 'look') { const w = LOOK[j.k]; c.copy(w.p); want = w.v; sharp = 1.05; if (o.pos.distanceTo(w.p) < .75 || (b.copy(w.p).sub(o.pos).dot(o.T) < 0 && o.pos.distanceTo(w.p) < 1.6)) j.k++; if (j.k >= LOOK.length || j.at > 40) { o.job = null; rest = 4; } }
      else if (j) {
        mouth(o, a); b.copy(prey.pos).addScaledVector(prey.aim, -prey.len * .55); const q = a.distanceTo(b);
        if (j.eat < 0) { // the chase: the open mouth is steered onto the middle of the fish
          if (q < 5.5) { c.copy(b).add(o.pos).sub(a).addScaledVector(prey.aim, .25); want = q < 3 ? 2.7 : 1.5; sharp = 2.2; } if (q < .95) open = clamp(1.35 - q * .9, .3, 1.05);
          if (q < .13 || (q < .34 && b.sub(a).dot(o.T) < .02)) { j.eat = 0; prey.held = 1; prey.from.copy(prey.pos).sub(o.pos); prey.was.copy(prey.aim); puff.at.copy(a); puff.n++; } else if (j.at > 40) { prey.on = false; o.job = null; rest = 10; } }
        else { // caught by the tail end: gripped, shaken, then swallowed in three gulps
          j.eat += dt; const e = j.eat; want = 1.05; open = e < .1 ? 1 : e < GRIP ? .40 + .07 * Math.sin(e * 21) : prey.on ? .30 + .62 * Math.max(0, Math.sin((e - GRIP) / GULP * Math.PI * 2 + .5)) : e < GRIP + 3 * GULP + .9 ? 0 : .1; if (e > GRIP + 3 * GULP) prey.on = false; if (e > GRIP + 3 * GULP + 1.6) { o.job = null; rest = view.watch ? 4 : 16; } }
      }
      if (!j || j.kind !== 'look') c.y = Math.max(c.y, THREE.MathUtils.lerp(.8, 3.05, 1 - S0(Math.abs(s + .6), 3, 5.5))); // never dip into the tunnel, whatever it is after
      c.sub(o.pos); const yaw = Math.atan2(c.z, c.x), up = clamp(Math.atan2(c.y, Math.hypot(c.x, c.z)), -.6, .6), e = Math.atan2(Math.sin(yaw - o.yaw), Math.cos(yaw - o.yaw));
      o.v += (want - o.v) * Math.min(1, dt * (want > 1.4 ? 3.2 : 1.1)); o.turn += (clamp(e * 1.9, -sharp, sharp) - o.turn) * Math.min(1, dt * (sharp > 2 ? 9 : 3.2)); o.climb += (clamp((up - o.pitch) * 2, -.8, .8) - o.climb) * Math.min(1, dt * 5);
      o.yaw += o.turn * dt; o.pitch += o.climb * dt; o.T.set(Math.cos(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.sin(o.yaw) * Math.cos(o.pitch)); o.pos.addScaledVector(o.T, o.v * dt);
      if (o.pos.distanceToSquared(o.trail[0]) > .0009) { o.trail.unshift(o.pos.clone()); while (o.trail.length > 140) o.trail.pop(); }
      const shake = j && j.eat > .08 && j.eat < GRIP ? Math.min(1, (GRIP - j.eat) * 3) : 0; if (shake) o.yaw += Math.cos(time * 15) * 2.1 * shake * dt; o.beat += dt * (1.7 + 2.9 * o.v + 5 * shake); o.amp += (clamp(.72 + .32 * o.v, .8, 1.5) + .3 * shake - o.amp) * Math.min(1, dt * 3); o.bite += (open - o.bite) * Math.min(1, dt * (open > .3 || o.bite > .3 ? 13 : 2)); o.roll += (clamp(o.turn * .42, -.5, .5) - o.roll) * Math.min(1, dt * 3); body(o);
    }
    if (prey.on && prey.held) hold(); else if (prey.on) { const o = prey.by, q = o.pos.distanceTo(prey.pos); if (q < 2.4) prey.flee = Math.min(1, prey.flee + dt * 3); const f = prey.flee; ring(prey.d, 0, a, t); b.copy(t).multiplyScalar(-(1 - f) + f * 1.25).multiplyScalar(1); if (f) { b.addScaledVector(c.set(-t.z, 0, t.x), f * .55 * Math.sin(time * 7)); b.y = f * .25 * Math.sin(time * 5.3); } else b.y = (height(prey.d - .6, 2.1 + .2 * Math.sin(time * .8)) - prey.pos.y) * 1.1; prey.pos.addScaledVector(b, dt * (.85 + f * .55)); prey.pos.y = clamp(prey.pos.y, Math.abs(near(prey.d)) < 3 ? 2.9 : .5, 4.6); prey.d += b.dot(t) * dt * (.85 + f * .55); if (b.lengthSq() > 1e-5) prey.aim.lerp(b.normalize(), Math.min(1, dt * 9)).normalize(); }
  }
  // The mouth lies under the snout. While the shark holds a fish, the fish moves with the head and slides in a little with every gulp
  function frame(o) { X.copy(o.spine[0]).sub(o.spine[1]).normalize(); R.set(-X.z, 0, X.x).normalize(); Q.crossVectors(R, X); const s = Math.sin(o.roll), k = Math.cos(o.roll); Y.copy(Q).multiplyScalar(k).addScaledVector(R, s); }
  function mouth(o, out) { frame(o); return out.copy(o.pos).addScaledVector(X, -.066 * o.L).addScaledVector(Y, -.036 * o.L); }
  function hold() { const o = prey.by, j = o.job, e = j ? j.eat : 0, g = clamp((e - GRIP) / GULP, 0, 3), n = Math.floor(g), k = ((n + S0(g - n, .12, .62)) / 3) ** 1.6, on = S0(e, 0, .16), L = o.L, w = Math.sin(time * 15 - .9) * .3 * (1 - k) * (e < GRIP ? 1 : .3); frame(o);
    a.copy(o.pos).addScaledVector(X, THREE.MathUtils.lerp(prey.len * .55 - .066 * L, -.21 * L, k)).addScaledVector(Y, L * THREE.MathUtils.lerp(-.036, -.003, S0(k, 0, .7))).addScaledVector(R, w * prey.len * .3 - o.amp * L * .012 * Math.sin(o.beat));
    b.copy(X).addScaledVector(R, w).addScaledVector(Y, -.28 * (1 - S0(k, .1, .8))).normalize(); prey.slim = 1 - .42 * S0(k, 0, .7); prey.pos.copy(prey.from).add(o.pos).lerp(a, on); prey.aim.copy(prey.was).lerp(b, on).normalize(); }
  return { sharks: A, prey, puff, step, start, gather };
}
