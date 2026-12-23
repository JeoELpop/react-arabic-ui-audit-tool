import type { CSSProperties } from 'react';
import { BodyText, SeverityBadge, SmallText } from '../../../components/ui';
import type { Issue } from '../types';

const BORDER = { error: 'border-s-error', warning: 'border-s-warning', info: 'border-s-info' } as const;

export function IssueCard({ issue, index = 0 }: { issue: Issue; index?: number }) {
  return <li style={{ '--d': `${Math.min(index, 10) * 50}ms` } as CSSProperties} className={`min-w-0 break-words anim-rise hover-lift border-s-4 ${BORDER[issue.severity]} bg-surface-muted rounded-control p-3`}>
    <SeverityBadge severity={issue.severity} /><strong>{issue.titleAr}</strong>
    <SmallText dir="ltr" lang="en">{issue.title}{issue.file && issue.file !== 'pasted-code' ? ` — ${issue.file}` : ''}</SmallText>
    <BodyText>{issue.detail}</BodyText>
    <BodyText className="text-fix">الحل: {issue.fix}</BodyText>
    {issue.snippet && <code dir="ltr" className="block bg-code p-2 rounded-lg overflow-x-auto text-small">{issue.snippet}</code>}
    {issue.example && <details className="mt-2 no-print">
      <summary className="cursor-pointer text-small font-bold">شاهد مثال قبل وبعد</summary>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
        <div className="min-w-0"><span className="text-small font-bold">قبل</span><pre dir="ltr" className="bg-code rounded-control p-2 overflow-x-auto text-small"><code>{issue.example.before}</code></pre></div>
        <div className="min-w-0"><span className="text-small font-bold">بعد</span><pre dir="ltr" className="bg-code rounded-control p-2 overflow-x-auto text-small"><code>{issue.example.after}</code></pre></div>
      </div>
    </details>}
  </li>;
}
