import { useMemo, useState, type CSSProperties } from 'react';
import { BodyText, DisplayTitle, MutedText } from '../components/ui';
import { auditService } from '../features/audit/AuditService';
import { SAMPLE_BAD } from '../features/audit/samples';
import { EditorPanel } from '../features/audit/components/EditorPanel';
import { ResultsPanel } from '../features/audit/components/ResultsPanel';
import { historyService, type AuditHistoryEntry, type StorageLike } from '../features/audit/HistoryService';
import type { SourceFile } from '../features/audit/types';

const CHECKS = ['اتجاه RTL', 'الخطوط العربية', 'نص مختلط الاتجاه', 'إمكانية الوصول', 'خصائص CSS المنطقية', 'الأرقام والأيقونات'];
function browserStorage(): StorageLike | undefined {
  try { return window.localStorage; } catch { return undefined; }
}

export default function App() {
  const [html, setHtml] = useState(SAMPLE_BAD);
  const [files, setFiles] = useState<SourceFile[]>([]);
  const [history, setHistory] = useState<AuditHistoryEntry[]>(() => historyService.list(browserStorage()));
  const [historyMessage, setHistoryMessage] = useState('');
  const result = useMemo(() => files.length ? auditService.auditFiles(files) : auditService.audit(html), [html, files]);
  const hasInput = Boolean(html.trim() || files.length);

  const saveHistory = () => {
    const entry: AuditHistoryEntry = {
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      label: files.length ? `${files.length} uploaded file${files.length === 1 ? '' : 's'}` : 'Pasted code',
      savedAt: new Date().toISOString(), html, files: files.map((file) => ({ ...file })),
    };
    const saved = historyService.save(browserStorage(), entry);
    setHistory(saved.entries);
    setHistoryMessage(saved.ok ? 'تم الحفظ على هذا الجهاز.' : saved.message ?? 'تعذر الحفظ محليًا.');
  };
  const restoreHistory = (entry: AuditHistoryEntry) => {
    setHtml(entry.html);
    setFiles(entry.files.map((file) => ({ ...file })));
    setHistoryMessage('تمت الاستعادة؛ يعاد تدقيق المحتوى عند فتحه.');
  };
  const deleteHistory = (id: string) => {
    const deleted = historyService.delete(browserStorage(), id);
    setHistory(deleted.entries);
    setHistoryMessage(deleted.ok ? 'تم حذف العنصر من السجل المحلي.' : deleted.message ?? 'تعذر حذف العنصر.');
  };

  return <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
    <header className="bg-surface border border-border rounded-panel anim-rise p-6 sm:p-8 shadow-xl no-print">
      <span className="inline-block bg-accent text-[#020617] text-small rounded-full px-3 py-1">أداة فورية · بدون تسجيل</span>
      <DisplayTitle className="mt-3">أداة تدقيق الواجهات العربية</DisplayTitle>
      <BodyText className="max-w-3xl">الصق أو ارفع HTML / JSX / TSX / CSS وافحص اتجاه RTL، الخطوط، النص مختلط الاتجاه، وإمكانية الوصول — فورًا في المتصفح، مع شرح وحل لكل مشكلة.</BodyText>
      <MutedText dir="ltr" lang="en" className="text-start">React Arabic UI Audit Tool — paste or upload HTML, JSX/TSX or CSS, get an instant RTL audit.</MutedText>
      <div className="flex flex-wrap gap-2 mt-4">{CHECKS.map((check, index) => <span key={check} style={{ '--d': `${120 + index * 60}ms` } as CSSProperties} className="anim-rise hover-lift border border-border bg-surface-muted rounded-full px-3 py-1 text-small">{check}</span>)}</div>
    </header>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5 items-start">
      <div className="no-print min-w-0"><EditorPanel html={html} onChange={setHtml} files={files} onFiles={setFiles} /></div>
      <div className="min-w-0"><ResultsPanel result={result} hasInput={hasInput} files={files} history={history} historyMessage={historyMessage}
      onSaveHistory={saveHistory} onRestoreHistory={restoreHistory} onDeleteHistory={deleteHistory} /></div>
    </div>
    <footer className="mt-6 text-center no-print"><MutedText>فحوصات: lang/dir، تباعد الحروف، خصائص CSS المنطقية، عزل bidi، الخط العربي، alt، عناوين الحقول، أسماء الأزرار، الأرقام، عكس الأيقونات.</MutedText></footer>
  </main>;
}
