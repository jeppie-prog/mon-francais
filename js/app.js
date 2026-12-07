// Mon Français – gebruikersinterface.
import * as store from './store.js';
import * as db from './db.js';
import { buildSession, overview, scheduleAfterIntro, requeue } from './session.js';
import { checkAnswer, expectedFor, normalize } from './answer.js';
import { csvToWords, wordsToCSV, slugList } from './csv.js';
import { makeBackup, restoreBackup, backupFilename, shareOrDownload } from './backup.js';
import { LISTS } from './data/seed.js';

export const APP_VERSION = '1.0.0';

const POS = { zn: 'zelfst. nw.', ww: 'werkwoord', bn: 'bijv. nw.', bw: 'bijwoord', vnw: 'voornaamwoord', vz: 'voorzetsel', vw: 'voegwoord', tw: 'telwoord', tsw: 'tussenwerpsel', uitdr: 'uitdrukking' };
const DIR_LABEL = { 'es-nl': 'Frans → Nederlands', 'nl-es': 'Nederlands → Frans' };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const main = () => $('#main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const fmtMin = (ms) => {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} u ${m % 60} min`;
};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 3000);
}

// ---------------- Router ----------------

const routes = {
  home: renderHome,
  lijsten: renderLists,
  lijst: renderList,
  woord: renderWordEdit,
  oefenen: renderPractice,
  stats: renderStats,
  instellingen: renderSettings,
  sessie: renderSession,
  import: renderImport,
};

async function route() {
  const [name, ...rest] = (location.hash.slice(1) || 'home').split('/');
  const fn = routes[name] || renderHome;
  if (name !== 'sessie') await leaveSession();
  main().onclick = null;
  document.body.classList.toggle('in-session', name === 'sessie');
  $$('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === (name === 'lijst' || name === 'woord' || name === 'import' ? 'lijsten' : name)));
  try {
    await fn(...rest.map(decodeURIComponent));
  } catch (e) {
    console.error(e);
    main().innerHTML = `<div class="card error">Er ging iets mis: ${esc(e.message)}</div>`;
  }
  window.scrollTo(0, 0);
}

const go = (hash) => {
  if (location.hash === '#' + hash) route();
  else location.hash = hash;
};

// ---------------- Home ----------------

async function renderHome() {
  const o = await overview();
  const paused = await db.getMeta('session');
  const lastBackup = await db.getMeta('lastBackup', 0);
  const needBackup = o.learned > 10 && Date.now() - lastBackup > 7 * 864e5;
  const mins = o.settings.defaultMinutes;
  const t = o.today;
  main().innerHTML = `
    ${paused ? `
      <div class="card accent">
        <div class="row between"><div><strong>${esc(paused.label)} gepauzeerd</strong><div class="muted">${Math.max(0, paused.queue.length - paused.pos)} vragen over</div></div>
        <button class="btn primary" data-act="resume">Hervatten</button></div>
        <button class="link danger small" data-act="discard">Sessie stoppen</button>
      </div>` : ''}
    ${needBackup ? `<div class="card warn"><strong>Tijd voor een back-up</strong><p class="muted">Je voortgang staat alleen op dit toestel. Maak wekelijks een back-up.</p><a class="btn" href="#instellingen">Naar back-up</a></div>` : ''}
    <section class="stats-grid">
      <div class="tile"><div class="num">${o.due}</div><div class="lbl">te herhalen</div></div>
      <div class="tile"><div class="num">${o.newToday}</div><div class="lbl">nieuwe woorden klaar</div></div>
      <div class="tile"><div class="num">${o.mastered}</div><div class="lbl">beheerst</div></div>
    </section>
    <section class="card">
      <div class="lbl-row"><span>Vandaag</span><span class="muted">${t.reviews} vragen · ${pct(t.correct, t.reviews)}% goed · ${fmtMin(t.ms)}</span></div>
      <div class="bar"><span style="width:${Math.min(100, pct(t.ms, 20 * 60000))}%"></span></div>
      <div class="muted small">${fmtMin(t.ms)} van 20 min · ${o.newDoneToday} van ${o.settings.newPerDay} nieuwe woorden</div>
    </section>
    <section class="card">
      <h2>Training starten</h2>
      <div class="chips" role="group" aria-label="Duur">
        ${[5, 10, 15, 20].map((m) => `<button class="chip ${m === mins ? 'on' : ''}" data-min="${m}">${m} min</button>`).join('')}
      </div>
      <button class="btn big primary" data-act="start" data-type="heen">
        <span>Leren</span><small>herhalen + nieuwe woorden</small>
      </button>
      <button class="btn big" data-act="start" data-type="terug">
        <span>Opfrissen</span><small>herhalen + moeilijke woorden</small>
      </button>
    </section>
    <p class="muted center small">${o.words.length} woorden in de app · ${o.learned} geleerd</p>
  `;
  main().onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.min) {
      await store.saveSettings({ defaultMinutes: +b.dataset.min });
      renderHome();
    } else if (b.dataset.act === 'start') {
      if (paused && !confirm('Er is nog een gepauzeerde sessie. Die stoppen en een nieuwe beginnen?')) return;
      await startSession({ type: b.dataset.type, minutes: mins });
    } else if (b.dataset.act === 'resume') go('sessie');
    else if (b.dataset.act === 'discard') {
      if (confirm('Sessie stoppen? Je antwoorden tot nu toe blijven bewaard.')) {
        await db.setMeta('session', null);
        renderHome();
      }
    }
  };
}

async function startSession(opts) {
  const s = await buildSession(opts);
  if (!s.queue.length) {
    toast(opts.type === 'vrij' ? 'Geen woorden gevonden voor deze keuze.' : 'Niets te oefenen. Verhoog het aantal nieuwe woorden of oefen vrij.');
    return;
  }
  await db.setMeta('session', s);
  go('sessie');
}

// ---------------- Sessie ----------------

let S = null; // actieve sessie
let segStart = 0; // begin van huidig actief tijdsegment
let timerId = null;
let itemShownAt = 0;
let pending = null; // antwoord dat nog bevestigd moet worden

function activeElapsed() {
  return S ? S.elapsedMs + (segStart ? Date.now() - segStart : 0) : 0;
}

async function flushTime() {
  if (!S || !segStart) return;
  const delta = Date.now() - segStart;
  S.elapsedMs += delta;
  segStart = Date.now();
  await store.addStudyTime(delta);
}

async function saveSession() {
  await flushTime();
  await db.setMeta('session', S);
}

async function leaveSession() {
  if (!S) return;
  if (pending) await commitPending();
  await saveSession();
  segStart = 0;
  clearInterval(timerId);
  S = null;
}

document.addEventListener('visibilitychange', async () => {
  if (!S) return;
  if (document.hidden) {
    await saveSession();
    segStart = 0;
  } else if (!segStart) segStart = Date.now();
});

async function renderSession() {
  S = await db.getMeta('session');
  if (!S) return go('home');
  segStart = Date.now();
  clearInterval(timerId);
  timerId = setInterval(updateTimer, 1000);
  main().innerHTML = `
    <div class="session-top">
      <button class="btn small" data-act="pause">Pauze</button>
      <div class="center"><strong>${esc(S.label)}</strong><div class="muted small" id="s-count"></div></div>
      <div class="timer" id="s-timer"></div>
    </div>
    <div class="bar thin"><span id="s-progress"></span></div>
    <div id="s-body"></div>`;
  $('[data-act=pause]').onclick = async () => {
    await leaveSession();
    toast('Gepauzeerd. Hervat vanaf Home.');
    go('home');
  };
  nextItem();
}

function updateTimer() {
  if (!S) return;
  const left = Math.max(0, S.minutes * 60000 - activeElapsed());
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  const el = $('#s-timer');
  if (el) el.textContent = `${m}:${String(s).padStart(2, '0')}`;
  const p = $('#s-progress');
  if (p) p.style.width = `${Math.min(100, (100 * activeElapsed()) / (S.minutes * 60000))}%`;
  const c = $('#s-count');
  if (c) c.textContent = `${S.answered} beantwoord · ${Math.max(0, S.queue.length - S.pos)} in de rij`;
}

async function nextItem() {
  updateTimer();
  const timeUp = activeElapsed() >= S.minutes * 60000;
  if (timeUp || S.pos >= S.queue.length) return finishSession(timeUp);
  const item = S.queue[S.pos];
  const words = await store.getWords();
  const word = words.find((w) => w.id === item.wordId);
  if (!word) {
    S.pos++;
    return nextItem();
  }
  itemShownAt = Date.now();
  if (item.kind === 'intro') return showIntro(item, word);
  const cards = await store.getCards();
  let card = cards.find((c) => c.id === item.cardId);
  if (!card) card = store.newCard(word.id, item.dir);
  if (item.mode === 'flash') showFlash(item, word, card);
  else showType(item, word, card);
}

function wordMeta(w) {
  const bits = [POS[w.pos] || w.pos, w.level].filter(Boolean);
  return bits.length ? `<div class="meta">${esc(bits.join(' · '))}</div>` : '';
}

function example(w) {
  if (!w.exEs) return '';
  return `<div class="example"><div>${esc(w.exEs)}</div>${w.exNl ? `<div class="muted">${esc(w.exNl)}</div>` : ''}</div>`;
}

function notes(w) {
  return w.notes ? `<div class="notes">${esc(w.notes)}</div>` : '';
}

function showIntro(item, w) {
  $('#s-body').innerHTML = `
    <div class="qcard">
      <div class="tag">Nieuw woord</div>
      <div class="prompt es" lang="fr">${esc(w.es)}</div>
      <div class="answer">${esc(w.nl)}</div>
      ${w.altEs?.length ? `<div class="muted small">ook: ${esc(w.altEs.join(', '))}</div>` : ''}
      ${wordMeta(w)}${example(w)}${notes(w)}
    </div>
    <div class="actions">
      <button class="btn" data-act="known">Ken ik al</button>
      <button class="btn primary" data-act="next" autofocus>Verder</button>
    </div>`;
  const handle = async (known) => {
    $$('#s-body button').forEach((b) => (b.disabled = true));
    await store.introduceWord(w.id, { known });
    S.newCount++;
    if (!known) scheduleAfterIntro(S, w.id, item.mode === 'flash' ? 'flash' : item.mode);
    S.pos++;
    await saveSession();
    nextItem();
  };
  $('[data-act=next]').onclick = () => handle(false);
  $('[data-act=known]').onclick = () => handle(true);
  focusLater('[data-act=next]');
}

function promptHtml(item, w) {
  const toEs = item.dir === 'nl-es';
  return `
    <div class="tag">${DIR_LABEL[item.dir]}${item.retry ? ' · nog een keer' : ''}</div>
    <div class="prompt ${toEs ? '' : 'es'}" ${toEs ? '' : 'lang="fr"'}>${esc(toEs ? w.nl : w.es)}</div>
    ${toEs ? wordMeta(w) + notes(w) : ''}`;
}

function showType(item, w, card) {
  const toEs = item.dir === 'nl-es';
  $('#s-body').innerHTML = `
    <form class="qcard" id="qform" autocomplete="off">
      ${promptHtml(item, w)}
      <input id="answer" class="answer-input" type="text" ${toEs ? 'lang="fr"' : 'lang="nl"'} autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${toEs ? 'Typ het Frans' : 'Typ het Nederlands'}">
      <div id="feedback"></div>
      <div class="actions" id="qactions">
        <button type="button" class="btn" data-act="dontknow">Weet ik niet</button>
        <button type="submit" class="btn primary">Controleer</button>
      </div>
    </form>`;
  const form = $('#qform');
  const input = $('#answer');
  focusLater('#answer');
  let checked = false;
  const check = (given) => {
    checked = true;
    const expected = expectedFor(w, item.dir);
    const { result } = given === null ? { result: 'wrong' } : checkAnswer(given, expected);
    const rating = result === 'correct' ? 3 : result === 'almost' ? 2 : 1;
    pending = { item, card, rating, ms: Date.now() - itemShownAt, mode: 'type' };
    input.readOnly = true;
    input.classList.add(result);
    const correctText = toEs ? w.es : w.nl;
    const others = toEs ? w.altEs || [] : w.alt || [];
    const msg = {
      correct: `<div class="fb ok">Goed!${normalize(given) !== normalize(correctText) ? ` <span class="muted">(${esc(correctText)})</span>` : ''}</div>`,
      almost: `<div class="fb almost">Bijna goed. Juist: <strong>${esc(correctText)}</strong></div>`,
      wrong: `<div class="fb bad">Juist antwoord: <strong>${esc(correctText)}</strong>${others.length ? `<div class="muted small">ook goed: ${esc(others.join(', '))}</div>` : ''}</div>`,
    }[result];
    $('#feedback').innerHTML = msg + (toEs ? '' : wordMeta(w)) + example(w) + (toEs ? '' : notes(w));
    $('#qactions').innerHTML = `
      ${result !== 'correct' ? '<button type="button" class="btn" data-act="override">Toch goed</button>' : ''}
      <button type="submit" class="btn primary" id="nextbtn">Volgende</button>`;
    const ov = $('[data-act=override]');
    if (ov) ov.onclick = () => { pending.rating = 3; pending.override = true; advance(); };
    focusLater('#nextbtn');
  };
  const advance = async () => {
    $$('#qform button').forEach((b) => (b.disabled = true));
    await commitPending();
    nextItem();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!checked) {
      if (!input.value.trim()) return input.focus();
      check(input.value);
    } else advance();
  };
  $('[data-act=dontknow]').onclick = () => check(null);
}

function showFlash(item, w, card) {
  const toEs = item.dir === 'nl-es';
  $('#s-body').innerHTML = `
    <div class="qcard">
      ${promptHtml(item, w)}
      <div id="back"></div>
    </div>
    <div class="actions" id="factions"><button class="btn primary wide" data-act="show">Toon antwoord</button></div>`;
  focusLater('[data-act=show]');
  $('[data-act=show]').onclick = () => {
    $('#back').innerHTML = `<div class="answer" ${toEs ? 'lang="fr"' : ''}>${esc(toEs ? w.es : w.nl)}</div>${toEs ? '' : wordMeta(w)}${example(w)}${toEs ? '' : notes(w)}`;
    $('#factions').innerHTML = `
      <div class="grade">
        <button class="btn g1" data-r="1">Fout</button>
        <button class="btn g2" data-r="2">Moeilijk</button>
        <button class="btn g3" data-r="3">Goed</button>
        <button class="btn g4" data-r="4">Makkelijk</button>
      </div>`;
    $$('#factions [data-r]').forEach((b) => (b.onclick = async () => {
      $$('#factions button').forEach((x) => (x.disabled = true));
      pending = { item, card, rating: +b.dataset.r, ms: Date.now() - itemShownAt, mode: 'flash' };
      await commitPending();
      nextItem();
    }));
  };
}

async function commitPending() {
  if (!pending || !S) return;
  const { item, card, rating, ms, mode } = pending;
  pending = null;
  await store.recordAnswer(card, rating, { ms, mode });
  S.answered++;
  if (rating > 1) S.correct++;
  else {
    S.wrong++;
    requeue(S, item);
  }
  S.pos++;
  await saveSession();
}

async function finishSession(timeUp) {
  await saveSession();
  const done = S;
  clearInterval(timerId);
  await db.setMeta('session', null);
  S = null;
  segStart = 0;
  const o = await overview();
  main().innerHTML = `
    <div class="qcard done">
      <div class="tag">${timeUp ? 'Tijd is om' : 'Klaar'}</div>
      <h2>${esc(done.label)} afgerond</h2>
      <div class="stats-grid">
        <div class="tile"><div class="num">${done.answered}</div><div class="lbl">vragen</div></div>
        <div class="tile"><div class="num">${pct(done.correct, done.answered)}%</div><div class="lbl">goed</div></div>
        <div class="tile"><div class="num">${done.newCount}</div><div class="lbl">nieuwe woorden</div></div>
      </div>
      <p class="muted">${fmtMin(done.elapsedMs)} geoefend. Nog ${o.due} herhalingen open.</p>
    </div>
    <div class="actions">
      <a class="btn" href="#home">Naar home</a>
      ${o.due > 0 ? '<button class="btn primary" data-act="more">Nog 5 minuten</button>' : ''}
    </div>`;
  const more = $('[data-act=more]');
  if (more) more.onclick = () => startSession({ type: 'terug', minutes: 5, withNew: false });
}

function focusLater(sel) {
  // Op iPhone verschijnt het toetsenbord alleen bij focus direct na een tik; dit werkt na "Volgende".
  setTimeout(() => {
    const el = $(sel);
    if (el) el.focus({ preventScroll: true });
  }, 30);
}

// ---------------- Woordenlijsten ----------------

async function listStats() {
  const [words, cards] = await Promise.all([store.getWords(), store.getCards()]);
  const byWord = new Map();
  for (const c of cards) {
    if (!byWord.has(c.wordId)) byWord.set(c.wordId, []);
    byWord.get(c.wordId).push(c);
  }
  const ids = store.allListIds(words);
  return ids
    .map((id) => {
      const ws = words.filter((w) => (w.lists || []).includes(id));
      let started = 0, mastered = 0;
      for (const w of ws) {
        const cs = byWord.get(w.id) || [];
        if (cs.length) started++;
        if (cs.length === 2 && cs.every(store.isMastered)) mastered++;
      }
      return { id, name: store.listName(id), total: ws.length, started, mastered };
    })
    .filter((l) => l.total > 0);
}

function statusOf(cs) {
  if (!cs || !cs.length) return ['nieuw', 's-new'];
  if (cs.length === 2 && cs.every(store.isMastered)) return ['beheerst', 's-mastered'];
  if (cs.some(store.isDifficult)) return ['moeilijk', 's-hard'];
  return ['bezig', 's-learning'];
}

async function renderLists() {
  const lists = await listStats();
  main().innerHTML = `
    <input type="search" id="search" class="search" placeholder="Zoek een woord (Frans of Nederlands)" autocomplete="off">
    <div id="results"></div>
    <div id="lists">
      ${lists.map((l) => `
        <a class="list-row" href="#lijst/${encodeURIComponent(l.id)}">
          <div class="row between"><strong>${esc(l.name)}</strong><span class="muted small">${l.started}/${l.total}</span></div>
          <div class="bar"><span style="width:${pct(l.started, l.total)}%"></span><span class="mastered" style="width:${pct(l.mastered, l.total)}%"></span></div>
        </a>`).join('')}
    </div>
    <div class="legend small muted"><span class="dot started"></span> gestart <span class="dot mastered"></span> beheerst</div>
    <div class="actions col">
      <a class="btn" href="#woord/nieuw">+ Woord toevoegen</a>
      <a class="btn" href="#import">CSV importeren</a>
      <button class="btn" data-act="export">Alle woorden exporteren (CSV)</button>
    </div>`;
  $('[data-act=export]').onclick = async () => {
    const words = await store.getWords();
    await shareOrDownload('mon-francais-woorden.csv', wordsToCSV(words), 'text/csv');
  };
  const input = $('#search');
  input.oninput = async () => {
    const q = normalize(input.value);
    if (!q) {
      $('#results').innerHTML = '';
      $('#lists').hidden = false;
      return;
    }
    $('#lists').hidden = true;
    const [words, cards] = await Promise.all([store.getWords(), store.getCards()]);
    const hits = words.filter((w) => normalize(w.es).includes(q) || normalize(w.nl).includes(q) || (w.alt || []).some((a) => normalize(a).includes(q))).slice(0, 50);
    $('#results').innerHTML = hits.length ? wordRows(hits, cards) : '<p class="muted">Geen woorden gevonden.</p>';
  };
}

function wordRows(words, cards) {
  const byWord = new Map();
  for (const c of cards) {
    if (!byWord.has(c.wordId)) byWord.set(c.wordId, []);
    byWord.get(c.wordId).push(c);
  }
  return `<div class="word-list">${words.map((w) => {
    const [label, cls] = statusOf(byWord.get(w.id));
    return `<a class="word-row" href="#woord/${encodeURIComponent(w.id)}"><span class="es" lang="fr">${esc(w.es)}</span><span class="nl">${esc(w.nl)}</span><span class="status ${cls}">${label}</span></a>`;
  }).join('')}</div>`;
}

async function renderList(id) {
  const [words, cards] = await Promise.all([store.getWords(), store.getCards()]);
  const ws = words.filter((w) => (w.lists || []).includes(id)).sort((a, b) => a.rank - b.rank || a.es.localeCompare(b.es));
  main().innerHTML = `
    <a href="#lijsten" class="back">‹ Woordenlijsten</a>
    <h2>${esc(store.listName(id))}</h2>
    <p class="muted">${ws.length} woorden</p>
    <div class="actions">
      <button class="btn primary" data-act="practice">Oefen deze lijst</button>
      <button class="btn" data-act="export">Exporteer CSV</button>
    </div>
    ${wordRows(ws, cards)}`;
  $('[data-act=practice]').onclick = () => go(`oefenen/${encodeURIComponent(id)}`);
  $('[data-act=export]').onclick = () => shareOrDownload(`mon-francais-${id}.csv`, wordsToCSV(ws), 'text/csv');
}

async function renderWordEdit(id) {
  const isNew = id === 'nieuw';
  const words = await store.getWords();
  const w = isNew ? { lists: ['eigen'], alt: [], altEs: [] } : words.find((x) => x.id === id);
  if (!w) return go('lijsten');
  const cards = isNew ? [] : (await store.getCards()).filter((c) => c.wordId === w.id);
  const listIds = store.allListIds(words);
  if (!listIds.includes('eigen')) listIds.push('eigen');
  const field = (name, label, value, attrs = '') => `<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
  main().innerHTML = `
    <a href="javascript:history.back()" class="back">‹ Terug</a>
    <h2>${isNew ? 'Woord toevoegen' : 'Woord bewerken'}</h2>
    <form id="wform" class="form">
      ${field('es', 'Frans (zelfst. nw. mét lidwoord, bijv. la gare)', w.es, 'required lang="fr" autocapitalize="off"')}
      ${field('nl', 'Nederlands (meerdere vertalingen scheiden met ;)', w.nl, 'required autocapitalize="off"')}
      ${field('alt', 'Andere goede Nederlandse vertalingen (;)', (w.alt || []).join('; '), 'autocapitalize="off"')}
      ${field('altEs', 'Andere goede Franse vertalingen (;)', (w.altEs || []).join('; '), 'lang="fr" autocapitalize="off"')}
      <div class="row2">
        <label>Woordsoort<select name="pos"><option value=""></option>${Object.entries(POS).map(([k, v]) => `<option value="${k}" ${w.pos === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Niveau<select name="level"><option value=""></option>${['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => `<option ${w.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <fieldset><legend>Woordenlijsten</legend>
        ${listIds.map((l) => `<label class="check"><input type="checkbox" name="lists" value="${esc(l)}" ${(w.lists || []).includes(l) ? 'checked' : ''}> ${esc(store.listName(l))}</label>`).join('')}
      </fieldset>
      ${field('exEs', 'Voorbeeldzin (Frans)', w.exEs || '', 'lang="fr"')}
      ${field('exNl', 'Voorbeeldzin (Nederlands)', w.exNl || '')}
      ${field('notes', 'Opmerking', w.notes || '')}
      ${cards.length ? `<div class="card"><strong>Voortgang</strong>${cards.map((c) => `<div class="small">${DIR_LABEL[c.dir]}: ${c.reps}× geoefend, ${c.correct} goed, ${c.wrong} fout · ${c.lastReview ? 'laatst ' + new Date(c.lastReview).toLocaleDateString('nl-NL') : ''} · volgende ${new Date(c.due).toLocaleDateString('nl-NL')}</div>`).join('')}</div>` : ''}
      <div class="actions">
        <button class="btn primary" type="submit">Opslaan</button>
        ${isNew ? '' : '<button class="btn" type="button" data-act="reset">Voortgang resetten</button><button class="btn danger" type="button" data-act="delete">Verwijderen</button>'}
      </div>
    </form>`;
  $('#wform').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const data = Object.fromEntries([...f.entries()].filter(([k]) => k !== 'lists'));
    data.lists = f.getAll('lists');
    if (!data.lists.length) data.lists = ['eigen'];
    const res = await store.saveWord({ ...w, ...data, id: isNew ? undefined : w.id, source: w.source || 'user' });
    if (isNew && res.merged) toast('Dit woord bestond al; gegevens samengevoegd.');
    else toast('Opgeslagen');
    history.back();
  };
  const del = $('[data-act=delete]');
  if (del) del.onclick = async () => {
    if (!confirm(`"${w.es}" en de voortgang ervan verwijderen?`)) return;
    await store.deleteWord(w.id);
    toast('Verwijderd');
    history.back();
  };
  const reset = $('[data-act=reset]');
  if (reset) reset.onclick = async () => {
    if (!confirm('Voortgang van dit woord wissen? Het komt dan terug als nieuw woord.')) return;
    await store.resetCard(w.id);
    toast('Voortgang gewist');
    renderWordEdit(id);
  };
}

async function renderImport() {
  main().innerHTML = `
    <a href="#lijsten" class="back">‹ Woordenlijsten</a>
    <h2>CSV importeren</h2>
    <p class="muted small">Eerste regel = kolomnamen. Verplicht: <code>frans;nederlands</code>. Optioneel: <code>alternatieven;frans_alternatieven;woordsoort;categorie;niveau;voorbeeld_fr;voorbeeld_nl;opmerkingen</code>. Meerdere waarden in één cel scheiden met <code>|</code>. Dubbele woorden worden herkend en samengevoegd.</p>
    <label class="field">Lijstnaam voor rijen zonder categorie<input id="deflist" placeholder="bijv. Les 1"></label>
    <label class="btn wide filebtn">Kies CSV-bestand<input type="file" id="file" accept=".csv,text/csv,text/plain" hidden></label>
    <p class="center muted">of plak de tekst hieronder</p>
    <textarea id="csvtext" rows="8" placeholder="frans;nederlands;categorie&#10;la gare;het station;Les 1"></textarea>
    <button class="btn primary wide" data-act="import">Importeren</button>
    <div id="importresult"></div>
    <details class="card"><summary>Prompt voor ChatGPT of Claude</summary>
      <p class="small">Maak een CSV met puntkomma's en deze kolommen: frans;nederlands;alternatieven;woordsoort;categorie;niveau;voorbeeld_fr;voorbeeld_nl;opmerkingen. Geef 50 veelgebruikte Franse woorden over [onderwerp]. Zelfstandige naamwoorden mét lidwoord (le/la/l'). Natuurlijke Nederlandse vertalingen, ook met lidwoord (de/het). Woordsoort als: zn, ww, bn, bw, uitdr. Niveau A1–B2. Meerdere alternatieven scheiden met |. Categorie: [naam]. Geef alleen de CSV.</p>
    </details>`;
  $('#file').onchange = async (e) => {
    const f = e.target.files[0];
    if (f) $('#csvtext').value = await f.text();
  };
  $('[data-act=import]').onclick = async () => {
    const text = $('#csvtext').value;
    const defName = $('#deflist').value.trim();
    const defId = defName ? slugList(defName) : '';
    const { words, errors, listNames } = csvToWords(text, defId);
    if (defName) listNames[defId] = defName;
    if (!words.length) {
      $('#importresult').innerHTML = `<div class="card error">${errors.map(esc).join('<br>') || 'Geen woorden gevonden.'}</div>`;
      return;
    }
    await store.addListNames(listNames);
    const res = await store.addWords(words);
    $('#importresult').innerHTML = `<div class="card ok"><strong>${res.added} nieuw, ${res.merged} samengevoegd met bestaande woorden${res.skipped ? `, ${res.skipped} overgeslagen` : ''}.</strong>${errors.length ? `<div class="small muted">${errors.slice(0, 10).map(esc).join('<br>')}</div>` : ''}</div>`;
  };
}

// ---------------- Oefenen ----------------

async function renderPractice(preList) {
  const [words, settings] = await Promise.all([store.getWords(), store.getSettings()]);
  const lists = store.allListIds(words).filter((id) => words.some((w) => (w.lists || []).includes(id)));
  const o = await overview();
  main().innerHTML = `
    <h2>Snel starten</h2>
    <div class="grid2">
      <button class="btn tilebtn" data-quick="due"><strong>Herhalen</strong><small>${o.due} klaar</small></button>
      <button class="btn tilebtn" data-quick="difficult"><strong>Moeilijke woorden</strong><small>${o.difficult} woorden</small></button>
      <button class="btn tilebtn" data-quick="wrong"><strong>Eerder fout</strong><small>laatste 30 dagen</small></button>
      <button class="btn tilebtn" data-quick="all"><strong>Alles door elkaar</strong><small>willekeurig</small></button>
    </div>
    <h2>Zelf samenstellen</h2>
    <form id="pform" class="form card">
      <fieldset><legend>Woordenlijsten</legend>
        <label class="check"><input type="checkbox" id="alllists" ${preList ? '' : 'checked'}> Alle lijsten</label>
        <div id="listchecks" ${preList ? '' : 'hidden'}>
          ${lists.map((l) => `<label class="check"><input type="checkbox" name="lists" value="${esc(l)}" ${l === preList ? 'checked' : ''}> ${esc(store.listName(l))}</label>`).join('')}
        </div>
      </fieldset>
      <label>Richting<select name="dir"><option value="both">Beide richtingen</option><option value="nl-es">Nederlands → Frans</option><option value="es-nl">Frans → Nederlands</option></select></label>
      <label>Oefenvorm<select name="mode">
        <option value="type" ${settings.answerMode === 'type' ? 'selected' : ''}>Typen</option>
        <option value="flash" ${settings.answerMode === 'flash' ? 'selected' : ''}>Flashcards</option>
        <option value="mix" ${settings.answerMode === 'mix' ? 'selected' : ''}>Gemengd</option></select></label>
      <label>Volgorde<select name="order"><option value="smart">Slim (meest vergeten eerst)</option><option value="random">Willekeurig</option></select></label>
      <label class="check"><input type="checkbox" name="withNew" ${preList ? 'checked' : ''}> Ook nieuwe woorden uit deze lijsten</label>
      <div class="chips">${[5, 10, 15, 20].map((m) => `<label class="chip"><input type="radio" name="minutes" value="${m}" ${m === settings.defaultMinutes ? 'checked' : ''}><span>${m} min</span></label>`).join('')}</div>
      <button class="btn primary wide" type="submit">Start</button>
    </form>`;
  $('#alllists').onchange = (e) => ($('#listchecks').hidden = e.target.checked);
  $$('[data-quick]').forEach((b) => (b.onclick = () => startSession({
    type: 'vrij', source: b.dataset.quick, minutes: settings.defaultMinutes, order: b.dataset.quick === 'all' ? 'random' : 'smart',
  })));
  $('#pform').onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const all = $('#alllists').checked;
    const chosen = f.getAll('lists');
    if (!all && !chosen.length) return toast('Kies minstens één lijst.');
    const dir = f.get('dir');
    startSession({
      type: 'vrij',
      source: all ? 'all' : 'lists',
      lists: all ? [] : chosen,
      dirs: dir === 'both' ? store.DIRS : [dir],
      mode: f.get('mode'),
      order: f.get('order'),
      withNew: !!f.get('withNew') && !all,
      minutes: +f.get('minutes'),
    });
  };
}

// ---------------- Statistieken ----------------

function weekStart(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

async function renderStats() {
  const [days, cards, words, reviews] = await Promise.all([store.getDays(), store.getCards(), store.getWords(), store.getReviews()]);
  const o = await overview();
  const total = days.reduce((a, d) => ({ reviews: a.reviews + d.reviews, correct: a.correct + d.correct, ms: a.ms + d.ms, newWords: a.newWords + (d.newWords || 0) }), { reviews: 0, correct: 0, ms: 0, newWords: 0 });
  const dayMap = new Map(days.map((d) => [d.date, d]));

  // Laatste 14 dagen
  const last = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = store.dayKey(d.getTime());
    last.push({ reviews: 0, correct: 0, ms: 0, newWords: 0, ...dayMap.get(k), date: d, key: k });
  }
  const max = Math.max(10, ...last.map((d) => d.reviews));
  const W = 320, H = 120, bw = W / 14;
  const bars = last.map((d, i) => {
    const h = Math.round((d.reviews / max) * (H - 20));
    const x = i * bw + 2;
    const y = H - 16 - h;
    const r = Math.min(4, h);
    const label = `${d.date.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })}: ${d.reviews} vragen, ${pct(d.correct, d.reviews)}% goed, ${fmtMin(d.ms)}`;
    return `<g class="barg" tabindex="0" data-tip="${esc(label)}"><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"></rect>
      ${h > 0 ? `<path d="M${x},${H - 16} v${-(h - r)} q0,${-r} ${r},${-r} h${bw - 4 - 2 * r} q${r},0 ${r},${r} v${h - r} z" class="barmark"></path>` : ''}
      ${i % 2 === 1 ? `<text x="${x + (bw - 4) / 2}" y="${H - 3}" text-anchor="middle" class="axis">${d.date.getDate()}</text>` : ''}</g>`;
  }).join('');

  // Week en maand
  const sumRange = (from, to) => days.filter((d) => d.date >= from && d.date < to).reduce((a, d) => ({ reviews: a.reviews + d.reviews, correct: a.correct + d.correct, ms: a.ms + d.ms, newWords: a.newWords + (d.newWords || 0) }), { reviews: 0, correct: 0, ms: 0, newWords: 0 });
  const ws = weekStart(new Date());
  const lws = new Date(ws); lws.setDate(lws.getDate() - 7);
  const nws = new Date(ws); nws.setDate(nws.getDate() + 7);
  const ms0 = new Date(); ms0.setDate(1); ms0.setHours(0, 0, 0, 0);
  const lms = new Date(ms0); lms.setMonth(lms.getMonth() - 1);
  const nms = new Date(ms0); nms.setMonth(nms.getMonth() + 1);
  const k = (d) => store.dayKey(d.getTime());
  const periods = [
    ['Deze week', sumRange(k(ws), k(nws))],
    ['Vorige week', sumRange(k(lws), k(ws))],
    ['Deze maand', sumRange(k(ms0), k(nms))],
    ['Vorige maand', sumRange(k(lms), k(ms0))],
  ];

  // Moeilijke woorden
  const wordById = new Map(words.map((w) => [w.id, w]));
  const hard = cards.filter(store.isDifficult).sort((a, b) => b.difficulty - a.difficulty).slice(0, 20);

  // Vooruitblik 7 dagen
  const ahead = [];
  for (let i = 0; i < 7; i++) {
    const s = new Date(); s.setHours(0, 0, 0, 0); s.setDate(s.getDate() + i);
    const e = new Date(s); e.setDate(e.getDate() + 1);
    ahead.push({ d: s, n: cards.filter((c) => (i === 0 ? c.due < e.getTime() : c.due >= s.getTime() && c.due < e.getTime())).length });
  }
  const lists = await listStats();

  main().innerHTML = `
    <section class="stats-grid four">
      <div class="tile"><div class="num">${o.learned}</div><div class="lbl">geleerd</div></div>
      <div class="tile"><div class="num">${o.mastered}</div><div class="lbl">beheerst</div></div>
      <div class="tile"><div class="num">${pct(total.correct, total.reviews)}%</div><div class="lbl">goed</div></div>
      <div class="tile"><div class="num">${fmtMin(total.ms)}</div><div class="lbl">leertijd</div></div>
    </section>
    <section class="card">
      <h3>Geoefende vragen per dag</h3>
      <svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Vragen per dag, laatste 14 dagen">${bars}</svg>
      <div id="tip" class="muted small">Tik op een staaf voor details.</div>
    </section>
    <section class="card">
      <h3>Per week en maand</h3>
      <table class="tbl"><thead><tr><th></th><th>Vragen</th><th>Goed</th><th>Nieuw</th><th>Tijd</th></tr></thead>
      <tbody>${periods.map(([n, p]) => `<tr><td>${n}</td><td>${p.reviews}</td><td>${pct(p.correct, p.reviews)}%</td><td>${p.newWords}</td><td>${fmtMin(p.ms)}</td></tr>`).join('')}</tbody></table>
    </section>
    <section class="card">
      <h3>Herhalingen komende 7 dagen</h3>
      <table class="tbl"><tbody><tr>${ahead.map((a) => `<td class="center"><div class="small muted">${a.d.toLocaleDateString('nl-NL', { weekday: 'short' })}</div><strong>${a.n}</strong></td>`).join('')}</tr></tbody></table>
    </section>
    <section class="card">
      <h3>Per categorie</h3>
      ${lists.map((l) => `<div class="lbl-row small"><span>${esc(l.name)}</span><span class="muted">${l.started}/${l.total} gestart · ${l.mastered} beheerst</span></div>
        <div class="bar"><span style="width:${pct(l.started, l.total)}%"></span><span class="mastered" style="width:${pct(l.mastered, l.total)}%"></span></div>`).join('')}
    </section>
    <section class="card">
      <h3>Moeilijke woorden</h3>
      ${hard.length ? `<div class="word-list">${hard.map((c) => {
        const w = wordById.get(c.wordId);
        if (!w) return '';
        return `<a class="word-row" href="#woord/${encodeURIComponent(w.id)}"><span class="es" lang="fr">${esc(w.es)}</span><span class="nl">${esc(w.nl)}</span><span class="status s-hard">${c.dir === 'nl-es' ? 'NL→FR' : 'FR→NL'} · ${c.wrong}× fout</span></a>`;
      }).join('')}</div>
      <button class="btn wide" data-act="hard">Oefen moeilijke woorden</button>` : '<p class="muted">Nog geen moeilijke woorden.</p>'}
    </section>
    <p class="muted small center">${reviews.length} antwoorden opgeslagen sinds het begin.</p>`;
  $$('.barg').forEach((g) => {
    const show = () => {
      $$('.barg').forEach((x) => x.classList.remove('on'));
      g.classList.add('on');
      $('#tip').textContent = g.dataset.tip;
    };
    g.onclick = show;
    g.onfocus = show;
    g.onmouseenter = show;
  });
  const hb = $('[data-act=hard]');
  if (hb) hb.onclick = () => startSession({ type: 'vrij', source: 'difficult', minutes: o.settings.defaultMinutes });
}

// ---------------- Instellingen & back-up ----------------

async function renderSettings() {
  const s = await store.getSettings();
  const words = await store.getWords();
  const lastBackup = await db.getMeta('lastBackup', 0);
  const persisted = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
  let usage = '';
  try {
    const est = await navigator.storage.estimate();
    usage = `${(est.usage / 1024 / 1024).toFixed(1)} MB gebruikt`;
  } catch { /* niet beschikbaar */ }
  const lists = store.allListIds(words).filter((id) => words.some((w) => (w.lists || []).includes(id)));
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  main().innerHTML = `
    <h2>Instellingen</h2>
    <form id="sform" class="form card">
      <label>Nieuwe woorden per dag<input type="number" name="newPerDay" min="0" max="100" value="${s.newPerDay}" inputmode="numeric"></label>
      <label>Minder nieuwe woorden boven … openstaande herhalingen<input type="number" name="reviewLimit" min="20" max="1000" value="${s.reviewLimit}" inputmode="numeric">
        <small class="muted">Boven de helft hiervan: half zoveel nieuwe woorden. Daarboven: geen nieuwe woorden tot je bij bent.</small></label>
      <label>Standaard oefenvorm<select name="answerMode">
        <option value="type" ${s.answerMode === 'type' ? 'selected' : ''}>Typen</option>
        <option value="flash" ${s.answerMode === 'flash' ? 'selected' : ''}>Flashcards</option>
        <option value="mix" ${s.answerMode === 'mix' ? 'selected' : ''}>Gemengd</option></select></label>
      <label>Doel onthouden<select name="retention">
        ${[[0.85, '85% (minder herhalingen)'], [0.9, '90% (aanbevolen)'], [0.95, '95% (meer herhalingen)']].map(([v, l]) => `<option value="${v}" ${s.retention === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <fieldset><legend>Nieuwe woorden uit</legend>
        <small class="muted">Niets aangevinkt = alle lijsten, verdeeld over de lijsten.</small>
        ${lists.map((l) => `<label class="check"><input type="checkbox" name="newLists" value="${esc(l)}" ${s.newLists.includes(l) ? 'checked' : ''}> ${esc(store.listName(l))}</label>`).join('')}
      </fieldset>
      <button class="btn primary" type="submit">Opslaan</button>
    </form>

    <h2>Back-up</h2>
    <div class="card">
      <p class="small">Je gegevens staan alleen op dit toestel. Maak regelmatig een back-up en bewaar die in iCloud Drive of Bestanden. Met een back-up kun je ook je voortgang van telefoon naar laptop overzetten.</p>
      <p class="small muted">Laatste back-up: ${lastBackup ? new Date(lastBackup).toLocaleString('nl-NL') : 'nog nooit'}</p>
      <button class="btn primary wide" data-act="backup">Back-up maken</button>
      <label class="btn wide filebtn">Back-up terugzetten<input type="file" id="restore" accept=".json,application/json" hidden></label>
    </div>

    <h2>Opslag</h2>
    <div class="card small">
      <p>Permanente opslag: <strong>${persisted ? 'ja' : 'nee'}</strong> ${usage ? '· ' + usage : ''}</p>
      <p>Geïnstalleerd als app: <strong>${standalone ? 'ja' : 'nee'}</strong></p>
      ${!persisted ? '<button class="btn" data-act="persist">Vraag permanente opslag aan</button>' : ''}
      ${!standalone ? '<p class="muted">Tip: zet de app op je beginscherm (Safari → deel-knop → "Zet op beginscherm"). Dan bewaart iOS je gegevens veel betrouwbaarder.</p>' : ''}
    </div>

    <h2>Over</h2>
    <div class="card small">
      <p>Mon Français versie ${APP_VERSION} · ${words.length} woorden</p>
      <button class="btn" data-act="update">Zoek naar update</button>
    </div>`;

  $('#sform').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    await store.saveSettings({
      newPerDay: Math.max(0, Math.min(100, +f.get('newPerDay') || 0)),
      reviewLimit: Math.max(20, +f.get('reviewLimit') || 120),
      answerMode: f.get('answerMode'),
      retention: +f.get('retention'),
      newLists: f.getAll('newLists'),
    });
    toast('Instellingen opgeslagen');
  };
  $('[data-act=backup]').onclick = async () => {
    const b = await makeBackup();
    const r = await shareOrDownload(backupFilename(), JSON.stringify(b), 'application/json');
    if (r !== 'cancelled') {
      await db.setMeta('lastBackup', Date.now());
      toast('Back-up gemaakt');
      renderSettings();
    }
  };
  $('#restore').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const obj = JSON.parse(await file.text());
      const c = obj.counts || {};
      if (!confirm(`Back-up van ${obj.exportedAt ? new Date(obj.exportedAt).toLocaleString('nl-NL') : '?'} terugzetten?\n${c.words ?? '?'} woorden, ${c.reviews ?? '?'} antwoorden.\n\nAlle huidige gegevens op dit toestel worden vervangen.`)) return;
      await restoreBackup(obj);
      await store.syncSeed();
      toast('Back-up teruggezet');
      go('home');
    } catch (err) {
      alert('Terugzetten mislukt: ' + err.message);
    }
  };
  const p = $('[data-act=persist]');
  if (p) p.onclick = async () => {
    const r = await db.requestPersistence();
    toast(r === 'ja' ? 'Permanente opslag toegekend' : 'Niet toegekend. Installeer de app op je beginscherm en maak back-ups.');
    renderSettings();
  };
  $('[data-act=update]').onclick = async () => {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (!reg) return toast('Geen service worker actief.');
    await reg.update();
    toast(reg.waiting || reg.installing ? 'Update gevonden' : 'Je hebt de nieuwste versie.');
  };
}

// ---------------- Service worker & start ----------------

function setupServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    const offer = (worker) => {
      const bar = $('#updatebar');
      bar.hidden = false;
      bar.querySelector('button').onclick = async () => {
        await leaveSession(); // voortgang eerst opslaan
        worker.postMessage('skipWaiting');
      };
    };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
      });
    });
    // Af en toe controleren op updates als er internet is.
    setInterval(() => navigator.onLine && reg.update().catch(() => {}), 60 * 60 * 1000);
  });
  let reloading = false;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Alleen herladen bij een update, niet bij de allereerste installatie.
    if (reloading || !hadController) return;
    reloading = true;
    location.reload();
  });
}

async function init() {
  try {
    await db.openDB();
    await store.loadListNames();
    await store.syncSeed();
    const first = !(await db.getMeta('installedAt'));
    if (first) await db.setMeta('installedAt', Date.now());
    db.requestPersistence();
  } catch (e) {
    main().innerHTML = `<div class="card error"><strong>De lokale opslag kon niet worden geopend.</strong><p>${esc(e.message)}</p><p class="small">Gebruik je privémodus? Daarin werkt opslag niet.</p></div>`;
    return;
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => { if (S) { flushTime(); db.setMeta('session', S); } });
  setupServiceWorker();
  route();
}

init();

// Voor tests in de browser-console.
window.__mi = { store, db, LISTS };
