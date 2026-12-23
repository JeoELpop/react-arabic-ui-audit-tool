import { useEffect, useState } from 'react';
import { SubTitle } from '../../../components/ui';
import { previewService } from '../preview/PreviewService';
import type { SourceFile, SourceKind } from '../types';

type Props = { html: string; kind: SourceKind; files: SourceFile[] };
type State = { doc: string; label: string; scripts: boolean } | { error: string } | null;

export function PreviewPanel({ html, kind, files }: Props) {
  const [state, setState] = useState<State>(null);
  const hasInput = Boolean(html.trim() || files.length);
  useEffect(() => {
    if (!hasInput) { setState(null); return; }
    let cancelled = false;
    const t = setTimeout(() => {
      previewService.build(html, kind, files)
        .then((r) => { if (!cancelled) setState(r); })
        .catch((e: unknown) => { if (!cancelled) setState({ error: e instanceof Error ? e.message : 'تعذرت المعاينة.' }); });
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, [html, kind, files, hasInput]);

  return <>
    <SubTitle>معاينة حية</SubTitle>
    {!hasInput && <p className="text-small text-muted border border-border rounded-control p-4">الصق HTML أو React أو CSS، أو ارفع ملفات، وهتظهر المعاينة هنا.</p>}
    {hasInput && state && 'error' in state &&
      <p role="alert" className="text-small text-error border border-border rounded-control p-4">⚠ {state.error}</p>}
    {hasInput && state && 'doc' in state && <>
      <p className="text-small text-muted">{state.label}. المعاينة داخل إطار معزول (sandbox) من غير وصول لصفحتك أو شبكتك.</p>
      <iframe title="preview" sandbox={state.scripts ? 'allow-scripts' : ''} srcDoc={state.doc}
        className="w-full h-80 border border-border rounded-control bg-white" />
    </>}
    {hasInput && !state && <p className="text-small text-muted border border-border rounded-control p-4">جارٍ تجهيز المعاينة…</p>}
  </>;
}
