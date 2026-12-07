# Architectuur Mon Français

Deze app is een kopie van [Mi Español](https://github.com/jeppie-prog/mi-espanol), aangepast voor Frans.
Intern heten sommige velden nog `es`, `altEs`, `exEs` en de richtingen `es-nl` / `nl-es`: daar staat het Frans in.
Database (`mon-francais`) en cache (`mon-francais-…`) hebben eigen namen, zodat beide apps naast elkaar werken.

## Uitgangspunten
- **Offline-first**: alles draait op het toestel. Geen server, geen account, geen kosten.
- **Geen build-stap**: wat in de repository staat, is precies wat de browser draait.
- **Leergegevens zijn heilig**: updates mogen ze nooit overschrijven.

## Onderdelen

| Bestand | Rol |
|---|---|
| `index.html`, `css/style.css` | Schil en vormgeving (licht/donker, mobiel eerst) |
| `sw.js` | Service worker: bewaart alle app-bestanden, zodat de app zonder internet start |
| `manifest.webmanifest`, `icons/` | Installatie als app op beginscherm |
| `js/db.js` | IndexedDB: opslag + versie-migraties |
| `js/store.js` | Woorden, kaarten, instellingen, dagstatistieken, bijwerken ingebouwde lijsten |
| `js/fsrs.js` | Spaced-repetition-algoritme FSRS-5 |
| `js/session.js` | Samenstellen van trainingen (leren/opfrissen/vrij), nieuwe woorden doseren |
| `js/answer.js` | Antwoordcontrole (accenten, lidwoorden, alternatieven, tikfouten) |
| `js/csv.js`, `js/backup.js` | CSV-import/export, back-up en terugzetten |
| `js/app.js` | Schermen en navigatie |
| `js/data/seed.js` | Ingebouwde woordenlijsten |

## Gegevensmodel (IndexedDB `mon-francais`)
- `words`: Frans, Nederlands, alternatieven, woordsoort, lijsten, niveau, voorbeeldzinnen, opmerkingen.
- `cards`: per woord twee kaarten (`es-nl` en `nl-es`) met FSRS-stabiliteit, moeilijkheid, volgende datum, aantal keer goed/fout.
- `reviews`: logboek van elk antwoord (voor statistieken en later eventueel het algoritme optimaliseren).
- `days`: per dag aantal vragen, goed/fout, nieuwe woorden, leertijd.
- `meta`: instellingen, gepauzeerde sessie, versie van de ingebouwde lijsten, laatste back-up.

## Updates zonder dataverlies
1. Nieuwe app-code: de service worker downloadt de nieuwe bestanden; de gebruiker tikt op *Bijwerken*.
   IndexedDB wordt daarbij niet aangeraakt.
2. Nieuwe databasestructuur: `DB_VERSION` omhoog + een `if (oldVersion < N)`-blok dat alleen toevoegt.
3. Nieuwe/gecorrigeerde ingebouwde woorden: `SEED_VERSION` omhoog. Nieuwe woorden worden toegevoegd;
   ingebouwde woorden die je zelf bewerkte blijven zoals jij ze maakte; voortgang blijft altijd staan.

## Leersysteem
- **FSRS-5** met standaardparameters, doel 90% onthouden (instelbaar).
- Fout = kaart komt binnen dezelfde sessie terug (3 vragen later) en staat bij de volgende sessie weer klaar.
- Accenten (é è ê à ç …), œ/oe, koppeltekens en lidwoorden (le, la, l', les, un, une, des, du) tellen niet mee bij typen.
- Bijna goed (één tikfout) telt als "moeilijk"; met *Toch goed* corrigeer je de beoordeling.
- Nieuw woord: eerst een kennismakingskaart, daarna in dezelfde sessie FR→NL en NL→FR.
- Nieuwe woorden per dag (standaard 10) worden automatisch beperkt als de herhalingen oplopen.
- "Beheerst" = beide richtingen een stabiliteit van minstens 21 dagen.

## Fase 2 (ideeën)
- Zinnen vertalen en invuloefeningen, werkwoordvervoegingen, uitspraak (Web Speech API, gratis/offline op iOS).
- Synchronisatie laptop ↔ telefoon (bijv. via back-upbestand in iCloud, of een gratis opslagdienst).
- FSRS-parameters optimaliseren op je eigen antwoorden zodra er een paar duizend zijn.
