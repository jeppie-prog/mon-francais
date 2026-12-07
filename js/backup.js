// Volledige back-up (JSON) en terugzetten.
import * as db from './db.js';
import { invalidate, loadListNames } from './store.js';

const FORMAT = 'mon-francais-backup';
const FORMAT_VERSION = 1;

export async function makeBackup() {
  const data = {};
  for (const s of db.STORES) data[s] = await db.getAll(s);
  // De lopende sessie is tijdelijk; die laten we wel mee gaan, verder alles.
  return {
    format: FORMAT,
    formatVersion: FORMAT_VERSION,
    dbVersion: db.DB_VERSION,
    exportedAt: new Date().toISOString(),
    counts: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])),
    data,
  };
}

export function validateBackup(obj) {
  if (!obj || obj.format !== FORMAT || !obj.data) throw new Error('Dit is geen Mon Français-back-up.');
  if (obj.formatVersion > FORMAT_VERSION) throw new Error('Deze back-up komt uit een nieuwere versie van de app. Werk de app eerst bij.');
  for (const s of ['words', 'cards']) if (!Array.isArray(obj.data[s])) throw new Error(`Back-up is onvolledig (${s} ontbreekt).`);
  return obj;
}

/** Vervang ALLE gegevens door de back-up (alles-of-niets in één transactie). */
export async function restoreBackup(obj) {
  validateBackup(obj);
  // Toekomstige formaatwijzigingen: hier oudere back-ups omzetten (migreren) vóór het terugzetten.
  await db.writeTx(db.STORES, (os) => {
    for (const s of db.STORES) {
      os[s].clear();
      for (const row of obj.data[s] || []) os[s].put(row);
    }
  });
  invalidate();
  await loadListNames();
}

export function backupFilename() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `mon-francais-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}

/**
 * Bestand aan de gebruiker geven. Op iPhone via het deelmenu (→ "Bewaar in Bestanden"),
 * anders als download.
 */
export async function shareOrDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  try {
    const file = new File([blob], filename, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
      await navigator.share({ files: [file], title: filename });
      return 'shared';
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return 'cancelled';
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}
