import { HOMES, DRAWINGS, usd, sizeOf, route, homeAt } from './homes.js';
import { progress, fresh, EARTH } from './preload.js';
import { sized, Tally } from './files.js';

// The first page is ordinary text and pictures. The 3D code is fetched after it is on screen.
const $ = (s) => document.querySelector(s), page = $('#land'), hero = $('#hero'), body = document.body, make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const facts = (h) => sizeOf(h) + ', ' + h.area.toLocaleString('en-US') + ' m²';
let go = null, wish = null, broken = false;

// Where the globe sits, so that the still picture and the live one line up
export function frame(w = innerWidth, h = innerHeight) { return w / h < 1 ? { x: w * .5, y: h * .5 + w * .56, r: Math.min(w * .66, h * .36) } : { x: w * .665, y: h * .7, r: Math.min(w * .34, h * .64) }; }
const fit = () => { const f = frame(), s = page.style; s.setProperty('--gx', f.x + 'px'); s.setProperty('--gy', f.y + 'px'); s.setProperty('--gr', f.r + 'px'); }; fit(); addEventListener('resize', fit);

// The first page stays covered until the globe is turning. On a slow line it opens anyway, with a still picture of the globe, and the live one takes over later
let covered = body.classList.contains('covered'), cap = 0; const intro = $('#intro');
function uncover() { if (!covered) return; covered = false; clearTimeout(cap); page.inert = false; intro.classList.add('open', 'gone'); body.classList.remove('covered'); setTimeout(() => { if (intro.classList.contains('gone')) intro.hidden = true; }, 1200); }
const cover = () => { intro.classList.remove('open', 'gone', 'plain'); intro.hidden = false; };

function pick(h) { if (go) return go(h); if (broken) return sorry(); wish = h; const box = intro; body.classList.remove('landing'); body.classList.add('travel'); cover(); box.querySelector('h2').textContent = h.name; fresh(box); progress(box, .03, 'Unrolling the map'); }
const sorry = () => { const n = $('#sorry'); n.hidden = false; n.focus(); };
const follow = (a, h) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); pick(h); });

const heard = {}, soon = (h) => { heard.near?.(h); };
for (const h of HOMES) {
  const li = make('li', h.open ? 'open' : 'soon'); li.id = 'home-' + h.slug;
  const words = make('div', 'words'), name = make('h3', '', h.name), row = make('p', 'facts', facts(h)), price = make('strong', '', usd(h.price));
  if (h.open) {
    const a = make('a', 'card'); a.href = route(h); a.setAttribute('aria-label', 'Fly to ' + h.name + ', ' + h.place + ', ' + facts(h) + ', ' + usd(h.price)); const pic = make('span', 'pic');
    for (const t of ['day', 'dusk']) { const i = new Image(1400, 875); i.loading = 'lazy'; i.decoding = 'async'; i.fetchPriority = 'low'; i.className = t; i.alt = t === 'day' ? h.alt : ''; i.src = '/land/' + h.id + '_' + t + '.webp'; pic.append(i); }
    words.append(name, make('p', 'where', h.place), row, price, make('span', 'btn', 'Fly there')); a.append(pic, words); follow(a, h); a.addEventListener('pointerenter', () => soon(h)); a.addEventListener('focus', () => soon(h)); li.append(a);
  } else {
    const d = make('div', 'sheet'); d.innerHTML = '<svg viewBox="0 0 400 250" aria-hidden="true">' + DRAWINGS[h.slug].map((p, i) => '<path pathLength="1" style="--i:' + i + '" d="' + p + '"/>').join('') + '</svg>'; words.append(name, make('p', 'where', h.place), row, price); li.append(d, make('span', 'tag', 'Coming soon'), words);
  }
  $(h.open ? '#openHomes' : '#soonHomes').append(li);
}
const seen = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); seen.unobserve(e.target); } }), { root: page, threshold: .35 }); document.querySelectorAll('.soon').forEach(l => seen.observe(l));

// Pins are real buttons that follow the globe
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, scrollTo = (el) => el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
const pins = HOMES.map(h => { const b = make(h.open ? 'a' : 'button', 'pin ' + (h.open ? 'pin--open' : '') + ' ' + (h.side || 'left')); b.append(make('i'), make('span', '', h.open ? h.place : h.place + ', coming soon')); b.setAttribute('aria-label', h.open ? 'Fly to ' + h.name + ', ' + h.place : h.name + ', ' + h.place + ', coming soon'); if (h.open) { b.href = route(h); follow(b, h); b.addEventListener('pointerenter', () => soon(h)); } else { b.type = 'button'; b.onclick = () => scrollTo($('#home-' + h.slug)); } b.style.visibility = 'hidden'; $('#pins').append(b); return b; });
export const place = (i, x, y, on) => { const s = pins[i].style; s.visibility = on ? '' : 'hidden'; if (!on) return; s.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; if (HOMES[i].side === 'below') s.setProperty('--nudge', Math.min(0, innerWidth - 8 - x - (wide[i] ||= pins[i].lastChild.offsetWidth) / 2).toFixed(1) + 'px'); }, wide = [];
$('#seeHomes').onclick = () => $('#homes').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });

export const land = {
  page, hero, top: () => page.scrollTop < innerHeight,
  near: (fn) => { heard.near = fn; },
  ready(fn) { go = fn; page.classList.add('live'); const h = wish; wish = null; return h; },
  leave() { body.classList.remove('landing'); page.inert = true; },
  enter(h) { body.classList.add('landing'); page.inert = false; page.scrollTop = 0; body.classList.remove('scrolled'); if (h) $('#seeHomes').focus({ preventScroll: true, focusVisible: false }); },
  show(h) { requestAnimationFrame(() => $('#home-' + h.slug).scrollIntoView({ block: 'center' })); },
  uncover, get covered() { return covered; },
  failed() { uncover(); broken = true; go = null; if (wish) { wish = null; $('#intro').hidden = true; body.classList.remove('travel'); this.enter(); sorry(); } },
};
$('#reload').onclick = () => location.reload();

page.addEventListener('scroll', () => body.classList.toggle('scrolled', page.scrollTop > innerHeight * .8), { passive: true });
const h = homeAt(location.pathname); export const direct = h?.open ? h : null;
if (direct) { page.inert = true; intro.querySelector('h2').textContent = h.name; } else { if (!covered) { covered = true; body.classList.add('landing', 'covered'); }
  page.inert = true; intro.classList.add('plain');
  // The globe's pictures load beside the 3D code, so the count moves from the start. Once they are in, the globe is close and gets a little longer
  const T = new Tally(.65, (v) => { if (!intro.hidden) progress(intro, .12 + .88 * v, 'Unrolling the map'); }); let extra = true; const limit = () => { if (extra && T.value >= .6) { extra = false; cap = setTimeout(uncover, 5000); } else uncover(); }; cap = setTimeout(limit, 10000); sized.then(() => T.expect(EARTH)).catch(() => {});
  if (location.pathname !== '/') history.replaceState(null, '', '/' + location.hash); if (h) land.show(h); }
const begin = () => import('./main.js').catch((e) => { console.error(e); if (direct) { $('#intro .say').textContent = 'The 3D view did not start. Reload the page to try again.'; $('#intro .pct').textContent = ''; } else land.failed(); });
begin();
