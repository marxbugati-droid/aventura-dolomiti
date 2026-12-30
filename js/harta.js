/* Harta: Leaflet + OpenStreetMap. Liniile sunt rute rutiere reale, calculate cu OSRM. */
import { OPRIRI, CAZARE, RESTAURANTE } from './data.js';
import * as m from './motor.js';
let H, grup, eu, util, doarRamas = false; const cacheRute = {};
export const stare = { get doarRamas() { return doarRamas; }, set doarRamas(v) { doarRamas = v; } };
async function ruta(a, b) {
  const g = m.geo(a, b); if (g) return { g, real: true }; const k = a + '>' + b; if (cacheRute[k]) return cacheRute[k];
  const p = m.loc(a).ll, q = m.loc(b).ll;
  try { const r = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${p[1]},${p[0]};${q[1]},${q[0]}?overview=simplified&geometries=polyline`, { signal: AbortSignal.timeout?.(8000) })).json(); return cacheRute[k] = { g: m.decodeaza(r.routes[0].geometry), real: true }; }
  catch { return { g: [p, q], real: false }; }
}
export function porneste(el, popup) {
  if (H) { setTimeout(() => H.invalidateSize(), 60); return; }
  if (!window.L) { el.innerHTML = '<p class="gol">Harta nu s-a putut încărca. Butoanele Navighează funcționează în continuare.</p>'; return; }
  H = L.map(el, { zoomControl: false, attributionControl: true, zoomSnap: .25 }).setView([46.68, 12.1], 10);
  L.control.zoom({ position: 'topright', zoomInTitle: 'Apropie', zoomOutTitle: 'Depărtează' }).addTo(H); H.attributionControl.setPrefix('');
  const t = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · rute OSRM' }).addTo(H);
  let e = 0; t.on('tileerror', () => { if (++e === 4) document.getElementById('h-nota').textContent = 'Fundalul hărții nu se încarcă acum. Traseul și opririle rămân corecte.'; });
  grup = L.layerGroup().addTo(H); util = L.layerGroup();
  RESTAURANTE.filter(r => r.ll).forEach(r => L.marker(r.ll, { icon: semn('furculita', 'mese'), title: r.n }).bindPopup(() => popup('r', r)).addTo(util));
  OPRIRI.filter(o => ['braies', 'trecime', 'fiscalina'].includes(o.id)).forEach(o => L.marker([o.ll[0] + .0012, o.ll[1] + .0014], { icon: semn('parcare', 'parc'), title: 'Parcare' }).bindPopup(() => popup('p', o)).addTo(util));
  util.addTo(H); H._pop = popup; H.on('popupopen', () => el.parentElement.classList.add('cu-pop')); H.on('popupclose', () => el.parentElement.classList.remove('cu-pop'));
}
const semn = (i, c) => L.divIcon({ className: '', html: `<span class="pin ${c}"><svg><use href="icon/semne.svg#${i}"/></svg></span>`, iconSize: [30, 30] });
let rand = 0, incadrat = false;
export async function deseneaza(incadreaza) {
  if (!H || !m.R) return; if (incadreaza) incadrat = false; const nr = ++rand, st = m.S, o = m.ordine(), rm = m.ramase(), linii = [];
  let a = 'home'; const facute = o.slice(0, o.indexOf(st.cur.id) + 1).filter(id => st.st[id] === 'vizitat' || id === st.cur.id);
  for (const id of facute) { linii.push([a, id, 'f']); a = id; }
  if (!st.gata) for (const id of [...rm, 'home']) { linii.push([a, id, a === st.cur.id && linii.filter(l => l[2] !== 'f').length === 0 ? 'u' : 'r']); a = id; }
  const g = await Promise.all(linii.filter(l => !(doarRamas && l[2] === 'f')).map(async l => ({ l, ...(await ruta(l[0], l[1])) }))); if (nr !== rand) return;
  grup.clearLayers(); const cadru = []; let aprox = false;
  g.forEach(x => { if (!x.g.length) return; if (!x.real) aprox = true; if (x.l[2] !== 'f') { L.polyline(x.g, { color: '#fff', weight: 8, opacity: .85, interactive: false }).addTo(grup); }
    const k = m.km(x.l[0], x.l[1]), c = m.cond(x.l[0], x.l[1]);
    L.polyline(x.g, { color: x.l[2] === 'f' ? '#75867e' : x.l[2] === 'u' ? '#b5492a' : '#12312a', weight: x.l[2] === 'f' ? 4 : 5, opacity: x.l[2] === 'f' ? .75 : 1, dashArray: x.real ? null : '4 10' }).bindPopup(`<b>${m.loc(x.l[0]).n} → ${m.loc(x.l[1]).n}</b><br>${k != null ? k.toFixed(1).replace('.', ',') + ' km, circa ' + m.durata(c) : ''}${x.real ? '' : '<br>Linie aproximativă, nu drum real'}`).addTo(grup); if (x.l[2] !== 'f' || !doarRamas) cadru.push(...x.g); });
  document.getElementById('h-nota').textContent = aprox ? 'Linia punctată e aproximativă: ruta exactă nu s-a putut calcula acum.' : '';
  let n = 0; for (const id of o) { const L0 = m.loc(id); if (id === 'forst') continue; const s = st.st[id], aici = id === st.cur.id && st.cur.mod === 'aici', urm = rm[0] === id; if (!s && !aici && !rm.includes(id) && id !== st.cur.id) continue; n++; if (doarRamas && !rm.includes(id) && !aici) continue;
    L.marker(L0.ll, { zIndexOffset: urm || aici ? 900 : 0, title: L0.n, icon: L.divIcon({ className: '', iconSize: [36, 36], html: `<span class="pin nr ${s || ''} ${aici ? 'aici' : ''} ${urm ? 'next' : ''}">${s === 'vizitat' ? '<svg><use href="icon/semne.svg#ok"/></svg>' : n}</span>` }) }).bindPopup(() => H._pop('o', L0), { maxWidth: 270, minWidth: 230, autoPanPadding: [14, 14] }).addTo(grup); }
  L.marker(CAZARE.ll, { icon: semn('pat', 'casa'), title: 'Cazare' }).bindPopup(() => H._pop('o', CAZARE), { maxWidth: 270, minWidth: 230, autoPanPadding: [14, 14] }).addTo(grup);
  if (!incadrat && cadru.length) { incadrat = true; H.invalidateSize(); H.fitBounds(L.latLngBounds(cadru), { paddingTopLeft: [30, 80], paddingBottomRight: [62, 76] }); }
}
export const recentreaza = () => deseneaza(true);
export function arataEu(ll, prec) { if (!H) return; if (eu) eu.remove(); eu = L.layerGroup([L.circle(ll, { radius: prec, color: '#2b6fb3', weight: 1, fillOpacity: .12 }), L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#2b6fb3', fillOpacity: 1 })]).addTo(H); H.setView(ll, 14); }
export const redim = () => H && setTimeout(() => H.invalidateSize(), 80);
