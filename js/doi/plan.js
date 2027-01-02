/* Recalcularea programului. Ancorele fixe sunt cele din rezervare: 11:00 intrarea (cel târziu 11:30), 12:30 prânzul, 16:00 ieșirea. */
export const SPA = 660, SPA_MAX = 690, IESIRE = 960, CINA = 1140, BUC = 1260;
export function plan(S, PASI, acum) { // acum = minute în Italia sau null, dacă nu e ziua excursiei
  const ore = {}, al = [], urm = PASI.find(p => !S.facut[p.id]); let duce = 0;
  for (const p of PASI) {
    if (p.pl == null) { ore[p.id] = p.o; if (p.id === 'iesire') duce = 0; continue; }
    const int = S.int?.[p.id] || 0; let pleaca = S.plecat?.[p.id] ?? p.pl + duce + int, auto = false;
    if (acum != null && p === urm && S.plecat?.[p.id] == null && acum > pleaca && acum <= p.pl + 90) { pleaca = acum; auto = true; }
    const sos = pleaca + p.min + (p.jos || 0), e = Math.max(p.o, sos); ore[p.id] = e; duce = e - p.o; if (p === urm) ore._urm = { pleaca, sos, auto };
  }
  const q = ore.qc, pq = PASI.find(p => p.id === 'qc');
  if (!S.facut.urban && pq.pl < 570) al.push(['atentie', `Pe ruta de rezervă plecați la ${Math.floor(pq.pl / 60)}:${String(pq.pl % 60).padStart(2, '0')}`, 'Luați micul dejun mai devreme, la Loacker de la 7:30 sau la Cooper de la 8:00.']); if (!S.facut.qc) { if (q > SPA_MAX) al.push(['rau', 'Ați ajunge la spa după 11:30', 'Peste 30 de minute întârziere intrarea nu mai e garantată. Sunați acum la spa.', 'spa']); else if (q > SPA) al.push(['atentie', `Ajungeți la spa cu ${q - SPA} min întârziere`, 'E în limita de 30 de minute. Mergeți direct acolo.', 'spa']); }
  if (!S.facut.moena && ore.moena > 1080) al.push(['atentie', 'Rămâne puțin timp pentru Moena', ore.moena >= 1110 ? 'Mergeți direct la cină.' : `Aveți cam ${1110 - ore.moena} de minute. Alegeți piețele și cimpoierii.`]);
  if (!S.facut.cina) { if (ore.cina > (S.cina === 'panna' ? 1320 : BUC) - 30) al.push(['rau', 'Prea târziu pentru bucătărie', 'Bucătăria se închide curând. Sunați restaurantul.', 'cina']); else if (ore.cina > PASI.find(p => p.id === 'cina').o + 10) al.push(['atentie', `Întârziați ${ore.cina - PASI.find(p => p.id === 'cina').o} min la cină`, 'Anunțați restaurantul.', 'cina']); }
  ore.pleacaCasa = Math.max(1230, ore.cina + 90); return { ore, al, urm };
}
