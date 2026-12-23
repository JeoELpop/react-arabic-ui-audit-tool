import { AuditRule } from './AuditRule';
import { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const LATIN = /[A-Za-z]/;
const CONTENT_SCOPES = /<(p|li|td|th|button|label|h[1-6]|div|section|article|main|nav|aside|form|ul|ol|table|blockquote|span)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const BDI_BLOCKS = /<bdi\b[^>]*>[\s\S]*?<\/bdi\s*>/gi;
const ISOLATED_STYLE_BLOCKS = /<([a-z][\w-]*)\b(?=[^>]*\bstyle\s*=\s*(?:"[^"]*unicode-bidi\s*:\s*isolate[^"]*"|'[^']*unicode-bidi\s*:\s*isolate[^']*'))[^>]*>[\s\S]*?<\/\1\s*>/gi;
const ENGLISH_ONLY_BLOCKS = /<([a-z][\w-]*)\b(?=[^>]*\blang\s*=\s*(?:"en(?:-[a-z0-9]+)*"|'en(?:-[a-z0-9]+)*'))[^>]*>[\s\S]*?<\/\1\s*>/gi;

function hasMixedUnisolatedText(doc: HtmlDocument): boolean {
  const blocks = [...doc.html.matchAll(CONTENT_SCOPES)].map((match) => match[0]);
  const uncovered = doc.html.replace(CONTENT_SCOPES, ' ');
  const scopes = [...blocks, uncovered];
  return scopes.some((scope) => {
    const withoutIsolation = scope.replace(BDI_BLOCKS, ' ').replace(ISOLATED_STYLE_BLOCKS, ' ');
    const unisolated = withoutIsolation.replace(ENGLISH_ONLY_BLOCKS, (block) =>
      ARABIC.test(HtmlDocument.visibleText(block, doc.kind)) ? block : ' ');
    const text = HtmlDocument.visibleText(unisolated, doc.kind);
    return ARABIC.test(text) && LATIN.test(text);
  });
}

export class BidiRule extends AuditRule {
  check(doc: HtmlDocument): Issue[] {
    const issues: Issue[] = [];
    if (doc.hasArabic && doc.latinChars > 0 && hasMixedUnisolatedText(doc)) issues.push({
      id: 'bidi', severity: 'warning', title: 'Mixed Arabic/Latin without bidi isolation', titleAr: 'نص مختلط الاتجاه بدون عزل',
      detail: 'Names, emails, prices and SKUs inside Arabic text may jump around punctuation. This heuristic checks common content scopes and uncovered text.',
      fix: 'Wrap each embedded LTR value in <bdi>, or use unicode-bidi: isolate on that value.',
      example: { language: 'html', before: '<p dir="rtl">السعر iPhone 15 Pro</p>', after: '<p dir="rtl">السعر <bdi>iPhone 15 Pro</bdi></p>' },
    });
    if (doc.count(/[0-9]/g) > 0 && doc.count(/[\u0660-\u0669]/g) > 0) issues.push({
      id: 'numerals', severity: 'info', title: 'Mixed numeral systems', titleAr: 'خلط أنظمة الأرقام',
      detail: 'Both Western (123) and Arabic-Indic (١٢٣) digits appear; pick one system per product locale.',
      fix: 'Standardise digits (Egypt usually uses Western digits in product UI).',
    });
    return issues;
  }
}
