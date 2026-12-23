import { HtmlDocument } from './HtmlDocument';
import { ScoreCalculator } from './ScoreCalculator';
import { DocumentRule } from './rules/DocumentRule';
import { TypographyRule } from './rules/TypographyRule';
import { CssRule } from './rules/CssRule';
import { AccessibilityRule } from './rules/AccessibilityRule';
import { BidiRule } from './rules/BidiRule';
import type { AuditRule } from './rules/AuditRule';
import type { AuditResult } from './types';
/** Orchestrates rules; inject custom rules/scorer for tests or extensions. */
export class AuditEngine{
 constructor(
  private rules:AuditRule[]=[new DocumentRule(),new TypographyRule(),new CssRule(),new AccessibilityRule(),new BidiRule()],
  private scorer=new ScoreCalculator()){}
 audit(html:string):AuditResult{
  const doc=new HtmlDocument(html);
  const issues=this.rules.flatMap(r=>r.check(doc));
  return { score:this.scorer.score(issues,doc.isEmpty), issues, stats:{
   arabicChars:doc.arabicChars, latinChars:doc.latinChars,
   elements:(html.match(/<[a-z][^>]*>/gi)??[]).length,
   images:doc.tags('img').length,
   inputs:doc.tags('input').filter(t=>!/type\s*=\s*["']?(hidden|submit|button)/i.test(t)).length,
   buttons:(html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi)??[]).length }};
 }
}
