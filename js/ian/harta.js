/* Harta zilei de 1 ianuarie. Conține doar locurile planului activ. */
import * as m from './motor.js';
import { CABANE, FOTO, FOTOB, MESE, ACASA } from './date.js';
const CUL = { auto: '#12233a', cab: '#2f86ad', jos: '#c0562b' };
let H, G, eu, incadrat = false; export const F = { ramas: false, ascuns: new Set() };
export const TIPURI = { auto: 'Mașină', cab: 'Telecabină', jos: 'Pe jos' }, OBI = { parc: 'Parcări', masa: 'Cabane și mese', foto: 'Puncte foto' };
const semn = (i, c, t = '') => L.divIcon({ className: '', iconSize: [34, 34], html: `<span class="pin ${c}">${t || `<svg><use href="icon/semne.svg#${i}"/></svg>`}</span>` });
let pop, nota;
export function porneste(el, popup, n) {
  pop = popup; nota = n; if (H) { setTimeout(() => H.invalidateSize(), 60); return deseneaza(); }
  if (!window.L) { el.innerHTML = '<p class="gol">Harta nu s-a putut încărca. Butoanele Navighează funcționează în continuare.</p>'; return; }
  H = L.map(el, { zoomControl: false, zoomSnap: .25 }).setView([46.53, 11.5], 11); H.attributionControl.setPrefix(''); L.control.zoom({ position: 'topright', zoomInTitle: 'Apropie', zoomOutTitle: 'Depărtează' }).addTo(H);
  const t = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · rute OSRM' }).addTo(H); let e = 0; t.on('tileerror', () => { if (++e === 4) nota('Fundalul hărții nu se încarcă acum. Traseul și locurile rămân corecte.'); });
  G = L.layerGroup().addTo(H); const p = el.parentElement; H.on('popupopen', () => p.classList.add('cu-pop')); H.on('popupclose', () => p.classList.remove('cu-pop')); deseneaza(true);
}
export function deseneaza(incadreaza) {
  if (!H || !m.R) return; if (incadreaza) incadrat = false; G.clearLayers(); const s = m.S, p = m.P(), r = m.program(), cadru = [], v = id => !F.ascuns.has(id); let aprox = false;
  const linie = (d, facut) => d.et.forEach(e => { if (!e.g) { if (e.km > .1) aprox = true; return; } const g = m.decodeaza(e.g); cadru.push(...g); if (!v(e.tip)) return; if (!facut) L.polyline(g, { color: '#fff', weight: 8, opacity: .85, interactive: false }).addTo(G);
    L.polyline(g, { color: facut ? '#8794a0' : CUL[e.tip], weight: e.tip === 'jos' ? 4 : 5, dashArray: e.tip === 'jos' ? '2 8' : e.tip === 'cab' ? '12 7' : null, lineCap: 'round', opacity: facut ? .8 : 1 }).bindPopup(`<b>${TIPURI[e.tip]}</b><br>${e.km.toFixed(1).replace('.', ',')} km, circa ${m.durata(e.min)}${e.tip === 'jos' ? '<br>După potecile din OpenStreetMap. Pe teren urmați marcajul de iarnă.' : ''}`).addTo(G); });
  let a = ACASA; if (!F.ramas) m.toti().filter(id => p.st[id] === 'vizitat' || id === p.cur.id).forEach(id => { const L0 = m.pas(id); linie(m.drum(a, L0), 1); a = L0; });
  r.it.forEach(x => linie(x.d)); if (r.acasa) linie(r.acasa.d);
  const pus = {}; let nr = 0; const pune = (ll, icon, tip, o, z = 0) => L.marker(ll, { icon, title: o.n, zIndexOffset: z }).bindPopup(() => pop(tip, o), { maxWidth: 270, minWidth: 230, autoPanPadding: [14, 14] }).addTo(G);
  m.toti().forEach(id => { const x = m.pas(id), st = p.st[id], aici = p.cur.id === id && p.cur.mod === 'aici', q = r.it.find(y => y.id === id); if (!q && !st && !aici) return; nr++; if (st === 'sarit' || F.ramas && !q && !aici) return; const k = x.ll.join(); if (pus[k] && !aici) return; pus[k] = 1; const parc = ['parc', 'garaj'].includes(id); if (parc && !v('parc')) return;
    pune(x.ll, semn('parcare', parc ? 'parc nr' : `nr ${st || ''} ${aici ? 'aici' : ''} ${r.it[0]?.id === id ? 'next' : ''}`, parc ? '' : st === 'vizitat' ? '' : String(nr)), 'pas', x, aici || r.it[0]?.id === id ? 900 : 200); });
  if (v('masa')) [...(s.plan === 'A' ? CABANE : []), ...MESE[s.plan]].forEach(c => { if (!pus[c.ll.join()]) pune(c.ll, semn('furculita', 'mese'), 'masa', c); });
  if (v('foto')) (s.plan === 'A' ? FOTO : FOTOB).forEach(f => pune([f.ll[0] + .0006, f.ll[1] + .0008], semn('camera', 'foto'), 'foto', f));
  pune(ACASA.ll, semn('pat', 'casa'), 'pas', ACASA);
  nota(s.plan === 'B' ? 'În Merano, distanțele pe jos sunt estimate și nu sunt desenate.' : '');
  if (!incadrat && cadru.length) { incadrat = true; H.invalidateSize(); H.fitBounds(L.latLngBounds(cadru), { paddingTopLeft: [30, 96], paddingBottomRight: [66, 90] }); }
}
export const platou = () => H?.fitBounds(m.S.plan === 'A' ? [[46.5265, 11.6], [46.5525, 11.634]] : [[46.6655, 11.155], [46.6735, 11.167]], { paddingTopLeft: [20, 90], paddingBottomRight: [60, 80] });
export const redim = () => H && setTimeout(() => H.invalidateSize(), 80);
export function arataEu(ll, pr) { if (!H) return; eu?.remove(); eu = L.layerGroup([L.circle(ll, { radius: pr, color: '#2b6fb3', weight: 1, fillOpacity: .12 }), L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#2b6fb3', fillOpacity: 1 })]).addTo(H); H.setView(ll, 14); }
