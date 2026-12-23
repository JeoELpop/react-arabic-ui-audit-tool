import { BodyText, SeverityBadge, SmallText } from '../../../components/ui';
import type { Issue } from '../types';
const BORDER={error:'border-s-error',warning:'border-s-warning',info:'border-s-info'} as const;
export function IssueCard({issue}:{issue:Issue}){
 return <li className={`border-s-4 ${BORDER[issue.severity]} bg-surface-muted rounded-control p-3`}>
  <SeverityBadge severity={issue.severity}/><strong>{issue.titleAr}</strong>
  <SmallText dir="ltr" lang="en">{issue.title}</SmallText>
  <BodyText>{issue.detail}</BodyText>
  <BodyText className="text-fix">الحل: {issue.fix}</BodyText>
  {issue.snippet&&<code dir="ltr" className="block bg-code p-2 rounded-lg overflow-x-auto text-small">{issue.snippet}</code>}
 </li>;
}
