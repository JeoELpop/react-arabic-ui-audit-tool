import { useState } from 'react';
import { Button, Panel, PanelHeader, SectionTitle } from '../../../components/ui';
import { auditService } from '../AuditService';
import type { AuditResult } from '../types';
import { IssueCard } from './IssueCard';
export function ResultsPanel({result,hasInput}:{result:AuditResult;hasInput:boolean}){
 const [copied,setCopied]=useState(false);
 const [copyFailed,setCopyFailed]=useState(false);
 const copy=async()=>{const text=auditService.reportMarkdown(result);
  try{await navigator.clipboard.writeText(text);}
  catch{const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);
   ta.select();const ok=document.execCommand('copy');ta.remove();
   if(!ok){setCopyFailed(true);setTimeout(()=>setCopyFailed(false),3000);return;}}
  setCopied(true); setTimeout(()=>setCopied(false),2000);};
 const s=result.stats;
 const stats:[string,number][]=[['حروف عربية',s.arabicChars],['حروف لاتينية',s.latinChars],['عناصر',s.elements],['صور',s.images],['حقول',s.inputs],['أزرار',s.buttons],['ملفات',s.files]];
 const tone=result.score>=90?'text-success':result.score>=60?'text-warning':'text-error';
 return <Panel>
  <PanelHeader><SectionTitle>نتيجة التدقيق</SectionTitle>
   <Button onClick={copy}>{copyFailed?'النسخ فشل — جرّب تاني':copied?'اتنسخ ✓':'نسخ التقرير'}</Button></PanelHeader>
  <div className="flex items-center gap-5 mt-4 bg-surface-muted border border-border rounded-panel p-5">
   <div aria-label={`score ${result.score}`} className="text-center shrink-0">
    <strong className={`text-6xl leading-none ${tone}`}>{result.score}</strong>
    <span className="text-muted"> /100</span></div>
   <div className="flex-1">
    <div className="h-3 rounded-full bg-border overflow-hidden">
     <div className="h-full bg-accent rounded-full transition-[width] duration-700 ease-out" style={{width:`${result.score}%`}}/></div>
    <p className="text-small text-muted mt-2">{result.issues.length} ملاحظة · {result.score>=90?'واجهة سليمة تقريبًا':result.score>=60?'تحتاج إصلاحات':'مشاكل مؤثرة على تجربة العربي'}</p>
   </div></div>
  <div className="grid grid-cols-3 gap-2 mt-4">
   {stats.map(([label,v])=><div key={label} className="bg-surface-muted border border-border rounded-control hover-lift p-3 text-center">
    <div className="text-title font-bold">{v.toLocaleString()}</div>
    <div className="text-small text-muted">{label}</div></div>)}
  </div>
  {result.issues.length===0&&hasInput&&<p className="text-success text-lg mt-4">لا توجد مشاكل. ✅</p>}
  {!hasInput&&<p className="text-muted mt-4">الصق كود أو ارفع ملفات عشان تبدأ الفحص.</p>}
  <ul className="list-none p-0 grid gap-3 mt-4">
   {result.issues.map((issue,i)=><IssueCard key={`${issue.id}-${i}`} issue={issue} index={i}/>)}
  </ul>
 </Panel>;
}
