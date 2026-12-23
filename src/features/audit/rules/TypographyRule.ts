import { AuditRule } from './AuditRule';
import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';

const ENGLISH_SCOPES = /<([a-z][\w-]*)\b(?=[^>]*\blang\s*=\s*(?:"en(?:-[a-z0-9]+)*"|'en(?:-[a-z0-9]+)*'))[^>]*>[\s\S]*?<\/\1\s*>/gi;
const SPACING = /letter-spacing\s*:\s*([^;}"']+)|letterSpacing\s*:\s*(["'`])([^"'`]+)\2|letterSpacing\s*:\s*([^,}\s]+)/gi;
const TRANSFORM = /text-transform\s*:\s*([^;}"']+)|textTransform\s*:\s*(["'`])([^"'`]+)\2|textTransform\s*:\s*([^,}\s]+)/gi;

function englishRanges(html: string): { start: number; end: number }[] {
  return [...html.matchAll(ENGLISH_SCOPES)].map((match) => {
    const start = match.index ?? 0;
    return { start, end: start + match[0].length };
  });
}
function insideEnglishScope(index: number, ranges: { start: number; end: number }[]): boolean {
  return ranges.some((range) => index >= range.start && index < range.end);
}
function valueOf(match: RegExpMatchArray): string {
  return (match[1] ?? match[3] ?? match[4] ?? '').trim();
}
function isZero(value: string): boolean {
  return /^0(?:\.0+)?(?:px|em|rem|ch|ex|vw|vh|%)?$/i.test(value.trim());
}

export class TypographyRule extends AuditRule {
  check(doc: HtmlDocument): Issue[] {
    if (!doc.hasArabic && doc.kind !== 'css') return [];
    const issues: Issue[] = [];
    const english = englishRanges(doc.html);
    const spacing = [...doc.html.matchAll(SPACING)].find((match) => {
      const index = match.index ?? 0;
      return !isZero(valueOf(match)) && !insideEnglishScope(index, english);
    });
    if (spacing) issues.push({
      id: 'letter-spacing', severity: 'error', title: 'letter-spacing breaks Arabic joining', titleAr: 'تباعد الحروف يكسر اتصال الحروف العربية',
      detail: 'Arabic is a cursive script; non-zero letter spacing disconnects joined Arabic letters. Explicitly English-only text is excluded from this warning.',
      fix: 'Remove letter-spacing from Arabic text; scope it to an element explicitly marked lang="en" only when appropriate.',
      snippet: spacing[0],
      example: { language: doc.kind === 'jsx' ? 'jsx' : 'html', before: '<p style="letter-spacing:2px">مرحبا</p>', after: '<p>مرحبا</p>' },
    });

    const transform = [...doc.html.matchAll(TRANSFORM)].find((match) => {
      return valueOf(match).toLowerCase() === 'uppercase' && !insideEnglishScope(match.index ?? 0, english);
    });
    if (transform) issues.push({
      id: 'uppercase', severity: 'warning', title: 'text-transform: uppercase on Arabic', titleAr: 'تحويل لحروف كبيرة لا يناسب العربية',
      detail: 'Arabic has no letter case; uppercase transforms signal a Latin-first design system leaking into Arabic UI.',
      fix: 'Scope uppercase styles to Latin text only.', snippet: transform[0],
    });

    if (/font-family\s*:/i.test(doc.html) && !/(cairo|ibm plex sans arabic|noto (kufi|naskh|sans) arabic|tajawal|rubik|almarai|segoe ui|system-ui)/i.test(doc.html)) issues.push({
      id: 'font', severity: 'warning', title: 'No Arabic-capable font in stack', titleAr: 'لا يوجد خط عربي في قائمة الخطوط',
      detail: 'The declared font stack has no Arabic face, so Arabic falls back unpredictably.',
      fix: 'Add an Arabic font such as "IBM Plex Sans Arabic", Cairo or Tajawal before generic fallbacks.',
    });
    const lh = doc.html.match(/line-height\s*:\s*(0?\.\d+|1(?:\.\d+)?)\b/i);
    if (lh && parseFloat(lh[1]) < 1.4) issues.push({
      id: 'line-height', severity: 'info', title: 'Tight line-height for Arabic', titleAr: 'ارتفاع سطر ضيق للعربية',
      detail: 'Arabic ascenders and diacritics need more vertical room than Latin text.',
      fix: 'Use line-height of at least 1.6 for Arabic body text.', snippet: lh[0],
    });
    return issues;
  }
}
