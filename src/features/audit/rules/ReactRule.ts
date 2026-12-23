import { AuditRule } from './AuditRule';
import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';

const PHYSICAL_CLASS = /^(?:ml|mr|pl|pr|left|right|border-[lr]|rounded-(?:[lr]|[tblr][lr])|text-(?:left|right)|float-(?:left|right))-[a-z0-9\[\]./+-]+$/;

function physicalClasses(classes: string): string[] {
  return classes.split(/\s+/).filter(Boolean).filter((token) => {
    const parts = token.split(':');
    const base = parts.pop() ?? '';
    const direction = parts.at(-1);
    if ((direction === 'rtl' && /^mr-/.test(base)) || (direction === 'ltr' && /^ml-/.test(base))) return false;
    return PHYSICAL_CLASS.test(base);
  });
}

export class ReactRule extends AuditRule {
  check(doc: HtmlDocument): Issue[] {
    const issues: Issue[] = [];
    const src = doc.html;
    const classes = [...src.matchAll(/\bclass(?:Name)?\s*=\s*(?:["'`]([^"'`]*)["'`]|\{([^}]*)\})/g)]
      .map((match) => (match[1] ?? match[2] ?? '').replace(/["'`]/g, ' ')).join(' ');
    const tw = physicalClasses(classes);
    if (tw.length) issues.push({
      id: 'tailwind-physical', severity: 'warning', title: `${tw.length} physical Tailwind class(es)`, titleAr: 'كلاسات Tailwind فيزيائية بدل المنطقية',
      detail: 'Physical ml/mr/pl/pr/left/right, text alignment, border sides and rounded corners may land on the wrong side in RTL.',
      fix: 'Prefer ms-/me-/ps-/pe-/start-/end-/text-start/text-end/border-s/border-e/rounded-s/rounded-e. Direction-specific rtl:mr-* and ltr:ml-* are treated as intentional.',
      snippet: [...new Set(tw)].slice(0, 6).join(' '),
    });
    if (/\bspace-x-/.test(classes) && !/rtl:space-x-reverse|space-x-reverse/.test(classes)) issues.push({
      id: 'tailwind-space-x', severity: 'warning', title: 'space-x without RTL reverse', titleAr: 'space-x بدون عكس RTL',
      detail: 'space-x adds left margin; in RTL spacing lands on the wrong side.',
      fix: 'Add rtl:space-x-reverse, or prefer gap-* with flex/grid.', snippet: classes.match(/\S*space-x-\S*/)?.[0],
    });
    if (/\bdivide-x\b/.test(classes) && !/rtl:divide-x-reverse/.test(classes)) issues.push({
      id: 'tailwind-divide-x', severity: 'info', title: 'divide-x may need RTL reverse', titleAr: 'divide-x قد يحتاج عكس RTL',
      detail: 'divide-x borders are physical.', fix: 'Add rtl:divide-x-reverse.',
    });
    if (/\btracking-(?!normal\b)[a-z0-9[\].-]+/.test(classes) && (doc.hasArabic || doc.kind === 'jsx')) issues.push({
      id: 'tailwind-tracking', severity: 'error', title: 'tracking-* breaks Arabic joining', titleAr: 'tracking يكسر اتصال الحروف العربية',
      detail: 'Tailwind tracking is letter-spacing; Arabic letters disconnect.', fix: 'Remove tracking-* from Arabic text; use tracking-normal.', snippet: classes.match(/\S*tracking-\S*/)?.[0],
    });
    if (/\buppercase\b/.test(classes) && doc.hasArabic) issues.push({
      id: 'tailwind-uppercase', severity: 'warning', title: 'uppercase class with Arabic', titleAr: 'كلاس uppercase مع العربية',
      detail: 'Arabic has no letter case.', fix: 'Scope uppercase to Latin labels only.',
    });
    if (doc.kind === 'jsx') {
      if (/\sclass\s*=/.test(src)) issues.push({
        id: 'jsx-class', severity: 'error', title: 'class instead of className', titleAr: 'استخدام class بدل className',
        detail: 'React ignores/warns on class; styles may not apply.', fix: 'Rename class to className.', snippet: src.match(/<[^>]*\sclass\s*=[^>]*>/)?.[0],
      });
      if (/<label\b[^>]*\sfor\s*=/.test(src)) issues.push({
        id: 'jsx-for', severity: 'error', title: 'for instead of htmlFor', titleAr: 'استخدام for بدل htmlFor',
        detail: 'React label association uses htmlFor.', fix: 'Rename for to htmlFor.',
      });
      if (/style\s*=\s*\{\{[^}]*\b(marginLeft|marginRight|paddingLeft|paddingRight|left|right|textAlign\s*:\s*['"](left|right))/.test(src)) issues.push({
        id: 'jsx-inline-physical', severity: 'warning', title: 'Physical inline style in JSX', titleAr: 'ستايل inline فيزيائي في JSX',
        detail: 'marginLeft/textAlign:left do not flip in RTL.', fix: 'Use marginInlineStart/textAlign:start or Tailwind ms-/text-start.',
      });
      if (doc.hasArabic && !/dir\s*=\s*(?:["']rtl["']|\{\s*["']rtl["']\s*\}|\{[^}]*rtl)/.test(src)) issues.push({
        id: 'jsx-dir', severity: 'warning', title: 'JSX Arabic without dir=rtl', titleAr: 'JSX عربي بدون dir=rtl',
        detail: 'Component may inherit LTR from host page.', fix: 'Set dir="rtl" lang="ar" on root element or app shell.',
      });
    }
    return issues;
  }
}
