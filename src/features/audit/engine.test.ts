import { describe, expect, it } from 'vitest';
import { AuditEngine } from './AuditEngine';
import { AuditRule } from './rules/AuditRule';
import type { Issue } from './types';
class AlwaysRule extends AuditRule{
 check():Issue[]{return [{id:'x',severity:'info',title:'X',titleAr:'س',detail:'d',fix:'f'}]}
}
describe('AuditEngine OOP',()=>{
 it('accepts injected custom rules',()=>{
  const r=new AuditEngine([new AlwaysRule()]).audit('<p>hi</p>');
  expect(r.issues.map(i=>i.id)).toEqual(['x']); expect(r.score).toBe(97);
 });
});
