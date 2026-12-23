import { HtmlDocument } from './HtmlDocument';
import { ScoreCalculator } from './ScoreCalculator';
import { DocumentRule } from './rules/DocumentRule';
import { TypographyRule } from './rules/TypographyRule';
import { CssRule } from './rules/CssRule';
import { AccessibilityRule } from './rules/AccessibilityRule';
import { BidiRule } from './rules/BidiRule';
import { ReactRule } from './rules/ReactRule';
import type { AuditRule } from './rules/AuditRule';
import type { AuditResult, SourceFile } from './types';
export class AuditEngine{
 constructor(private rules:AuditRule[]=[new DocumentRule(),new TypographyRule(),new CssRule(),new AccessibilityRule(),new BidiRule(),new ReactRule()],private scorer=new ScoreCalculator()){}
 audit(html:string,name='pasted-code'):AuditResult{return this.auditFiles([{name,content:html,kind:undefined as never}]);}
 auditFiles(files:SourceFile[]):AuditResult{
  const docs=files.map(f=>new HtmlDocument(f.content,f.name,f.kind));
  const issues=docs.flatMap(doc=>this.rules.flatMap(r=>r.check(doc)).map(i=>({...i,file:doc.name})));
  const sum=(fn:(d:HtmlDocument)=>number)=>docs.reduce((a,d)=>a+fn(d),0);
  const all=files.map(f=>f.content).join('\n');
  return {score:this.scorer.score(issues,!all.trim()),issues,stats:{
   arabicChars:sum(d=>d.arabicChars),latinChars:sum(d=>d.latinChars),
   elements:(all.match(/<[A-Za-z][^>]*>/g)??[]).length,
   images:sum(d=>d.tags('img').length),
   inputs:sum(d=>d.tags('input').filter(t=>!/type\s*=\s*\{?\s*["'](hidden|submit|button|image|reset)["']/i.test(t)).length),
   buttons:(all.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi)??[]).length,
   files:files.length}};
 }
}
