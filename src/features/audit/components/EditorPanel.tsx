import { useRef, useState, type DragEvent } from 'react';
import { Button, Panel, PanelHeader, SectionTitle } from '../../../components/ui';
import { PreviewPanel } from './PreviewPanel';
import { SAMPLE_BAD, SAMPLE_CSS_BAD, SAMPLE_CSS_GOOD, SAMPLE_GOOD, SAMPLE_REACT_BAD, SAMPLE_REACT_GOOD } from '../samples';
import { decodeUploadBytes, MAX_CHARS, MAX_FILES, MAX_FILE_BYTES, sourceFile, SUPPORTED_SOURCE } from '../UploadService';
import { detectKind, type SourceFile } from '../types';
export { MAX_CHARS };

type Props = { html: string; onChange: (value: string) => void; files: SourceFile[]; onFiles: (files: SourceFile[]) => void };

export function EditorPanel({ html, onChange, files, onFiles }: Props) {
  const lines = html ? html.split('\n').length : 0;
  const near = html.length > MAX_CHARS * 0.9;
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [notice, setNotice] = useState('');
  const detectedKind = detectKind('pasted', html);

  async function read(list: FileList | File[]) {
    const all = [...list];
    if (!all.length) return;
    const supported = all.filter((file) => SUPPORTED_SOURCE.test(file.name));
    const unsupported = all.length - supported.length;
    const overLimit = Math.max(0, supported.length - MAX_FILES);
    const picked = supported.slice(0, MAX_FILES);
    const loaded: SourceFile[] = [];
    const errors: string[] = [];
    let truncated = 0;
    for (const file of picked) {
      if (file.size > MAX_FILE_BYTES) {
        errors.push(`${file.name}: يتجاوز حد القراءة ${MAX_FILE_BYTES.toLocaleString()} بايت`);
        continue;
      }
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const decoded = decodeUploadBytes(file.name, bytes);
        if (decoded.truncated) truncated++;
        loaded.push(sourceFile(file.name, decoded.content));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : `${file.name}: تعذرت قراءة الملف`);
      }
    }
    const messages = [
      unsupported ? `تم تجاهل ${unsupported} ملفًا بامتداد غير مدعوم` : '',
      overLimit ? `تم تجاهل ${overLimit} ملفًا مدعومًا لتجاوز حد ${MAX_FILES} ملفًا` : '',
      truncated ? `${truncated} ملف اتقص عند ${MAX_CHARS.toLocaleString()} حرف` : '',
      ...errors,
      !loaded.length ? 'لم يتم العثور على ملفات نصية مدعومة وصالحة' : '',
    ].filter(Boolean);
    setNotice(messages.join(' · '));
    if (loaded.length) onFiles(loaded);
  }

  const drop = (event: DragEvent) => { event.preventDefault(); setDrag(false); void read(event.dataTransfer.files); };
  return <Panel>
    <PanelHeader><div><SectionTitle>محرر الكود</SectionTitle>
      <p className="text-small text-muted">الصق HTML أو JSX/TSX أو CSS/Tailwind، أو ارفع ملفات — الفحص فوري.</p></div>
      <div className="flex gap-2 flex-wrap no-print">
        <Button onClick={() => { onFiles([]); onChange(SAMPLE_BAD); }}>HTML فيه مشاكل</Button>
        <Button onClick={() => { onFiles([]); onChange(SAMPLE_GOOD); }}>HTML سليم</Button>
        <Button onClick={() => { onFiles([]); onChange(SAMPLE_REACT_BAD); }}>React فيه مشاكل</Button>
        <Button onClick={() => { onFiles([]); onChange(SAMPLE_REACT_GOOD); }}>React سليم</Button>
        <Button onClick={() => { onFiles([]); onChange(SAMPLE_CSS_BAD); }}>CSS فيه مشاكل</Button>
        <Button onClick={() => { onFiles([]); onChange(SAMPLE_CSS_GOOD); }}>CSS سليم</Button>
        <Button onClick={() => { onFiles([]); onChange(''); }}>مسح</Button>
      </div></PanelHeader>
    <div onDragOver={(event) => { event.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={drop}
      className={`mt-4 rounded-control border-2 border-dashed p-5 text-center transition-colors ${drag ? 'border-accent bg-surface-muted' : 'border-border'}`}>
      <p className="font-bold">اسحب ملفاتك هنا أو</p>
      <p className="text-small text-muted" dir="ltr">.html .jsx .tsx .js .ts .css .scss — up to {MAX_FILES} files, {MAX_FILE_BYTES.toLocaleString()} bytes and {MAX_CHARS.toLocaleString()} characters per file</p>
      <Button onClick={() => inputRef.current?.click()}>رفع ملفات</Button>
      <input ref={inputRef} type="file" multiple accept=".html,.htm,.jsx,.tsx,.js,.ts,.css,.scss" className="hidden" aria-label="Upload files"
        onChange={(event) => { if (event.target.files) void read(event.target.files); event.target.value = ''; }} />
      {files.length > 0 && <div className="mt-3 text-start no-print">
        <p className="text-small font-bold">{files.length} ملف مرفوع — الفحص عليهم كلهم:</p>
        <ul className="text-small" dir="ltr">{files.map((file, index) => <li key={`${file.name}-${index}`} className="flex justify-between gap-2 py-1">
          <span>{file.name} <span className="text-muted">({file.kind}, {file.content.length.toLocaleString()} chars)</span></span>
          <button type="button" className="text-error" aria-label={`Remove ${file.name}`} onClick={() => onFiles(files.filter((_, i) => i !== index))}>حذف</button></li>)}</ul>
        <Button onClick={() => onFiles([])}>إلغاء الملفات والرجوع للصق</Button>
      </div>}
    </div>
    <textarea dir="ltr" lang="en" value={html} maxLength={MAX_CHARS} disabled={files.length > 0}
      onChange={(event) => onChange(event.target.value)}
      placeholder={'<div dir="rtl">مرحباً…</div>\n// أو JSX: <div className="ms-4 text-start">مرحباً</div>'}
      spellCheck={false} aria-label="Code input"
      className="w-full min-h-[26rem] lg:min-h-[32rem] resize-y mt-4 rounded-control border border-border bg-code text-text p-4 font-mono text-small leading-6 focus:outline-none focus:ring-2 focus:ring-accent transition-shadow duration-200 disabled:opacity-50" />
    <div className={`flex justify-between text-small mt-2 ${near ? 'text-warning' : 'text-muted'}`} dir="ltr">
      <span>{lines.toLocaleString()} lines · detected: {detectedKind}</span>
      <span>{html.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars</span>
    </div>
    {notice && <p role="status" className="text-small text-warning mt-2">{notice}</p>}
    <PreviewPanel html={html} kind={detectedKind} files={files} />
  </Panel>;
}
