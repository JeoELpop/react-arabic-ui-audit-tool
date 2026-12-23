import { AuditRule } from './AuditRule';
import type { HtmlDocument } from '../HtmlDocument';
import type { Issue } from '../types';
export class TypographyRule extends AuditRule{
 check(doc:HtmlDocument):Issue[]{
  if(!doc.hasArabic&&doc.kind!=='css') return []; const issues:Issue[]=[];
  const spacing=doc.html.match(/letter-spacing\s*:\s*(?!0(?:px|em|rem)?\b)[^;}"']+/i);
  if(spacing) issues.push({id:'letter-spacing',severity:'error',title:'letter-spacing breaks Arabic joining',titleAr:'تباعد الحروف يكسر اتصال الحروف العربية',detail:'Arabic is a cursive script; letter-spacing disconnects joined letters and makes words unreadable.',fix:'Remove letter-spacing from Arabic text (keep it only on Latin labels).',snippet:spacing[0]});
  if(/text-transform\s*:\s*uppercase/i.test(doc.html))
   issues.push({id:'uppercase',severity:'warning',title:'text-transform: uppercase on Arabic',titleAr:'تحويل لحروف كبيرة لا يناسب العربية',detail:'Arabic has no letter case; uppercase transforms signal a Latin-first design system leaking into Arabic UI.',fix:'Scope uppercase styles to Latin text only.'});
  if(/font-family\s*:/i.test(doc.html)&&!/(cairo|ibm plex sans arabic|noto (kufi|naskh|sans) arabic|tajawal|rubik|almarai|segoe ui|system-ui)/i.test(doc.html))
   issues.push({id:'font',severity:'warning',title:'No Arabic-capable font in stack',titleAr:'لا يوجد خط عربي في قائمة الخطوط',detail:'The declared font stack has no Arabic face, so Arabic falls back unpredictably.',fix:'Add an Arabic font such as "IBM Plex Sans Arabic", Cairo or Tajawal before generic fallbacks.'});
  const lh=doc.html.match(/line-height\s*:\s*(0?\.\d+|1(?:\.\d+)?)\b/i);
  if(lh&&parseFloat(lh[1])<1.4) issues.push({id:'line-height',severity:'info',title:'Tight line-height for Arabic',titleAr:'ارتفاع سطر ضيق للعربية',detail:'Arabic ascenders and diacritics need more vertical room than Latin text.',fix:'Use line-height of at least 1.6 for Arabic body text.',snippet:lh[0]});
  return issues;
 }
}
