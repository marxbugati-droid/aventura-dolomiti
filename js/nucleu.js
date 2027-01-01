/* Singura sursă de adevăr pentru ziua activă. Adresa e mereu #<zi>/<secțiune>/<detaliu>.
   Prioritate: 1) ziua din adresă 2) alegerea din sesiunea curentă 3) data de azi în Italia 4) următoarea excursie 5) ultima excursie. */
import { roma } from './motor.js';
import * as z30 from './app.js';
import * as z1 from './ian/app.js';
import * as z2 from './doi/app.js';
export const ZILE = [{ k: '30-decembrie', data: '2026-12-30', n: '30 decembrie', el: 'z30', m: z30 }, { k: '1-ianuarie', data: '2027-01-01', n: '1 ianuarie', el: 'z1', m: z1 }, { k: '2-ianuarie', data: '2027-01-02', n: '2 ianuarie', el: 'z2', m: z2 }];
const SEC = [['acasa', 'casa', 'Acasă'], ['traseu', 'traseu', 'Traseu'], ['harta', 'harta', 'Hartă'], ['descopera', 'busola', 'Descoperă'], ['mai-mult', 'mai', 'Mai mult']];
const ses = { get: () => { try { return sessionStorage.getItem('aventura-zi'); } catch { return null; } }, set: v => { try { sessionStorage.setItem('aventura-zi', v); } catch {} } };
export function ziImplicita() { const s = ses.get(), a = roma().zi; return ZILE.find(z => z.k === s) || ZILE.find(z => z.data === a) || ZILE.find(z => z.data > a) || ZILE.at(-1); }
/* adrese vechi, trimise deja oamenilor */
const VECHI = { cabane: 'mai-mult/cabane', merano: 'mai-mult/plan-b' };
export function citeste(hash = location.hash) {
  let p = decodeURIComponent(hash.replace(/^#/, '')).split('/').filter(Boolean), z = ZILE.find(x => x.k === p[0]);
  if (z) p.shift(); else z = p[0] === 'traseu' && p[1] ? ZILE[0] : ziImplicita();
  if (z.k === '1-ianuarie' && VECHI[p[0]]) p = VECHI[p[0]].split('/');
  const sec = SEC.some(s => s[0] === p[0]) ? p[0] : 'acasa'; return { z, sec, sub: sec === p[0] ? p[1] : undefined };
}
const adresa = r => '#' + [r.z.k, r.sec === 'acasa' ? null : r.sec, r.sub].filter(Boolean).join('/');
let acum = null; const sus = {};
const ic = i => `<svg aria-hidden="true"><use href="icon/semne.svg#${i}"/></svg>`;
export function afiseaza() {
  const r = citeste(), a = adresa(r); if (location.hash !== a) history.replaceState(history.state, '', a);
  if (acum === a) return; if (acum) sus[acum] = scrollY; const alta = acum !== a; acum = a; ses.set(r.z.k);
  const f = () => {
    document.documentElement.dataset.zi = r.z.k; document.body.dataset.v = r.sec; document.title = r.z.k === '1-ianuarie' ? 'Prima aventură din 2027' : r.z.k === '2-ianuarie' ? 'Zi la terme, 2 ianuarie' : 'Aventura din Dolomiți';
    ZILE.forEach(z => document.getElementById(z.el).hidden = z !== r.z);
    document.querySelector('.bara').innerHTML = SEC.map(([k, i, n]) => `<a href="#${r.z.k}${k === 'acasa' ? '' : '/' + k}" ${k === r.sec ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></a>`).join('');
    document.querySelector('.comut').innerHTML = ZILE.map(z => `<a href="#${z.k}${r.sec === 'acasa' ? '' : '/' + r.sec}" ${z === r.z ? 'aria-current="true"' : ''}>${z.n}</a>`).join('');
    const e = r.z.m.arata(r.sec, r.sub); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); else scrollTo(0, alta ? sus[a] || 0 : scrollY);
  };
  if (alta && document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches && document.visibilityState === 'visible') { const t = document.startViewTransition(f); t.ready.catch(() => {}); t.finished.catch(() => {}); } else f();
}
history.scrollRestoration = 'manual'; addEventListener('hashchange', afiseaza); addEventListener('popstate', () => { if (adresa(citeste()) !== acum) afiseaza(); });
await Promise.all([z30.porneste(), z1.porneste(), z2.porneste()]); afiseaza();
if ('serviceWorker' in navigator) { const avea = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { document.addEventListener('visibilitychange', () => document.hidden || r.update().catch(() => {})); }).catch(() => {}); let o = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (avea && !o) { o = true; location.reload(); } }); }
