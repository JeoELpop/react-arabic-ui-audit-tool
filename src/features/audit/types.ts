export type Severity='error'|'warning'|'info';
export type SourceKind='html'|'jsx'|'css'|'unknown';
export interface SourceFile{name:string;content:string;kind:SourceKind}
export interface IssueExample{before:string;after:string;language?:'html'|'css'|'jsx'}
export interface Issue{id:string;severity:Severity;title:string;titleAr:string;detail:string;fix:string;snippet?:string;file?:string;example?:IssueExample}
export interface AuditStats{arabicChars:number;latinChars:number;elements:number;images:number;inputs:number;buttons:number;files:number}
export interface AuditResult{score:number;issues:Issue[];stats:AuditStats}
export function detectKind(name:string,content=''):SourceKind{
 const ext=name.toLowerCase().split('.').pop()??'';
 if(['html','htm'].includes(ext))return 'html';
 if(['jsx','tsx','js','ts','mjs'].includes(ext))return 'jsx';
 if(['css','scss','sass','less'].includes(ext))return 'css';
 if(/className\s*=|htmlFor\s*=|from\s+['"]react['"]|export\s+default\s+function/.test(content))return 'jsx';
 if(!/<[a-zA-Z][\w-]*[\s>]/.test(content)&&/[.#@*:][^{]*\{[^}]*:[^}]*\}/.test(content))return 'css';
 return 'html';
}
