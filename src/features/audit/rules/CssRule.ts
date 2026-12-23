import { AuditRule } from './AuditRule';
import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';
export class CssRule extends AuditRule{
 check(doc:HtmlDocument):Issue[]{
  const issues:Issue[]=[];
  const src=doc.html.replace(/\/\*[\s\S]*?\*\//g,' ');
  const physical=src.match(/\b(margin|padding|border)-(left|right)\b|(?<![-\w])(left|right)\s*:|text-align\s*:\s*(left|right)/gi)??[];
  if(physical.length) issues.push({id:'physical-css',severity:'warning',title:`${physical.length} physical CSS propert${physical.length===1?'y':'ies'}`,titleAr:'خصائص CSS فيزيائية بدل المنطقية',detail:'Physical left/right properties do not flip in RTL, so spacing and alignment end up mirrored wrongly.',fix:'Use logical properties: margin-inline-start/end, padding-inline, inset-inline-start, text-align: start/end.',snippet:[...new Set(physical.map(p=>p.toLowerCase()))].slice(0,4).join(', ')});
  if(/\b(float|clear)\s*:\s*(left|right)/i.test(src))
   issues.push({id:'float',severity:'info',title:'float/clear left/right',titleAr:'استخدام float باتجاه فيزيائي',detail:'Floats do not flip automatically in RTL.',fix:'Prefer flex/grid; if you must float, use float: inline-start / inline-end.'});
  if(/\b(arrow|chevron|caret)-(left|right)\b/i.test(doc.html)&&!/scaleX\(-1\)|rtl.*flip|flip.*rtl/i.test(doc.html))
   issues.push({id:'icon-flip',severity:'info',title:'Directional icon may need RTL mirroring',titleAr:'أيقونة اتجاه قد تحتاج عكسًا في RTL',detail:'Back/next arrows and chevrons should mirror in RTL; clocks, media controls and logos should not.',fix:'Mirror directional icons under [dir="rtl"] (e.g. transform: scaleX(-1)).'});
  return issues;
 }
}
