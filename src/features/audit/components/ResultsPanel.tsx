import { useState } from 'react';
import { Button, MutedText, Panel, PanelHeader, SectionTitle } from '../../../components/ui';
import { auditService } from '../AuditService';
import type { AuditResult } from '../types';
import { IssueCard } from './IssueCard';
export function ResultsPanel({result,hasInput}:{result:AuditResult;hasInput:boolean}){
 const [copied,setCopied]=useState(false);
 const copy=async()=>{await navigator.clipboard.writeText(auditService.reportMarkdown(result));
  setCopied(true); setTimeout(()=>setCopied(false),2000);};
 const s=result.stats;
 return <Panel>
  <PanelHeader><SectionTitle>النتيجة</SectionTitle>
   <Button onClick={copy}>{copied?'اتنسخ ✓':'نسخ التقرير Markdown'}</Button></PanelHeader>
  <div aria-label={`score ${result.score}`} className="text-5xl leading-tight">
   <strong className="text-info">{result.score}</strong><span>/100</span></div>
  <MutedText>حروف عربية: {s.arabicChars} · لاتينية: {s.latinChars} · عناصر: {s.elements} · صور: {s.images} · حقول: {s.inputs} · أزرار: {s.buttons}</MutedText>
  {result.issues.length===0&&hasInput&&<p className="text-success text-lg">لا توجد مشاكل. ✅</p>}
  <ul className="list-none p-0 grid gap-3">
   {result.issues.map((issue,i)=><IssueCard key={`${issue.id}-${i}`} issue={issue}/>)}
  </ul>
 </Panel>;
}
