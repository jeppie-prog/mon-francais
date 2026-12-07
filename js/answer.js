// Controle van getypte antwoorden.
// Accenten, hoofdletters, leestekens en lidwoorden tellen niet mee.

// Franse lidwoorden (le, la, l', les, un, une, des, du, de la, de l') en Nederlandse (de, het, een).
// Na normaliseren is "l'homme" → "l homme", dus "l" en "d" staan hier ook in.
const ARTICLES = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd', 'het', 'een']);

/** Basis-normalisatie: kleine letters, geen accenten (é→e, è→e, ç→c, ô→o …), geen leestekens. */
export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[¿¡!?.,;:"“”'‘’«»…\-–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Verwijder lidwoorden aan het begin ("la gare" → "gare", "l'hôtel" → "hotel", "le/la collègue" → "collegue"). */
export function stripArticle(norm) {
  const parts = norm.split(' ');
  while (parts.length > 1) {
    const first = parts[0].split('/');
    if (first.every((p) => ARTICLES.has(p))) parts.shift();
    else break;
  }
  return parts.join(' ');
}

const FR_ARTICLES = /^(((le|la|les|un|une|des|du)(\/(le|la|les))?\s+)|l['’]\s*)+/;

/** Sleutel om dubbele woorden te herkennen (accenten tellen hier wél: où ≠ ou). */
export function wordKey(text) {
  const t = String(text || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[!?.,;:"“”«»…]/g, ' ').replace(/\s+/g, ' ').trim();
  const bare = t.replace(FR_ARTICLES, '');
  return (bare || t).normalize('NFC');
}

/** Alle geaccepteerde vormen van één verwachte tekst. */
function variantsOf(expected) {
  const out = new Set();
  const raw = String(expected || '').trim();
  if (!raw) return out;
  let forms = [raw];
  // Optionele delen tussen haakjes: "(zich) voelen" → met en zonder "zich"; "petit(e)" → petit, petite.
  if (/\(.*?\)/.test(raw)) forms.push(raw.replace(/\(.*?\)/g, ' '), raw.replace(/[()]/g, ''));
  forms = forms.map(normalize);
  // Mannelijk/vrouwelijk als "heureux/heureuse" (zonder spaties) → beide vormen.
  // Lidwoorden als "le/la" laten we staan: die haalt stripArticle weg.
  for (const f of [...forms]) {
    const parts = f.split(' ');
    const i = parts.findIndex((p) => p.includes('/') && !p.split('/').every((x) => ARTICLES.has(x)));
    if (i >= 0) {
      for (const opt of parts[i].split('/').filter(Boolean)) forms.push([...parts.slice(0, i), opt, ...parts.slice(i + 1)].join(' '));
    }
  }
  for (const n of forms) {
    if (!n) continue;
    out.add(n);
    out.add(stripArticle(n));
  }
  return out;
}

/** Splits een veld met meerdere vertalingen ("huis; woning" of "a | b"). */
export function splitAlternatives(text) {
  return String(text || '')
    .split(/\s*[;|]\s*|\s+\/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Bewerkingsafstand; een omwisseling van twee letters telt als één fout. */
export function levenshtein(a, b) {
  if (a === b) return 0;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/**
 * Controleer een antwoord.
 * @param {string} input          wat de gebruiker typte
 * @param {string[]} expectedList  alle juiste antwoorden (hoofdvertaling + alternatieven)
 * @returns {{result: 'correct'|'almost'|'wrong', match: string|null}}
 */
export function checkAnswer(input, expectedList) {
  const given = normalize(input);
  if (!given) return { result: 'wrong', match: null };
  const givenBare = stripArticle(given);
  let best = null;
  let bestDist = Infinity;
  for (const exp of expectedList) {
    for (const v of variantsOf(exp)) {
      if (v === given || v === givenBare) return { result: 'correct', match: exp };
      const dist = levenshtein(givenBare, stripArticle(v));
      if (dist < bestDist) {
        bestDist = dist;
        best = { exp, len: stripArticle(v).length };
      }
    }
  }
  if (best) {
    const allowed = best.len >= 9 ? 2 : best.len >= 4 ? 1 : 0;
    if (bestDist <= allowed) return { result: 'almost', match: best.exp };
  }
  return { result: 'wrong', match: null };
}

/** Juiste antwoorden voor een woord in een bepaalde richting. */
export function expectedFor(word, dir) {
  if (dir === 'nl-es') return [word.es, ...(word.altEs || [])];
  return [...splitAlternatives(word.nl), ...(word.alt || [])];
}
