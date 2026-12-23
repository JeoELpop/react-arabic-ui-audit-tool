import { useState } from 'react';
import { Button, Panel, PanelHeader, SectionTitle } from '../../../components/ui';
import { auditService } from '../AuditService';
import type { AuditHistoryEntry } from '../HistoryService';
import type { AuditResult, SourceFile } from '../types';
import { IssueCard } from './IssueCard';

type Props = {
  result: AuditResult;
  hasInput: boolean;
  files: SourceFile[];
  history: AuditHistoryEntry[];
  historyMessage: string;
  onSaveHistory: () => void;
  onRestoreHistory: (entry: AuditHistoryEntry) => void;
  onDeleteHistory: (id: string) => void;
};

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ResultsPanel({ result, hasInput, files, history, historyMessage, onSaveHistory, onRestoreHistory, onDeleteHistory }: Props) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copy = async () => {
    const text = auditService.reportMarkdown(result);
    try { await navigator.clipboard.writeText(text); }
    catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('aria-hidden', 'true');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      textarea.remove();
      if (!ok) { setCopyFailed(true); window.setTimeout(() => setCopyFailed(false), 3000); return; }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  const stats: [string, number][] = [
    ['حروف عربية', result.stats.arabicChars], ['حروف لاتينية', result.stats.latinChars], ['عناصر', result.stats.elements],
    ['صور', result.stats.images], ['حقول', result.stats.inputs], ['أزرار', result.stats.buttons], ['ملفات', result.stats.files],
  ];
  const tone = result.score >= 90 ? 'text-success' : result.score >= 60 ? 'text-warning' : 'text-error';
  const reportName = `arabic-ui-audit-${new Date().toISOString().slice(0, 10)}`;
  return <div className="print-report"><Panel>
    <div className="print-only text-center mb-4"><h1 className="text-2xl font-bold">تقرير تدقيق الواجهات العربية</h1><p>Arabic UI audit report</p></div>
    <PanelHeader><SectionTitle>نتيجة التدقيق</SectionTitle>
      <div className="flex gap-2 flex-wrap no-print">
        <Button onClick={copy} disabled={!hasInput}>{copyFailed ? 'النسخ فشل — جرّب تاني' : copied ? 'اتنسخ ✓' : 'نسخ التقرير'}</Button>
        <Button onClick={() => download(`${reportName}.md`, auditService.reportMarkdown(result), 'text/markdown;charset=utf-8')} disabled={!hasInput}>Markdown</Button>
        <Button onClick={() => download(`${reportName}.json`, auditService.reportJson(result, files.map((file) => file.name)), 'application/json;charset=utf-8')} disabled={!hasInput}>JSON</Button>
        <Button onClick={() => window.print()} disabled={!hasInput}>طباعة / PDF</Button>
      </div></PanelHeader>
    <div className="flex items-center gap-5 mt-4 bg-surface-muted border border-border rounded-panel p-5">
      <div aria-label={`score ${result.score}`} className="text-center shrink-0">
        <strong className={`text-6xl leading-none ${tone}`}>{result.score}</strong><span className="text-muted"> /100</span></div>
      <div className="flex-1">
        <div className="h-3 rounded-full bg-border overflow-hidden"><div className="h-full bg-accent rounded-full transition-[width] duration-700 ease-out" style={{ width: `${result.score}%` }} /></div>
        <p className="text-small text-muted mt-2">{result.issues.length} ملاحظة · {result.score >= 90 ? 'واجهة سليمة تقريبًا' : result.score >= 60 ? 'تحتاج إصلاحات' : 'مشاكل مؤثرة على تجربة العربي'}</p>
        <p className="text-small text-muted">الدرجة استرشادية وليست شهادة امتثال WCAG.</p>
      </div></div>
    <div className="grid grid-cols-3 gap-2 mt-4">
      {stats.map(([label, value]) => <div key={label} className="bg-surface-muted border border-border rounded-control hover-lift p-3 text-center">
        <div className="text-title font-bold">{value.toLocaleString()}</div><div className="text-small text-muted">{label}</div></div>)}
    </div>
    {result.issues.length === 0 && hasInput && <p className="text-success text-lg mt-4">لا توجد مشاكل. ✅</p>}
    {!hasInput && <p className="text-muted mt-4">الصق كود أو ارفع ملفات عشان تبدأ الفحص.</p>}
    <ul className="list-none p-0 grid grid-cols-1 gap-3 mt-4">{result.issues.map((issue, index) => <IssueCard key={`${issue.id}-${index}`} issue={issue} index={index} />)}</ul>
    <section className="no-print mt-6 border-t border-border pt-4" aria-labelledby="history-heading">
      <div className="flex flex-wrap justify-between items-center gap-3"><div><h3 id="history-heading" className="font-bold">سجل محلي</h3><p className="text-small text-muted">يحفظ الكود على هذا الجهاز فقط عند الضغط على الحفظ؛ لا تتم مزامنته أو إرساله.</p>
        <p className="text-small text-muted">حد السجل 8 عناصر و1.2 مليون حرف؛ لن يُحذف سجل قديم عند الامتلاء، فاحذف عنصرًا قبل الحفظ التالي.</p></div>
        <Button onClick={onSaveHistory} disabled={!hasInput}>حفظ محليًا</Button></div>
      {historyMessage && <p role="status" className="text-small text-muted mt-2">{historyMessage}</p>}
      {history.length > 0 && <ul className="list-none p-0 grid grid-cols-1 gap-2 mt-3">{history.map((entry) => <li key={entry.id} className="flex flex-wrap justify-between items-center gap-2 bg-surface-muted rounded-control p-3">
        <span className="text-small">{entry.label} · {new Date(entry.savedAt).toLocaleString()}</span>
        <span className="flex gap-2"><Button onClick={() => onRestoreHistory(entry)}>استعادة</Button><Button onClick={() => onDeleteHistory(entry.id)}>حذف</Button></span>
      </li>)}</ul>}
    </section>
  </Panel></div>;
}
