import { describe, expect, it } from 'vitest';
import { auditHtml, reportMarkdown, SAMPLE_BAD, SAMPLE_CSS_BAD, SAMPLE_CSS_GOOD, SAMPLE_GOOD, SAMPLE_REACT_BAD, SAMPLE_REACT_GOOD } from './index';
import { auditService } from './AuditService';

const ids = (html: string) => auditHtml(html).issues.map((i) => i.id);

describe('auditHtml', () => {
  it('flags missing lang/dir on a full Arabic document', () => {
    expect(ids('<html><body><p>مرحبا</p></body></html>')).toEqual(
      expect.arrayContaining(['lang', 'dir']));
  });

  it('accepts a correct Arabic document shell', () => {
    const r = auditHtml('<html lang="ar" dir="rtl"><body><p>مرحبا بالعالم</p></body></html>');
    expect(r.issues.filter((i) => i.severity === 'error')).toHaveLength(0);
    expect(r.score).toBeGreaterThan(90);
  });

  it('flags letter-spacing that disconnects Arabic letters', () => {
    expect(ids('<p dir="rtl" style="letter-spacing:2px">مرحبا</p>')).toContain('letter-spacing');
    expect(ids('<p dir="rtl" style="letter-spacing:0">مرحبا</p>')).not.toContain('letter-spacing');
  });

  it('flags physical CSS properties', () => {
    expect(ids('<div dir="rtl" style="margin-left:8px;text-align:left">نص عربي</div>'))
      .toContain('physical-css');
    expect(ids('<div dir="rtl" style="margin-inline-start:8px;text-align:start">نص عربي</div>'))
      .not.toContain('physical-css');
  });

  it('flags images without alt and inputs without labels', () => {
    const found = ids('<div dir="rtl">بحث <img src="a.jpg"><input placeholder="ابحث"></div>');
    expect(found).toContain('img-alt');
    expect(found).toContain('input-label');
  });

  it('accepts labelled inputs and alt text', () => {
    const found = ids('<div dir="rtl"><label for="q">بحث</label><input id="q"><img src="a.jpg" alt="صورة"></div>');
    expect(found).not.toContain('input-label');
    expect(found).not.toContain('img-alt');
  });

  it('warns on mixed-direction text without bidi isolation', () => {
    expect(ids('<p dir="rtl">اشتري iPhone الآن</p>')).toContain('bidi');
    expect(ids('<p dir="rtl">اشتري <bdi>iPhone</bdi> الآن</p>')).not.toContain('bidi');
  });

  it('scores the bad sample far below the good sample', () => {
    expect(auditHtml(SAMPLE_BAD).score).toBeLessThan(50);
    expect(auditHtml(SAMPLE_GOOD).score).toBeGreaterThan(90);
  });

  it('reports stats and builds a markdown report', () => {
    const r = auditHtml(SAMPLE_GOOD);
    expect(r.stats.arabicChars).toBeGreaterThan(0);
    expect(reportMarkdown(r)).toContain(`score ${r.score}/100`);
  });

  it('handles empty input', () => {
    expect(auditHtml('').score).toBe(0);
    expect(auditHtml('   ').issues).toHaveLength(0);
  });

  it('flags Tailwind physical classes and tracking in JSX', () => {
    const found = ids(SAMPLE_REACT_BAD);
    expect(found).toContain('tailwind-physical');
    expect(found).toContain('tailwind-tracking');
    expect(found).toContain('tailwind-space-x');
    expect(found).toContain('jsx-dir');
  });
  it('scores CSS samples as bad vs good pair', () => {
    expect(auditHtml(SAMPLE_CSS_BAD).score).toBeLessThan(90);
    expect(auditHtml(SAMPLE_CSS_GOOD).score).toBe(100);
    expect(auditHtml(SAMPLE_CSS_GOOD).issues).toHaveLength(0);
  });
  it('accepts logical Tailwind JSX', () => {
    const found = ids(SAMPLE_REACT_GOOD);
    expect(found).not.toContain('tailwind-physical');
    expect(found).not.toContain('jsx-dir');
    expect(found).not.toContain('input-label');
  });
  it('audits multiple uploaded files with file attribution', () => {
    const r = auditService.auditFiles([
      {name:'Card.tsx',kind:'jsx',content:SAMPLE_REACT_BAD},
      {name:'styles.css',kind:'css',content:'.x{margin-left:8px;text-align:left}'},
      {name:'index.html',kind:'html',content:'<html lang="ar" dir="rtl"><body>مرحبا</body></html>'},
    ]);
    expect(r.stats.files).toBe(3);
    expect(r.issues.some(i=>i.file==='Card.tsx')).toBe(true);
    expect(r.issues.some(i=>i.file==='styles.css'&&i.id==='physical-css')).toBe(true);
  });
});

describe('QA regressions', () => {
  it('JSX code identifiers do not trigger bidi', () => {
    const good = `export default function C(){return <section lang="ar" dir="rtl" className="ms-4 text-start"><h1>مرحباً بالعالم</h1></section>}`;
    expect(ids(good)).not.toContain('bidi');
    expect(auditHtml(good).score).toBe(100);
  });
  it('hidden JSX inputs and wrapped labels are accepted', () => {
    const found = ids(`export default function C(){return <form dir="rtl"><h1>مرحبا</h1><input type={"hidden"} /><label>بحث <input type="text" /></label></form>}`);
    expect(found).not.toContain('input-label');
  });
  it('CSS without Arabic still flags letter-spacing and font', () => {
    const found = ids('.card{margin-left:8px;letter-spacing:2px;font-family:Arial}');
    expect(found).toEqual(expect.arrayContaining(['physical-css','letter-spacing','font']));
  });
  it('Tailwind words in visible text are not classes', () => {
    const found = ids('<div dir="rtl" lang="ar"><p>مرحبا uppercase ml-4</p></div>');
    expect(found).not.toContain('tailwind-physical');
    expect(found).not.toContain('tailwind-uppercase');
  });
  it('CSS comments and custom properties are not physical CSS', () => {
    expect(ids('/* margin-left:8px */ .x{--left:4px;margin-inline-start:8px}')).not.toContain('physical-css');
  });
  it('does not let one duplicate input tag inherit another input label', () => {
    const found = ids('<div dir="rtl">بحث<label>بحث<input type="text"></label><input type="text"></div>');
    expect(found).toContain('input-label');
  });
  it('keeps reporting unisolated Latin runs when another run uses bdi', () => {
    expect(ids('<p dir="rtl">اشتري <bdi>iPhone</bdi> الآن وSKU123</p>')).toContain('bidi');
    expect(ids('<p dir="rtl">اشتري <bdi>iPhone</bdi> الآن</p>')).not.toContain('bidi');
  });
  it('checks wrapper content outside recognized sentence elements but ignores English-only content', () => {
    expect(ids('<div><p>مرحبا</p><span>iPhone</span></div>')).toContain('bidi');
    expect(ids('<div><p>مرحبا</p><span lang="en">SALE</span></div>')).not.toContain('bidi');
    expect(ids('<div lang="en"><p lang="ar">مرحبا</p><span>iPhone</span></div>')).toContain('bidi');
  });
  it('does not flag letter spacing scoped to an explicitly English-only span', () => {
    const code = '<div dir="rtl" lang="ar"><span lang="en" style="letter-spacing:2px">SALE</span><p>مرحبا</p></div>';
    expect(ids(code)).not.toContain('letter-spacing');
    expect(ids('<p dir="rtl" style="letter-spacing:2px">مرحبا</p>')).toContain('letter-spacing');
  });
  it('checks textarea and select labels while accepting explicitly labelled controls', () => {
    const labelled = ids('<form><label for="notes">Notes</label><textarea id="notes"></textarea><label for="city">City</label><select id="city"></select><label>Other notes<textarea></textarea></label></form>');
    expect(auditHtml('<form><textarea></textarea><select></select></form>').issues.filter((issue) => issue.id === 'input-label')).toHaveLength(2);
    expect(labelled).not.toContain('input-label');
  });
  it('recognizes JSX camelCase letterSpacing and textTransform', () => {
    const found = ids(`export default function C(){return <div dir="rtl"><p style={{letterSpacing:'2px',textTransform:'uppercase'}}>مرحبا</p></div>}`);
    expect(found).toEqual(expect.arrayContaining(['letter-spacing', 'uppercase']));
  });
  it('does not report safe rtl/ltr Tailwind physical variants and flags physical rounded corners', () => {
    const found = ids('<div dir="rtl" class="rtl:mr-4 ltr:ml-4 rounded-tl-lg rounded-br-md">مرحبا</div>');
    expect(found).toContain('tailwind-physical');
    expect(auditHtml('<div dir="rtl" class="rtl:mr-4 ltr:ml-4">مرحبا</div>').issues.map((i) => i.id)).not.toContain('tailwind-physical');
  });
  it('includes the affected filename in multi-file Markdown reports', () => {
    const result = auditService.auditFiles([{ name: 'Card.tsx', kind: 'jsx', content: SAMPLE_REACT_BAD }]);
    expect(auditService.reportMarkdown(result)).toContain('Card.tsx');
  });
});
