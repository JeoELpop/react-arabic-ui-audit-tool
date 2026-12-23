const ARABIC=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g;
const LATIN=/[A-Za-z]/g;
/** Parsed view over raw markup; rules query this instead of regexing ad hoc. */
import {detectKind,type SourceKind} from './types';
export class HtmlDocument{
 readonly kind:SourceKind; readonly source:string;
 readonly text:string; readonly arabicChars:number; readonly latinChars:number;
 constructor(readonly html:string, readonly name='pasted-code', kind?:SourceKind){ this.source=html; this.kind=kind??detectKind(name,html);
  this.text=html.replace(/<script[\s\S]*?<\/script>/gi,' ')
    .replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ');
  this.arabicChars=this.text.match(ARABIC)?.length??0;
  this.latinChars=this.text.match(LATIN)?.length??0;
 }
 get hasArabic(){return this.arabicChars>0}
 get isEmpty(){return !this.html.trim()}
 tags(name:string){return this.html.match(new RegExp(`<${name}\\b[^>]*>`,'gi'))??[]}
 attr(tag:string,name:string){
  const m=tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`,'i'));
  return m?(m[2]??m[3]??m[4]??''):null;
 }
 static textOf(html:string){return new HtmlDocument(html).text}
 count(re:RegExp){return this.text.match(re)?.length??0}
}
