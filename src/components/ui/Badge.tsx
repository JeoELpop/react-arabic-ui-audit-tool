import type { Severity } from '../../features/audit/types';
const LABEL:Record<Severity,string>={error:'خطأ',warning:'تحذير',info:'ملاحظة'};
export const SeverityBadge=({severity}:{severity:Severity})=>
 <span className="bg-border rounded-full px-2.5 py-0.5 me-2 text-small">{LABEL[severity]}</span>;
