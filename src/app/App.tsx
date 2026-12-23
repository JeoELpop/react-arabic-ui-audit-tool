import { useMemo, useState } from 'react';
import { BodyText, DisplayTitle, MutedText } from '../components/ui';
import { auditService } from '../features/audit/AuditService';
import { SAMPLE_BAD } from '../features/audit/samples';
import { EditorPanel } from '../features/audit/components/EditorPanel';
import { ResultsPanel } from '../features/audit/components/ResultsPanel';
export default function App(){
 const [html,setHtml]=useState(SAMPLE_BAD);
 const result=useMemo(()=>auditService.audit(html),[html]);
 return <main className="max-w-6xl mx-auto px-4 py-8 pb-12">
  <header>
   <DisplayTitle>أداة تدقيق الواجهات العربية</DisplayTitle>
   <BodyText>الصق HTML وافحص اتجاه RTL، الخطوط، النص مختلط الاتجاه، وإمكانية الوصول — فورًا في المتصفح.</BodyText>
   <MutedText dir="ltr" lang="en">React Arabic UI Audit Tool — paste markup, get an instant RTL audit.</MutedText>
  </header>
  <div className="grid md:grid-cols-2 gap-4 mt-6">
   <EditorPanel html={html} onChange={setHtml}/>
   <ResultsPanel result={result} hasInput={Boolean(html.trim())}/>
  </div>
  <footer className="mt-6"><MutedText>فحوصات: lang/dir، تباعد الحروف، خصائص CSS المنطقية، عزل bidi، الخط العربي، alt، عناوين الحقول، أسماء الأزرار، الأرقام، عكس الأيقونات.</MutedText></footer>
 </main>;
}
