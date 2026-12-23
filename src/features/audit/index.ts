export * from './types'; export * from './samples';
export { AuditEngine } from './AuditEngine';
export { AuditService, auditService } from './AuditService';
export { ReportService } from './ReportService';
import { auditService } from './AuditService';
import type { AuditResult } from './types';
export const auditHtml=(html:string)=>auditService.audit(html);
export const reportMarkdown=(r:AuditResult)=>auditService.reportMarkdown(r);
