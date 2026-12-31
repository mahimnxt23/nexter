import { HOMES, usd, sizeOf, route, homeAt } from './homes.js';
import { progress, fresh, EARTH } from './preload.js';
import { sized, Tally } from './files.js';

// The first page is ordinary text and pictures. The 3D code is fetched after it is on screen.
const $ = (s) => document.querySelector(s), page = $('#land'), hero = $('#hero'), body = document.body, make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const facts = (h) => sizeOf(h) + ', ' + h.area.toLocaleString('en-US') + ' m²';
let go = null, wish = null, broken = false;

// Where the globe sits, so that the still picture and the live one line up
// Upright phones and narrow windows get the panel as a sheet at the foot. The same rule stands in style.css
const slim = matchMedia('(max-width:820px) and (min-height:481px)'); export const small = () => slim.matches;
export function frame(w = innerWidth, h = innerHeight) { return w / h < 1 || (w <= 820 && h > 480) ? { x: w * .5, y: h * .5 + w * .56, r: Math.min(w * .66, h * .36) } : { x: w * .705, y: h * .6, r: Math.min(w * .315, h * .53) }; }
const fit = () => { const f = frame(), s = page.style; s.setProperty('--gx', f.x + 'px'); s.setProperty('--gy', f.y + 'px'); s.setProperty('--gr', f.r + 'px'); }; fit(); addEventListener('resize', fit);

// The first page stays covered until the globe is turning. On a slow line it opens anyway, with a still picture of the globe, and the live one takes over later
let covered = body.classList.contains('covered'), cap = 0; const intro = $('#intro');
function uncover() { if (!covered) return; covered = false; clearTimeout(cap); page.inert = false; intro.classList.add('open', 'gone'); body.classList.remove('covered'); setTimeout(() => { if (intro.classList.contains('gone')) intro.hidden = true; }, 1200); }
const cover = () => { intro.classList.remove('open', 'gone', 'plain'); intro.hidden = false; };

function pick(h) { if (go) return go(h); if (broken) return sorry(); wish = h; const box = intro; body.classList.remove('landing'); body.classList.add('travel'); cover(); box.querySelector('h2').textContent = h.name; fresh(box); progress(box, .03, 'Unrolling the map'); }
const sorry = () => { const n = $('#sorry'); n.hidden = false; n.focus(); };
const follow = (a, h) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); pick(h); });

const heard = {}, soon = (h) => { heard.near?.(h); };
// Pointing at a home, in the list or on the globe, turns the globe to it and shows its picture there
let shown = null, away = 0; const rows = [];
function point(h, turn = true) { clearTimeout(away); if (h === shown) return; shown = h; HOMES.forEach((q, i) => { rows[i].classList.toggle('on', q === h); pins[i].classList.toggle('on', q === h); }); if (turn || !h) heard.face?.(h); if (h) soon(h); }
const unpoint = () => { clearTimeout(away); away = setTimeout(() => point(null), 160); }, watch = (a, h, turn) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') point(h, turn); }); a.addEventListener('pointerleave', unpoint); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) point(h, turn); }); a.addEventListener('blur', unpoint); };
for (const h of HOMES) { const li = make('li'), a = make('a'), [area, land] = h.place.split(', '); a.href = route(h); a.append(make('b', '', area), make('span', '', land)); a.setAttribute('aria-label', 'Fly to ' + h.name + ', ' + h.place); follow(a, h); watch(a, h, true); li.append(a); rows.push(a); $('#flights').append(li); }
for (const h of HOMES) {
  const li = make('li'); li.id = 'home-' + h.slug; const words = make('div', 'words'), pic = make('span', 'pic');
  const a = make('a', 'card'); a.href = route(h); a.setAttribute('aria-label', 'Fly to ' + h.name + ', ' + h.place + ', ' + facts(h) + ', ' + usd(h.price));
  for (const t of ['day', 'dusk']) { const i = new Image(1400, 875); i.loading = 'lazy'; i.decoding = 'async'; i.fetchPriority = 'low'; i.className = t; i.alt = t === 'day' ? h.alt : ''; i.src = '/land/' + h.id + '_' + t + '.webp'; pic.append(i); }
  words.append(make('h3', '', h.name), make('p', 'where', h.place), make('p', 'facts', facts(h)), make('strong', '', usd(h.price)), make('span', 'go', 'Fly there')); a.append(pic, words); pic.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = pic.getBoundingClientRect(); pic.style.setProperty('--x', Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)).toFixed(1) + '%'); if (!pic.wipe) pic.wipe = setTimeout(() => pic.classList.add('wiping'), 250); }); pic.addEventListener('pointerleave', () => { clearTimeout(pic.wipe); pic.wipe = 0; pic.classList.remove('wiping'); pic.style.removeProperty('--x'); }); follow(a, h); a.addEventListener('pointerenter', () => soon(h)); a.addEventListener('focus', () => soon(h)); li.append(a); $('#homeList').append(li);
}

// Pins are real links that follow the globe
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pins = HOMES.map(h => { const b = make('a', 'pin ' + h.side); const [area, land] = h.place.split(', '), tag = make('span', '', land); tag.prepend(make('em', '', area + ', ')); { const i = new Image(520, 325); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.src = '/land/s/' + h.id + '.webp'; tag.prepend(i); } b.append(make('i'), tag); b.setAttribute('aria-label', 'Fly to ' + h.name + ', ' + h.place); b.href = route(h); follow(b, h); watch(b, h, false); b.style.visibility = 'hidden'; $('#pins').append(b); return b; });
export const place = (i, x, y, on) => { const s = pins[i].style; s.visibility = on ? '' : 'hidden'; if (!on) return; s.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; const e = { below: .5, above: 1 }[HOMES[i].side]; if (e) s.setProperty('--nudge', Math.min(0, innerWidth - 8 - x - (wide[i] ||= pins[i].lastChild.offsetWidth) * e + (e - .5) * 24).toFixed(1) + 'px'); }, wide = []; addEventListener('resize', () => { wide.length = 0; });
$('#seeHomes').onclick = () => $('#homes').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });

export const land = {
  page, hero, top: () => page.scrollTop < innerHeight,
  near: (fn) => { heard.near = fn; }, face: (fn) => { heard.face = fn; },
  ready(fn) { go = fn; page.classList.add('live'); const h = wish; wish = null; return h; },
  leave() { point(null); body.classList.remove('landing'); page.inert = true; },
  enter(h) { body.classList.add('landing'); page.inert = false; page.scrollTop = 0; body.classList.remove('scrolled'); if (h) $('#seeHomes').focus({ preventScroll: true, focusVisible: false }); },
  show(h) { requestAnimationFrame(() => $('#home-' + h.slug).scrollIntoView({ block: 'center' })); },
  uncover, get covered() { return covered; },
  failed() { uncover(); broken = true; go = null; if (wish) { wish = null; $('#intro').hidden = true; body.classList.remove('travel'); this.enter(); sorry(); } },
};
$('#reload').onclick = () => location.reload();

page.addEventListener('scroll', () => body.classList.toggle('scrolled', page.scrollTop > innerHeight * .8), { passive: true });
const h = homeAt(location.pathname); export const direct = h || null;
if (direct) { page.inert = true; intro.querySelector('h2').textContent = h.name; } else { if (!covered) { covered = true; body.classList.add('landing', 'covered'); }
  page.inert = true; intro.classList.add('plain');
  // The globe's pictures load beside the 3D code, so the count moves from the start. Once they are in, the globe is close and gets a little longer
  const T = new Tally(.65, (v) => { if (!intro.hidden) progress(intro, .12 + .88 * v, 'Unrolling the map'); }); let extra = true; const limit = () => { if (extra && T.value >= .6) { extra = false; cap = setTimeout(uncover, 5000); } else uncover(); }; cap = setTimeout(limit, 10000); sized.then(() => T.expect(EARTH)).catch(() => {});
  if (location.pathname !== '/') history.replaceState(null, '', '/' + location.hash); if (h) land.show(h); }
const begin = () => import('./main.js').catch((e) => { console.error(e); if (direct) { $('#intro .say').textContent = 'The 3D view did not start. Reload the page to try again.'; $('#intro .pct').textContent = ''; } else land.failed(); });
begin();
