import { detectKind, type SourceFile } from './types';

export const MAX_CHARS = 200_000;
export const MAX_FILES = 50;
export const MAX_FILE_BYTES = 1_000_000;
export const SUPPORTED_SOURCE = /\.(html?|jsx|tsx|js|ts|css|scss)$/i;
export interface DecodedUpload { content: string; truncated: boolean }

export function decodeUploadBytes(name: string, bytes: Uint8Array): DecodedUpload {
  if (bytes.byteLength > MAX_FILE_BYTES) throw new Error(`${name}: file exceeds the ${MAX_FILE_BYTES.toLocaleString()} byte read limit.`);
  if (bytes.includes(0)) throw new Error(`${name}: binary files are not supported.`);
  let decoded: string;
  try {
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`${name}: file is not valid UTF-8 text.`);
  }
  if (/[\u0001-\u0008\u000B\u000C\u000E-\u001F]/.test(decoded)) throw new Error(`${name}: binary/control data is not supported.`);
  return { content: decoded.slice(0, MAX_CHARS), truncated: decoded.length > MAX_CHARS };
}

export function sourceFile(name: string, content: string): SourceFile {
  return { name, content: content.slice(0, MAX_CHARS), kind: detectKind(name, content) };
}
