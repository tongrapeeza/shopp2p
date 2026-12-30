import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

/** File name of the JSON payload stored inside every backup ZIP. */
export const BACKUP_JSON_NAME = 'shopp2p-admin-backup.json';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local-time stamp in the order year-month-day_hour-minute-second. */
export function backupStamp(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}

/** e.g. shopp2p-backup-2026-12-31_14-30-05.zip */
export function backupFileName(date: Date = new Date()): string {
  return `shopp2p-backup-${backupStamp(date)}.zip`;
}

/** Builds a compressed ZIP containing the pretty-printed admin JSON backup. */
export function createBackupZip(json: string): Uint8Array {
  return zipSync({ [BACKUP_JSON_NAME]: strToU8(json) }, { level: 6 });
}

function isZip(bytes: Uint8Array): boolean {
  return bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && (bytes[2] === 0x03 || bytes[2] === 0x05);
}

/**
 * Reads a backup from either our ZIP export or a legacy plain JSON file.
 * For ZIP files the first non-hidden .json entry is used, so re-zipped or renamed backups still import.
 */
export function parseBackupFile(fileName: string, bytes: Uint8Array): unknown {
  const zip = /\.zip$/i.test(fileName) || isZip(bytes);
  if (!zip) {
    return JSON.parse(new TextDecoder('utf-8').decode(bytes));
  }
  const entries = unzipSync(bytes);
  const names = Object.keys(entries)
    .filter((n) => /\.json$/i.test(n) && !n.split('/').pop()?.startsWith('.'))
    .sort((a, b) => (a === BACKUP_JSON_NAME ? -1 : b === BACKUP_JSON_NAME ? 1 : a.localeCompare(b)));
  if (names.length === 0) throw new Error('backup zip has no json entry');
  return JSON.parse(strFromU8(entries[names[0]]));
}
