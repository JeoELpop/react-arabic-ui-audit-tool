import { AuditEngine } from './AuditEngine';
import { ReportService } from './ReportService';
/** Facade used by UI; keeps components free of engine wiring. */
export class AuditService{
 constructor(private engine=new AuditEngine(),private reports=new ReportService()){}
 audit(html:string){return this.engine.audit(html)}
 auditFiles(files:import('./types').SourceFile[]){return this.engine.auditFiles(files)}
 markdown(html:string){return this.reports.toMarkdown(this.audit(html))}
 reportMarkdown(result:ReturnType<AuditEngine['audit']>){return this.reports.toMarkdown(result)}
 reportJson(result:ReturnType<AuditEngine['audit']>,sourceFiles:string[]=[]){return this.reports.toJson(result,sourceFiles)}
}
export const auditService=new AuditService();
