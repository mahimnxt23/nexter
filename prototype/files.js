// Files, with byte-true progress. A file two homes share is fetched once and counts for both.
// What has been fetched stays in the browser's own store (Cache Storage) under its version, so a returning visitor only downloads what is new or changed
const DEV = import.meta.env.DEV, SHELF = 'nexter-files', LIST = '/sizes.json';
const store = !DEV && typeof caches !== 'undefined' ? caches.open(SHELF).catch(() => null) : Promise.resolve(null);
let sizes = {}, vers = {};
export const sized = (async () => {
  const s = await store; let r;
  try { r = await fetch(LIST, { cache: 'no-cache', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(LIST + ' ' + r.status); const t = await r.text(); sizes = JSON.parse(t); s?.put(LIST, new Response(t)).catch(() => {}); } catch (e) { r = await s?.match(LIST); if (!r) throw e; sizes = await r.json(); }
  vers = sizes.v || {};
})(); sized.catch(() => {});
export const needs = (id) => sizes.homes[id];
export const keyOf = (path) => vers[path] ? path + '?v=' + vers[path] : path;
// Read a file. A line that goes silent is given up and tried again, so nothing waits for ever
async function read(url, tell) {
  for (let turn = 0; ; turn++) {
    const stop = new AbortController(); let quiet = 0; const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => stop.abort(), 15000); }; alive();
    try { const r = await fetch(url, { signal: stop.signal }); if (!r.ok) throw Object.assign(new Error(url + ' ' + r.status), { final: r.status < 500 }); const rd = r.body.getReader(), bits = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; alive(); bits.push(value); tell(n += value.length); } return new Blob(bits, { type: r.headers.get('content-type') || '' }); }
    catch (e) { if (e.final || turn > 1) throw e; tell(0); await new Promise(r => setTimeout(r, 600 * (turn + 1))); } finally { clearTimeout(quiet); }
  }
}
const files = new Map();
function file(path) {
  let f = files.get(path); if (f) return f; f = { got: 0, ears: new Set() }; files.set(path, f); const tell = () => { for (const e of f.ears) e(); };
  f.blob = (async () => {
    await sized.catch(() => {}); const url = keyOf(path), s = vers[path] ? await store : null, right = (b) => !sizes[path] || b.size === sizes[path]; let had = await s?.match(url).then(r => r?.blob()).catch(() => null); if (had && !right(had)) had = null; // a damaged copy is fetched again
    const b = had || await read(url, (n) => { f.got = n; tell(); }); if (!had && b.type.startsWith('text/html')) throw new Error(url + ' is a page'); if (s && !had && right(b)) s.put(url, new Response(b, { headers: { 'content-type': b.type } })).catch(() => {});
    f.done = true; tell(); return b;
  })(); f.blob.catch(() => files.delete(path)); return f;
}
// Older versions of files are thrown out once the visitor is settled
export async function sweep() { const s = await store; if (!s) return; for (const q of await s.keys()) { const u = new URL(q.url); if (u.pathname !== LIST && u.search !== '?v=' + vers[u.pathname]) await s.delete(q); } }
export class Tally { // progress from 0 to 1 over a list of files, then over the steps that follow
  constructor(share = 1, fn = () => {}) { this.share = share; this.fn = fn; this.paths = []; this.step = 0; }
  expect(paths) { this.paths = paths; let due = 0; const tell = () => { due ||= setTimeout(() => { due = 0; this.fn(this.value); }, 100); }; for (const p of paths) file(p).ears.add(tell); this.fn(this.value); return Promise.all(paths.map(p => file(p).blob)); }
  get value() { let all = 0, got = 0; for (const p of this.paths) { const s = sizes[p] || 1, f = files.get(p); all += s; got += f?.done ? s : Math.min(s, f?.got || 0); } return (all ? got / all : 0) * this.share + (1 - this.share) * this.step; }
  at(s) { this.step = s; this.fn(this.value); }
}
export const bytes = (path) => file(path).blob; export const forget = (path) => files.delete(path);
