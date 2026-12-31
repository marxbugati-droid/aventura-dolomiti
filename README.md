# Aventura din Dolomiți
Site static (GitHub Pages), fără server și fără chei.

**Schimbarea programului:** editați `js/data.js`.
- `dur` = minute la oprire, `opt: 1` = oprire opțională, `START` = ora plecării, ordinea din `OPRIRI` = ordinea traseului.
- `CONFIRMAT` = ultima poziție anunțată de familie și locurile deja vizitate.
- O oprire cu totul nouă are nevoie și de distanțe în `data/rute.json` (OSRM) și de poze `foto/nume-640.webp` și `foto/nume-1280.webp`.

După orice schimbare, măriți `VERSIUNE` în `sw.js`, apoi publicați pe `main`.

**Ziua de 1 ianuarie:** `js/ziua2.js` (`PASI`, `CABANE`, `REZERVA`).

**Fișiere:** `js/motor.js` calcule și progres · `js/app.js` interfață · `js/harta.js` hartă · `js/meteo.js` vreme · `sw.js` mod offline · `data/credite.json` autorii fotografiilor.

**Versiunea veche:** ramura `backup-v1-30dec-1350` sau eticheta `backup-v1-30dec`.
