import { AuditRule } from './AuditRule';
import { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';
export class AccessibilityRule extends AuditRule{
 check(doc:HtmlDocument):Issue[]{
  const issues:Issue[]=[];
  const noAlt=[...doc.tags('img'),...doc.tags('Image')].filter(t=>doc.attr(t,'alt')===null);
  if(noAlt.length) issues.push({id:'img-alt',severity:'error',title:`${noAlt.length} image(s) without alt`,titleAr:'صور بدون نص بديل',detail:'Images need alt text (in the page language) or alt="" when purely decorative.',fix:'Add descriptive Arabic alt text, or alt="" for decoration.',snippet:noAlt[0]});
  const inputs=doc.tags('input').filter(t=>!/type\s*=\s*\{?\s*["'](hidden|submit|button|image|reset)["']/i.test(t));
  const labelFors=new Set([...doc.html.matchAll(/<label\b[^>]*\b(?:for|htmlFor)\s*=\s*(?:["']([^"']+)["']|\{\s*["']([^"']+)["']\s*\})/gi)].map(m=>m[1]??m[2]));
  const wrapped=new Set([...doc.html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)]
   .flatMap(m=>m[1].match(/<input\b[^>]*>/gi)??[]));
  for(const input of inputs){
   const id=doc.attr(input,'id');
   const labelled=(id&&labelFors.has(id))||wrapped.has(input)||doc.attr(input,'aria-label')||doc.attr(input,'aria-labelledby');
   if(!labelled) issues.push({id:'input-label',severity:'error',title:'Input without a label',titleAr:'حقل إدخال بدون عنوان',detail:'A placeholder is not a label: it disappears while typing and is unreliable for screen readers.',fix:'Add a visible <label for="…"> linked to the input id.',snippet:input});
  }
  const buttons=doc.html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi)??[];
  const empty=buttons.filter(b=>!HtmlDocument.textOf(b).trim()&&!/aria-label|title\s*=/i.test(b));
  if(empty.length) issues.push({id:'button-name',severity:'error',title:`${empty.length} button(s) with no accessible name`,titleAr:'أزرار بدون اسم مفهوم لقارئ الشاشة',detail:'Icon-only buttons need an aria-label in the UI language.',fix:'Add aria-label="…" (Arabic) to icon-only buttons.'});
  return issues;
 }
}
