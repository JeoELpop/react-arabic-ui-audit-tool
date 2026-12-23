import type { SourceFile } from '../types';
import { REACT_RUNTIME, transpileReact } from './reactPreview';
import { tailwindCssFor } from './tailwindCss';

const BASE_CSS = `*{box-sizing:border-box}body{margin:0;padding:16px;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;background:#fff;color:#0f172a;line-height:1.7}img{max-width:100%}input,button,select,textarea{font:inherit}`;
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src 'none'; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'; navigate-to 'none'">`;
const escHtml = (s: string) => s.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]!));

export function sanitizeCss(css: string): string {
  return css
    .replace(/<\/style/gi, '<\\/style')
    .replace(/@import[^;]+;/gi, '')
    .replace(/url\(\s*['"]?\s*(?:javascript:|data:text\/html)/gi, 'url(about:blank')
    .replace(/expression\s*\(/gi, 'invalid(')
    .replace(/behavior\s*:/gi, 'invalid:');
}

const SAMPLE_UI = `
<div class="container wrapper layout page">
 <header class="header nav navbar topbar"><span class="logo brand">المتجر</span>
  <nav class="menu links"><a class="link nav-link" href="#">الرئيسية</a> <a class="link nav-link" href="#">المنتجات</a></nav></header>
 <section class="hero section banner"><h1 class="title heading headline">مرحباً بك في المتجر</h1>
  <p class="subtitle description text paragraph">أفضل المنتجات بأسعار مناسبة وتوصيل سريع داخل مصر.</p>
  <button class="button btn primary cta">تسوق الآن</button> <button class="button btn secondary">اعرف المزيد</button></section>
 <div class="card product item box panel">
  <img class="image img photo" alt="صورة المنتج" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3Crect width='320' height='160' fill='%230f766e'/%3E%3C/svg%3E">
  <h2 class="card-title name">هاتف ذكي</h2><p class="card-text text description">شاشة كبيرة وبطارية تدوم طوال اليوم.</p>
  <p class="price cost">السعر: <bdi>1500</bdi> جنيه <span class="badge tag label-chip">جديد</span></p>
  <button class="button btn primary add-to-cart">أضف إلى السلة</button></div>
 <form class="form search-form"><label class="label field-label" for="pv-search">ابحث عن منتج</label>
  <input id="pv-search" class="input field search-input" type="text" placeholder="مثال: هاتف">
  <button class="button btn submit" type="button">بحث</button></form>
 <ul class="list menu-list"><li class="list-item item">التالي</li><li class="list-item item">السابق</li></ul>
 <footer class="footer">جميع الحقوق محفوظة</footer>
</div>`;

function selectorElements(css: string): string {
  const classes = new Set<string>(); const ids = new Set<string>();
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)) {
    for (const c of m[1].matchAll(/\.([a-zA-Z_][\w-]*)/g)) classes.add(c[1]);
    for (const i of m[1].matchAll(/#([a-zA-Z_][\w-]*)/g)) ids.add(i[1]);
  }
  const els = [...classes].slice(0, 40).map((c) => `<div class="${escHtml(c)}">.${escHtml(c)} — نص عربي للمعاينة</div>`);
  els.push(...[...ids].slice(0, 10).map((i) => `<div id="${escHtml(i)}">#${escHtml(i)} — نص عربي للمعاينة</div>`));
  return els.length ? `<hr><p>عناصر من محددات CSS:</p>${els.join('')}` : '';
}

export class PreviewService {
  htmlDoc(html: string): string {
    return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">${CSP}<style>${BASE_CSS}</style></head><body>${html}</body></html>`;
  }
  cssDoc(css: string): string {
    return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">${CSP}<style>${BASE_CSS}\n${sanitizeCss(css)}</style></head><body>${SAMPLE_UI}${selectorElements(css)}</body></html>`;
  }
  async reactDoc(source: string, extraCss = ''): Promise<string> {
    const js = await transpileReact(source);
    const css = `${BASE_CSS}\n${sanitizeCss(tailwindCssFor(source))}\n${sanitizeCss(extraCss)}`;
    const safeJs = js.replace(/<\/script/gi, '<\\/script');
    return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">${CSP}<style>${css}</style></head><body><div id="root"></div><script>${REACT_RUNTIME}\n${safeJs}<\/script></body></html>`;
  }
  /** Picks what to preview from pasted code or uploaded files (JSX + its CSS, else CSS, else HTML). */
  async build(pasted: string, pastedKind: string, files: SourceFile[]): Promise<{ doc: string; label: string; scripts: boolean }> {
    if (files.length) {
      const jsx = files.find((f) => f.kind === 'jsx');
      const css = files.filter((f) => f.kind === 'css').map((f) => f.content).join('\n');
      const html = files.find((f) => f.kind === 'html');
      if (jsx) return { doc: await this.reactDoc(jsx.content, css), label: `معاينة React: ${jsx.name}${css ? ' + ملفات CSS' : ''}`, scripts: true };
      if (css) return { doc: this.cssDoc(css), label: 'معاينة CSS على واجهة عربية تجريبية', scripts: false };
      if (html) return { doc: this.htmlDoc(html.content), label: `معاينة HTML: ${html.name}`, scripts: false };
      throw new Error('لا يوجد ملف قابل للمعاينة.');
    }
    if (pastedKind === 'jsx') return { doc: await this.reactDoc(pasted), label: 'معاينة React (JSX/TSX) — تشغيل معزول آمن', scripts: true };
    if (pastedKind === 'css') return { doc: this.cssDoc(pasted), label: 'معاينة CSS على واجهة عربية تجريبية', scripts: false };
    return { doc: this.htmlDoc(pasted), label: 'معاينة HTML حية', scripts: false };
  }
}
export const previewService = new PreviewService();
