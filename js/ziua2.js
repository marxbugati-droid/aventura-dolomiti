/* Ziua de 1 ianuarie 2027. Programul se schimbă din PASI: min = minute de la plecare. */
export const ZI2 = '2027-01-01', PLEC = 660;
export const SUS = { ll: [46.5423824, 11.6168767] }, JOS = { n: 'Cabinovia Alpe di Siusi, stația de jos', ll: [46.540251, 11.564098], pid: 'ChIJqW6TvX9zeEcRYnQSgy8W-lU' };
const TARG = { ll: [46.4983, 11.3548], q: 'Piazza Walther, Bolzano' }, CAZ = { ll: [46.5011363, 11.3743615], pid: 'ChIJ99ESfhKegkcRpBx6xFWlGEk' };
export const TERME = { ll: [46.669463, 11.1598389], pid: 'ChIJvTB4XVW5gkcRMWplWCX8uBs' };
export const PASI = [
  { min: 0, n: 'Plecare de la Untermoserhof', d: '21 km până la Siusi, circa 30 de minute. Curățați mașina de zăpadă înainte.' },
  { min: 30, n: 'Telecabina, stația de jos', d: 'Via Sciliar 39, Siusi. Parcarea mare în aer liber e gratuită, cea acoperită se plătește. Lăsați circa 20 de minute pentru bilete.', nav: JOS, tel: '+390471709600' },
  { min: 65, n: 'Sus, la Compaccio', d: 'Urcarea ține circa 15 minute. Sunteți la 1.850 m, cu Sassolungo și Sciliar în față.' },
  { min: 70, n: 'Prima plimbare', d: 'Spre Panorama și Laurinhütte, pe poteca de iarnă marcată. Mergeți cât vă place și întoarceți-vă pe același drum.' },
  { min: 130, n: 'Prânz la cabană', d: 'Sunați de dimineață pentru masă. Cabanele sunt mai jos în pagină.', la: 'cabane' },
  { min: 205, n: 'Poze și încă o plimbare', d: 'Lumina e cea mai caldă în ultima oră înainte de apus.' },
  { min: 285, n: 'Coborâre cu telecabina', d: 'Telecabina merge până la 18:00. Nu lăsați coborârea pentru ultima cursă.', cob: 1 },
  { min: 350, n: 'Târgul de Crăciun din Bolzano', d: 'Piazza Walther. Căsuțele sunt deschise 11–19, mâncarea până la 21.', nav: TARG, targ: 1 },
  { min: 440, n: 'Cina și înapoi la cazare', d: 'Cazarea e la câteva minute de centru. Seara ninsoarea e mai probabilă.', nav: CAZ },
];
export const CABANE = [
  { n: 'Huber Schwaige', d: 'La câteva minute de telecabină. Bucătăria 11–16. Brettl, Kaiserschmarren, burger. Are și feluri vegetariene.', p: '20–30 €', tel: '+393351409753', web: 'http://www.huberschwaige.it/', ll: [46.5406631, 11.6138682], pid: 'ChIJk9Wnu_xteEcRcA6J08Gk2RA' },
  { n: 'Laurinhütte', d: 'Pe traseul spre Panorama, circa 30 de minute pe jos, cu vedere spre Sciliar. Deschis 9–17.', p: '10–30 €', tel: '+393387739147', ll: [46.5276711, 11.6194604], pid: 'ChIJnxjCulVseEcRoHtjHH55K4Y' },
  { n: 'Tschötsch Alm', d: 'Pe Bullaccia, cu panoramă peste tot platoul. Deschis 9–17. Supă cu canederli, strudel.', p: '20–30 €', tel: '+393200661425', web: 'http://www.tschoetschalm.com/', ll: [46.5490646, 11.6142474], pid: 'ChIJTR7ON1YNeEcRwJrX58mpBhU' },
  { n: 'Ristorante Bullaccia', d: 'Varianta mai ieftină, deschis 9–17. Canederli cu gulaș, strudel.', p: '10–20 €', tel: '+393463225192', web: 'https://www.bergrestaurant-puflatsch.com/', ll: [46.5515291, 11.6163819], pid: 'ChIJkQZHNlYNeEcRIEAnWU7bFTg' },
  { n: 'Alpina Chalet Grill and Bar', d: 'Varianta elegantă, lângă telecabină. Bucătăria 12–17. Terasă cu foc.', p: '10–40 €', tel: '+390471781308', ll: [46.5430749, 11.6173101], pid: 'ChIJqTPAHlVteEcR3dfzxkfIbC4' },
];
export const TRASEE = [
  ['Ușor: Compaccio, Panorama, Laurinhütte', 'Urcare moderată la început, apoi drum plat. Priveliște spre Sciliar. Întoarcere când doriți.'],
  ['Mai lung: poteca Hans și Paula Steger', 'De la biserica din Compaccio spre Saltria, 4,5 km, puțin peste o oră într-un sens, coborâre la dus și urcare la întors. Se vede Sassolungo. De la Saltria se poate întoarce cu autobuzul.'],
  ['Fără mers mult', 'Pozele bune se fac și din jurul stației de sus. Pe platou circulă sănii trase de cai; prețul se întreabă pe loc.'],
];
export const CAMERE = [['Bullaccia, panoramă', 'https://feratel.com/en/webcams/italy/seiser-alm-puflatsch-bergstation.html'], ['Toate camerele de pe platou', 'https://www.seiser-alm.it/it/webcam/'], ['Alpe di Siusi, din Val Gardena', 'https://www.val-gardena.com/en/webcams-val-gardena-dolomites/webcam-alpe-di-siusi/']];
export const BAGAJ = ['Bocanci impermeabili', 'Mănuși și căciulă', 'Geacă groasă și un strat în plus', 'Ochelari de soare și cremă', 'Telefon încărcat și baterie externă', 'Apă și ceva dulce', 'Card și ceva numerar', 'Șosete de schimb în mașină'];
export const REZERVA = [
  { min: 0, n: 'Plecare spre Merano', d: '35 km pe vale, circa 42 de minute.' },
  { min: 60, n: 'Târgul de Crăciun din Merano', d: 'Pe malul râului Passirio, deschis 10–20. Mâncarea merge și seara.' },
  { min: 180, n: 'Terme Merano', d: 'Deschis 9–21. Bilet de 3 ore: 33 € de adult, 45 € cu saună. Se vând numai cu rezervare.', nav: TERME, tel: '+390473252000', web: 'https://www.termemerano.it/it/' },
  { min: 380, n: 'Promenada luminată și cina', d: 'Kurhaus și arcadele, la câțiva pași de terme.' },
];
