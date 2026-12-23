import { useEffect, useState } from 'react';
import { SubTitle } from '../../../components/ui';
import { previewService } from '../preview/PreviewService';
import type { SourceFile, SourceKind } from '../types';

type Props = { html: string; kind: SourceKind; files: SourceFile[] };
type State = { url: string; label: string; scripts: boolean } | { error: string } | null;

export function PreviewPanel({ html, kind, files }: Props) {
  const [state, setState] = useState<State>(null);
  const hasInput = Boolean(html.trim() || files.length);
  useEffect(() => {
    if (!hasInput) { setState(null); return; }
    let cancelled = false;
    let objectUrl: string | undefined;
    const timeout = setTimeout(() => {
      previewService.build(html, kind, files)
        .then((result) => {
          if (cancelled) return;
          objectUrl = URL.createObjectURL(new Blob([result.doc], { type: 'text/html' }));
          setState({ url: objectUrl, label: result.label, scripts: result.scripts });
        })
        .catch((error: unknown) => { if (!cancelled) setState({ error: error instanceof Error ? error.message : 'تعذرت المعاينة.' }); });
    }, 400);
    return () => { cancelled = true; clearTimeout(timeout); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [html, kind, files, hasInput]);

  return <>
    <SubTitle>معاينة حية</SubTitle>
    {!hasInput && <p className="text-small text-muted border border-border rounded-control p-4">الصق HTML أو React أو CSS، أو ارفع ملفات، وهتظهر المعاينة هنا.</p>}
    {hasInput && state && 'error' in state &&
      <p role="alert" className="text-small text-error border border-border rounded-control p-4">⚠ {state.error}</p>}
    {hasInput && state && 'url' in state && <>
      <p className="text-small text-muted">{state.label}. {state.scripts
        ? 'كود React يعمل داخل إطار sandbox معزول ولا يستطيع قراءة الصفحة الأم. سياسة المعاينة تحجب تحميل الموارد وطلبات الاتصال والانتقال لمواقع خارجية.'
        : 'HTML لا يشغّل السكربتات؛ سياسة المعاينة تحجب تحميل الموارد والانتقال لمواقع خارجية.'}</p>
      <iframe title="preview" sandbox={state.scripts ? 'allow-scripts' : ''} src={state.url}
        className="w-full h-80 border border-border rounded-control bg-white" />
    </>}
    {hasInput && !state && <p className="text-small text-muted border border-border rounded-control p-4">جارٍ تجهيز المعاينة…</p>}
  </>;
}
