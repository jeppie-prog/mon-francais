# Mon Français

App om Franse woordenschat te leren: werkt volledig offline, op iPhone en laptop.

- **Slim herhalen** met het FSRS-algoritme (zelfde familie als Anki), per woord én per vertaalrichting.
- **Leren / Opfrissen**: één tik voor een training van 5, 10, 15 of 20 minuten.
- **Typen** (NL→FR en FR→NL) of **flashcards**. Accenten (é, è, ê, à, ç …), hoofdletters en lidwoorden (le, la, l', les) tellen niet mee.
- **Ruim 550 woorden** om mee te beginnen (veelgebruikte woorden en alledaagse thema's), uit te breiden via **CSV**.
- **Back-up** als bestand; je leergegevens verlaten je toestel nooit.

## De app gebruiken

Open **https://jeppie-prog.github.io/mon-francais/**

### Installeren op iPhone
1. Open de link hierboven in **Safari** (niet Chrome).
2. Wacht een paar seconden tot de app geladen is.
3. Tik op de **deel-knop** (vierkant met pijl omhoog) → **Zet op beginscherm** → **Voeg toe**.
4. Open de app voortaan via het icoon op je beginscherm.

### Offline-test
1. Open de app één keer met internet (via het icoon).
2. Zet je iPhone in vliegtuigmodus.
3. Open de app, doe een training, sluit de app (omhoog vegen).
4. Open opnieuw: je voortgang is er nog.

### Belangrijk: back-ups
iOS kan gegevens van websites opruimen als je een app lang niet gebruikt.
Als app op het beginscherm is dat risico klein, maar maak toch **wekelijks een back-up**
(⚙︎ → Back-up maken → *Bewaar in Bestanden*, bijvoorbeeld in iCloud Drive). De app herinnert je eraan.

## Woordenlijsten toevoegen (CSV)

Lijsten → *CSV importeren*. Je kunt een bestand kiezen of tekst plakken. Voorbeeld:

```
frans;nederlands;alternatieven;woordsoort;categorie;niveau;voorbeeld_fr;voorbeeld_nl;opmerkingen
la boulangerie;de bakker;bakkerij;zn;Les 3;A1;Je vais à la boulangerie.;Ik ga naar de bakker.;
```

In de app staat een kant-en-klare prompt voor ChatGPT of Claude om zulke lijsten te maken.
Dubbele woorden worden herkend en samengevoegd.

## Voor ontwikkelaars

Geen build-stap: gewone HTML, CSS en JavaScript-modules. Zie [docs/ARCHITECTUUR.md](docs/ARCHITECTUUR.md).

```
npm test          # unit-tests (Node 20+)
npm start         # lokale server op http://localhost:8080
```

**Bij elke release:** verhoog `CACHE_VERSION` in `sw.js` (anders zien gebruikers de update niet)
en `APP_VERSION` in `js/app.js`. Woordenlijst aangepast? Verhoog ook `SEED_VERSION` in `js/data/seed.js`.
