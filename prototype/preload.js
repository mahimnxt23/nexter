// The preloader is a small house that gets drawn as things arrive. The first one is in index.html, so it shows at once.
export const EARTH = ['day', 'night', 'clouds'].map(n => '/earth/' + n + '.webp'); // what the globe needs before it can be shown
export const housePic = (el) => { const s = document.querySelector('#intro .draw').cloneNode(true); el.prepend(s); };
export function progress(el, v, words) { v = Math.min(1, Math.max(v, +el.dataset.v || 0)); el.dataset.v = v; el.style.setProperty('--p', v.toFixed(3)); el.style.setProperty('--q', v.toFixed(3)); const w = el.querySelector('.say'), n = el.querySelector('.pct'), t = Math.round(v * 100); if (words && w.textContent !== words) w.textContent = words; if (n) n.textContent = t + '%'; el.setAttribute('aria-valuenow', t); }
export const fresh = (el) => { el.dataset.v = 0; el.style.setProperty('--p', 0); el.style.setProperty('--q', 0); };
export const stage = (v) => v < .7 ? 'Bringing in stone, timber and tile' : v < .82 ? 'Putting up the walls' : v < .93 ? 'Planting the garden' : 'Lighting the rooms';
