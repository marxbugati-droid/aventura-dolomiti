/* Vremea, de la Open-Meteo (gratuit, fără cheie). Se trimit doar coordonatele opririlor, nu ale telefonului. */
import { OPRIRI, CAZARE } from './data.js';
import { roma } from './motor.js';
const CH = 'aventura-meteo';
export let M = null;
try { M = JSON.parse(localStorage.getItem(CH)); if (M && Date.now() - M.la > 36e5 * 18) M = null; } catch {}
const L = [...OPRIRI.filter(o => o.id !== 'forst'), CAZARE];
const COD = c => c === 0 ? ['Senin','senin'] : c <= 2 ? ['Parțial noros','nori'] : c === 3 ? ['Înnorat','nor'] : c <= 48 ? ['Ceață','ceata'] : c <= 67 ? ['Ploaie','ploua'] : c <= 77 ? ['Ninsoare','ninge'] : c <= 82 ? ['Averse de ploaie','ploua'] : c <= 86 ? ['Averse de ninsoare','ninge'] : ['Furtună','ploua'];
export const cod = COD;
export async function incarcaMeteo(forta) {
  if (!forta && M && Date.now() - M.la < 15 * 6e4) return M;
  const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + L.map(o => o.ll[0].toFixed(4)) + '&longitude=' + L.map(o => o.ll[1].toFixed(4)) + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,snowfall&hourly=temperature_2m,precipitation_probability,snowfall,visibility,weather_code&daily=sunrise,sunset&timezone=Europe%2FRome&forecast_days=2';
  const r = await fetch(u, { signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw new Error(r.status);
  const j = await r.json(), l = {}; j.forEach((x, i) => l[L[i].id] = { c: x.current, h: x.hourly, d: x.daily });
  M = { la: Date.now(), l }; try { localStorage.setItem(CH, JSON.stringify(M)); } catch {} return M;
}
export function la(id) {
  const x = M?.l[id === 'forst' ? 'brunico' : id]; if (!x) return null;
  const r = roma(), k = x.h.time.findIndex(t => t.startsWith(r.zi + 'T' + String(r.min / 60 | 0).padStart(2, '0'))), i = k < 0 ? 0 : k;
  return { t: Math.round(x.c.temperature_2m), simt: Math.round(x.c.apparent_temperature), vant: Math.round(x.c.wind_speed_10m), cod: COD(x.c.weather_code), prob: x.h.precipitation_probability[i], nins: x.c.snowfall, viz: x.h.visibility?.[i], ras: x.d.sunrise[0].slice(11), apus: x.d.sunset[0].slice(11),
    ore: Array.from({ length: 8 }, (_, n) => i + n).filter(n => x.h.time[n]).map(n => ({ o: x.h.time[n].slice(11, 13), t: Math.round(x.h.temperature_2m[n]), p: x.h.precipitation_probability[n], z: x.h.snowfall[n], c: COD(x.h.weather_code[n]) })) };
}
export const actualizat = () => M ? new Date(M.la).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' }) : null;
