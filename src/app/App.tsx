import { useMemo, useState, type CSSProperties } from 'react';
import { BodyText, DisplayTitle, MutedText } from '../components/ui';
import { auditService } from '../features/audit/AuditService';
import { SAMPLE_BAD } from '../features/audit/samples';
import { EditorPanel } from '../features/audit/components/EditorPanel';
import { ResultsPanel } from '../features/audit/components/ResultsPanel';
const CHECKS=['اتجاه RTL','الخطوط العربية','نص مختلط الاتجاه','إمكانية الوصول','خصائص CSS المنطقية','الأرقام والأيقونات'];
export default function App(){
 const [html,setHtml]=useState(SAMPLE_BAD);
 const [files,setFiles]=useState<import('../features/audit/types').SourceFile[]>([]);
 const result=useMemo(()=>files.length?auditService.auditFiles(files):auditService.audit(html),[html,files]);
 return <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-14">
  <header className="bg-surface border border-border rounded-panel anim-rise p-6 sm:p-8 shadow-xl">
   <span className="inline-block bg-accent text-white text-small rounded-full px-3 py-1">أداة فورية · بدون تسجيل</span>
   <DisplayTitle className="mt-3">أداة تدقيق الواجهات العربية</DisplayTitle>
   <BodyText className="max-w-3xl">الصق أو ارفع HTML / JSX / TSX / CSS وافحص اتجاه RTL، الخطوط، النص مختلط الاتجاه، وإمكانية الوصول — فورًا في المتصفح، مع شرح وحل لكل مشكلة.</BodyText>
   <MutedText dir="ltr" lang="en" className="text-start">React Arabic UI Audit Tool — paste or upload HTML, JSX/TSX or CSS, get an instant RTL audit.</MutedText>
   <div className="flex flex-wrap gap-2 mt-4">
    {CHECKS.map((c,i)=><span key={c} style={{'--d':`${120+i*60}ms`} as CSSProperties} className="anim-rise hover-lift border border-border bg-surface-muted rounded-full px-3 py-1 text-small">{c}</span>)}
   </div>
  </header>
  <div className="grid lg:grid-cols-2 gap-5 mt-5 items-start">
   <EditorPanel html={html} onChange={setHtml} files={files} onFiles={setFiles}/>
   <ResultsPanel result={result} hasInput={Boolean(html.trim()||files.length)}/>
  </div>
  <footer className="mt-6 text-center"><MutedText>فحوصات: lang/dir، تباعد الحروف، خصائص CSS المنطقية، عزل bidi، الخط العربي، alt، عناوين الحقول، أسماء الأزرار، الأرقام، عكس الأيقونات.</MutedText></footer>
 </main>;
}
