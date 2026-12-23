import type { SourceFile } from './types';
import { MAX_CHARS, MAX_FILES } from './UploadService';

export const HISTORY_STORAGE_KEY = 'arabic-ui-audit-history-v1';
export const MAX_HISTORY_ITEMS = 8;
export const MAX_HISTORY_JSON_CHARS = 1_200_000;

export interface AuditHistoryEntry {
  id: string;
  label: string;
  savedAt: string;
  html: string;
  files: SourceFile[];
}
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export interface HistoryResult {
  ok: boolean;
  entries: AuditHistoryEntry[];
  message?: string;
}

function isSourceFile(value: unknown): value is SourceFile {
  if (!value || typeof value !== 'object') return false;
  const file = value as Partial<SourceFile>;
  return typeof file.name === 'string' && file.name.length <= 240 && typeof file.content === 'string'
    && file.content.length <= MAX_CHARS && ['html', 'jsx', 'css', 'unknown'].includes(String(file.kind));
}
function isEntry(value: unknown): value is AuditHistoryEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<AuditHistoryEntry>;
  return typeof entry.id === 'string' && entry.id.length <= 80
    && typeof entry.label === 'string' && entry.label.length <= 80
    && typeof entry.savedAt === 'string' && Number.isFinite(Date.parse(entry.savedAt))
    && typeof entry.html === 'string' && entry.html.length <= MAX_CHARS
    && Array.isArray(entry.files) && entry.files.length <= MAX_FILES && entry.files.every(isSourceFile);
}

interface ExistingHistory { entries: AuditHistoryEntry[]; modifiable: boolean; message?: string }
function readExisting(storage: StorageLike): ExistingHistory {
  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return { entries: [], modifiable: true };
    if (raw.length > MAX_HISTORY_JSON_CHARS) return { entries: [], modifiable: false, message: 'Existing local history is over the size limit; no saved entries were changed.' };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { entries: [], modifiable: false, message: 'Existing local history is unreadable; no saved entries were changed.' };
    const entries = parsed.filter(isEntry).slice(0, MAX_HISTORY_ITEMS);
    if (parsed.length > MAX_HISTORY_ITEMS || entries.length !== parsed.length) {
      return { entries, modifiable: false, message: 'Existing local history cannot be updated safely; no saved entries were changed.' };
    }
    return { entries, modifiable: true };
  } catch {
    return { entries: [], modifiable: false, message: 'Existing local history cannot be read; no saved entries were changed.' };
  }
}

export class HistoryService {
  list(storage?: StorageLike): AuditHistoryEntry[] {
    if (!storage) return [];
    return readExisting(storage).entries;
  }

  save(storage: StorageLike | undefined, entry: AuditHistoryEntry): HistoryResult {
    if (!storage) return { ok: false, entries: [], message: 'Local storage is unavailable in this browser.' };
    const existing = readExisting(storage);
    const previous = existing.entries;
    if (!existing.modifiable) return { ok: false, entries: previous, message: existing.message };
    if (!isEntry(entry)) return { ok: false, entries: previous, message: 'This audit is too large or invalid to save.' };
    const next = [entry, ...previous.filter((item) => item.id !== entry.id)];
    if (next.length > MAX_HISTORY_ITEMS) return { ok: false, entries: previous, message: 'Local history is full; delete an entry before saving.' };
    if (JSON.stringify(next).length > MAX_HISTORY_JSON_CHARS) return { ok: false, entries: previous, message: 'Local history size limit reached; delete an entry or save a smaller audit.' };
    try {
      storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      return { ok: true, entries: next };
    } catch {
      return { ok: false, entries: previous, message: 'Browser storage is full or unavailable; this audit was not saved.' };
    }
  }

  delete(storage: StorageLike | undefined, id: string): HistoryResult {
    if (!storage) return { ok: false, entries: [], message: 'Local storage is unavailable in this browser.' };
    const existing = readExisting(storage);
    const previous = existing.entries;
    if (!existing.modifiable) return { ok: false, entries: previous, message: existing.message };
    const next = previous.filter((entry) => entry.id !== id);
    try {
      storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      return { ok: true, entries: next };
    } catch {
      return { ok: false, entries: previous, message: 'The history item could not be deleted from browser storage.' };
    }
  }
}

export const historyService = new HistoryService();
