/* Vremea pentru 1 ianuarie, pe 5 locuri și la altitudinea lor (Open-Meteo, fără cheie). */
import { METEO, ZI } from './date.js';
import { roma } from './motor.js';
import { cod } from '../meteo.js';
const CH = 'aventura-ian-meteo'; export let M = null, eroare = false;
try { M = JSON.parse(localStorage.getItem(CH)); } catch {}
export async function incarca(forta) {
  if (!forta && M && Date.now() - M.la < 15 * 6e4) return;
  try {
    const V = 'temperature_2m,apparent_temperature,precipitation_probability,snowfall,cloud_cover,visibility,weather_code,wind_speed_10m', c = i => METEO.map(x => x[i]).join(',');
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c(2)}&longitude=${c(3)}&elevation=${c(4)}&hourly=${V}&daily=sunrise,sunset&timezone=Europe%2FRome&start_date=${ZI}&end_date=${ZI}`, { signal: AbortSignal.timeout?.(12000) });
    if (!r.ok) throw 0; const j = await r.json(), l = {}; METEO.forEach((m, i) => l[m[0]] = j[i].hourly); M = { la: Date.now(), l }; eroare = false; try { localStorage.setItem(CH, JSON.stringify(M)); } catch {}
  } catch { eroare = true; }
}
export const ora = (id, h) => { const x = M?.l[id]; if (!x) return null; h = Math.max(0, Math.min(23, Math.floor(h))); return { h, t: Math.round(x.temperature_2m[h]), s: Math.round(x.apparent_temperature[h]), p: x.precipitation_probability[h] ?? 0, z: x.snowfall[h] || 0, nori: x.cloud_cover[h], viz: x.visibility?.[h], v: Math.round(x.wind_speed_10m[h]), c: cod(x.weather_code[h]) }; };
export const la = id => ora(id, roma().zi === ZI ? roma().min / 60 : 13);
export const ore = (id, a = 9, b = 20) => M?.l[id] ? Array.from({ length: b - a + 1 }, (_, i) => ora(id, a + i)) : null;
export const cand = () => M ? new Date(M.la).toLocaleString('ro-RO', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }) : null;
export function haine(id) { const o = ore(id, 11, 17); if (!o) return null; const m = Math.min(...o.map(x => x.s)), v = Math.max(...o.map(x => x.v)), z = o.reduce((a, x) => a + x.z, 0); return [m <= -10 ? 'Trei straturi, geacă groasă, căciulă și mănuși. Acoperiți fața la vânt.' : m <= 0 ? 'Două straturi calde, geacă, căciulă și mănuși.' : 'Geacă și un pulover, căciulă pentru seară.', v > 25 ? 'Vânt tare: geacă antivânt.' : '', z > .5 ? 'Ninge: bocanci impermeabili și pantaloni care nu se udă.' : ''].filter(Boolean).join(' '); }
