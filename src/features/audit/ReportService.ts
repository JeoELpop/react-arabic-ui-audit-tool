import type { AuditResult } from './types';
export class ReportService{
 toMarkdown(result:AuditResult):string{
  const lines=[`# Arabic UI Audit — score ${result.score}/100`,'',
   `Arabic chars: ${result.stats.arabicChars} · Latin chars: ${result.stats.latinChars} · Elements: ${result.stats.elements}`,''];
  if(!result.issues.length) lines.push('No issues found. ✅');
  for(const i of result.issues){
   lines.push(`## [${i.severity.toUpperCase()}] ${i.title} — ${i.titleAr}`,'',i.detail,'',`**Fix:** ${i.fix}`,'');
   if(i.snippet) lines.push('```html',i.snippet,'```','');
  }
  return lines.join('\n');
 }
}
