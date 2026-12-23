import { describe, expect, it } from 'vitest';
import { HISTORY_STORAGE_KEY, HistoryService, type StorageLike } from './HistoryService';
import type { AuditHistoryEntry } from './HistoryService';

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}
const sample: AuditHistoryEntry = { id: 'a1', label: 'Pasted code', savedAt: '2026-12-23T20:00:00.000Z', html: '<p>مرحبا</p>', files: [] };

describe('HistoryService', () => {
  it('saves and restores only validated local entries', () => {
    const storage = new MemoryStorage();
    const service = new HistoryService();
    expect(service.save(storage, sample).ok).toBe(true);
    expect(service.list(storage)).toEqual([sample]);
    expect(storage.getItem(HISTORY_STORAGE_KEY)).toContain('مرحبا');
  });
  it('deletes a selected entry without removing other history', () => {
    const storage = new MemoryStorage();
    const service = new HistoryService();
    service.save(storage, sample);
    service.save(storage, { ...sample, id: 'a2', label: 'second' });
    expect(service.delete(storage, 'a2').entries.map((entry) => entry.id)).toEqual(['a1']);
  });
  it('ignores malformed or oversized stored history', () => {
    const storage = new MemoryStorage();
    const service = new HistoryService();
    storage.setItem(HISTORY_STORAGE_KEY, '{bad json');
    expect(service.list(storage)).toEqual([]);
    expect(service.save(storage, { ...sample, id: 'after-corrupt' }).ok).toBe(false);
    expect(storage.getItem(HISTORY_STORAGE_KEY)).toBe('{bad json');
    storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify([{ ...sample, html: 'x'.repeat(200_001) }]));
    expect(service.list(storage)).toEqual([]);
  });
  it('handles unavailable storage without throwing', () => {
    expect(new HistoryService().save(undefined, sample).ok).toBe(false);
  });
  it('preserves older saved entries when the history limit is reached', () => {
    const storage = new MemoryStorage();
    const service = new HistoryService();
    for (let i = 0; i < 8; i++) expect(service.save(storage, { ...sample, id: `item-${i}` }).ok).toBe(true);
    const before = service.list(storage);
    expect(service.save(storage, { ...sample, id: 'item-9' }).ok).toBe(false);
    expect(service.list(storage)).toEqual(before);
  });
  it('preserves existing entries when a new save would exceed the serialized-size limit', () => {
    const storage = new MemoryStorage();
    const service = new HistoryService();
    for (let i = 0; i < 6; i++) expect(service.save(storage, { ...sample, id: `large-${i}`, html: 'x'.repeat(180_000) }).ok).toBe(true);
    const before = storage.getItem(HISTORY_STORAGE_KEY);
    expect(service.save(storage, { ...sample, id: 'large-next', html: 'y'.repeat(150_000) }).ok).toBe(false);
    expect(storage.getItem(HISTORY_STORAGE_KEY)).toBe(before);
  });
});
