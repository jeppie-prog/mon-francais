// Bovenlaag op de database: woorden, kaarten, instellingen en dagstatistieken.
import * as db from './db.js';
import { schedule, markKnown } from './fsrs.js';
import { wordKey, normalize, splitAlternatives, stripArticle } from './answer.js';
import { SEED_VERSION, LISTS, parseSeed } from './data/seed.js';

export const DIRS = ['es-nl', 'nl-es'];
export const MASTERED_DAYS = 21; // stabiliteit vanaf 21 dagen = "beheerst"

export const DEFAULT_SETTINGS = {
  newPerDay: 10,
  retention: 0.9,
  defaultMinutes: 15,
  answerMode: 'type', // 'type' | 'flash' | 'mix'
  reviewLimit: 120, // boven dit aantal openstaande herhalingen: minder nieuwe woorden
  newLists: [], // leeg = alle lijsten, op volgorde
};

export const cardId = (wordId, dir) => `${wordId}:${dir}`;

export function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export async function getSettings() {
  return { ...DEFAULT_SETTINGS, ...(await db.getMeta('settings', {})) };
}

export async function saveSettings(patch) {
  const s = { ...(await getSettings()), ...patch };
  await db.setMeta('settings', s);
  return s;
}

// ---------- Woorden ----------

let wordCache = null;
export async function getWords() {
  if (!wordCache) wordCache = await db.getAll('words');
  return wordCache;
}
export const invalidate = () => { wordCache = null; };

let customListNames = {};
export async function loadListNames() {
  customListNames = await db.getMeta('listNames', {});
}
export async function addListNames(names) {
  const builtin = new Set(LISTS.map((l) => l.id));
  for (const [id, name] of Object.entries(names || {})) if (!builtin.has(id)) customListNames[id] = name;
  await db.setMeta('listNames', customListNames);
}
export function listName(id) {
  const l = LISTS.find((x) => x.id === id);
  if (l) return l.name;
  if (customListNames[id]) return customListNames[id];
  if (id === 'eigen') return 'Eigen woorden';
  return id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

export function allListIds(words) {
  const ids = LISTS.map((l) => l.id);
  for (const w of words) for (const l of w.lists || []) if (!ids.includes(l)) ids.push(l);
  return ids;
}

function slug(text) {
  return normalize(text).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'woord';
}

/** Vul een woordobject aan met standaardvelden. */
export function cleanWord(w) {
  const arr = (v) => (Array.isArray(v) ? v : splitAlternatives(v)).map((s) => String(s).trim()).filter(Boolean);
  return {
    id: w.id,
    es: String(w.es || '').trim(),
    nl: String(w.nl || '').trim(),
    alt: arr(w.alt),
    altEs: arr(w.altEs),
    pos: String(w.pos || '').trim(),
    lists: [...new Set(arr(w.lists))],
    level: String(w.level || '').trim().toUpperCase(),
    exEs: String(w.exEs || '').trim(),
    exNl: String(w.exNl || '').trim(),
    notes: String(w.notes || '').trim(),
    source: w.source || 'user',
    rank: w.rank ?? 1e9,
    edited: !!w.edited,
    key: wordKey(w.es),
    created: w.created || Date.now(),
  };
}

/** Is `b` hetzelfde woord als `a`? Zelfde Frans én een overlappende vertaling. */
function isDuplicate(a, b) {
  if (a.key !== b.key) return false;
  const tr = (w) => new Set([...splitAlternatives(w.nl), ...(w.alt || [])].map((t) => stripArticle(normalize(t))));
  const ta = tr(a);
  for (const t of tr(b)) if (ta.has(t)) return true;
  return false;
}

/**
 * Voeg woorden toe zonder dubbelingen.
 * Bestaand woord: lijsten worden samengevoegd en lege velden aangevuld; niets wordt overschreven.
 */
export async function addWords(incoming, { source = 'user' } = {}) {
  const existing = await db.getAll('words');
  const byKey = new Map();
  for (const w of existing) {
    if (!byKey.has(w.key)) byKey.set(w.key, []);
    byKey.get(w.key).push(w);
  }
  const ids = new Set(existing.map((w) => w.id));
  const toWrite = new Map();
  let added = 0, merged = 0, skipped = 0;
  for (const raw of incoming) {
    if (!raw.es || !raw.nl) { skipped++; continue; }
    const w = cleanWord({ ...raw, source });
    const dup = (byKey.get(w.key) || []).find((e) => isDuplicate(e, w));
    if (dup) {
      const m = { ...dup, lists: [...new Set([...(dup.lists || []), ...w.lists])] };
      for (const f of ['pos', 'level', 'exEs', 'exNl', 'notes']) if (!m[f] && w[f]) m[f] = w[f];
      m.alt = [...new Set([...(m.alt || []), ...w.alt])];
      toWrite.set(m.id, m);
      Object.assign(dup, m);
      merged++;
      continue;
    }
    let id = w.id || `${source === 'builtin' ? 'b' : 'u'}-${slug(w.es)}`;
    let n = 2;
    const base = id;
    while (ids.has(id)) id = `${base}-${n++}`;
    w.id = id;
    ids.add(id);
    if (!byKey.has(w.key)) byKey.set(w.key, []);
    byKey.get(w.key).push(w);
    toWrite.set(id, w);
    added++;
  }
  await db.putMany('words', [...toWrite.values()]);
  invalidate();
  return { added, merged, skipped };
}

export async function saveWord(word) {
  const w = cleanWord({ ...word, edited: true });
  if (!w.id) {
    const res = await addWords([w]);
    return res;
  }
  await db.put('words', w);
  invalidate();
  return { added: 0, merged: 0, skipped: 0 };
}

export async function deleteWord(id) {
  await db.writeTx(['words', 'cards'], (os) => {
    os.words.delete(id);
    for (const d of DIRS) os.cards.delete(cardId(id, d));
  });
  invalidate();
}

/**
 * Ingebouwde woordenlijsten bijwerken na een app-update.
 * - Nieuwe woorden worden toegevoegd.
 * - Ingebouwde woorden die je NIET zelf hebt aangepast krijgen tekstcorrecties.
 * - Kaarten/voortgang worden nooit aangeraakt.
 */
export async function syncSeed() {
  const stored = await db.getMeta('seedVersion', 0);
  if (stored >= SEED_VERSION) return null;
  const seedWords = parseSeed();
  const existing = new Map((await db.getAll('words')).map((w) => [w.id, w]));
  const fresh = [];
  const updates = [];
  for (const sw of seedWords) {
    const cur = existing.get(sw.id);
    if (!cur) { fresh.push(sw); continue; }
    const lists = [...new Set([...(cur.lists || []), ...sw.lists])];
    if (cur.edited) updates.push({ ...cur, lists });
    else updates.push({ ...cleanWord({ ...sw, source: 'builtin', created: cur.created }), lists });
  }
  if (updates.length) await db.putMany('words', updates);
  const res = await addWords(fresh, { source: 'builtin' });
  await db.setMeta('seedVersion', SEED_VERSION);
  invalidate();
  return res;
}

// ---------- Kaarten ----------

export const getCards = () => db.getAll('cards');

export function newCard(wordId, dir) {
  return { id: cardId(wordId, dir), wordId, dir, state: 'new', reps: 0, lapses: 0, correct: 0, wrong: 0, stability: 0, difficulty: 0, due: Date.now(), lastReview: null, introduced: Date.now() };
}

/** Nieuw woord geïntroduceerd: maak kaarten voor beide richtingen. */
export async function introduceWord(wordId, { known = false } = {}) {
  const now = Date.now();
  const cards = DIRS.map((d) => (known ? { ...markKnown(newCard(wordId, d), now), known: true } : newCard(wordId, d)));
  await db.writeTx(['cards', 'days'], async (os) => {
    for (const c of cards) os.cards.put(c);
    await bumpDay(os.days, { newWords: 1 });
  });
  return cards;
}

function bumpDay(daysStore, delta) {
  return new Promise((resolve, reject) => {
    const date = dayKey();
    const req = daysStore.get(date);
    req.onsuccess = () => {
      const d = req.result || { date, reviews: 0, correct: 0, wrong: 0, newWords: 0, ms: 0 };
      for (const [k, v] of Object.entries(delta)) d[k] = (d[k] || 0) + v;
      daysStore.put(d);
      resolve(d);
    };
    req.onerror = () => reject(req.error);
  });
}

/** Sla een antwoord op: kaart bijwerken + logregel + dagtelling, in één transactie. */
export async function recordAnswer(card, rating, { ms = 0, mode = 'type' } = {}) {
  const settings = await getSettings();
  const now = Date.now();
  const next = schedule(card, rating, now, { retention: settings.retention });
  const ok = rating > 1;
  await db.writeTx(['cards', 'reviews', 'days'], async (os) => {
    os.cards.put(next);
    os.reviews.put({ cardId: card.id, wordId: card.wordId, dir: card.dir, rating, correct: ok, ts: now, ms: Math.min(ms, 60000), mode });
    await bumpDay(os.days, { reviews: 1, correct: ok ? 1 : 0, wrong: ok ? 0 : 1 });
  });
  return next;
}

export async function addStudyTime(ms) {
  if (ms <= 0) return;
  await db.writeTx(['days'], (os) => bumpDay(os.days, { ms: Math.round(ms) }));
}

export async function getToday() {
  return (await db.get('days', dayKey())) || { date: dayKey(), reviews: 0, correct: 0, wrong: 0, newWords: 0, ms: 0 };
}

export const getDays = () => db.getAll('days');
export const getReviews = () => db.getAll('reviews');

export async function resetCard(wordId) {
  await db.writeTx(['cards'], (os) => { for (const d of DIRS) os.cards.delete(cardId(wordId, d)); });
}

/** Lijst-filters: woord hoort bij lijst? */
export const inLists = (w, lists) => !lists || !lists.length || (w.lists || []).some((l) => lists.includes(l));

export function isDifficult(c) {
  if (!c || !c.reps) return false;
  return c.state === 'learning' || c.wrong >= 2 || c.lapses >= 2 || c.difficulty >= 7 || (c.reps >= 3 && c.wrong / c.reps >= 0.3);
}
export const isMastered = (c) => !!c && c.state === 'review' && c.stability >= MASTERED_DAYS;
