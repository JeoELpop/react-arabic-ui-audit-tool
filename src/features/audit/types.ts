export type Severity='error'|'warning'|'info';
export interface Issue{id:string;severity:Severity;title:string;titleAr:string;detail:string;fix:string;snippet?:string}
export interface AuditStats{arabicChars:number;latinChars:number;elements:number;images:number;inputs:number;buttons:number}
export interface AuditResult{score:number;issues:Issue[];stats:AuditStats}
