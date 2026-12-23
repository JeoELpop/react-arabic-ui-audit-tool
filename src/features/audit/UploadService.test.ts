import { describe, expect, it } from 'vitest';
import { decodeUploadBytes, MAX_CHARS, MAX_FILE_BYTES } from './UploadService';

const encoder = new TextEncoder();

describe('decodeUploadBytes', () => {
  it('accepts bounded UTF-8 source text and reports character truncation', () => {
    expect(decodeUploadBytes('card.html', encoder.encode('<p>مرحبا</p>'))).toEqual({ content: '<p>مرحبا</p>', truncated: false });
    const large = decodeUploadBytes('large.txt', encoder.encode('a'.repeat(MAX_CHARS + 4)));
    expect(large.content).toHaveLength(MAX_CHARS);
    expect(large.truncated).toBe(true);
  });
  it('rejects renamed binary files with null bytes', () => {
    expect(() => decodeUploadBytes('fake.html', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x00]))).toThrow(/binary/i);
  });
  it('rejects invalid UTF-8 byte sequences', () => {
    expect(() => decodeUploadBytes('fake.tsx', new Uint8Array([0xc3, 0x28]))).toThrow(/UTF-8/i);
  });
  it('rejects byte arrays above the per-file read limit', () => {
    expect(() => decodeUploadBytes('huge.css', new Uint8Array(MAX_FILE_BYTES + 1))).toThrow(/read limit/i);
  });
});
