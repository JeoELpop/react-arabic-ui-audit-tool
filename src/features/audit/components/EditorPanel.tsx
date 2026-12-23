import { Button, Panel, PanelHeader, SectionTitle, SubTitle } from '../../../components/ui';
import { SAMPLE_BAD, SAMPLE_GOOD } from '../samples';
type Props={html:string;onChange:(v:string)=>void};
export function EditorPanel({html,onChange}:Props){
 return <Panel>
  <PanelHeader><SectionTitle>HTML</SectionTitle>
   <div className="flex gap-2 flex-wrap">
    <Button onClick={()=>onChange(SAMPLE_BAD)}>مثال فيه مشاكل</Button>
    <Button onClick={()=>onChange(SAMPLE_GOOD)}>مثال سليم</Button>
    <Button onClick={()=>onChange('')}>مسح</Button>
   </div></PanelHeader>
  <textarea dir="ltr" lang="en" value={html} onChange={e=>onChange(e.target.value)}
   placeholder='<div dir="rtl">مرحباً…</div>' spellCheck={false} aria-label="HTML input"
   className="w-full min-h-56 mt-3 rounded-control border border-border bg-code text-text p-3 font-mono text-small"/>
  <SubTitle>معاينة</SubTitle>
  <iframe title="preview" sandbox="" srcDoc={html} className="w-full h-44 border border-border rounded-control bg-white"/>
 </Panel>;
}
