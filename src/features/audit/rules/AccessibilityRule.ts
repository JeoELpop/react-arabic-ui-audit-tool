import { AuditRule } from './AuditRule';
import { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';

const LABEL_RANGES = /<label\b[^>]*>[\s\S]*?<\/label\s*>/gi;
const FORM_CONTROLS = /<(input|textarea|select)\b[^>]*>/gi;

function attribute(tag: string, name: string, doc: HtmlDocument): string | null {
  const raw = doc.attr(tag, name) ?? tag.match(new RegExp(`\\b${name}\\s*=\\s*\\{\\s*["']([^"']+)["']\\s*\\}`, 'i'))?.[1] ?? null;
  return raw?.match(/^\{\s*["']([^"']+)["']\s*\}$/)?.[1] ?? raw;
}

export class AccessibilityRule extends AuditRule {
  check(doc: HtmlDocument): Issue[] {
    const issues: Issue[] = [];
    const noAlt = [...doc.tags('img'), ...doc.tags('Image')].filter((tag) => doc.attr(tag, 'alt') === null);
    if (noAlt.length) issues.push({
      id: 'img-alt', severity: 'error', title: `${noAlt.length} image(s) without alt`, titleAr: 'صور بدون نص بديل',
      detail: 'Images need alt text (in the page language) or alt="" when purely decorative.',
      fix: 'Add descriptive Arabic alt text, or alt="" for decoration.', snippet: noAlt[0],
      example: { language: 'html', before: '<img src="product.jpg">', after: '<img src="product.jpg" alt="هاتف ذكي أسود">' },
    });

    const labelFors = new Set([...doc.html.matchAll(/<label\b[^>]*\b(?:for|htmlFor)\s*=\s*(?:["']([^"']+)["']|\{\s*["']([^"']+)["']\s*\})/gi)]
      .map((match) => match[1] ?? match[2]));
    const wrappedRanges = [...doc.html.matchAll(LABEL_RANGES)].map((match) => {
      const start = match.index ?? 0;
      const opening = match[0].match(/^<label\b[^>]*>/i)?.[0] ?? '';
      const closing = match[0].search(/<\/label\s*>$/i);
      return { start: start + opening.length, end: start + (closing < 0 ? match[0].length : closing) };
    });

    for (const match of doc.html.matchAll(FORM_CONTROLS)) {
      const tag = match[0];
      const controlType = match[1].toLowerCase();
      const type = attribute(tag, 'type', doc) ?? '';
      if (controlType === 'input' && /^(hidden|submit|button|image|reset)$/i.test(type)) continue;
      const id = attribute(tag, 'id', doc);
      const position = match.index ?? 0;
      const wrapped = wrappedRanges.some((range) => position >= range.start && position < range.end);
      const labelled = (Boolean(id) && labelFors.has(id!)) || wrapped || Boolean(attribute(tag, 'aria-label', doc)) || Boolean(attribute(tag, 'aria-labelledby', doc));
      if (!labelled) issues.push({
        id: 'input-label', severity: 'error', title: 'Form control without a label', titleAr: 'حقل إدخال بدون عنوان',
        detail: 'A placeholder is not a label: it disappears while typing and is unreliable for screen readers.',
        fix: 'Add a visible <label for="…"> linked to the control id.', snippet: tag,
        example: { language: 'html', before: '<input id="search" placeholder="ابحث">', after: '<label for="search">ابحث</label>\n<input id="search" placeholder="ابحث">' },
      });
    }

    const buttons = doc.html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) ?? [];
    const empty = buttons.filter((button) => !HtmlDocument.textOf(button).trim() && !/aria-label|title\s*=/i.test(button));
    if (empty.length) issues.push({
      id: 'button-name', severity: 'error', title: `${empty.length} button(s) with no accessible name`, titleAr: 'أزرار بدون اسم مفهوم لقارئ الشاشة',
      detail: 'Icon-only buttons need an aria-label in the UI language.',
      fix: 'Add aria-label="…" (Arabic) to icon-only buttons.',
      example: { language: 'html', before: '<button><svg aria-hidden="true">…</svg></button>', after: '<button aria-label="إضافة إلى المفضلة"><svg aria-hidden="true">…</svg></button>' },
    });
    return issues;
  }
}
