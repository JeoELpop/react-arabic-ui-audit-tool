import { AuditRule } from './AuditRule';
import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';
export class DocumentRule extends AuditRule{
 check(doc:HtmlDocument):Issue[]{
  const issues:Issue[]=[]; const htmlTag=doc.tags('html')[0];
  if(htmlTag&&doc.hasArabic){
   const lang=doc.attr(htmlTag,'lang');
   if(!lang||!/^ar\b/i.test(lang)) issues.push({id:'lang',severity:'error',title:'Missing lang="ar"',titleAr:'غياب lang="ar"',detail:'Arabic content without a declared language breaks screen readers, hyphenation and font selection.',fix:'Set <html lang="ar" dir="rtl"> (or lang on the Arabic container).',snippet:htmlTag});
   const dir=doc.attr(htmlTag,'dir');
   if(!dir||dir.toLowerCase()!=='rtl') issues.push({id:'dir',severity:'error',title:'Missing dir="rtl"',titleAr:'غياب dir="rtl"',detail:'Without dir="rtl" layout, alignment and punctuation order default to LTR.',fix:'Add dir="rtl" to <html> or the Arabic root element.',snippet:htmlTag});
  }
  if(doc.kind==='html'&&!htmlTag&&doc.hasArabic&&!/\bdir\s*=\s*["']?rtl/i.test(doc.html))
   issues.push({id:'fragment-dir',severity:'warning',title:'Fragment has no dir="rtl"',titleAr:'المقتطف بدون dir="rtl"',detail:'This fragment contains Arabic but declares no direction; it will inherit LTR from a host page.',fix:'Wrap it in an element with dir="rtl" lang="ar", or confirm the host page already sets both.'});
  if(doc.kind!=='css'&&!doc.hasArabic&&!doc.isEmpty)
   issues.push({id:'no-arabic',severity:'info',title:'No Arabic text found',titleAr:'لا يوجد نص عربي',detail:'Nothing Arabic to audit yet — paste Arabic UI markup or load a sample.',fix:'Paste HTML containing Arabic text.'});
  return issues;
 }
}
