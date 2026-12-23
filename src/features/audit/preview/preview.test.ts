import { describe, expect, it } from 'vitest';
import { PreviewService, sanitizeCss } from './PreviewService';
import { transpileReact } from './reactPreview';
import { tailwindCssFor } from './tailwindCss';
import { SAMPLE_CSS_GOOD, SAMPLE_REACT_BAD, SAMPLE_REACT_GOOD } from '../samples';

const svc = new PreviewService();

describe('tailwindCssFor', () => {
  it('maps physical and logical utilities', () => {
    const css = tailwindCssFor(SAMPLE_REACT_BAD + SAMPLE_REACT_GOOD);
    expect(css).toContain('margin-left:1rem');
    expect(css).toContain('margin-inline-start:1rem');
    expect(css).toContain('text-align:left');
    expect(css).toContain('text-align:start');
    expect(css).toContain('letter-spacing:.025em');
  });
  it('ignores unknown classes', () => {
    expect(tailwindCssFor('<div className="unknown-thing" />')).toBe('');
  });
});

describe('transpileReact', () => {
  it('transpiles TSX component with hooks and inline style', async () => {
    const js = await transpileReact(`import {useState} from 'react';
      type Props={title:string};
      export default function Card({title}:Props){ const [n]=useState(1);
        return <div className="ms-4" style={{marginLeft:4}}>{title}{n}</div>; }`);
    expect(js).toContain("h('div'");
    expect(js).toContain('renderPreview(Card)');
    expect(js).not.toContain('import');
  });
  it('wraps bare JSX', async () => {
    const js = await transpileReact('<section dir="rtl"><h1>مرحبا</h1></section>');
    expect(js).toContain('renderPreview(__Preview)');
  });
  it('rejects code without a component', async () => {
    await expect(transpileReact('const x = 1;')).rejects.toThrow();
  });
});

describe('PreviewService', () => {
  it('builds sandboxed React doc with CSP and no script breakout', async () => {
    const { doc, scripts } = await svc.build(SAMPLE_REACT_GOOD, 'jsx', []);
    expect(scripts).toBe(true);
    expect(doc).toContain("connect-src 'none'");
    expect(doc).toContain('margin-inline-start:1rem');
    expect(doc).toContain('renderPreview(Card)');
    expect(doc.match(/<\/script>/g)).toHaveLength(1);
  });
  it('builds CSS doc with Arabic sample UI and selector elements', async () => {
    const { doc, scripts } = await svc.build(SAMPLE_CSS_GOOD, 'css', []);
    expect(scripts).toBe(false);
    expect(doc).toContain('مرحباً بك في المتجر');
    expect(doc).toContain('class="card"');
    expect(doc).toContain('.title — نص عربي للمعاينة');
  });
  it('combines uploaded JSX with uploaded CSS', async () => {
    const { doc, label } = await svc.build('', 'html', [
      { name: 'Card.tsx', content: SAMPLE_REACT_GOOD, kind: 'jsx' },
      { name: 'styles.css', content: '.card{color:rgb(1,2,3)}', kind: 'css' },
    ]);
    expect(label).toContain('Card.tsx');
    expect(doc).toContain('rgb(1,2,3)');
  });
  it('sanitizes dangerous CSS', () => {
    const css = sanitizeCss('@import "evil.css"; .a{background:url(javascript:alert(1))} </style><script>x</script>');
    expect(css).not.toContain('@import');
    expect(css).not.toContain('javascript:');
    expect(css).not.toContain('</style>');
  });
  it('blocks external preview requests and escapes the exact Tailwind style-breakout payload', async () => {
    const payload = 'export default function C(){return <div className={`w-[1px}</style><svg/onload=document.body.dataset.pwn=1><style>]`}>x</div>}';
    const doc = await svc.reactDoc(payload);
    expect(doc).toContain("img-src data: blob:");
    expect(doc).toContain("font-src data:");
    expect(doc).toContain("media-src 'none'");
    expect(doc).toContain("connect-src 'none'");
    const style = doc.match(/<style>([\s\S]*?)<\/style>/i)?.[1] ?? '';
    expect(style).toContain('<\\/style');
    expect(style).not.toMatch(/<\/style/i);
  });
});
