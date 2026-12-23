import { AuditRule } from './AuditRule';
import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';
export class BidiRule extends AuditRule{
 check(doc:HtmlDocument):Issue[]{
  const issues:Issue[]=[];
  if(doc.hasArabic&&doc.latinChars>0&&!/<bdi\b|unicode-bidi\s*:\s*isolate/i.test(doc.html))
   issues.push({id:'bidi',severity:'warning',title:'Mixed Arabic/Latin without bidi isolation',titleAr:'نص مختلط الاتجاه بدون عزل',detail:'Names, emails, prices and SKUs inside Arabic sentences can jump to the wrong side of punctuation.',fix:'Wrap embedded LTR values in <bdi> or a span with unicode-bidi: isolate.'});
  if(doc.count(/[0-9]/g)>0&&doc.count(/[\u0660-\u0669]/g)>0)
   issues.push({id:'numerals',severity:'info',title:'Mixed numeral systems',titleAr:'خلط أنظمة الأرقام',detail:'Both Western (123) and Arabic-Indic (١٢٣) digits appear; pick one system per product locale.',fix:'Standardise digits (Egypt usually uses Western digits in product UI).'});
  return issues;
 }
}
