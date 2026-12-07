// FSRS-5 (Free Spaced Repetition Scheduler), compacte implementatie.
// Bron van het algoritme: https://github.com/open-spaced-repetition (MIT).
// Ratings: 1 = Opnieuw (fout), 2 = Moeilijk, 3 = Goed, 4 = Makkelijk.
//
// Per kaart bewaren we:
//   stability  (S): aantal dagen waarna de kans dat je het nog weet 90% is
//   difficulty (D): 1 (makkelijk) .. 10 (moeilijk)
//   lastReview: tijdstip (ms) van de laatste herhaling
//   due:        tijdstip (ms) waarop de kaart weer aan de beurt is

export const DEFAULT_W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575,
  0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
];

const DECAY = -0.5;
const FACTOR = 19 / 81;
const DAY = 24 * 60 * 60 * 1000;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function retrievability(elapsedDays, stability) {
  if (!stability) return 0;
  return Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / stability, DECAY);
}

export function intervalDays(stability, retention = 0.9) {
  return (stability / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1);
}

const initDifficulty = (w, g) => clamp(w[4] - Math.exp(w[5] * (g - 1)) + 1, 1, 10);

function nextDifficulty(w, d, g) {
  const delta = -w[6] * (g - 3);
  const damped = d + (delta * (10 - d)) / 9;
  return clamp(w[7] * initDifficulty(w, 4) + (1 - w[7]) * damped, 1, 10);
}

function recallStability(w, d, s, r, g) {
  const hard = g === 2 ? w[15] : 1;
  const easy = g === 4 ? w[16] : 1;
  return s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1) * hard * easy);
}

function forgetStability(w, d, s, r) {
  const sf = w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r));
  return Math.min(sf, s);
}

const shortTermStability = (w, s, g) => s * Math.exp(w[17] * (g - 3 + w[18]));

/** Begin van de lokale dag (00:00) voor een tijdstip. */
export function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Voeg n kalenderdagen toe (veilig rond zomer-/wintertijd). */
export function addDays(ts, n) {
  const d = new Date(ts);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

/**
 * Verwerk één antwoord. Geeft een NIEUW kaartobject terug (origineel blijft ongewijzigd).
 * @param {object} card  kaart met o.a. state, stability, difficulty, lastReview
 * @param {1|2|3|4} g    rating
 * @param {number} now   tijdstip in ms
 * @param {object} opts  { retention, maxInterval, w }
 */
export function schedule(card, g, now = Date.now(), opts = {}) {
  const w = opts.w || DEFAULT_W;
  const retention = opts.retention || 0.9;
  const maxInterval = opts.maxInterval || 365 * 3;
  let s = card.stability;
  let d = card.difficulty;
  const isNew = !card.reps || !s;

  if (isNew) {
    s = w[g - 1];
    d = initDifficulty(w, g);
  } else {
    const elapsed = (now - (card.lastReview || now)) / DAY;
    if (elapsed < 1) {
      s = shortTermStability(w, s, g);
    } else {
      const r = retrievability(elapsed, s);
      s = g === 1 ? forgetStability(w, d, s, r) : recallStability(w, d, s, r, g);
    }
    d = nextDifficulty(w, d, g);
  }
  s = clamp(s, 0.1, 36500);

  let due;
  let ivl = 0;
  let state;
  if (g === 1) {
    // Fout: komt in dezelfde sessie terug en staat ook bij de volgende sessie klaar.
    state = 'learning';
    due = now;
  } else {
    state = 'review';
    ivl = clamp(Math.round(intervalDays(s, retention)), 1, maxInterval);
    due = addDays(startOfDay(now), ivl);
  }

  return {
    ...card,
    state,
    stability: s,
    difficulty: d,
    lastReview: now,
    due,
    interval: ivl,
    reps: (card.reps || 0) + 1,
    lapses: (card.lapses || 0) + (g === 1 && !isNew ? 1 : 0),
    correct: (card.correct || 0) + (g > 1 ? 1 : 0),
    wrong: (card.wrong || 0) + (g === 1 ? 1 : 0),
  };
}

/** Kaart die je al kent ("Ken ik al"): direct een lange stabiliteit. */
export function markKnown(card, now = Date.now()) {
  return schedule({ ...card, reps: 0, stability: 0 }, 4, now);
}
