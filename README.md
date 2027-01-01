# Aventura din Dolomiți
Ghid de excursie pentru trei zile: 30 decembrie 2026 (Lago di Braies, Tre Cime), 1 ianuarie 2027 (Alpe di Siusi, Obereggen) și 2 ianuarie 2027 (Urban, QC Spa Dolomiti; `js/doi/`).

- `js/nucleu.js`: singura sursă pentru ziua activă; adrese `#<zi>/<secțiune>/<detaliu>`
- `js/app.js`, `js/data.js`, `js/motor.js`, `js/harta.js`: 30 decembrie
- `js/ian/`: 1 ianuarie (date, motor de program, hartă, vreme, interfață)
- Datele și progresul fiecărei zile și ale fiecărui plan se salvează separat, doar în browser.

Site static, fără chei și fără server. Surse foto: `data/credite.json`. Hărți © OpenStreetMap, rute OSRM, vreme Open-Meteo, cu MET Norway ca rezervă.
La fiecare publicare se schimbă `VERSIUNE` în `sw.js`.
