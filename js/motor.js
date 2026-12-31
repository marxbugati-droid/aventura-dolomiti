/* Motorul programului: starea excursiei, orele recalculate, lumina, sugestiile. Nu atinge ecranul. */
import { OPRIRI, CAZARE, DESCOPERA, CONFIRMAT, ZI, START, FACTOR } from './data.js';

const CHEIE = 'aventura-v2', FAV = 'aventura-fav';
export let R = null;                       // matricea rutelor (data/rute.json)
export const incarcaRute = async () => { R = await (await fetch('data/rute.json')).json(); };

/* ---------- ora în Italia ---------- */
const fRoma = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23' });
export const roma = (d = new Date()) => { const p = Object.fromEntries(fRoma.formatToParts(d).map(x => [x.type, x.value])); return { zi: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute + p.second / 60 }; };
/* minute de la miezul nopții zilei în care rulează programul; trece de 1440 după miezul nopții */
/* după 30 decembrie, ziua excursiei rămâne ca arhivă și ceasul ei stă pe loc */
export const arhiva = () => roma().zi > ZI && S.zi === ZI;
export const acum = () => { if (arhiva()) return S.cur.la; const r = roma(); const d = (Date.parse(r.zi) - Date.parse(S.zi)) / 864e5; return r.min + d * 1440; };
export const eZiua = () => roma().zi === ZI;
export const fmt = m => { m = Math.round(m); m = ((m % 1440) + 1440) % 1440; return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const la5 = m => Math.ceil(m / 5 - .01) * 5;
export const durata = m => { m = Math.max(0, Math.round(m)); const h = m / 60 | 0, r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min`; };

/* ---------- lumina: apus și răsărit calculate local (merge și fără internet) ---------- */
export function soare(ll, zi = S.zi) {
  const rad = Math.PI / 180, d = (Date.parse(zi + 'T12:00Z') / 864e5) - 10957.5, g = (357.529 + .98560028 * d) * rad, q = 280.459 + .98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.439 * rad, dec = Math.asin(Math.sin(e) * Math.sin(L));
  let ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad / 15, eq = (q / 15 - ra) % 24; if (eq > 12) eq -= 24; if (eq < -12) eq += 24;
  const h = Math.acos((Math.sin(-.833 * rad) - Math.sin(ll[0] * rad) * Math.sin(dec)) / (Math.cos(ll[0] * rad) * Math.cos(dec))) / rad / 15;
  const off = Math.round((new Date(zi + 'T12:00Z').getTime() - Date.parse(zi + 'T' + new Date(zi + 'T12:00Z').toLocaleTimeString('en-GB', { timeZone: 'Europe/Rome' }) + 'Z')) / -36e5);
  const pranz = 12 + off - ll[1] / 15 - eq; return { rasarit: (pranz - h) * 60, apus: (pranz + h) * 60 };
}

/* ---------- starea ---------- */
const nou = () => {
  const azi = roma().zi, zi = azi > ZI ? ZI : azi, s = { zi, st: {}, cur: null, dur: {}, pauze: {}, extra: [], incl: {}, confirmat: null };
  if (azi === ZI) { CONFIRMAT.vizitate.forEach(i => s.st[i] = 'vizitat'); s.cur = { id: CONFIRMAT.id, mod: 'aici', la: CONFIRMAT.la }; s.confirmat = 'familie'; }
  else s.cur = { id: 'home', mod: 'aici', la: START };
  return s;
};
export let S = { zi: ZI };
export function incarca() {
  let s = null; try { s = JSON.parse(localStorage.getItem(CHEIE)); } catch {}
  const azi = roma().zi, veche = s && (Date.parse(azi) - Date.parse(s.zi)) / 864e5;
  S = s && s.cur && s.zi === ZI && azi > ZI ? s : s && s.cur && s.zi <= ZI && (veche === 0 || (veche === 1 && roma().min < 300)) ? s : nou();
}
export const salveaza = () => { try { localStorage.setItem(CHEIE, JSON.stringify(S)); } catch {} };
export const pune = s => { S = s; salveaza(); };
export const copie = () => JSON.parse(JSON.stringify(S));
export const fav = () => { try { return JSON.parse(localStorage.getItem(FAV)) || []; } catch { return []; } };
export const comutaFav = id => { let f = fav(); f = f.includes(id) ? f.filter(x => x !== id) : [...f, id]; try { localStorage.setItem(FAV, JSON.stringify(f)); } catch {} return f.includes(id); };

/* ---------- traseul ---------- */
export const loc = id => id === 'home' ? CAZARE : OPRIRI.find(o => o.id === id) || DESCOPERA.find(o => o.id === id);
export const ordine = (s = S) => { const o = OPRIRI.map(x => x.id); s.extra.forEach(e => { const i = o.indexOf(e.dupa); o.splice(e.dupa === 'home' ? 0 : i + 1, 0, e.id); }); return o; };
const K = id => id === 'forst' ? 'brunico' : id;
export const km = (a, b) => { a = R.ids.indexOf(K(a)); b = R.ids.indexOf(K(b)); return a < 0 || b < 0 ? null : R.km[a][b]; };
export const cond = (a, b) => { const x = R.ids.indexOf(K(a)), y = R.ids.indexOf(K(b)); return x < 0 || y < 0 ? null : K(a) === K(b) ? (a === b ? 0 : 3) : Math.max(1, Math.round(R.min[x][y] * FACTOR)); };
export const durLa = (id, s = S) => s.dur[id] ?? loc(id).dur;
const inProgram = (id, s) => !(loc(id).opt && !s.incl[id]);
/* ce urmează după poziția curentă */
export function ramase(s = S) {
  const o = ordine(s), i = o.indexOf(s.cur.id);
  return o.slice(s.cur.id === 'home' ? 0 : i + 1).filter(id => inProgram(id, s) && !s.st[id]);
}
export function program(s = S, t = acum()) {
  const lst = ramase(s), it = []; let a = s.cur.id, gata, plecare;
  if (s.gata) return { it: [], acasa: null, km: 0, plecare: null };
  if (s.cur.mod === 'aici') { plecare = Math.max(t, s.cur.la + (a === 'home' ? 0 : durLa(a, s)) + (s.pauze[a] || 0)); gata = plecare; }
  else gata = s.cur.la;                    // pe drum: a plecat la ora asta
  let prim = true, tot = 0;
  for (const id of [...lst, 'home']) {
    const c = cond(a, id), k = km(a, id); let sos = gata + c;
    if (prim && s.cur.mod === 'drum') sos = Math.max(t, sos);
    prim = false; tot += k;
    const st = id === 'home' ? 0 : durLa(id, s), pz = s.pauze[id] || 0, L = loc(id);
    const x = { id, din: a, cond: c, km: k, sos, stai: st, pauza: pz, pleaca: sos + st + pz };
    if (id !== 'home') { const ap = soare(L.ll, s.zi).apus; x.intuneric = !!L.lum && sos > ap + 10; x.amurg = !!L.lum && !x.intuneric && x.pleaca > ap; if (L.buc) x.buc = sos + 5 < L.buc[0] ? 'devreme' : sos > L.buc[1] - 15 ? 'tarziu' : 'ok'; if (L.inch) x.inchis = sos > L.inch - 10; }
    it.push(x); a = id; gata = x.pleaca;
  }
  return { it: it.slice(0, -1), acasa: it.at(-1), km: tot, plecare };
}
/* traseul complet al zilei, cu tot ce a fost deja */
export function total(s = S) {
  const p = program(s), o = ordine(s), i = o.indexOf(s.cur.id); let a = 'home', facut = 0;
  o.slice(0, i + 1).forEach(id => { if (s.st[id] === 'vizitat' || id === s.cur.id) { facut += km(a, id); a = id; } });
  const act = o.filter(id => inProgram(id, s) && s.st[id] !== 'sarit' && s.st[id] !== 'trecut'), viz = act.filter(id => s.st[id] === 'vizitat').length;
  return { p, facut, total: facut + p.km, act: act.length, viz, proc: Math.round(100 * viz / Math.max(1, act.length)) };
}

/* ---------- acțiuni ---------- */
const termina = (s, id, t) => { if (id !== 'home') s.st[id] = 'vizitat'; s.cur = { id, mod: 'drum', la: t }; };
export function ajuns(id, t = acum()) {
  const s = copie(), o = ordine(s);
  if (id === 'home') { if (s.cur.id !== 'home') s.st[s.cur.id] = 'vizitat'; s.cur = { id: 'home', mod: 'aici', la: t }; s.gata = t; }
  else {
    if (s.cur.id !== 'home' && s.cur.id !== id) s.st[s.cur.id] = s.st[s.cur.id] || 'vizitat';
    const i = o.indexOf(id); o.slice(0, i).forEach(x => { if (!s.st[x] && inProgram(x, s)) s.st[x] = 'trecut'; });   // fără confirmare, nu devin „vizitate”
    if (loc(id).opt) s.incl[id] = true; delete s.st[id]; delete s.gata; s.cur = { id, mod: 'aici', la: t };
  }
  s.confirmat = 'manual'; pune(s);
}
export function vizitat(id, t = acum()) { const s = copie(); if (id === s.cur.id && s.cur.mod === 'aici' || ramase(s)[0] === id) termina(s, id, t); else s.st[id] = 'vizitat'; if (loc(id).opt) s.incl[id] = true; s.confirmat = 'manual'; pune(s); }
export function pleaca(t = acum()) { const s = copie(); termina(s, s.cur.id, t); s.confirmat = 'manual'; pune(s); }
export function sari(id) { const s = copie(); if (s.cur.id === id) { s.st[id] = 'sarit'; s.cur = { id, mod: 'drum', la: acum() }; } else s.st[id] = 'sarit'; pune(s); }
export function repune(id) { const s = copie(); delete s.st[id]; if (loc(id).opt) s.incl[id] = true; const o = ordine(s); if (o.indexOf(id) <= o.indexOf(s.cur.id) && s.cur.id !== 'home') { const j = o.filter(x => s.st[x] === 'vizitat' && o.indexOf(x) < o.indexOf(id)).at(-1) || 'home'; s.cur = { id: j, mod: 'drum', la: acum() }; } pune(s); }
export function include(id, da) { const s = copie(); s.incl[id] = da; pune(s); }
export function schimbaDur(id, d) { const s = copie(); s.dur[id] = Math.max(0, Math.min(240, durLa(id, s) + d)); pune(s); }
export function pauza(id, m) { const s = copie(); s.pauze[id] = m ? (s.pauze[id] || 0) + m : 0; pune(s); }
export function initial() { const s = copie(); s.dur = {}; s.pauze = {}; s.extra = s.extra.filter(e => s.st[e.id] === 'vizitat' || s.cur.id === e.id); Object.keys(s.incl).forEach(k => { if (!s.st[k] && s.cur.id !== k) delete s.incl[k]; }); const o = ordine(s), i = o.indexOf(s.cur.id); Object.keys(s.st).forEach(k => { if (s.st[k] === 'sarit' && o.indexOf(k) > i) delete s.st[k]; }); pune(s); }
export function deLaZero() { S = nou(); salveaza(); }

/* cel mai scurt ocol pentru un loc nou, printre opririle rămase */
export function ocol(id, s = S) {
  if (R.ids.indexOf(id) < 0) return null;
  const l = [s.cur.id, ...ramase(s), 'home']; let b = null;
  for (let i = 0; i < l.length - 1; i++) { const k = km(l[i], id) + km(id, l[i + 1]) - km(l[i], l[i + 1]), m = cond(l[i], id) + cond(id, l[i + 1]) - cond(l[i], l[i + 1]); if (!b || m < b.min) b = { dupa: l[i], km: Math.max(0, k), min: Math.max(0, m) }; }
  return b;
}
export function adauga(id) { const s = copie(), o = ocol(id, s); s.extra = s.extra.filter(e => e.id !== id); s.extra.push({ id, dupa: o.dupa }); delete s.st[id]; pune(s); return o; }
export function scoate(id) { const s = copie(); s.extra = s.extra.filter(e => e.id !== id); s.extra.forEach(e => { if (e.dupa === id) e.dupa = s.cur.id; }); delete s.st[id]; pune(s); }

/* ce merită sărit ca să ajungă lumina la restul */
export function sugestie(s = S) {
  const p = program(s), rau = p.it.filter(x => x.intuneric); if (!rau.length) return null;
  const nota = q => q.it.filter(x => loc(x.id).lum && !x.intuneric).length * 1000 - q.acasa.sos / 10, baza = nota(p); let b = null;
  for (const x of p.it.filter(x => loc(x.id).lum)) { const c = JSON.parse(JSON.stringify(s)); c.st[x.id] = 'sarit'; const q = program(c); if (!b || nota(q) > b.nota) b = { id: x.id, nota: nota(q), q }; }
  const castig = p.acasa.sos - b.q.acasa.sos, salvat = b.q.it.filter(x => loc(x.id).lum && !x.intuneric).map(x => x.id).filter(id => rau.some(r => r.id === id));
  const tinta = rau[0], sau = p.it.filter(x => loc(x.id).lum && !x.intuneric && x.id !== s.cur.id).map(x => x.id).reverse().find(id => { const c = JSON.parse(JSON.stringify(s)); c.st[id] = 'sarit'; const y = program(c).it.find(z => z.id === tinta.id); return y && !y.intuneric; });
  return { sau: rau.length === 1 && !salvat.length ? sau : null, sari: salvat.length ? b.id : rau.at(-1).id, castig: salvat.length ? castig : p.acasa.sos - (() => { const c = JSON.parse(JSON.stringify(s)); c.st[rau.at(-1).id] = 'sarit'; return program(c).acasa.sos; })(), salvat, rau: rau.map(x => x.id) };
}

/* ---------- GPS, calculat numai pe telefon ---------- */
export const dist = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
export function decodeaza(s) { const o = []; let i = 0, a = 0, b = 0; while (i < s.length) for (const k of [0, 1]) { let r = 0, h = 0, c; do { c = s.charCodeAt(i++) - 63; r |= (c & 31) << h; h += 5; } while (c >= 32); r = r & 1 ? ~(r >> 1) : r >> 1; if (k) { b += r; o.push([a / 1e5, b / 1e5]); } else a += r; } return o; }
export const geo = (a, b) => { a = K(a); b = K(b); if (a === b) return []; return R.geo[a + '>' + b] ? decodeaza(R.geo[a + '>' + b]) : null; };
export function langa(ll) { return [...OPRIRI, CAZARE, ...S.extra.map(e => loc(e.id))].map(o => ({ id: o.id, d: dist(ll, o.ll) })).filter(x => x.id !== 'forst').sort((a, b) => a.d - b.d)[0]; }
/* km rămași de-a lungul drumului, din poziția GPS */
export function peDrum(ll, a, b) { const g = geo(a, b); if (!g || !g.length) return null; let m = 1e9, j = 0; g.forEach((p, i) => { const d = dist(ll, p); if (d < m) { m = d; j = i; } }); if (m > 1.5) return null; let k = 0; for (let i = j; i < g.length - 1; i++) k += dist(g[i], g[i + 1]); return k; }
