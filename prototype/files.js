// Files, with byte-true progress. A file two homes share is fetched once and counts for both.
let sizes = {}; export const sized = fetch('/sizes.json').then(r => r.json()).then(s => { sizes = s; }); export const needs = (id) => sizes.homes[id];
const files = new Map();
function file(path) {
  let f = files.get(path); if (f) return f; f = { got: 0, ears: new Set() }; files.set(path, f);
  f.blob = (async () => { const r = await fetch(path); if (!r.ok) throw new Error(path + ' ' + r.status); const rd = r.body.getReader(), bits = []; for (;;) { const { done, value } = await rd.read(); if (done) break; bits.push(value); f.got += value.length; for (const e of f.ears) e(); } const b = new Blob(bits, { type: r.headers.get('content-type') || '' }); f.done = true; for (const e of f.ears) e(); return b; })(); f.blob.catch(() => files.delete(path)); return f;
}
export class Tally { // progress from 0 to 1 over a list of files, then over the steps that follow
  constructor(share = 1, fn = () => {}) { this.share = share; this.fn = fn; this.paths = []; this.step = 0; }
  expect(paths) { this.paths = paths; let due = 0; const tell = () => { due ||= setTimeout(() => { due = 0; this.fn(this.value); }, 100); }; for (const p of paths) file(p).ears.add(tell); this.fn(this.value); return Promise.all(paths.map(p => file(p).blob)); }
  get value() { let all = 0, got = 0; for (const p of this.paths) { const s = sizes[p] || 1, f = files.get(p); all += s; got += f?.done ? s : Math.min(s, f?.got || 0); } return (all ? got / all : 0) * this.share + (1 - this.share) * this.step; }
  at(s) { this.step = s; this.fn(this.value); }
}
export const bytes = (path) => file(path).blob; export const forget = (path) => files.delete(path);
