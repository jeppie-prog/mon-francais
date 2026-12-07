// Samenstellen van oefensessies.
import * as store from './store.js';
import { retrievability } from './fsrs.js';

const DAY = 864e5;
export const SECONDS_PER_ITEM = 9; // gemiddelde schatting per vraag

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

/** Hoe dringend is een kaart? Hoger = eerst oefenen. */
function urgency(c, now) {
  if (c.state === 'new') return 3;
  if (c.state === 'learning') return 2;
  const r = retrievability((now - c.lastReview) / DAY, c.stability);
  return 1 - r; // 0..1, hoe meer vergeten hoe hoger
}

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/** Verspreid de twee richtingen van hetzelfde woord zodat ze niet direct na elkaar komen. */
function spreadSiblings(cards) {
  const out = [];
  const pending = [];
  for (const c of cards) {
    const near = out.slice(-3).some((o) => o.wordId === c.wordId);
    if (near) pending.push(c);
    else out.push(c);
    for (let i = 0; i < pending.length; i++) {
      if (!out.slice(-3).some((o) => o.wordId === pending[i].wordId)) out.push(pending.splice(i--, 1)[0]);
    }
  }
  return out.concat(pending);
}

/** Aantal toegestane nieuwe woorden nu, rekening houdend met achterstand. */
export async function newWordBudget(settings, dueCount) {
  const today = await store.getToday();
  let remaining = Math.max(0, settings.newPerDay - (today.newWords || 0));
  if (dueCount > settings.reviewLimit) remaining = 0;
  else if (dueCount > settings.reviewLimit / 2) remaining = Math.floor(remaining / 2);
  return remaining;
}

export async function overview() {
  const [words, cards, settings, today] = await Promise.all([store.getWords(), store.getCards(), store.getSettings(), store.getToday()]);
  const eod = endOfToday();
  const due = cards.filter((c) => c.due <= eod);
  const withCards = new Set(cards.map((c) => c.wordId));
  const unseen = words.filter((w) => !withCards.has(w.id) && store.inLists(w, settings.newLists));
  const budget = Math.min(await newWordBudget(settings, due.length), unseen.length);
  const byWord = new Map();
  for (const c of cards) {
    if (!byWord.has(c.wordId)) byWord.set(c.wordId, []);
    byWord.get(c.wordId).push(c);
  }
  let mastered = 0;
  let learned = 0;
  for (const cs of byWord.values()) {
    if (cs.some((c) => c.reps > 0)) learned++;
    if (cs.length === 2 && cs.every(store.isMastered)) mastered++;
  }
  const difficult = cards.filter(store.isDifficult).length;
  return { words, cards, settings, today, due: due.length, newToday: budget, newDoneToday: today.newWords || 0, mastered, learned, difficult, unseen: unseen.length };
}

/**
 * Bouw een sessie.
 * @param {object} o
 *   type:    'heen' | 'terug' | 'vrij'
 *   minutes: 5..20
 *   source:  (vrij) 'all' | 'lists' | 'difficult' | 'wrong' | 'due'
 *   lists:   lijst-id's
 *   dirs:    ['es-nl','nl-es']
 *   mode:    'type' | 'flash' | 'mix'
 *   order:   'smart' | 'random'
 *   withNew: boolean
 */
export async function buildSession(o) {
  const settings = await store.getSettings();
  const [words, cards] = await Promise.all([store.getWords(), store.getCards()]);
  const wordById = new Map(words.map((w) => [w.id, w]));
  const now = Date.now();
  const eod = endOfToday();
  const capacity = Math.max(5, Math.round((o.minutes * 60) / SECONDS_PER_ITEM));
  const dirs = o.dirs && o.dirs.length ? o.dirs : store.DIRS;
  const mode = o.mode || settings.answerMode;
  const valid = cards.filter((c) => wordById.has(c.wordId) && dirs.includes(c.dir));

  let pool = [];
  let newWords = [];
  let label = '';

  if (o.type === 'heen' || o.type === 'terug') {
    const due = valid.filter((c) => c.due <= eod);
    due.sort((a, b) => urgency(b, now) - urgency(a, now));
    pool = due;
    label = o.type === 'heen' ? 'Leren' : 'Opfrissen';
    if (o.type === 'terug') {
      // Na de herhalingen: extra oefening met moeilijke woorden.
      const inPool = new Set(pool.map((c) => c.id));
      const hard = valid.filter((c) => store.isDifficult(c) && !inPool.has(c.id)).sort((a, b) => b.difficulty - a.difficulty);
      pool = pool.concat(hard);
    }
    if (o.withNew ?? o.type === 'heen') {
      const budget = await newWordBudget(settings, due.length);
      const maxForTime = Math.floor((capacity * 0.5) / 3.5);
      const n = Math.min(budget, maxForTime);
      const withCards = new Set(cards.map((c) => c.wordId));
      newWords = words
        .filter((w) => !withCards.has(w.id) && store.inLists(w, settings.newLists))
        .sort((a, b) => a.rank - b.rank)
        .slice(0, n);
    }
  } else {
    label = 'Vrij oefenen';
    let list = valid.filter((c) => store.inLists(wordById.get(c.wordId), o.source === 'lists' ? o.lists : null));
    if (o.source === 'difficult') {
      list = list.filter(store.isDifficult).sort((a, b) => b.difficulty - a.difficulty);
      label = 'Moeilijke woorden';
    } else if (o.source === 'wrong') {
      const since = now - 30 * DAY;
      const reviews = await store.getReviews();
      const wrongIds = new Set(reviews.filter((r) => !r.correct && r.ts >= since).map((r) => r.cardId));
      list = list.filter((c) => wrongIds.has(c.id));
      label = 'Eerder fout';
    } else if (o.source === 'due') {
      list = list.filter((c) => c.due <= eod);
      label = 'Herhalen';
    } else if (o.source === 'lists') {
      label = o.lists.length === 1 ? store.listName(o.lists[0]) : 'Gekozen lijsten';
      if (o.withNew) {
        const withCards = new Set(cards.map((c) => c.wordId));
        newWords = words
          .filter((w) => !withCards.has(w.id) && store.inLists(w, o.lists))
          .sort((a, b) => a.rank - b.rank)
          .slice(0, Math.floor((capacity * 0.5) / 3.5));
      }
    }
    if (o.source !== 'difficult') list.sort((a, b) => urgency(b, now) - urgency(a, now));
    pool = list;
  }

  if (o.order === 'random') shuffle(pool);
  const reviewSlots = Math.max(0, capacity - newWords.length * 3);
  let reviews = spreadSiblings(pool.slice(0, Math.max(reviewSlots, newWords.length ? 0 : capacity)));
  if (o.order === 'random') shuffle(reviews);

  const pickMode = () => (mode === 'mix' ? (Math.random() < 0.5 ? 'flash' : 'type') : mode);
  const queue = reviews.map((c) => ({ id: uid(), kind: 'quiz', cardId: c.id, wordId: c.wordId, dir: c.dir, mode: pickMode(), tries: 0 }));

  // Nieuwe woorden gelijkmatig tussen de herhalingen zetten (na een korte opwarming).
  newWords.forEach((w, i) => {
    const warmup = Math.min(3, queue.length);
    const pos = Math.min(queue.length, warmup + Math.round(((i + 0.5) * Math.max(queue.length - warmup, 0)) / newWords.length) + i);
    queue.splice(pos, 0, { id: uid(), kind: 'intro', wordId: w.id, mode: pickMode() });
  });

  return {
    id: uid(),
    label,
    type: o.type,
    minutes: o.minutes,
    mode,
    dirs,
    startedAt: now,
    elapsedMs: 0,
    queue,
    pos: 0,
    answered: 0,
    correct: 0,
    wrong: 0,
    newCount: 0,
  };
}

/** Na een intro: beide richtingen later in de sessie overhoren. */
export function scheduleAfterIntro(session, wordId, mode) {
  const dirs = session.dirs || store.DIRS;
  const offsets = [2, 5];
  dirs.forEach((dir, i) => {
    const at = Math.min(session.queue.length, session.pos + 1 + offsets[i % 2]);
    // Bij nieuwe woorden eerst herkennen (ES→NL), daarna zelf produceren (NL→ES).
    const ordered = dir === 'es-nl' ? 0 : 1;
    session.queue.splice(at + ordered, 0, { id: uid(), kind: 'quiz', cardId: store.cardId(wordId, dir), wordId, dir, mode, tries: 0 });
  });
}

/** Fout antwoord: kaart een paar vragen later opnieuw. */
export function requeue(session, item) {
  if (item.tries >= 3) return;
  const at = Math.min(session.queue.length, session.pos + 1 + 3);
  session.queue.splice(at, 0, { ...item, id: uid(), tries: (item.tries || 0) + 1, retry: true });
}
