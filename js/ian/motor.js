/* Motorul zilei de 1 ianuarie: planuri A și B cu progres separat, ore recalculate, avertizări. */
import { ZI, PLEC, PLANURI, CABANE, ACASA, FOTO, FOTOB } from './date.js';
import { roma, soare, dist, decodeaza } from '../motor.js';
export { fmt, la5, durata, roma, dist, decodeaza } from '../motor.js';
const CH = 'aventura-ian-v3';
export let R = null; export const incarcaRute = async () => { R = R || await (await fetch('data/ian.json')).json(); };
const gol = () => ({ plec: PLEC, st: {}, dur: {}, pauze: {}, incl: {}, cabana: 'huber', cur: { id: 'home', mod: 'aici', la: null }, gata: null });
export let S = { plan: 'A', A: gol(), B: gol(), fav: [], bagaj: { A: [], B: [] }, buget: { A: {}, B: {} } };
export function incarca() { let s; try { s = JSON.parse(localStorage.getItem(CH)); } catch {} if (s?.A && s?.B) { S = { ...S, ...s }; ['A', 'B'].forEach(k => { if (S[k].cur.id !== 'home' && !PLANURI[k].pas.some(x => x.id === S[k].cur.id)) S[k].cur = { id: 'targ', mod: 'drum', la: S[k].cur.la }; }); } else { try { const v = JSON.parse(localStorage.getItem('aventura-ian')); if (v?.plec) S.A.plec = v.plec; } catch {} } }
export const salveaza = () => { try { localStorage.setItem(CH, JSON.stringify(S)); } catch {} };
export const copie = () => JSON.parse(JSON.stringify(S));
export const pune = s => { S = s; salveaza(); };
export const P = (s = S) => s[s.plan];
export const plan = (s = S) => PLANURI[s.plan];
export const inZi = () => roma().zi === ZI, dupa = () => roma().zi > ZI, inainte = () => roma().zi < ZI;
export const acum = () => inZi() ? roma().min : dupa() ? (P().gata ?? Math.max(1439, P().cur.la || 0)) : P().plec;
export const apus = () => soare([46.5424, 11.6169], ZI).apus, rasarit = () => soare([46.5424, 11.6169], ZI).rasarit;

export const cabana = (s = S) => CABANE.find(c => c.id === P(s).cabana) || CABANE[0];
export const pas = (id, s = S) => { if (id === 'home') return ACASA; const p = PLANURI.A.pas.find(x => x.id === id) || PLANURI.B.pas.find(x => x.id === id); if (p?.masa) { const c = cabana(s); return { ...p, n: 'Prânz la ' + c.n, nod: c.nod || c.id, ll: c.ll, pid: c.pid, tel: c.tel, web: c.web, buc: c.buc, d: c.sp + '. ' + c.nota + '.', sig: c.sig, cabana: c }; } return p; };
export const durLa = (id, s = S) => P(s).dur[id] ?? pas(id, s).dur;
/* ora limită de plecare ca să prindeți începutul la 18:45 */
export const celTarziu = (s = S) => { const x = program(s).it.find(y => y.L.fix); return x ? 1125 - x.d.min : null; };
const activ = (x, s) => !(x.opt && !P(s).incl[x.id]);
export const toti = (s = S) => plan(s).pas.map(x => x.id);
export function ramase(s = S) { const p = P(s), o = toti(s), i = o.indexOf(p.cur.id); return o.slice(p.cur.id === 'home' ? 0 : i + 1).filter(id => activ(pas(id, s), s) && !p.st[id]); }

/* drumul dintre două puncte: rute auto și poteci calculate dinainte, telecabina după orarul oficial */
const SUS = ['sus', 'pan', 'laurin', 'huber', 'alpina'];
export function drum(a, b) {
  const x = a.nod, y = b.nod, o = [];
  const jos = (p, q) => { if (p === q) return; const r = R.jos[p + '>' + q]; o.push({ tip: 'jos', km: r.km, min: r.min, g: r.g }); };
  const auto = k => { const r = R.auto[k]; o.push({ tip: 'auto', km: r.km, min: r.min, g: r.g }); };
  const cab = sens => o.push({ tip: 'cab', km: 4.4, min: 15, g: R.cab, sens });
  const scurt = (p, q) => { const k = dist(p.ll, q.ll) * 1.3; o.push({ tip: 'jos', km: k, min: Math.max(2, Math.round(k / 4 * 60)), aprox: 1 }); };
  const ox = SUS.includes(x), oy = SUS.includes(y);
  const mers = (km, min) => o.push({ tip: 'jos', km, min, aprox: 1 });
  if (y === 'ober') { if (x === 'home') auto('home>ober'); else if (ox) { jos(x, 'sus'); cab(0); mers(.2, 5); auto('parc>ober'); } else if (x === 'jos' || x === 'parc') { if (x === 'jos') mers(.2, 3); auto('parc>ober'); } else if (x === 'walther' || x === 'centru') { mers(.4, 6); auto('walther>ober'); } else { if (x !== 'garaj') scurt(a, { ll: PLANURI.B.pas[0].ll }); auto('garaj>ober'); } }
  else if (x === 'ober') auto('ober>home');
  else if (ox && oy) jos(x, y);
  else if (oy) { if (x === 'home') { auto('home>parc'); o.push({ tip: 'jos', km: .2, min: 3, aprox: 1 }); } else if (x === 'parc') o.push({ tip: 'jos', km: .2, min: 3, aprox: 1 }); cab(1); jos('sus', y); }
  else if (ox) { jos(x, 'sus'); cab(0); if (y !== 'jos') { o.push({ tip: 'jos', km: .2, min: 5, aprox: 1 }); if (y === 'home') auto('parc>home'); else { auto('parc>walther'); o.push({ tip: 'jos', km: .4, min: 5, aprox: 1 }); } } }
  else if (x === 'home') { if (y === 'parc') auto('home>parc'); else if (y === 'jos') { auto('home>parc'); o.push({ tip: 'jos', km: .2, min: 3, aprox: 1 }); } else if (y === 'walther' || y === 'centru') { auto('walther>home'); } else { auto('home>garaj'); if (y !== 'garaj') scurt({ ll: PLANURI.B.pas[0].ll }, b); } }
  else if (x === 'parc' && y === 'jos') o.push({ tip: 'jos', km: .2, min: 3, aprox: 1 });
  else if ((x === 'jos' || x === 'parc') && (y === 'walther' || y === 'centru')) { if (x === 'jos') o.push({ tip: 'jos', km: .2, min: 3, aprox: 1 }); auto('parc>walther'); o.push({ tip: 'jos', km: .4, min: 6, aprox: 1 }); }
  else if ((x === 'jos' || x === 'parc') && y === 'home') { if (x === 'jos') o.push({ tip: 'jos', km: .2, min: 3, aprox: 1 }); auto('parc>home'); }
  else if (x === 'walther' && y === 'centru') o.push({ tip: 'jos', km: .5, min: 6, aprox: 1 });
  else if ((x === 'walther' || x === 'centru') && y === 'home') { o.push({ tip: 'jos', km: .5, min: 6, aprox: 1 }); auto('walther>home'); }
  else if (y === 'home') { if (x !== 'garaj') scurt(a, { ll: PLANURI.B.pas[0].ll }); auto('garaj>home'); }
  else scurt(a, b);
  return { et: o, min: o.reduce((s, e) => s + e.min, 0), km: o.reduce((s, e) => s + e.km, 0), tip: o.find(e => e.tip === 'auto')?.tip || o.find(e => e.tip === 'cab')?.tip || 'jos' };
}
export function program(s = S, t = acum()) {
  const p = P(s), it = []; if (p.gata != null) return { it, acasa: null, km: 0, av: [], plecare: null };
  let a = pas(p.cur.id, s), gata; const c = p.cur;
  if (c.id === 'home') gata = c.mod === 'drum' ? c.la : inZi() ? Math.max(p.plec, t) : p.plec;
  else gata = c.mod === 'aici' ? (pas(c.id, s).fix ? Math.max(t, pas(c.id, s).pana) : Math.max(t, c.la + durLa(c.id, s) + (p.pauze[c.id] || 0))) : c.la;
  const plecare = gata; let prim = true, km = 0;
  for (const id of [...ramase(s), 'home']) {
    const L = pas(id, s), d = drum(a, L); let sos = gata + d.min; if (prim && c.mod === 'drum') sos = Math.max(t, sos); prim = false;
    const st = id === 'home' ? 0 : L.fix ? Math.max(0, L.pana - Math.max(sos, L.dela)) : durLa(id, s), pz = p.pauze[id] || 0; let astept = 0; if (L.dela && sos < L.dela) astept = L.dela - sos;
    const cb = d.et.findIndex(e => e.tip === 'cab'), laCab = cb < 0 ? null : gata + d.et.slice(0, cb).reduce((x, e) => x + e.min, 0);
    it.push({ id, L, d, sos, stai: st, pauza: pz, astept, pleaca: sos + astept + st + pz, laCab, sens: cb < 0 ? null : d.et[cb].sens }); km += d.km; gata = it.at(-1).pleaca; a = L;
  }
  const r = { it: it.slice(0, -1), acasa: it.at(-1), km, plecare }; r.av = avertizari(r, s); return r;
}
/* grav = imposibil sau riscant; altfel doar atenționare */
function avertizari(r, s) {
  const av = [], ap = apus(), F = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
  for (const x of [...r.it, r.acasa]) {
    if (x.laCab != null) { if (x.laCab > 1075) av.push({ id: x.id, grav: 1, t: x.sens ? 'Telecabina e închisă la ora asta' : 'Pierdeți ultima telecabină', d: `Ajungeți la telecabină la ${F(x.laCab)}, iar ea se oprește la 18:00.` }); else if (!x.sens && x.laCab > 1035) av.push({ id: x.id, t: 'Prea aproape de ultima telecabină', d: `Coborârea iese la ${F(x.laCab)}. Lăsați cel puțin 45 de minute rezervă.` }); else if (x.sens && x.laCab > 930) av.push({ id: x.id, t: 'Urcați târziu', d: 'Rămâne puțină lumină sus. Gândiți-vă la Planul B.' }); }
    if (x.L.lum && x.sos > ap - 5) av.push({ id: x.id, grav: x.L.nod !== 'sus' ? 1 : 0, t: `${x.L.n}: după apus`, d: `Soarele apune la ${F(ap)}, ajungeți la ${F(x.sos)}.` });
    else if (x.L.nod === 'pan' && x.pleaca > ap - 45) av.push({ id: x.id, t: 'Întoarcerea de la Panorama prinde întunericul', d: 'Drumul înapoi ține circa 40 de minute.' });
    if (x.L.buc?.length) { if (x.sos > x.L.buc[1] - 20) av.push({ id: x.id, grav: 1, t: `${x.L.n.replace('Prânz la ', '')}: bucătăria e închisă`, d: `Servește până la ${F(x.L.buc[1])}, ajungeți la ${F(x.sos)}.` }); else if (x.sos < x.L.buc[0] - 5) av.push({ id: x.id, t: `${x.L.n.replace('Prânz la ', '')}: bucătăria deschide la ${F(x.L.buc[0])}`, d: 'Mai plimbați-vă puțin înainte.' }); }
    if (x.L.inch && x.sos > x.L.inch - 15) av.push({ id: x.id, grav: x.id === 'terme' || x.id === 'cafea' ? 1 : 0, t: `${x.L.n}: ajungeți prea târziu`, d: `Se închide la ${F(x.L.inch)}, ajungeți la ${F(x.sos)}.` });
    if (x.L.fix && x.sos > 1155) av.push({ id: x.id, grav: 1, t: 'Pierdeți din săniuș', d: `Ajungeți la Obereggen la ${F(x.sos)}, iar pista se închide la 22:00.` });
    if (x.astept > 10 && !x.L.fix) av.push({ id: x.id, t: `${x.L.n}: deschide la ${F(x.L.dela)}`, d: `Ajungeți cu ${Math.round(x.astept)} minute mai devreme.` });
  }
  return av;
}
/* ce merită sărit ca să dispară problemele grave */
export function sugestie(s = S) {
  const r = program(s), g = r.av.filter(a => a.grav); if (!g.length) return null; let b = null;
  for (const x of r.it.filter(x => x.L.skip)) { const c = JSON.parse(JSON.stringify(s)); P(c).st[x.id] = 'sarit'; const q = program(c), n = q.av.filter(a => a.grav).length; if (n < g.length && (!b || n < b.n || n === b.n && q.acasa.sos > b.q.acasa.sos)) b = { id: x.id, n, q }; }
  return { probleme: g, sari: b?.id, ramane: b?.n, planB: s.plan === 'A' && (!b || b.n > 0) && ['home'].includes(P(s).cur.id) };
}
export function total(s = S) {
  const p = P(s), r = program(s), act = toti(s).filter(id => activ(pas(id, s), s) && !['sarit', 'trecut'].includes(p.st[id])), viz = act.filter(id => p.st[id] === 'vizitat');
  let a = ACASA, km = 0; toti(s).filter(id => p.st[id] === 'vizitat' || id === p.cur.id).forEach(id => { const L = pas(id, s), d = drum(a, L); km += d.km; a = L; }); if (p.gata != null && a !== ACASA) km += drum(a, ACASA).km;
  return { r, act: act.length, viz: viz.length, vizitate: viz, facut: km, total: km + r.km, proc: Math.round(100 * viz.length / Math.max(1, act.length)) };
}
/* ---------- acțiuni ---------- */
const cu = f => (...a) => { const s = copie(); f(P(s), s, ...a); pune(s); };
export const setPlec = cu((p, s, d) => { p.plec = Math.max(480, Math.min(900, p.plec + d)); });
export const porneste = cu((p, s) => { p.cur = { id: 'home', mod: 'drum', la: acum() }; });
export const ajuns = cu((p, s, id) => { if (p.cur.id !== 'home' && p.cur.id !== id && !p.st[p.cur.id]) p.st[p.cur.id] = 'vizitat'; const o = toti(s); o.slice(0, o.indexOf(id)).forEach(x => { if (!p.st[x] && activ(pas(x, s), s)) p.st[x] = 'trecut'; }); if (pas(id, s).opt) p.incl[id] = true; delete p.st[id]; p.gata = null; p.cur = { id, mod: 'aici', la: acum() }; });
export const vizitat = cu((p, s, id) => { p.st[id] = 'vizitat'; if (pas(id, s).opt) p.incl[id] = true; const o = toti(s); if (id === p.cur.id || p.cur.id === 'home' || o.indexOf(id) > o.indexOf(p.cur.id)) p.cur = { id, mod: 'drum', la: acum() }; });
export const sari = cu((p, s, id) => { p.st[id] = 'sarit'; if (p.cur.id === id) p.cur = { id, mod: 'drum', la: acum() }; });
export const repune = cu((p, s, id) => { delete p.st[id]; if (pas(id, s).opt) p.incl[id] = true; const o = toti(s); if (p.cur.id !== 'home' && o.indexOf(id) <= o.indexOf(p.cur.id)) { const j = o.slice(0, o.indexOf(id)).filter(x => p.st[x] === 'vizitat').at(-1); p.cur = j ? { id: j, mod: 'drum', la: acum() } : { id: 'home', mod: 'aici', la: null }; } });
export const include = cu((p, s, id, da) => { p.incl[id] = da; delete p.st[id]; });
export const schimbaDur = cu((p, s, id, d) => { p.dur[id] = Math.max(0, Math.min(300, durLa(id, s) + d)); });
export const pauza = cu((p, s, id, m) => { p.pauze[id] = m ? (p.pauze[id] || 0) + m : 0; });
export const alegeCabana = cu((p, s, id) => { p.cabana = id; });
export const initial = cu(p => { p.dur = {}; p.pauze = {}; p.cabana = 'huber'; p.plec = PLEC; Object.keys(p.st).forEach(k => { if (p.st[k] === 'sarit') delete p.st[k]; }); Object.keys(p.incl).forEach(k => { if (p.st[k] !== 'vizitat' && p.cur.id !== k) delete p.incl[k]; }); });
export const zero = cu((p, s) => { s[s.plan] = gol(); });
export const termina = cu((p, s) => { if (p.cur.id !== 'home' && !p.st[p.cur.id]) p.st[p.cur.id] = 'vizitat'; p.gata = inZi() ? acum() : dupa() ? (p.cur.la || 1200) : acum(); });
export const redeschide = cu(p => { p.gata = null; });
export const alegePlan = k => { const s = copie(); s.plan = k; pune(s); };
export const comutaFav = id => { const s = copie(); s.fav = s.fav.includes(id) ? s.fav.filter(x => x !== id) : [...s.fav, id]; pune(s); return s.fav.includes(id); };
export const locuri = () => [...PLANURI.A.pas.filter(x => !x.masa), ...PLANURI.B.pas, ...CABANE, ...FOTO, ...FOTOB];
