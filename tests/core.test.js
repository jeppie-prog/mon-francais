import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswer, normalize, wordKey } from '../js/answer.js';
import { schedule } from '../js/fsrs.js';
import { csvToWords, wordsToCSV } from '../js/csv.js';
import { parseSeed, LISTS } from '../js/data/seed.js';

test('normaliseren: accenten, hoofdletters, leestekens', () => {
  assert.equal(normalize('Ça va ?'), 'ca va');
  assert.equal(normalize('Très bien'), 'tres bien');
  assert.equal(normalize('la sœur'), 'la soeur');
  assert.equal(normalize("l'hôtel"), 'l hotel');
  assert.equal(wordKey('la gare'), 'gare');
  assert.equal(wordKey("l'hôtel"), 'hôtel');
  assert.notEqual(wordKey('où'), wordKey('ou'));
  assert.equal(wordKey("d'accord"), "d'accord");
});

test('antwoorden controleren', () => {
  assert.equal(checkAnswer('gare', ['la gare']).result, 'correct');
  assert.equal(checkAnswer('la gare', ['la gare']).result, 'correct');
  assert.equal(checkAnswer('hotel', ["l'hôtel"]).result, 'correct');
  assert.equal(checkAnswer("l'hotel", ["l'hôtel"]).result, 'correct');
  assert.equal(checkAnswer('le hotel', ["l'hôtel"]).result, 'correct');
  assert.equal(checkAnswer('les legumes', ['les légumes']).result, 'correct');
  assert.equal(checkAnswer('soeur', ['la sœur']).result, 'correct');
  assert.equal(checkAnswer('ca va', ['ça va']).result, 'correct');
  assert.equal(checkAnswer('fenetre', ['la fenêtre']).result, 'correct');
  assert.equal(checkAnswer('station', ['het station']).result, 'correct');
  assert.equal(checkAnswer('weer', ['de tijd', 'het weer']).result, 'correct');
  assert.equal(checkAnswer('petite', ['petit(e)']).result, 'correct');
  assert.equal(checkAnswer('petit', ['petit(e)']).result, 'correct');
  assert.equal(checkAnswer('heureuse', ['heureux/heureuse']).result, 'correct');
  assert.equal(checkAnswer('heureux', ['heureux/heureuse']).result, 'correct');
  assert.equal(checkAnswer('collegue', ['le/la collègue']).result, 'correct');
  assert.equal(checkAnswer('peut etre', ['peut-être']).result, 'correct');
  assert.equal(checkAnswer('peut-etre', ['peut-être']).result, 'correct');
  assert.equal(checkAnswer('pas', ['ne … pas', 'pas']).result, 'correct');
  assert.equal(checkAnswer('meeneemen', ['(mee)brengen', 'meenemen']).result, 'almost');
  assert.equal(checkAnswer('brengen', ['(mee)brengen']).result, 'correct');
  assert.equal(checkAnswer('fenetere', ['la fenêtre']).result, 'almost');
  assert.equal(checkAnswer('train', ['la voiture']).result, 'wrong');
  assert.equal(checkAnswer('', ['la voiture']).result, 'wrong');
  assert.equal(checkAnswer('e', ['petit(e)']).result, 'wrong');
  assert.equal(checkAnswer('ja', ['jij']).result, 'wrong'); // korte woorden: geen tikfout-tolerantie
});

test('FSRS: goed antwoord geeft steeds langere intervallen', () => {
  let c = { reps: 0 };
  const day = 864e5;
  let t = new Date(2026, 0, 1, 9).getTime();
  const ivls = [];
  for (let i = 0; i < 5; i++) {
    c = schedule(c, 3, t);
    ivls.push(c.interval);
    t = c.due + 9 * 3600e3;
  }
  for (let i = 1; i < ivls.length; i++) assert.ok(ivls[i] > ivls[i - 1], `oplopend: ${ivls}`);
  assert.equal(c.reps, 5);
  assert.equal(c.correct, 5);
  // Fout: direct weer aan de beurt, stabiliteit omlaag
  const before = c.stability;
  const f = schedule(c, 1, c.due + day * 3);
  assert.equal(f.state, 'learning');
  assert.ok(f.stability < before);
  assert.equal(f.lapses, 1);
  assert.ok(f.due <= c.due + day * 3);
});

test('FSRS: fout bij nieuw woord, daarna goed op dezelfde dag → 1 dag', () => {
  const t = Date.now();
  const a = schedule({ reps: 0 }, 1, t);
  const b = schedule(a, 3, t + 60000);
  assert.ok(b.interval >= 1 && b.interval <= 2, `interval ${b.interval}`);
});

test('CSV: puntkomma, aanhalingstekens, koptekst', () => {
  const csv = 'frans;nederlands;alternatieven;categorie\n"la gare";het station;;Les 1\nle portable;"de mobiel; de gsm";mobieltje|telefoon;Les 1\n;leeg;;\n';
  const { words, errors, listNames } = csvToWords(csv);
  assert.equal(words.length, 2);
  assert.equal(words[1].nl, 'de mobiel; de gsm');
  assert.deepEqual(words[1].alt, ['mobieltje', 'telefoon']);
  assert.deepEqual(words[0].lists, ['les-1']);
  assert.equal(listNames['les-1'], 'Les 1');
  assert.equal(errors.length, 1);
  const back = csvToWords(wordsToCSV(words));
  assert.equal(back.words.length, 2);
  assert.equal(back.words[1].nl, 'de mobiel; de gsm');
});

test('CSV: komma als scheidingsteken', () => {
  const { words } = csvToWords('frans,nederlands\nle train,de trein\n');
  assert.equal(words[0].es, 'le train');
});

test('Woordenlijsten: geldig en zonder dubbele id\'s', () => {
  const words = parseSeed();
  const ids = new Set();
  for (const w of words) {
    assert.ok(!ids.has(w.id), 'dubbel id ' + w.id);
    ids.add(w.id);
    assert.ok(w.es && w.nl, 'leeg veld bij ' + w.id);
    for (const l of w.lists) assert.ok(LISTS.some((x) => x.id === l), 'onbekende lijst ' + l);
  }
  const verbs = words.filter((w) => w.lists.includes('werkwoorden'));
  console.log(`  ${words.length} woorden, ${verbs.length} werkwoorden`);
  assert.ok(words.length > 400);
});
