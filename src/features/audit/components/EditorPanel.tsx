import { useRef, useState, type DragEvent } from 'react';
import { Button, Panel, PanelHeader, SectionTitle, SubTitle } from '../../../components/ui';
import { SAMPLE_BAD, SAMPLE_CSS_BAD, SAMPLE_CSS_GOOD, SAMPLE_GOOD, SAMPLE_REACT_BAD, SAMPLE_REACT_GOOD } from '../samples';
import { detectKind, type SourceFile } from '../types';
export const MAX_CHARS = 200_000;
const ACCEPT='.html,.htm,.jsx,.tsx,.js,.ts,.css,.scss';
type Props={html:string;onChange:(v:string)=>void;files:SourceFile[];onFiles:(f:SourceFile[])=>void};
export function EditorPanel({html,onChange,files,onFiles}:Props){
 const lines=html?html.split('\n').length:0;
 const near=html.length>MAX_CHARS*0.9;
 const inputRef=useRef<HTMLInputElement>(null);
 const [drag,setDrag]=useState(false); const [notice,setNotice]=useState('');
 const kind=detectKind('pasted',html);
 const read=async(list:FileList|File[])=>{
  const all=[...list];
  const picked=all.filter(f=>/\.(html?|jsx|tsx|js|ts|css|scss)$/i.test(f.name)).slice(0,50);
  const skipped=all.length-picked.length;
  let truncated=0;
  const loaded=await Promise.all(picked.map(async f=>{const raw=await f.text();
   if(raw.length>MAX_CHARS)truncated++;
   const content=raw.slice(0,MAX_CHARS);return {name:f.name,content,kind:detectKind(f.name,content)};}));
  setNotice([skipped?`تم تجاهل ${skipped} ملف غير مدعوم`:'',truncated?`${truncated} ملف اتقص عند ${MAX_CHARS.toLocaleString()} حرف`:'',
   !loaded.length?'مفيش ملفات مدعومة في اللي اخترته':''].filter(Boolean).join(' · '));
  if(loaded.length)onFiles(loaded);
 };
 const drop=(e:DragEvent)=>{e.preventDefault();setDrag(false);void read(e.dataTransfer.files);};
 return <Panel>
  <PanelHeader><div><SectionTitle>محرر الكود</SectionTitle>
   <p className="text-small text-muted">الصق HTML أو JSX/TSX أو CSS/Tailwind، أو ارفع ملفات — الفحص فوري.</p></div>
   <div className="flex gap-2 flex-wrap">
    <Button onClick={()=>{onFiles([]);onChange(SAMPLE_BAD);}}>HTML فيه مشاكل</Button>
    <Button onClick={()=>{onFiles([]);onChange(SAMPLE_GOOD);}}>HTML سليم</Button>
    <Button onClick={()=>{onFiles([]);onChange(SAMPLE_REACT_BAD);}}>React فيه مشاكل</Button>
    <Button onClick={()=>{onFiles([]);onChange(SAMPLE_REACT_GOOD);}}>React سليم</Button>
    <Button onClick={()=>{onFiles([]);onChange(SAMPLE_CSS_BAD);}}>CSS فيه مشاكل</Button>
    <Button onClick={()=>{onFiles([]);onChange(SAMPLE_CSS_GOOD);}}>CSS سليم</Button>
    <Button onClick={()=>{onFiles([]);onChange('');}}>مسح</Button>
   </div></PanelHeader>
  <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={drop}
   className={`mt-4 rounded-control border-2 border-dashed p-5 text-center transition-colors ${drag?'border-accent bg-surface-muted':'border-border'}`}>
   <p className="font-bold">اسحب ملفاتك هنا أو</p>
   <p className="text-small text-muted" dir="ltr">.html .jsx .tsx .js .ts .css .scss — multiple files</p>
   <Button onClick={()=>inputRef.current?.click()}>رفع ملفات</Button>
   <input ref={inputRef} type="file" multiple accept={ACCEPT} className="hidden" aria-label="Upload files"
    onChange={e=>{if(e.target.files)void read(e.target.files);e.target.value='';}}/>
   {files.length>0&&<div className="mt-3 text-start">
    <p className="text-small font-bold">{files.length} ملف مرفوع — الفحص عليهم كلهم:</p>
    <ul className="text-small" dir="ltr">{files.map((f,idx)=><li key={`${f.name}-${idx}`} className="flex justify-between gap-2 py-1">
     <span>{f.name} <span className="text-muted">({f.kind}, {f.content.length.toLocaleString()} chars)</span></span>
     <button className="text-error" onClick={()=>onFiles(files.filter((_,i)=>i!==idx))}>✕</button></li>)}</ul>
    <Button onClick={()=>onFiles([])}>إلغاء الملفات والرجوع للصق</Button>
   </div>}
  </div>
  <textarea dir="ltr" lang="en" value={html} maxLength={MAX_CHARS} disabled={files.length>0}
   onChange={e=>onChange(e.target.value)}
   placeholder={'<div dir="rtl">مرحباً…</div>\n// أو JSX: <div className="ms-4 text-start">مرحباً</div>'}
   spellCheck={false} aria-label="Code input"
   className="w-full min-h-[26rem] lg:min-h-[32rem] resize-y mt-4 rounded-control border border-border bg-code text-text p-4 font-mono text-small leading-6 focus:outline-none focus:ring-2 focus:ring-accent transition-shadow duration-200 disabled:opacity-50"/>
  <div className={`flex justify-between text-small mt-2 ${near?'text-warning':'text-muted'}`} dir="ltr">
   <span>{lines.toLocaleString()} lines · detected: {kind}</span>
   <span>{html.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars</span>
  </div>
  {notice&&<p role="status" className="text-small text-warning mt-2">{notice}</p>}
  <SubTitle>معاينة حية (HTML فقط)</SubTitle>
  {!files.length&&kind==='html'
   ?<iframe title="preview" sandbox="" srcDoc={html} className="w-full h-56 border border-border rounded-control bg-white"/>
   :<p className="text-small text-muted border border-border rounded-control p-4">المعاينة للـHTML الملصوق بس — كود React/CSS بيتفحص من غير معاينة.</p>}
 </Panel>;
}
