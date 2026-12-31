/* Interfața. Datele sunt în data.js, calculele în motor.js. */
import { OPRIRI, CAZARE, RESTAURANTE, PREPARATE, DESCOPERA, FILTRE, WEBCAM, OFICIAL } from './data.js';
import * as m from './motor.js';
import * as w from './meteo.js';
import * as h from './harta.js';
import * as z2 from './ziua2.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const E = encodeURIComponent, X = 'target="_blank" rel="noopener"', ic = i => `<svg aria-hidden="true"><use href="icon/semne.svg#${i}"/></svg>`;
const N1 = x => x.toFixed(x < 10 ? 1 : 0).replace('.', ','), esc = s => String(s).replace(/"/g, '&quot;');
const cite = o => { try { return JSON.parse(localStorage.getItem(o)) || {}; } catch { return {}; } }, scrie = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let set = cite('aventura-setari'), credite = {}, filtre = new Set(), poz = null, meteoErr = false;
const buget = Object.assign({ cons: 10, pret: 2.15, taxe: 7.4, parc: 25, mese: 100, intrari: 0, pers: 2 }, cite('aventura-buget'));

/* ---------- linkuri ---------- */
const nG = o => `https://www.google.com/maps/dir/?api=1&destination=${E(o.q || o.ll.join(','))}${o.pid ? `&destination_place_id=${o.pid}` : ''}&travelmode=driving`;
const nA = o => `https://maps.apple.com/?daddr=${o.ll.join(',')}&dirflg=d`, nW = o => `https://waze.com/ul?ll=${o.ll.join('%2C')}&navigate=yes`;
const nav = o => set.nav === 'apple' ? nA(o) : set.nav === 'waze' ? nW(o) : nG(o);
const tel = t => t.replace(/^(\+39)(\d{3,4})(\d+)$/, '$1 $2 $3');
const rNav = r => nG({ q: r.n + ', ' + r.adr, ll: r.ll });
const traseuG = () => { const l = m.ramase().filter(i => i !== 'forst').slice(0, 9); return `https://www.google.com/maps/dir/?api=1&destination=${E(CAZARE.ll.join(','))}${l.length ? '&waypoints=' + E(l.map(i => m.loc(i).ll.join(',')).join('|')) : ''}&travelmode=driving`; };

/* ---------- poze ---------- */
const poza = (k, alt, c = '', leni = true) => `<img class="${c}" src="foto/${k}-1280.webp" srcset="foto/${k}-640.webp 640w, foto/${k}-1280.webp 1280w" sizes="(min-width:900px) 520px, 100vw" alt="${esc(alt)}" ${leni ? 'loading="lazy"' : ''} decoding="async">`;
const credit = k => { const c = credite[k]; if (!c) return ''; const l = c[0] ? `https://commons.wikimedia.org/wiki/File:${E(c[0].replace(/ /g, '_'))}` : 'https://unsplash.com/license'; return `Foto: <a ${X} href="${l}">${c[2]}</a>, ${c[1]}`; };
function galerie(id) {
  const o = m.loc(id), d = $('#galerie');
  d.innerHTML = `<div class="g-sus"><b>${o.n}</b><span id="g-nr">1 / ${o.foto.length}</span><button data-a="inchide" aria-label="Închide">${ic('cruce')}</button></div><div class="g-banda">${o.foto.map((k, i) => `<figure>${poza(k, o.n + ', fotografia ' + (i + 1), '', i > 0)}<figcaption>${o.notaFoto ? o.notaFoto + ' ' : ''}${credit(k)}</figcaption></figure>`).join('')}</div>${o.foto.length > 1 ? `<button class="g-s" data-a="g" data-v="-1" aria-label="Fotografia anterioară">${ic('st')}</button><button class="g-d" data-a="g" data-v="1" aria-label="Fotografia următoare">${ic('dr')}</button>` : ''}`;
  d.showModal(); const b = $('.g-banda', d); b.scrollLeft = 0; b.onscroll = () => $('#g-nr').textContent = `${Math.round(b.scrollLeft / b.clientWidth) + 1} / ${o.foto.length}`;
}

/* ---------- mesaje scurte, cu anulare ---------- */
let tt, inapoi;
function toast(t, undo) { const e = $('#toast'); clearTimeout(tt); inapoi = undo; e.innerHTML = `<span>${t}</span>${undo ? '<button data-a="anuleaza">Anulează</button>' : ''}`; e.className = 'da'; tt = setTimeout(() => e.className = '', undo ? 7000 : 3500); }
const cu = (f, t) => { const v = m.copie(); f(); tot(); toast(t, v); };

/* ---------- ACASĂ ---------- */
const met = id => { const x = w.la(id); return x ? `<span class="met">${ic(x.cod[1])}${x.t}°</span>` : ''; };
function bord() { if (m.arhiva()) return bordNou();
  const s = m.S, t = m.total(), p = t.p, a = m.acum(), cur = m.loc(s.cur.id), urm = p.it[0], azi = m.eZiua();
  const L = urm ? m.loc(urm.id) : CAZARE, x = urm || p.acasa, aici = s.cur.mod === 'aici', ap = m.soare((urm ? L : cur).ll).apus, wx = w.la(aici ? s.cur.id : L.id);
  const vechi = !s.gata && (s.confirmat !== 'manual' || a - s.cur.la > 90) && s.cur.id !== 'home' || (azi && s.cur.id === 'home' && !s.gata);
  let unde = s.gata ? `Ați ajuns la cazare la ${m.fmt(s.gata)}` : aici ? (s.confirmat === 'manual' ? `Sunteți la ${cur.n}, confirmat la ${m.fmt(s.cur.la)}` : s.confirmat === 'familie' ? `Ultima poziție confirmată: ${cur.n}, la ${m.fmt(s.cur.la)}` : 'Plecare de la cazare') : `Pe drum, plecați de la ${cur.n} la ${m.fmt(s.cur.la)}`;
  let km = x ? x.km : 0, kmS = 'pe șosea';
  if (poz && x && !aici) { const k = m.peDrum(poz.ll, x.din, x.id); if (k != null) { km = k; kmS = 'din poziția GPS'; } }
  const sug = s.gata ? null : m.sugestie(), buc = p.it.find(y => y.buc === 'tarziu' || y.buc === 'devreme'), targ = p.it.filter(y => y.inchis);
  $('#incepe').textContent = azi || s.cur.id !== 'home' ? 'Continuă aventura' : 'Începe aventura';
  $('#bord').innerHTML = `
  ${azi ? '' : `<p class="nota">Excursia a fost planificată pentru 30 decembrie 2026. Orele de mai jos sunt un plan pentru ziua de azi, cu plecarea la 9:00.</p>`}
  ${s.gata ? `<article class="acum"><div class="acum-f">${poza('home2', CAZARE.n, '', false)}</div><div class="acum-t"><p class="unde">${unde}</p><h2>Ați ajuns cu bine</h2><p class="eta-m">${t.viz} locuri văzute, ${N1(t.facut)} km</p></div></article>` : `
  <article class="acum">
    <div class="acum-f">${poza(L.foto[0] || 'home1', L.n, '', false)}</div>
    <div class="acum-t">
      <p class="unde">${unde}</p>
      <p class="eticheta">Urmează</p><h2>${L.n}</h2>
      <div class="eta"><div><b>${m.fmt(m.la5(x.sos))}</b><span>sosire estimată</span></div><div><b>${N1(km)} km</b><span>${kmS}</span></div><div><b>${m.durata(kmS === 'pe șosea' ? x.cond : Math.max(1, x.cond * km / Math.max(.1, x.km)))}</b><span>condus, estimat</span></div></div>
      <a class="b aur mare" ${X} href="${nav(L)}">${ic('nav')}Navighează</a>
      <div class="trei"><button class="b" data-a="ajuns" data-id="${x.id}">${ic('steag')}Am ajuns</button>${urm || aici && s.cur.id !== 'home' ? `<button class="b" data-a="vizitat" data-id="${aici && s.cur.id !== 'home' ? s.cur.id : x.id}">${ic('ok')}Vizitat</button>` : ''}${urm ? `<button class="b" data-a="sari" data-id="${x.id}">${ic('sari')}Sari peste<span class="vh"> această oprire</span></button>` : ''}</div>
      ${aici && s.cur.id !== 'home' ? `<p class="mic">Plecare estimată de la ${cur.scurt} la ${m.fmt(m.la5(p.plecare))}. „Vizitat” înseamnă că ați terminat aici și porniți.</p>` : ''}
    </div>
  </article>`}
  ${vechi ? `<section class="intreb"><h3>Unde sunteți acum?</h3><p>Alegeți locul și toate orele se recalculează.</p><div class="chips">${m.ordine().filter(i => i !== 'forst').map(i => `<button data-a="ajuns" data-id="${i}">${m.loc(i).scurt || m.loc(i).n}</button>`).join('')}<button data-a="gps">${ic('gps')}Folosește GPS</button></div></section>` : ''}
  ${sug?.sau ? `<section class="alerta">${ic('soare')}<div><h3>Lumina ajunge doar pentru una</h3><p>Soarele apune la ${m.fmt(ap)}. Alegeți ${m.loc(sug.sau).n} sau ${m.loc(sug.rau[0]).n}, iar cealaltă se sare.</p><div class="doi"><button class="b" data-a="sari" data-id="${sug.rau[0]}">Mergem la ${m.loc(sug.sau).n}</button><button class="b" data-a="sari" data-id="${sug.sau}">Mergem la ${m.loc(sug.rau[0]).n}</button></div></div></section>` : sug ? `<section class="alerta">${ic('soare')}<div><h3>Nu mai e destulă lumină la ${sug.rau.map(i => m.loc(i).n).join(' și ')}</h3><p>${sug.salvat.length ? `Dacă săriți peste ${m.loc(sug.sari).n}, ajungeți pe lumină la ${sug.salvat.map(i => m.loc(i).n).join(' și ')} și câștigați ${m.durata(sug.castig)}.` : `Soarele apune la ${m.fmt(ap)}. Fără ${m.loc(sug.sari).n} câștigați ${m.durata(sug.castig)} pentru ce urmează.`}</p><button class="b" data-a="sari" data-id="${sug.sari}">Sari peste ${m.loc(sug.sari).n}</button></div></section>` : ''}
  ${buc ? alertaMasa(buc) : ''}
  ${targ.length ? `<section class="alerta">${ic('ceas')}<div><h3>Târgul din ${targ.map(y => m.loc(y.id).n).join(' și ')} se închide la 19:00</h3><p>Ajungeți pe la ${m.fmt(m.la5(targ[0].sos))}. Centrul rămâne frumos și după ora asta.</p></div></section>` : ''}
  <section class="cifre">
    <div class="prog"><div><h3>${t.viz} din ${t.act} opriri vizitate</h3><span>${t.proc}%</span></div><div class="bar" role="progressbar" aria-valuenow="${t.proc}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresul excursiei"><i style="width:${t.proc}%"></i></div></div>
    <dl>
      <div><dt>${ic('ceas')}Ora în Italia</dt><dd id="ceas">${m.fmt(Math.floor(a))}</dd></div>
      <div><dt>${ic(wx ? wx.cod[1] : 'termo')}${wx ? wx.cod[0] : 'Vremea'}</dt><dd>${wx ? wx.t + ' °C' : meteoErr ? 'fără date' : '…'}</dd></div>
      <div><dt>${ic('soare')}Apus</dt><dd>${m.fmt(ap)}</dd></div>
      <div><dt>${ic('senin')}Până la apus</dt><dd>${ap - a > 0 ? m.durata(ap - a) : 'a apus'}</dd></div>
      ${p.acasa ? `<div><dt>${ic('pat')}Înapoi la cazare</dt><dd>${m.fmt(m.la5(p.acasa.sos))}</dd></div><div><dt>${ic('masina')}Rămași</dt><dd>${N1(p.km)} km</dd></div>` : ''}
      <div><dt>${ic('traseu')}Distanța totală</dt><dd>${N1(t.total)} km</dd></div>
      <div><dt>${ic('ceas')}Durata totală</dt><dd>${m.durata((s.gata || p.acasa.sos) - 540)}</dd></div>
    </dl>
    <p class="mic">Orele sunt estimate, cu 20% rezervă de iarnă, fără trafic. ${w.actualizat() ? `Vremea: Open-Meteo, actualizată la ${w.actualizat()}.` : meteoErr ? 'Vremea nu s-a putut încărca acum.' : ''}</p>
  </section>
  ${p.it.length > 1 ? `<section class="urm"><h3>Mai departe</h3><ol>${p.it.slice(1, 5).map(y => `<li><a href="#traseu/${y.id}">${poza(m.loc(y.id).foto[0] || 'home1', m.loc(y.id).n)}<span><b>${m.loc(y.id).n}</b><small>${m.durata(y.cond)} cu mașina${y.intuneric ? ', după apus' : ''}</small></span><time>${m.fmt(m.la5(y.sos))}</time></a></li>`).join('')}</ol><a class="leg" href="#traseu">Tot traseul</a></section>` : ''}
  <section class="rapid"><a class="b" ${X} href="${nav(CAZARE)}">${ic('pat')}Înapoi la cazare</a><a class="b" ${X} href="${traseuG()}">${ic('traseu')}Restul traseului în Google Maps</a><a class="b" href="tel:112">${ic('sos')}Urgențe 112</a></section>`;
}
const deschis = (r, t) => r.buc.some(b => t >= b[0] - 5 && t <= b[1] - 15);
function alertaMasa(y) {
  const o = m.loc(y.id), z = y.id === 'rienz' ? 'dobbiaco' : 'brunico', alt = RESTAURANTE.filter(r => r.z === z && r.id !== y.id && deschis(r, y.sos));
  return `<section class="alerta">${ic('furculita')}<div><h3>${o.n}: bucătăria ${y.buc === 'tarziu' ? 'e închisă' : 'încă nu e deschisă'} la ${m.fmt(m.la5(y.sos))}</h3><p>${alt.length ? `Deschise la ora asta: ${alt.map(r => `<a href="tel:${r.tel}">${r.n}</a>`).join(', ')}.` : 'Nu am o variantă apropiată deschisă la ora asta.'} Sunați înainte.</p><a class="b" href="#mai-mult/restaurante">Vezi restaurantele</a></div></section>`;
}

/* ---------- 1 IANUARIE ---------- */
let v2 = null, v2er = false, plec = +(cite('aventura-ian').plec || z2.PLEC), facut = new Set(cite('aventura-ian').facut || []), bagaj = new Set(cite('aventura-ian').bagaj || []);
const tineIan = () => scrie('aventura-ian', { plec, facut: [...facut], bagaj: [...bagaj] });
async function vreme2() {
  try { const l = [z2.SUS, z2.TERME], r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${l.map(x => x.ll[0])}&longitude=${l.map(x => x.ll[1])}&hourly=temperature_2m,apparent_temperature,precipitation_probability,snowfall,cloud_cover,weather_code,wind_speed_10m&timezone=Europe%2FRome&start_date=${z2.ZI2}&end_date=${z2.ZI2}`, { signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw 0; v2 = { la: m.roma().min, l: await r.json() }; v2er = false; } catch { v2er = !v2; }
  if (ruta[0] === '1-ianuarie') ian(); else if (ruta[0] === 'acasa' && m.arhiva()) bordNou();
}
const oreV = i => v2 ? [11, 12, 13, 14, 15, 16, 17].map(o => { const x = v2.l[i].hourly; return { o, t: Math.round(x.temperature_2m[o]), s: Math.round(x.apparent_temperature[o]), p: x.precipitation_probability[o], n: x.snowfall[o], nor: x.cloud_cover[o], c: w.cod(x.weather_code[o]) }; }) : null;
const banda = l => l ? `<div class="ore" tabindex="0" aria-label="Prognoza pe ore">${l.map(o => `<div><span>${o.o}:00</span>${ic(o.c[1])}<b>${o.t}°</b><small>${o.p ?? 0}%</small></div>`).join('')}</div>` : `<p class="mic">${v2er ? 'Vremea nu s-a putut încărca acum.' : 'Se încarcă vremea…'}</p>`;
const apusSus = () => m.soare(z2.SUS.ll, z2.ZI2).apus;
function bordNou() {
  const l = oreV(0), azi = m.roma().zi, t = m.total(), nume = azi < z2.ZI2 ? 'Mâine, 1 ianuarie' : azi === z2.ZI2 ? 'Azi, 1 ianuarie' : '1 ianuarie';
  $('#incepe').textContent = nume; const e = $('.erou-b a'); e.textContent = 'Ziua de 30 decembrie';
  $('#bord').innerHTML = `<article class="acum"><div class="acum-f">${poza('siusi', 'Alpe di Siusi iarna, cu Sassolungo', '', false)}</div><div class="acum-t"><p class="eticheta">${nume}</p><h2>Alpe di Siusi</h2><p>Zăpadă, panoramă și târgul din Bolzano spre seară.</p>
    <div class="eta" style="margin-top:16px"><div><b>${m.fmt(plec)}</b><span>plecare</span></div><div><b>30 min</b><span>cu mașina</span></div><div><b>${l ? l[2].t + ' °C' : '1.850 m'}</b><span>${l ? 'sus, la ora 13' : 'altitudine'}</span></div></div>
    <a class="b aur mare" href="#1-ianuarie">Vezi programul zilei</a><div class="trei"><a class="b" ${X} href="${nav(z2.JOS)}">${ic('nav')}Drum</a><a class="b" ${X} href="${z2.CAMERE[1][1]}">${ic('video')}Webcam</a><a class="b" href="#1-ianuarie/cabane">${ic('furculita')}Cabane</a></div></div></article>
  <section class="urm"><h3>Excursia de pe 30 decembrie</h3><p>${t.total ? `${N1(t.total)} km, cu Braies, Tre Cime, Misurina și San Candido.` : ''} Totul a rămas aici.</p><ol>${['braies', 'trecime', 'misurina', 'fiscalina'].map(i => `<li><a href="#traseu/${i}">${poza(m.loc(i).foto[0], m.loc(i).n)}<span><b>${m.loc(i).n}</b><small>${m.loc(i).foto.length} fotografii</small></span>${ic('dr')}</a></li>`).join('')}</ol><a class="leg" href="#traseu">Toată ziua</a></section>
  <section class="rapid"><a class="b" ${X} href="${nav(CAZARE)}">${ic('pat')}Înapoi la cazare</a><a class="b" href="#descopera">${ic('busola')}Alte locuri</a><a class="b" href="tel:112">${ic('sos')}Urgențe 112</a></section>`;
}
const zile = a => `<nav class="seg zile" aria-label="Ziua"><a href="#traseu" ${a === 30 ? 'aria-current="page"' : ''}>30 decembrie</a><a href="#1-ianuarie" ${a === 1 ? 'aria-current="page"' : ''}>1 ianuarie</a></nav>`;
const pasi = (l, k) => `<ol class="pasi">${l.map((x, i) => { const o = plec + x.min, id = k + i, rau = x.cob && o > 1050 ? 'Prea aproape de ultima cursă, plecați mai devreme.' : x.cob && o > apusSus() ? 'După apus.' : x.targ && o > 1110 ? 'Căsuțele se închid la 19:00.' : ''; return `<li class="${facut.has(id) ? 'gata' : ''}"><button class="bifa" data-a="bifa" data-v="${id}" aria-pressed="${facut.has(id)}" aria-label="Făcut: ${esc(x.n)}">${ic('ok')}</button><div><time>${m.fmt(o)}</time><h3>${x.n}</h3><p>${x.d}</p>${rau ? `<p class="at">${ic('alerta')}${rau}</p>` : ''}${x.nav || x.tel || x.la ? `<div class="doi">${x.nav ? `<a class="b" ${X} href="${nav(x.nav)}">${ic('nav')}Navighează</a>` : ''}${x.tel ? `<a class="b" href="tel:${x.tel}">${ic('tel')}Sună</a>` : ''}${x.web ? `<a class="b" ${X} href="${x.web}">${ic('ext')}Rezervă</a>` : ''}${x.la ? `<a class="b" href="#1-ianuarie/${x.la}">${ic('furculita')}Vezi cabanele</a>` : ''}</div>` : ''}</div></li>`; }).join('')}</ol>`;
function ian() {
  const l = oreV(0), v = $('#v-1-ianuarie'), nor = l && l.slice(1, 5).reduce((a, x) => a + x.nor, 0) / 4, des = new Set($$('details[open]', v).map(d => d.dataset.k));
  v.innerHTML = `<div class="lat ian">${zile(1)}
  <header class="ian-c"><button data-a="gal2" aria-label="Fotografii: Alpe di Siusi">${poza('siusi', 'Alpe di Siusi iarna, cu Sassolungo și Sassopiatto', '', false)}<span class="nrf">${ic('camera')}3</span></button><div><h1>Alpe di Siusi</h1><p>Seiser Alm, vineri, 1 ianuarie 2027</p></div></header>
  <section class="cifre"><h3>Vremea sus, la 1.850 m</h3>${banda(l)}${l ? `<p>${nor > 85 ? 'Prognoza arată mulți nori la prânz. Verificați camera live înainte de plecare.' : nor > 55 ? 'Nori și ferestre de cer. Camera live vă spune cel mai bine.' : 'Cer destul de liber la prânz, bun pentru panoramă.'} Se simte ca ${Math.min(...l.map(x => x.s))} °C.</p>` : ''}<p class="mic">Procentele arată șansa de ninsoare. Soarele apune la ${m.fmt(apusSus())}. ${v2 ? `Prognoză Open-Meteo, încărcată la ${m.fmt(v2.la)}.` : ''}</p></section>
  <section class="alerta">${ic('ochi')}<div><h3>La 10:30, uitați-vă pe webcam</h3><p>Dacă nu se văd munții, mergeți la Merano. Planul e mai jos.</p><div class="doi"><a class="b" ${X} href="${z2.CAMERE[1][1]}">${ic('video')}Camera live</a><a class="b" href="#1-ianuarie/merano">Planul Merano</a></div></div></section>
  <h2>Programul</h2>
  <div class="pas ora"><span>Ora plecării. Restul orelor se mută singure.</span><button data-a="plec" data-v="-15" aria-label="Mai devreme cu 15 minute">${ic('minus')}</button><b>${m.fmt(plec)}</b><button data-a="plec" data-v="15" aria-label="Mai târziu cu 15 minute">${ic('plus')}</button></div>
  ${pasi(z2.PASI, 'a')}<p class="mic">Ore estimate, fără trafic și fără coadă la telecabină.</p>
  <h2 id="x-cabane">Unde mâncați sus</h2><p>Orele sunt cele obișnuite, după Google Maps. Pentru 1 ianuarie nu sunt confirmate, deci sunați înainte.</p>
  <div class="lista">${z2.CABANE.map(c => `<article class="rest"><h3>${c.n}</h3><p>${c.d} ${c.p} de persoană, orientativ.</p><div class="doi"><a class="b" href="tel:${c.tel}">${ic('tel')}Sună</a><a class="b" ${X} href="https://www.google.com/maps/dir/?api=1&origin=${E(z2.SUS.ll.join(','))}&destination=${E(c.ll.join(','))}&destination_place_id=${c.pid}&travelmode=walking">${ic('nav')}Pe jos</a></div>${c.web ? `<p class="alte"><a ${X} href="${c.web}">Site și meniu</a></p>` : ''}</article>`).join('')}</div>
  <h2>Ce trasee alegeți</h2><dl class="tr">${z2.TRASEE.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><p class="mic">Rămâneți pe potecile marcate. Pe pârtiile de schi și de fond nu e voie pe jos.</p>
  <h2>Costuri pentru doi</h2><dl class="det bani"><div><dt>Telecabina</dt><dd>circa 60 € dus-întors</dd></div><div><dt>Prânz</dt><dd>40–60 €</dd></div><div><dt>Carburant</dt><dd>circa 10 €</dd></div><div><dt>Parcare la Siusi</dt><dd>gratuită, în aer liber</dd></div><div><dt>Total</dt><dd><b>110–130 €</b>, fără târg și cină</dd></div></dl><p class="mic">Estimări. Prețul exact al telecabinei e la casă: +39 0471 709600.</p>
  <h2>De luat cu voi</h2><ul class="bag">${z2.BAGAJ.map((b, i) => `<li><button data-a="bagaj" data-v="${i}" aria-pressed="${bagaj.has(i)}"><i>${ic('ok')}</i>${b}</button></li>`).join('')}</ul>
  <h2>De știut</h2><ul class="sfat"><li>${ic('masina')}<div><h3>Mașina rămâne jos</h3><p>Între 9 și 17 drumul spre platou e închis pentru mașini. Se urcă doar cu telecabina sau autobuzul.</p></div></li><li>${ic('ninge')}<div><h3>Drum alunecos</h3><p>Ninge în noaptea de 31. Plecați doar cu anvelope de iarnă și verificați <a ${X} href="https://traffico.provincia.bz.it/">starea drumurilor</a>.</p></div></li><li>${ic('munte')}<div><h3>Evitați Passo Sella și Passo Gardena</h3><p>Pe 26 decembrie erau închise din cauza avalanșelor. Traseul de mai sus nu trece pe acolo.</p></div></li><li>${ic('pat')}<div><h3>După petrecere</h3><p>Conduce doar cine e odihnit și fără alcool în sânge. Altfel, autobuzul 170 din Bolzano oprește chiar la telecabină; verificați orele de sărbătoare.</p></div></li></ul>
  <h2>Camere live</h2><ul class="lk">${z2.CAMERE.map(x => `<li><a ${X} href="${x[1]}">${ic('video')}<span><b>${x[0]}</b></span>${ic('ext')}</a></li>`).join('')}</ul>
  <h2 id="x-merano">Dacă e ceață: Merano</h2><div class="rez-f">${poza('merano', 'Kurhaus din Merano')}</div><p>Drum pe vale, târg și apă caldă. La Merano, aceleași ore:</p>${banda(oreV(1))}${pasi(z2.REZERVA, 'b')}
  <div class="doi"><button class="b" data-a="imparte2">${ic('imparte')}Trimite ziua</button><a class="b" href="tel:112">${ic('sos')}Urgențe 112</a></div></div>`;
  $$('details', v).forEach(d => d.open = des.has(d.dataset.k));
}

/* ---------- TRASEU ---------- */
const rnd = (e, v) => v ? `<div><dt>${e}</dt><dd>${v}</dd></div>` : '';
function meteoMic(id) { const x = w.la(id); if (!x) return ''; return `<div class="m-mic">${ic(x.cod[1])}<b>${x.t}°</b><span>${x.cod[0]}, se simt ${x.simt}°</span><span>Precipitații ${x.prob ?? 0}%</span></div>`; }
function traseu() {
  const desc = new Set($$('#v-traseu details[open]').map(d => d.dataset.k)), s = m.S, p = m.program(), P = Object.fromEntries(p.it.map(x => [x.id, x])), o = m.ordine(), f = m.fav();
  const card = id => {
    const L = m.loc(id), x = P[id], st = s.st[id], aici = s.cur.id === id && s.cur.mod === 'aici', ex = s.extra.some(e => e.id === id), off = L.opt && !s.incl[id] && !st && !aici, conf = s.confirmat === 'manual';
    const ora = aici ? m.fmt(s.cur.la) : x ? m.fmt(m.la5(x.sos)) : '', i = o.indexOf(id), urm = p.it[p.it.indexOf(x) + 1] || p.acasa;
    const eti = st === 'vizitat' ? 'Vizitat' : st === 'sarit' ? 'Sărit' : st === 'trecut' ? 'Neconfirmat' : aici ? (conf ? 'Sunteți aici' : 'Ultima poziție confirmată') : off ? 'Opțional' : p.it[0] === x ? 'Urmează' : '';
    return `<li class="op ${st || ''} ${aici ? 'aici' : ''} ${off ? 'off' : ''}" id="o-${id}">
      ${x ? `<p class="drum">${ic('masina')}${m.durata(x.cond)}, ${N1(x.km)} km</p>` : ''}
      <article>
        <button class="op-f ${L.foto.length ? '' : 'fara'}" data-a="galerie" data-id="${id}" ${L.foto.length ? '' : 'disabled'} aria-label="Fotografii: ${esc(L.n)}">${L.foto.length ? poza(L.foto[0], L.n) : ''}<span class="op-c">${ora ? `<time>${ora}</time>` : ''}<strong>${L.n}</strong>${L.de ? `<em>${L.de}</em>` : ''}</span>${L.foto.length > 1 ? `<span class="nrf">${ic('camera')}${L.foto.length}</span>` : ''}</button>
        <div class="op-t">
          <div class="linie">${eti ? `<span class="st">${eti}</span>` : ''}${x?.intuneric ? `<span class="st rau">După apus</span>` : x?.amurg ? '<span class="st rau">Pe ultima lumină</span>' : ''}${ex ? '<span class="st">Adăugat de voi</span>' : ''}<button class="ico ${f.includes(id) ? 'plin' : ''}" data-a="fav" data-id="${id}" aria-pressed="${f.includes(id)}" aria-label="Favorit: ${esc(L.n)}">${ic('inima')}</button></div>
          <p class="d">${L.d}</p>
          ${L.atentie ? `<p class="at">${ic('alerta')}${L.atentie}</p>` : ''}
          ${x ? `<p class="plec">Sosire ${ora}, plecare ${m.fmt(m.la5(x.pleaca))}. Stați ${m.durata(x.stai)}${x.pauza ? ` și pauză ${m.durata(x.pauza)}` : ''}. <small>estimat</small></p>` : ''}
          ${off || st === 'sarit' || st === 'trecut' ? `<div class="doi"><button class="b" data-a="${off ? 'include' : 'repune'}" data-id="${id}">${ic('plus')}${off ? 'Adaugă în program' : 'Pune la loc'}</button>${st === 'trecut' ? `<button class="b" data-a="viz" data-id="${id}">${ic('ok')}Am fost aici</button>` : `<a class="b" ${X} href="${nav(L)}">${ic('nav')}Navighează</a>`}</div>` :
          st === 'vizitat' ? `<div class="doi"><button class="b" data-a="repune" data-id="${id}">${ic('undo')}Nu l-am vizitat</button><a class="b" ${X} href="${nav(L)}">${ic('nav')}Navighează</a></div>` :
          `<div class="doi"><a class="b aur" ${X} href="${nav(L)}">${ic('nav')}Navighează</a>${L.tel ? `<a class="b" href="tel:${L.tel}">${ic('tel')}Sună</a>` : aici ? `<button class="b" data-a="vizitat" data-id="${id}">${ic('ok')}Vizitat</button>` : `<button class="b" data-a="ajuns" data-id="${id}">${ic('steag')}Am ajuns</button>`}</div>
          <details data-k="p-${id}"><summary>Schimbă programul aici${ic('jos')}</summary><div class="regl">
            <div class="pas"><span>Durata vizitei</span><button data-a="dur" data-id="${id}" data-v="-5" aria-label="Mai puțin cu 5 minute">${ic('minus')}</button><b>${m.durata(m.durLa(id))}</b><button data-a="dur" data-id="${id}" data-v="5" aria-label="Mai mult cu 5 minute">${ic('plus')}</button></div>
            <div class="pas pz"><span>Pauză</span>${[15, 30, 60].map(v => `<button data-a="pauza" data-id="${id}" data-v="${v}">+${v} min</button>`).join('')}${s.pauze[id] ? `<button data-a="pauza" data-id="${id}" data-v="0">Fără pauză</button>` : ''}</div>
            <div class="doi">${L.tel ? `<button class="b" data-a="${aici ? 'vizitat' : 'ajuns'}" data-id="${id}">${ic(aici ? 'ok' : 'steag')}${aici ? 'Vizitat' : 'Am ajuns'}</button>` : ''}<button class="b" data-a="${ex ? 'scoate' : L.opt ? 'exclude' : 'sari'}" data-id="${id}">${ic('sari')}${ex || L.opt ? 'Scoate din program' : 'Sari peste oprire'}</button></div></div></details>`}
          <details data-k="d-${id}"><summary>Detalii și sfaturi${ic('jos')}</summary>
            ${meteoMic(id)}
            <dl class="det">${rnd('Altitudine', L.alt)}${rnd('Durata recomandată', m.durata(L.dur))}${rnd('Până la următoarea', x && urm ? `${N1(urm.km)} km, ${m.durata(urm.cond)}` : '')}${rnd('Pe jos', L.jos)}${rnd('Dificultate', L.greu)}${rnd('Cu copii', L.copii)}${rnd('Costuri', L.cost)}${rnd('Parcare', L.parc)}${rnd('Program', L.prog || L.iarna)}${rnd('Toalete', L.wc || (ex ? '' : 'neconfirmate'))}${rnd('De văzut', L.vad)}${rnd('De fotografiat', L.poza)}${rnd('Cel mai bun punct', L.pano)}${rnd('Sfat local', L.sfat)}${rnd('Adresa', L.adr)}${rnd('Coordonate', L.ll.map(v => v.toFixed(5)).join(', '))}</dl>
            <div class="doi"><button class="b" data-a="copie" data-v="${esc(L.adr || L.n)}">${ic('copie')}Copiază adresa</button><button class="b" data-a="copie" data-v="${L.ll.join(', ')}">${ic('copie')}Copiază GPS</button></div>
            <p class="alte">${L.site ? (Array.isArray(L.site) ? `<a ${X} href="${L.site[1]}">${L.site[0]}</a>` : `<a ${X} href="${L.site}">Site oficial</a>`) : ''}<a ${X} href="${nG(L)}">Google Maps</a><a ${X} href="${nA(L)}">Apple Maps</a><a ${X} href="${nW(L)}">Waze</a></p>
          </details>
        </div>
      </article></li>`;
  };
  const v = $('#v-traseu');
  v.innerHTML = `<div class="lat">${zile(30)}<header class="cap"><h1>Traseul zilei</h1><p>${m.arhiva() ? 'Miercuri, 30 decembrie, păstrat cu toate opririle și sfaturile.' : p.acasa ? `${p.it.length} opriri rămase, ${N1(p.km)} km. Înapoi pe la <b>${m.fmt(m.la5(p.acasa.sos))}</b>.` : 'Excursia s-a încheiat.'}</p><div class="doi"><button class="b" data-a="initial">${ic('undo')}Programul inițial</button><button class="b" data-a="pdf">${ic('pdf')}Salvează PDF</button></div></header>
  <ol class="linia"><li class="cap-l"><span>${ic('pat')}</span><div><b>09:00, Untermoserhof</b><small>Plecare din Bolzano, pe A22 și SS49</small></div></li>${o.map(card).join('')}<li class="cap-l"><span>${ic('pat')}</span><div><b>${s.gata ? m.fmt(s.gata) : p.acasa ? m.fmt(m.la5(p.acasa.sos)) : ''}, înapoi la Untermoserhof</b><small>${p.acasa ? `${m.durata(p.acasa.cond)} cu mașina, ${N1(p.acasa.km)} km. ` : ''}${CAZARE.adr}</small><div class="doi"><a class="b aur" ${X} href="${nav(CAZARE)}">${ic('nav')}Navighează</a>${s.gata ? '' : `<button class="b" data-a="ajuns" data-id="home">${ic('steag')}Am ajuns</button>`}</div></div></li></ol></div>`;
  $$('details', v).forEach(d => d.open = desc.has(d.dataset.k));
}

/* ---------- HARTA ---------- */
function harta() {
  const v = $('#v-harta');
  if (!v.innerHTML) v.innerHTML = `<div id="h-el"></div><div class="h-sus"><button data-a="h-ramas" id="h-ramas" aria-pressed="false">${ic('straturi')}Doar traseul rămas</button></div><div class="h-dr"><button data-a="gps-h" aria-label="Arată poziția mea">${ic('gps')}</button><button data-a="h-centru" aria-label="Arată tot traseul">${ic('traseu')}</button><button data-a="h-plin" id="h-plin" aria-label="Hartă pe tot ecranul">${ic('ecran')}</button></div><div class="h-jos"><p id="h-nota"></p><p class="leg-h"><span class="l1">următorul drum</span><span class="l2">rămas</span><span class="l3">parcurs</span></p></div>`;
  h.porneste($('#h-el'), (t, o) => t === 'r' ? `<b>${o.n}</b><br>${o.sp}. ${o.pret}<div class="pp"><a ${X} href="${rNav(o)}">Navighează</a><a href="tel:${o.tel}">Sună</a></div>` : t === 'p' ? `<b>Parcare: ${o.n}</b><br>${o.parc}<div class="pp"><a ${X} href="${nG(o)}">Navighează</a></div>` :
    `${o.foto?.[0] ? `<img src="foto/${o.foto[0]}-640.webp" alt="">` : ''}<b>${o.n}</b><br>${popTxt(o)}<div class="pp"><a ${X} href="${nG(o)}">Google</a><a ${X} href="${nA(o)}">Apple</a><a ${X} href="${nW(o)}">Waze</a>${o.id !== 'home' ? `<a href="#traseu/${o.id}">Detalii</a>` : ''}</div>`);
}
const popTxt = o => { const x = m.program().it.find(y => y.id === o.id); return x ? `Sosire ${m.fmt(m.la5(x.sos))}, estimat` : m.S.st[o.id] === 'vizitat' ? 'Vizitat' : o.id === m.S.cur.id ? 'Ultima poziție confirmată' : o.adr || ''; };

/* ---------- DESCOPERĂ ---------- */
function descopera() {
  const f = m.fav(), a = m.acum();
  let l = DESCOPERA.filter(d => [...filtre].every(t => t === 'gps' || d.tag.includes(t)));
  if (filtre.has('gps') && poz) l = l.map(d => ({ ...d, _d: m.dist(poz.ll, d.ll) })).sort((x, y) => x._d - y._d);
  $('#v-descopera').innerHTML = `<div class="lat larg"><header class="cap"><h1>Descoperă împrejurimile</h1><p>${m.arhiva() ? 'Idei pentru zilele rămase, cu distanța de la cazare.' : 'Locuri în plus, în afara traseului. Ocolul e calculat față de ce v-a mai rămas azi.'}</p></header>
  <div class="chips filt" role="group" aria-label="Filtre">${FILTRE.map(([k, n]) => `<button data-a="filtru" data-v="${k}" aria-pressed="${filtre.has(k)}">${n}</button>`).join('')}</div>
  ${l.length ? `<div class="grila">${l.map(d => {
    const o = m.S.gata || m.arhiva() ? null : m.ocol(d.id), inP = m.S.extra.some(e => e.id === d.id), ap = m.soare(d.ll).apus, tarziu = d.lum && a + 20 > ap;
    const v = d.id === 'siusi' ? 'Planul pentru 1 ianuarie' : m.arhiva() ? (d.aproape ? 'Aproape de cazare' : '') : d.aproape ? 'Altă zi: aproape de cazare' : d.azi && o && o.min <= 40 && !tarziu ? 'Merită azi' : tarziu && d.azi ? 'Prea târziu azi: apune soarele' : 'Mai bine altă zi';
    return `<article class="loc">${d.foto.length ? `<button class="loc-f" data-a="galerie" data-id="${d.id}" aria-label="Fotografii: ${esc(d.n)}">${poza(d.foto[0], d.n)}</button>` : `<div class="loc-f fara">${ic('munte')}<span>Fără fotografie liberă de folosit</span></div>`}<div class="loc-t"><div class="linie">${v ? `<span class="st ${v === 'Merită azi' || d.id === 'siusi' ? 'bun' : ''}">${v}</span>` : ''}<button class="ico ${f.includes(d.id) ? 'plin' : ''}" data-a="fav" data-id="${d.id}" aria-pressed="${f.includes(d.id)}" aria-label="Favorit: ${esc(d.n)}">${ic('inima')}</button></div><h2>${d.n}${d.de ? `<em>${d.de}</em>` : ''}</h2><p>${d.d}</p>
    <dl class="det">${d._d != null ? rnd('De la voi', N1(d._d) + ' km în linie dreaptă') : ''}${o ? rnd('Ocol azi', `+${N1(o.km)} km, +${m.durata(o.min)} condus`) : ''}${m.arhiva() && m.km('home', d.id) != null ? rnd('De la cazare', `${N1(m.km('home', d.id))} km, circa ${m.durata(m.cond('home', d.id))}`) : ''}${rnd('Vizita', m.durata(d.dur))}${rnd('Costuri', d.cost)}${rnd('Iarna', d.iarna)}</dl>
    <div class="doi"><a class="b" ${X} href="${nav(d)}">${ic('nav')}Navighează</a>${inP ? `<button class="b" data-a="scoate" data-id="${d.id}">${ic('minus')}Scoate</button>` : o ? `<button class="b" data-a="adauga" data-id="${d.id}">${ic('plus')}Adaugă azi</button>` : ''}</div>${d.id === 'siusi' ? '<a class="b aur" href="#1-ianuarie">Vezi programul zilei</a>' : ''}${d.site ? `<p class="alte"><a ${X} href="${d.site}">Site oficial</a></p>` : ''}</div></article>`;
  }).join('')}</div>` : '<p class="gol">Niciun loc nu se potrivește cu toate filtrele alese. Renunțați la unul dintre ele.</p>'}</div>`;
}

/* ---------- MAI MULT ---------- */
const PAG = { restaurante: ['furculita', 'Restaurante'], meteo: ['ninge', 'Meteo'], webcamuri: ['video', 'Webcamuri și drumuri'], buget: ['euro', 'Buget'], favorite: ['inima', 'Favorite'], info: ['info', 'Informații utile'], urgente: ['sos', 'Urgențe'], setari: ['setari', 'Setări'], poze: ['camera', 'Fotografii și surse'] };
const TIP = { e: 'Economic', t: 'Tradițional', p: 'Premium' }, ZONE = [['misurina', 'Misurina'], ['landro', 'Lago di Landro'], ['dobbiaco', 'Dobbiaco'], ['fiscalina', 'Sesto și Val Fiscalina'], ['sancandido', 'San Candido'], ['brunico', 'Brunico']];
const sub = {
  restaurante() {
    const p = m.program(), eta = {}; p.it.forEach(x => eta[x.id] = x.sos); const t0 = z => m.arhiva() ? null : eta[z] ?? (z === 'dobbiaco' ? eta.rienz ?? eta.monterota : z === 'fiscalina' ? eta.sesto : null);
    return `<p>Programul e pentru miercuri, 30 decembrie, după Google Maps. Prețurile sunt orientative, de persoană. Rezervați doar voi, prin telefon sau pe site.</p>
    <div class="prep">${PREPARATE.map(q => `<figure>${poza(q[0], q[1])}<figcaption><b>${q[1]}</b>${q[2]}</figcaption></figure>`).join('')}</div><p class="mic">Preparate tipice din zonă, nu fotografii din aceste restaurante.</p>
    ${ZONE.map(([z, n]) => { const t = t0(z), l = RESTAURANTE.filter(r => r.z === z).map(r => ({ r, ok: t == null ? null : deschis(r, t) })).sort((x, y) => (y.ok === true) - (x.ok === true)); return `<h2>${n}${t != null ? `<em>ajungeți pe la ${m.fmt(m.la5(t))}</em>` : ''}</h2><div class="lista">${l.map(({ r, ok }) => `<article class="rest ${ok === false ? 'inchis' : ''}"><div class="linie"><span class="st">${TIP[r.tip]}</span>${ok == null ? '' : `<span class="st ${ok ? 'bun' : 'rau'}">${ok ? 'Bucătăria e deschisă când ajungeți' : 'Bucătăria e închisă când ajungeți'}</span>`}</div><h3>${r.n}</h3><p>${r.sp}. ${r.pret}.</p><p class="mic">Bucătăria: ${r.buc.map(b => m.fmt(b[0]) + '–' + m.fmt(b[1])).join(', ')}. ${r.adr}.${r.nota ? ' ' + r.nota + '.' : ''}</p><div class="doi"><a class="b" href="tel:${r.tel}">${ic('tel')}Sună</a><a class="b" ${X} href="${rNav(r)}">${ic('nav')}Navighează</a></div><p class="alte">${r.web ? `<a ${X} href="${r.web}">Site, meniu și rezervări</a>` : ''}<a ${X} href="https://www.google.com/maps/search/?api=1&query=${E(r.n + ', ' + r.adr)}">Poze și recenzii</a></p></article>`).join('')}</div>`; }).join('')}`;
  },
  meteo() {
    if (!w.M) return meteoErr ? `<div class="gol"><p>Vremea nu s-a putut încărca. Verificați semnalul și încercați din nou.</p><button class="b" data-a="meteo">Încearcă din nou</button></div>` : '<div class="schelet"></div><div class="schelet"></div>';
    return `<p>Date de la Open-Meteo, actualizate la ${w.actualizat()}. <button class="leg" data-a="meteo">Actualizează</button></p><div class="lista">${[...m.ordine().filter(i => i !== 'forst' && w.la(i)), 'home'].map(i => { const x = w.la(i), L = m.loc(i); if (!x) return ''; return `<article class="vreme"><div class="v-s"><div><h3>${L.n}</h3><p>${x.cod[0]}, se simt ${x.simt}°</p></div><b>${ic(x.cod[1])}${x.t}°</b></div><dl class="det">${rnd('Precipitații', (x.prob ?? 0) + '%')}${rnd('Ninsoare acum', x.nins ? N1(x.nins) + ' cm' : 'nu')}${rnd('Vânt', x.vant + ' km/h')}${rnd('Vizibilitate', x.viz != null ? (x.viz >= 10000 ? 'peste 10 km' : N1(x.viz / 1000) + ' km') : '')}${rnd('Răsărit și apus', x.ras + ' și ' + x.apus)}</dl><div class="ore" tabindex="0" aria-label="Prognoza pe ore">${x.ore.map(o => `<div><span>${o.o}:00</span>${ic(o.c[1])}<b>${o.t}°</b><small>${o.p ?? 0}%</small></div>`).join('')}</div></article>`; }).join('')}</div>`;
  },
  webcamuri: () => `<h2>Camere live</h2><ul class="lk">${WEBCAM.map(x => `<li><a ${X} href="${x[1]}">${ic('video')}<span><b>${x[0]}</b></span>${ic('ext')}</a></li>`).join('')}</ul><h2>Drumuri, zăpadă și avertizări</h2><ul class="lk">${OFICIAL.map(x => `<li><a ${X} href="${x[2]}">${ic('alerta')}<span><b>${x[0]}</b><small>${x[1]}</small></span>${ic('ext')}</a></li>`).join('')}</ul><p class="mic">Se deschid site-urile oficiale sau ale operatorilor. Aplicația nu ghicește starea drumurilor.</p>`,
  buget() {
    const t = m.total(), F = (k, n, u, st, e) => `<label><span>${n}<small class="${e ? '' : 'conf'}">${e ? 'estimare' : 'confirmat'}</small></span><input type="number" inputmode="decimal" min="0" step="${st}" data-bg="${k}" value="${buget[k]}"><i>${u}</i></label>`;
    return `<p>Schimbați orice valoare. Distanța vine din traseul de azi.</p><form class="bug" onsubmit="return false"><div class="rez"><div><span>Distanța totală</span><b>${N1(t.total)} km</b></div><div><span>Carburant</span><b id="b-c"></b></div><div class="mare"><span>Total estimativ</span><b id="b-t"></b></div><div><span>De persoană</span><b id="b-p"></b></div></div>
    ${F('cons', 'Consum', 'l/100 km', .1, 1)}${F('pret', 'Preț carburant', '€/litru', .01, 1)}${F('taxe', 'Autostradă, dus-întors', '€', .1)}${F('parc', 'Parcări', '€', 1, 1)}${F('mese', 'Restaurante', '€', 5, 1)}${F('intrari', 'Intrări și activități', '€', 1, 1)}${F('pers', 'Persoane', '', 1)}</form><p class="mic">Autostrada: 3,70 € Bolzano Sud – Bressanone, clasa A, în fiecare sens. Parcările și mesele sunt estimări, puneți ce ați plătit.</p>`;
  },
  favorite() { const f = m.fav().map(m.loc).filter(Boolean); return f.length ? `<ul class="lk">${f.map(o => `<li><a href="#${OPRIRI.includes(o) ? 'traseu/' + o.id : 'descopera'}">${o.foto[0] ? `<img src="foto/${o.foto[0]}-640.webp" alt="" loading="lazy">` : ic('munte')}<span><b>${o.n}</b><small>${o.de || ''}</small></span></a><button class="ico plin" data-a="fav" data-id="${o.id}" aria-label="Scoate din favorite: ${esc(o.n)}">${ic('inima')}</button></li>`).join('')}</ul>` : '<p class="gol">Încă nu aveți favorite. Apăsați inima de pe un loc și îl găsiți aici.</p><a class="b" href="#descopera">Descoperă locuri</a>'; },
  info: () => `<ul class="sfat"><li>${ic('masina')}<div><h3>Anvelope de iarnă</h3><p>Pe zăpadă sau gheață se circulă în Alto Adige doar cu anvelope de iarnă sau lanțuri montate.</p></div></li><li>${ic('alerta')}<div><h3>Nu călcați pe lacuri</h3><p>La Lago di Braies mersul pe gheață e interzis.</p></div></li><li>${ic('soare')}<div><h3>Lumina ține până pe la ${m.fmt(m.soare([46.73, 12.22]).apus + 20)}</h3><p>Soarele apune la ${m.fmt(m.soare([46.73, 12.22]).apus)}, dar munții îl ascund mai devreme.</p></div></li><li>${ic('ninge')}<div><h3>Ninsoare la început de ianuarie</h3><p>Prognoza arată ninsori slabe până pe 3 ianuarie. Verificați drumurile înainte de plecare.</p></div></li><li>${ic('munte')}<div><h3>Avalanșe</h3><p>După ninsorile de Crăciun, pericolul e ridicat sus. Rămâneți pe drumuri și poteci deschise.</p></div></li><li>${ic('parcare')}<div><h3>Parcări</h3><p>Aproape toate se plătesc. Tariful bun e cel de pe panou.</p></div></li></ul><p class="alte"><a href="#mai-mult/webcamuri">Starea drumurilor</a><a href="#mai-mult/poze">Surse</a></p>`,
  urgente: () => `<a class="b sos" href="tel:112">${ic('sos')}Sună la 112</a><p>112 e numărul unic în Italia, inclusiv pentru salvamont. Funcționează și fără credit.</p><button class="b" data-a="unde">${ic('gps')}Arată coordonatele mele</button><p id="unde" class="mic">Coordonatele apar doar pe acest ecran, ca să le puteți citi la telefon.</p><ul class="lk"><li><a href="tel:+390471200198">${ic('tel')}<span><b>Informații trafic Alto Adige</b><small>+39 0471 200198</small></span></a></li><li><a ${X} href="${nG(CAZARE)}">${ic('pat')}<span><b>Înapoi la cazare</b><small>${CAZARE.n}, ${CAZARE.adr}</small></span></a></li></ul>`,
  setari() { const g = (k, n, l) => `<fieldset><legend>${n}</legend><div class="seg">${l.map(([v, t]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${(set[k] || l[0][0]) === v}">${t}</button>`).join('')}</div></fieldset>`; return `${g('tema', 'Aspect', [['auto', 'Automat'], ['luminos', 'Luminos'], ['intunecat', 'Întunecat']])}${g('nav', 'Butonul Navighează deschide', [['google', 'Google Maps'], ['apple', 'Apple Maps'], ['waze', 'Waze']])}${g('pasager', 'Mod simplu pentru pasager', [['', 'Oprit'], ['1', 'Pornit']])}<p class="mic">Modul simplu mărește butoanele și ascunde detaliile secundare.</p><fieldset><legend>Pe ecranul telefonului</legend><p>${inst ? '<button class="b" data-a="instaleaza">Instalează aplicația</button>' : 'Pe iPhone, în Safari: butonul Partajare, apoi „Adaugă la ecranul principal”.'}</p></fieldset><fieldset><legend>Progres</legend><button class="b" data-a="zero">${ic('undo')}Ia totul de la început</button><p class="mic">Progresul, favoritele și bugetul se păstrează doar pe acest telefon.</p></fieldset>`; },
  poze: () => `<h2>Fotografii</h2><p>Toate sunt fotografii reale. Au fost micșorate și unele decupate. Coperta: Tre Cime di Lavaredo, Unsplash.</p><ul class="cred">${Object.keys(credite).map(k => `<li><img src="foto/${k}-640.webp" alt="" loading="lazy"><span>${credit(k)}</span></li>`).join('')}</ul><h2>Date</h2><p>Harta: © OpenStreetMap. Rute: OSRM. Vremea: Open-Meteo. Programul restaurantelor: Google Maps, 30 decembrie 2026. Parcări și reguli: prags.bz, dreizinnen.com, dolomitisuperski.com. Apusul e calculat astronomic.</p><p>Licențele CC: <a ${X} href="https://creativecommons.org/licenses/">creativecommons.org</a>. Hartă: Leaflet. Iconițe: Lucide.</p>`
};
function maiMult(p) {
  const v = $('#v-mai-mult');
  v.innerHTML = p && PAG[p] ? `<div class="lat sub"><header class="cap"><a class="inap" href="#mai-mult">${ic('st')}Mai mult</a><h1>${PAG[p][1]}</h1></header>${sub[p]()}</div>` : `<div class="lat"><header class="cap"><h1>Mai mult</h1></header><ul class="lk mari">${Object.entries(PAG).map(([k, [i, n]]) => `<li><a href="#mai-mult/${k}">${ic(i)}<span><b>${n}</b></span>${ic('dr')}</a></li>`).join('')}<li><button data-a="imparte">${ic('imparte')}<span><b>Distribuie excursia</b></span>${ic('dr')}</button></li></ul></div>`;
  if (p === 'buget') socot();
}
function socot() { const c = m.total().total * buget.cons / 100 * buget.pret, t = c + +buget.taxe + +buget.parc + +buget.mese + +buget.intrari, f = x => x.toFixed(2).replace('.', ',') + ' €'; if ($('#b-c')) { $('#b-c').textContent = f(c); $('#b-t').textContent = f(t); $('#b-p').textContent = f(t / Math.max(1, buget.pers)); } }

/* ---------- navigarea între secțiuni ---------- */
const TAB = [['acasa', 'casa', 'Acasă'], ['traseu', 'traseu', 'Traseu'], ['harta', 'harta', 'Hartă'], ['descopera', 'busola', 'Descoperă'], ['mai-mult', 'mai', 'Mai mult']];
$('.bara').innerHTML = TAB.map(([k, i, n]) => `<a href="#${k}" data-t="${k}">${ic(i)}<span>${n}</span></a>`).join('');
let ruta = ['acasa'], sus = {};
const DESEN = { '1-ianuarie': ian, acasa: bord, traseu, harta, descopera, 'mai-mult': () => maiMult(ruta[1]) };
function mergi() {
  const vechi = ruta.join('/'); sus[vechi] = scrollY; const [a, b] = (location.hash.slice(1) || 'acasa').split('/'); ruta = DESEN[a] ? [a, b].filter(Boolean) : ['acasa'];
  if ($('#galerie').open) $('#galerie').close(); document.body.classList.remove('h-plin');
  const f = () => { $$('.v').forEach(v => v.hidden = v.id !== 'v-' + ruta[0]); $$('.bara a').forEach(x => x.dataset.t === (ruta[0] === '1-ianuarie' ? 'traseu' : ruta[0]) ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); document.body.dataset.v = ruta[0]; DESEN[ruta[0]](); if (ruta[0] === 'harta') h.redim(), h.deseneaza();
    if (ruta[0] === '1-ianuarie' && ruta[1]) { const e = $('#x-' + ruta[1]); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 16); } else if (ruta[0] === 'traseu' && ruta[1]) { const e = $('#o-' + ruta[1]); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 20); } else scrollTo(0, ruta.join('/') !== vechi ? sus[ruta.join('/')] || 0 : scrollY); };
  document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches && vechi !== ruta.join('/') ? (t => { t.ready.catch(() => {}); t.finished.catch(() => {}); })(document.startViewTransition(f)) : f();
}
const tot = () => { DESEN[ruta[0]](); if (ruta[0] !== 'acasa') bord(); h.deseneaza(); };

/* ---------- GPS: numai la apăsare, numai pe telefon ---------- */
const unde = () => new Promise((ok, nu) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(poz = { ll: [p.coords.latitude, p.coords.longitude], pr: p.coords.accuracy }), nu, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }) : nu({ code: 2 }));
const gpsEr = e => toast(e.code === 1 ? 'Accesul la locație e oprit. Alegeți locul manual, totul funcționează la fel.' : 'Nu găsesc poziția acum. Alegeți locul manual.');

/* ---------- PDF ---------- */
function pdf() {
  const p = m.program(), s = m.S;
  $('#tipar').innerHTML = `<h1>Aventura din Dolomiți</h1><p>Denis și Mihaela, 30 decembrie 2026. Ore estimate la ${m.fmt(m.acum())}.</p><table><thead><tr><th>Ora</th><th>Locul</th><th>Drum</th><th>Adresa și telefon</th></tr></thead><tbody>${m.ordine().filter(i => s.st[i] === 'vizitat' || i === s.cur.id).map(i => `<tr><td>${s.st[i] === 'vizitat' ? 'vizitat' : m.fmt(s.cur.la)}</td><td><b>${m.loc(i).n}</b></td><td></td><td>${m.loc(i).adr || ''}</td></tr>`).join('')}${p.it.concat(p.acasa || []).map(x => { const L = m.loc(x.id); return `<tr><td>${m.fmt(m.la5(x.sos))}</td><td><b>${L.n}</b>${x.stai ? `<br>stați ${m.durata(x.stai)}` : ''}</td><td>${N1(x.km)} km, ${m.durata(x.cond)}</td><td>${L.adr || L.ll.join(', ')}${L.tel ? '<br>' + tel(L.tel) : ''}</td></tr>`; }).join('')}</tbody></table><p>Urgențe: 112. Starea drumurilor: traficul la +39 0471 200198.</p>`;
  print();
}

/* ---------- toate butoanele ---------- */
let inst = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; });
const n = id => m.loc(id).n;
const A = {
  plec(d) { plec = Math.max(540, Math.min(840, plec + +d.v)); tineIan(); ian(); }, bifa(d) { facut.has(d.v) ? facut.delete(d.v) : facut.add(d.v); tineIan(); ian(); }, bagaj(d, b) { const k = +d.v; bagaj.has(k) ? bagaj.delete(k) : bagaj.add(k); tineIan(); b.setAttribute('aria-pressed', bagaj.has(k)); },
  gal2() { galerie('siusi'); }, async imparte2() { const url = location.origin + location.pathname + '#1-ianuarie', t = 'Alpe di Siusi, 1 ianuarie'; if (navigator.share) { try { await navigator.share({ title: t, text: t, url }); } catch {} } else open('https://wa.me/?text=' + E(t + ' ' + url), '_blank', 'noopener'); },
  incepe() { scrie('aventura-vazut', 1); $('#bord').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  ajuns: d => cu(() => m.ajuns(d.id), d.id === 'home' ? 'Bine ați revenit la cazare.' : `Ați ajuns la ${n(d.id)}. Orele sunt recalculate.`),
  vizitat: d => cu(() => m.vizitat(d.id), `${n(d.id)}: vizitat. Orele sunt recalculate.`), viz: d => cu(() => m.vizitat(d.id), `${n(d.id)}: vizitat.`),
  sari: d => cu(() => m.sari(d.id), `Ați sărit peste ${n(d.id)}.`), repune: d => cu(() => m.repune(d.id), `${n(d.id)} e din nou în program.`),
  include: d => cu(() => { m.ordine().indexOf(d.id) > m.ordine().indexOf(m.S.cur.id) || m.S.cur.id === 'home' ? m.include(d.id, true) : m.repune(d.id); }, `${n(d.id)} e în program.`), exclude: d => cu(() => m.include(d.id, false), `${n(d.id)} e scos din program.`),
  dur: d => { m.schimbaDur(d.id, +d.v); tot(); }, pauza: d => cu(() => m.pauza(d.id, +d.v), +d.v ? `Pauză de ${d.v} minute adăugată.` : 'Fără pauză.'),
  adauga: d => cu(() => m.adauga(d.id), `${n(d.id)} e în traseu.`), scoate: d => cu(() => m.scoate(d.id), `${n(d.id)} e scos din traseu.`),
  initial: () => cu(m.initial, 'Duratele și opririle inițiale sunt la loc.'), zero: () => cu(m.deLaZero, 'Totul a fost luat de la început.'),
  anuleaza() { if (inapoi) { m.pune(inapoi); tot(); toast('Am anulat.'); } },
  fav(d) { const da = m.comutaFav(d.id); if (ruta[1] === 'favorite') maiMult('favorite'); else $$(`[data-a=fav][data-id="${d.id}"]`).forEach(b => { b.classList.toggle('plin', da); b.setAttribute('aria-pressed', da); }); toast(da ? `${n(d.id)} e la favorite.` : 'Scos din favorite.'); },
  galerie: d => galerie(d.id), inchide: () => $$('dialog[open]').forEach(x => x.close()), g: d => { const b = $('.g-banda'); b.scrollBy({ left: d.v * b.clientWidth, behavior: 'smooth' }); },
  async copie(d) { try { await navigator.clipboard.writeText(d.v); toast('Copiat.'); } catch { const f = $('#foaie'); f.innerHTML = `<p>Țineți apăsat ca să copiați:</p><p class="sel">${d.v}</p><button class="b" data-a="inchide">Închide</button>`; f.showModal(); } },
  async imparte() { const url = location.origin + location.pathname, t = 'Aventura din Dolomiți'; if (navigator.share) { try { await navigator.share({ title: t, text: t, url }); } catch {} } else open('https://wa.me/?text=' + E(t + ' ' + url), '_blank', 'noopener'); },
  pdf, meteo: () => meteo(true),
  async gps() { toast('Caut poziția…'); try { await unde(); const l = m.langa(poz.ll); if (l.d < .7) { const f = $('#foaie'); f.innerHTML = `<h2>Sunteți la ${n(l.id)}?</h2><p>GPS-ul vă arată la ${l.d < .1 ? 'mai puțin de 100 m' : Math.round(l.d * 1000) + ' m'} de acest loc.</p><div class="doi"><button class="b aur" data-a="gpsda" data-id="${l.id}">Da, suntem aici</button><button class="b" data-a="inchide">Nu</button></div>`; f.showModal(); } else { bord(); toast(`Cea mai apropiată oprire e ${n(l.id)}, la ${N1(l.d)} km în linie dreaptă.`); } } catch (e) { gpsEr(e); } },
  gpsda(d) { A.inchide(); A.ajuns(d); },
  async 'gps-h'() { toast('Caut poziția…'); try { await unde(); h.arataEu(poz.ll, poz.pr); toast('Poziția rămâne doar pe telefon.'); } catch (e) { gpsEr(e); } },
  async unde() { try { await unde(); $('#unde').innerHTML = `<b class="sel">${poz.ll.map(x => x.toFixed(5)).join(', ')}</b> (precizie circa ${Math.round(poz.pr)} m)`; } catch (e) { gpsEr(e); } },
  'h-centru': () => h.recentreaza(), 'h-ramas'(d, b) { h.stare.doarRamas = !h.stare.doarRamas; b.setAttribute('aria-pressed', h.stare.doarRamas); h.deseneaza(true); },
  'h-plin'(d, b) { const p = document.body.classList.toggle('h-plin'); b.innerHTML = ic(p ? 'ecranmic' : 'ecran'); b.setAttribute('aria-label', p ? 'Ieși din ecran complet' : 'Hartă pe tot ecranul'); h.redim(); },
  async filtru(d) { if (filtre.has(d.v)) filtre.delete(d.v); else { if (d.v === 'gps') { toast('Caut poziția…'); try { await unde(); } catch (e) { return gpsEr(e); } } filtre.add(d.v); } const x = $('.filt')?.scrollLeft; descopera(); $('.filt').scrollLeft = x; },
  set(d) { set[d.k] = d.v; scrie('aventura-setari', set); aspect(); maiMult('setari'); }, async instaleaza() { await inst.prompt(); inst = null; maiMult('setari'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) { A[b.dataset.a](b.dataset, b); return; } if (e.target.tagName === 'DIALOG') e.target.close(); });
document.addEventListener('input', e => { const k = e.target.dataset?.bg; if (k) { buget[k] = Math.max(0, parseFloat(e.target.value) || 0); scrie('aventura-buget', buget); socot(); } });
function aspect() { const r = document.documentElement; set.tema && set.tema !== 'auto' ? r.dataset.tema = set.tema : delete r.dataset.tema; r.classList.toggle('pasager', !!set.pasager); }

async function meteo(f) { try { await w.incarcaMeteo(f); meteoErr = false; } catch { meteoErr = !w.M; if (f) toast('Vremea nu s-a putut actualiza.'); } if (!m.R) return; if (ruta[0] === 'acasa' || ruta[1] === 'meteo') DESEN[ruta[0]](); }

/* ---------- pornirea ---------- */
aspect(); m.incarca();
try {
  const [, c] = await Promise.all([m.incarcaRute(), fetch('data/credite.json').then(r => r.json()).catch(() => ({}))]); credite = c;
  history.scrollRestoration = 'manual'; addEventListener('hashchange', mergi); mergi(); meteo(); vreme2(); setInterval(() => document.hidden || vreme2(), 30 * 6e4);
  setInterval(() => { if (document.hidden) return; if (ruta[0] === 'acasa' && !$('dialog[open]')) bord(); }, 30000); setInterval(() => document.hidden || meteo(), 15 * 6e4);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (ruta[0] === 'acasa' || ruta[0] === 'traseu') DESEN[ruta[0]](); meteo(); } });
  addEventListener('offline', () => toast('Fără internet. Traseul și orele merg în continuare.')); addEventListener('online', () => meteo());
} catch (e) { console.error(e); $('#bord').innerHTML = `<div class="gol"><p>Programul nu s-a încărcat. Verificați semnalul și reîncărcați pagina.</p><button class="b" onclick="location.reload()">Reîncarcă</button></div>`; }
const im = $('.erou picture img'); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) addEventListener('scroll', () => { if (ruta[0] === 'acasa' && scrollY < innerHeight) im.parentElement.style.transform = `translateY(${scrollY * .22}px)`; }, { passive: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
