// Lokale opslag in IndexedDB.
//
// BELANGRIJK voor toekomstige updates:
// - Verhoog DB_VERSION alleen als de structuur (stores/indexen) verandert.
// - Voeg dan een nieuw blok `if (oldVersion < N) { ... }` toe in onupgradeneeded.
// - Verwijder of wis NOOIT bestaande stores: daarin staan de leergegevens.

const DB_NAME = 'mon-francais';
const DB_VERSION = 1;

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = req.result;
      const oldVersion = event.oldVersion;
      if (oldVersion < 1) {
        const words = db.createObjectStore('words', { keyPath: 'id' });
        words.createIndex('key', 'key');
        const cards = db.createObjectStore('cards', { keyPath: 'id' });
        cards.createIndex('wordId', 'wordId');
        cards.createIndex('due', 'due');
        const reviews = db.createObjectStore('reviews', { keyPath: 'id', autoIncrement: true });
        reviews.createIndex('ts', 'ts');
        reviews.createIndex('cardId', 'cardId');
        db.createObjectStore('days', { keyPath: 'date' });
        db.createObjectStore('meta', { keyPath: 'key' });
      }
      // Voorbeeld voor later:
      // if (oldVersion < 2) { req.transaction.objectStore('words').createIndex('level', 'level'); }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('Database geblokkeerd: sluit andere tabbladen van de app.'));
  });
  return dbPromise;
}

function promisify(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore(names, mode, fn) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode);
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Transactie afgebroken'));
    Promise.resolve(fn(tx)).then((r) => (result = r), reject);
  });
}

export const getAll = (store) => withStore([store], 'readonly', (tx) => promisify(tx.objectStore(store).getAll()));
export const get = (store, key) => withStore([store], 'readonly', (tx) => promisify(tx.objectStore(store).get(key)));
export const put = (store, value) => withStore([store], 'readwrite', (tx) => promisify(tx.objectStore(store).put(value)));
export const del = (store, key) => withStore([store], 'readwrite', (tx) => promisify(tx.objectStore(store).delete(key)));

export function putMany(store, values) {
  return withStore([store], 'readwrite', (tx) => {
    const os = tx.objectStore(store);
    for (const v of values) os.put(v);
  });
}

export function getAllByIndex(store, index, query) {
  return withStore([store], 'readonly', (tx) => promisify(tx.objectStore(store).index(index).getAll(query)));
}

export function getByRange(store, index, lower, upper) {
  return getAllByIndex(store, index, IDBKeyRange.bound(lower, upper));
}

/** Meerdere stores in één transactie schrijven (alles of niets). */
export function writeTx(stores, fn) {
  return withStore(stores, 'readwrite', (tx) => {
    const os = Object.fromEntries(stores.map((s) => [s, tx.objectStore(s)]));
    return fn(os);
  });
}

export async function getMeta(key, fallback = null) {
  const row = await get('meta', key);
  return row ? row.value : fallback;
}

export const setMeta = (key, value) => put('meta', { key, value });
export const STORES = ['words', 'cards', 'reviews', 'days', 'meta'];
export { DB_VERSION };

/** Vraag de browser om de gegevens niet automatisch op te ruimen. */
export async function requestPersistence() {
  try {
    if (!navigator.storage || !navigator.storage.persist) return 'onbekend';
    if (await navigator.storage.persisted()) return 'ja';
    return (await navigator.storage.persist()) ? 'ja' : 'nee';
  } catch {
    return 'onbekend';
  }
}
