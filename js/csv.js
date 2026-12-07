// CSV-import en -export van woordenlijsten.
// Kolommen (koptekst verplicht, volgorde vrij):
//   frans;nederlands;alternatieven;frans_alternatieven;woordsoort;categorie;niveau;voorbeeld_fr;voorbeeld_nl;opmerkingen
// Meerdere waarden in één cel scheiden met "|" (bijv. categorie "eten|reizen").

export const COLUMNS = ['frans', 'nederlands', 'alternatieven', 'frans_alternatieven', 'woordsoort', 'categorie', 'niveau', 'voorbeeld_fr', 'voorbeeld_nl', 'opmerkingen'];

const ALIASES = {
  frans: ['frans', 'fr', 'french', 'francais', 'français', 'woord'],
  nederlands: ['nederlands', 'nl', 'dutch', 'vertaling'],
  alternatieven: ['alternatieven', 'alt', 'alternatives', 'alternatieve vertalingen'],
  frans_alternatieven: ['frans_alternatieven', 'alt_fr', 'synonymes', 'synoniemen'],
  woordsoort: ['woordsoort', 'pos', 'type'],
  categorie: ['categorie', 'category', 'lijst', 'lijsten', 'lists'],
  niveau: ['niveau', 'level'],
  voorbeeld_fr: ['voorbeeld_fr', 'voorbeeldzin', 'example_fr', 'exemple'],
  voorbeeld_nl: ['voorbeeld_nl', 'example_nl', 'voorbeeldzin_nl'],
  opmerkingen: ['opmerkingen', 'opmerking', 'notes', 'notities'],
};

/** Robuuste CSV-parser (aanhalingstekens, puntkomma/komma/tab automatisch herkend). */
export function parseCSV(text) {
  text = String(text || '').replace(/^﻿/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const counts = { ';': 0, ',': 0, '\t': 0 };
  let inQ = false;
  for (const ch of firstLine) {
    if (ch === '"') inQ = !inQ;
    else if (!inQ && ch in counts) counts[ch]++;
  }
  const delim = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][1] > 0 ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] : ';';

  const rows = [];
  let row = [];
  let field = '';
  inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQ = false;
      } else field += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === delim) { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  return rows;
}

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const split = (s) => String(s || '').split('|').map((x) => x.trim()).filter(Boolean);

/**
 * Zet CSV-tekst om naar woordobjecten.
 * @param {string} text
 * @param {string} defaultList  lijst voor rijen zonder categorie
 * @returns {{words: object[], errors: string[]}}
 */
export function csvToWords(text, defaultList = '') {
  const rows = parseCSV(text);
  const errors = [];
  if (!rows.length) return { words: [], errors: ['Het bestand is leeg.'] };
  const header = rows[0].map(norm);
  const idx = {};
  for (const [col, names] of Object.entries(ALIASES)) {
    const i = header.findIndex((h) => names.map(norm).includes(h));
    if (i >= 0) idx[col] = i;
  }
  let body = rows.slice(1);
  if (idx.frans === undefined || idx.nederlands === undefined) {
    // Geen herkenbare koptekst: neem standaardvolgorde aan.
    COLUMNS.forEach((c, i) => (idx[c] = i));
    body = rows;
    errors.push('Geen koptekst gevonden; standaardvolgorde van kolommen aangenomen.');
  }
  const get = (r, c) => (idx[c] !== undefined ? (r[idx[c]] || '').trim() : '');
  const words = [];
  const listNames = {};
  body.forEach((r, n) => {
    const es = get(r, 'frans');
    const nl = get(r, 'nederlands');
    if (!es || !nl) {
      errors.push(`Regel ${n + 2}: Frans of Nederlands ontbreekt, overgeslagen.`);
      return;
    }
    const lists = split(get(r, 'categorie')).map((name) => {
      const id = slugList(name);
      listNames[id] = name;
      return id;
    });
    words.push({
      es,
      nl: nl.replace(/\s*\|\s*/g, '; '),
      alt: split(get(r, 'alternatieven')),
      altEs: split(get(r, 'frans_alternatieven')),
      pos: get(r, 'woordsoort'),
      lists: lists.length ? lists : defaultList ? [defaultList] : ['eigen'],
      level: get(r, 'niveau'),
      exEs: get(r, 'voorbeeld_fr'),
      exNl: get(r, 'voorbeeld_nl'),
      notes: get(r, 'opmerkingen'),
    });
  });
  return { words, errors, listNames };
}

/** Lijstnamen netjes maken: "Les 1 Taalhuis" → "les-1-taalhuis". */
export function slugList(name) {
  return norm(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'eigen';
}

const esc = (v) => {
  const s = String(v ?? '');
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function wordsToCSV(words) {
  const lines = [COLUMNS.join(';')];
  for (const w of words) {
    lines.push([w.es, w.nl, (w.alt || []).join('|'), (w.altEs || []).join('|'), w.pos, (w.lists || []).join('|'), w.level, w.exEs, w.exNl, w.notes].map(esc).join(';'));
  }
  return '﻿' + lines.join('\r\n');
}
