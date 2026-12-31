/* Vremea pentru 1 ianuarie, pe 5 locuri și la altitudinea lor. Întâi Open-Meteo, apoi MET Norway dacă prima nu răspunde. Fără chei. */
import { METEO, ZI } from './date.js';
import { roma } from './motor.js';
import { cod } from '../meteo.js';
const CH = 'aventura-ian-meteo'; export let M = null, eroare = false;
try { M = JSON.parse(localStorage.getItem(CH)); } catch {}
const SIMB = [['thunder', 95], ['heavysnow', 75], ['lightsnow', 71], ['snow', 73], ['sleet', 67], ['heavyrain', 65], ['lightrain', 61], ['rain', 63], ['fog', 45], ['partlycloudy', 2], ['cloudy', 3], ['fair', 1], ['clearsky', 0]];
async function rezerva() {
  const l = {}; await Promise.all(METEO.map(async ([k, , la, lo, alt]) => {
    const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${la.toFixed(4)}&lon=${lo.toFixed(4)}&altitude=${alt}`, { signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw 0;
    const V = ['temperature_2m', 'apparent_temperature', 'precipitation_probability', 'snowfall', 'cloud_cover', 'visibility', 'weather_code', 'wind_speed_10m'], h = l[k] = Object.fromEntries(V.map(v => [v, Array(24).fill(null)]));
    (await r.json()).properties.timeseries.forEach(t => { const R = roma(new Date(t.time)), i = Math.floor(R.min / 60), d = t.data.instant.details, n = t.data.next_1_hours || t.data.next_6_hours; if (R.zi !== ZI || !n) return; const mm = n.details.precipitation_amount || 0;
      [d.air_temperature, d.apparent_air_temperature ?? d.air_temperature, null, d.air_temperature <= 1 ? mm * .7 : 0, d.cloud_area_fraction, null, SIMB.find(x => n.summary.symbol_code.includes(x[0]))?.[1] ?? 3, d.wind_speed * 3.6].forEach((x, q) => h[V[q]][i] = x); });
    if (h.temperature_2m.every(x => x == null)) throw 0; }));
  return l;
}
export async function incarca(forta) {
  if (!forta && M && Date.now() - M.la < 15 * 6e4) return;
  try {
    const V = 'temperature_2m,apparent_temperature,precipitation_probability,snowfall,cloud_cover,visibility,weather_code,wind_speed_10m', c = i => METEO.map(x => x[i]).join(',');
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c(2)}&longitude=${c(3)}&elevation=${c(4)}&hourly=${V}&daily=sunrise,sunset&timezone=Europe%2FRome&start_date=${ZI}&end_date=${ZI}`, { signal: AbortSignal.timeout?.(12000) });
    if (!r.ok) throw 0; const j = await r.json(), l = {}; METEO.forEach((m, i) => l[m[0]] = j[i].hourly); M = { la: Date.now(), l, s: 'Open-Meteo' }; eroare = false;
  } catch { try { M = { la: Date.now(), l: await rezerva(), s: 'MET Norway' }; eroare = false; } catch { eroare = true; return; } }
  try { localStorage.setItem(CH, JSON.stringify(M)); } catch {}
}
export const ora = (id, h) => { const x = M?.l[id]; if (!x) return null; h = Math.max(0, Math.min(23, Math.floor(h))); if (x.temperature_2m[h] == null) return null; return { h, t: Math.round(x.temperature_2m[h]), s: Math.round(x.apparent_temperature[h]), p: x.precipitation_probability[h] ?? null, z: x.snowfall[h] || 0, nori: Math.round(x.cloud_cover[h]), viz: x.visibility?.[h], v: Math.round(x.wind_speed_10m[h]), c: cod(x.weather_code[h]) }; };
export const la = id => ora(id, roma().zi === ZI ? roma().min / 60 : 13);
export const ore = (id, a = 9, b = 20) => M?.l[id] ? Array.from({ length: b - a + 1 }, (_, i) => ora(id, a + i)).filter(Boolean) : null;
export const cand = () => M ? new Date(M.la).toLocaleString('ro-RO', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }) : null;
export function haine(id) { const o = ore(id, 11, 17); if (!o?.length) return null; const m = Math.min(...o.map(x => x.s)), v = Math.max(...o.map(x => x.v)), z = o.reduce((a, x) => a + x.z, 0); return [m <= -10 ? 'Trei straturi, geacă groasă, căciulă și mănuși. Acoperiți fața la vânt.' : m <= 0 ? 'Două straturi calde, geacă, căciulă și mănuși.' : 'Geacă și un pulover, căciulă pentru seară.', v > 25 ? 'Vânt tare: geacă antivânt.' : '', z > .5 ? 'Ninge: bocanci impermeabili și pantaloni care nu se udă.' : ''].filter(Boolean).join(' '); }
