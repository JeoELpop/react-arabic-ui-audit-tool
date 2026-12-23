import { Button, Panel, PanelHeader, SectionTitle, SubTitle } from '../../../components/ui';
import { SAMPLE_BAD, SAMPLE_GOOD } from '../samples';
export const MAX_CHARS = 200_000;
type Props={html:string;onChange:(v:string)=>void};
export function EditorPanel({html,onChange}:Props){
 const lines=html?html.split('\n').length:0;
 const near=html.length>MAX_CHARS*0.9;
 return <Panel>
  <PanelHeader><div><SectionTitle>محرر HTML</SectionTitle>
   <p className="text-small text-muted">الصق صفحة كاملة أو مكوّن واحد — الفحص فوري أثناء الكتابة.</p></div>
   <div className="flex gap-2 flex-wrap">
    <Button onClick={()=>onChange(SAMPLE_BAD)}>مثال فيه مشاكل</Button>
    <Button onClick={()=>onChange(SAMPLE_GOOD)}>مثال سليم</Button>
    <Button onClick={()=>onChange('')}>مسح</Button>
   </div></PanelHeader>
  <textarea dir="ltr" lang="en" value={html} maxLength={MAX_CHARS}
   onChange={e=>onChange(e.target.value)}
   placeholder='<div dir="rtl">مرحباً…</div>' spellCheck={false} aria-label="HTML input"
   className="w-full min-h-[26rem] lg:min-h-[32rem] resize-y mt-4 rounded-control border border-border bg-code text-text p-4 font-mono text-small leading-6 focus:outline-none focus:ring-2 focus:ring-accent transition-shadow duration-200"/>
  <div className={`flex justify-between text-small mt-2 ${near?'text-warning':'text-muted'}`} dir="ltr">
   <span>{lines.toLocaleString()} lines</span>
   <span>{html.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars</span>
  </div>
  <SubTitle>معاينة حية</SubTitle>
  <iframe title="preview" sandbox="" srcDoc={html} className="w-full h-56 border border-border rounded-control bg-white"/>
 </Panel>;
}
