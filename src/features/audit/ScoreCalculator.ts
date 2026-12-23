import type { Issue, Severity } from './types';
const PENALTY:Record<Severity,number>={error:18,warning:9,info:3};
export class ScoreCalculator{
 score(issues:Issue[],empty:boolean){
  if(empty) return 0;
  return Math.max(0,100-issues.reduce((s,i)=>s+PENALTY[i.severity],0));
 }
}
