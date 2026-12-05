// P007-P010 formative reasoning and model-owned observation rules.
// No independent credit can be inferred from transient or imported exposure flags.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {createFourBarRun,fourBarSnapshot,fourBarModel,verifyFourBarRun,latticeMargins} from './model';
import type {FourBarRun,FourBarQuery} from './model';
import type {Outcome} from '../../src/shared/scientific-run';
import {cases,problems,activities,contentVersion} from './lesson';
import {coordinate,degree} from './session';
export type Variant='primary'|'alternate';
export type Answers=Record<string,string>;
export type Field={id:string;label:string;options?:string[]};
export type Observation={observationId:string;run:FourBarRun;cursorRad:number;query:Outcome<FourBarQuery>|null};
export type Attempt={attemptSchemaVersion:1;attemptId:string;objectiveId:string|null;problemId:string;taskId:string|null;variant:Variant;contentVersion:string;answers:Answers;observations:Observation[];hints:number;revealed:boolean};
export const objectiveFor=(id:string):string|null=>({'M03-P007':'LO1','M03-P008':'LO2','M03-P009':'LO3','M03-P010':'LO4'} as Record<string,string>)[id]??null;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const field=(id:string,label:string,options?:string[]):Field=>options?{id,label,options}:{id,label};
const yesNo=['Yes','No'],classes=['cannot close','flat-only','strict Grashof','change-point','non-Grashof'];
const rolePairs=['JK','JL','JM','KL','KM','LM'];
export function fieldsFor(id:string,variant:Variant):Field[]{
  switch(id){
    case 'M03-P002':return [field('C','Closure margin (mm)'),field('G','Grashof margin (mm)'),field('class','Inversion',['double-crank','crank-rocker','double-rocker','change-point','non-Grashof'])];
    case 'M03-P004':return [field('Bx','B x (mm)'),field('By','B y (mm)'),field('mu','Included angle (degrees)'),field('Px','P x (mm)'),field('Py','P y (mm)')];
    case 'M03-P006':return [field('full','Are all angles reachable?',yesNo),field('limit','Positive limiting angle (degrees)')];
    case 'M03-P007':return [field('fixed','Fixed pivots',rolePairs),...['frame','input','coupler','output'].map(k=>field(k,k[0]!.toUpperCase()+k.slice(1),rolePairs)),field('pins','Number of pin joints'),field('mobility','Independent inputs')];
    case 'M03-P008':return [field('C','Build: closure margin (mm)'),field('G','Build: Grashof margin (mm)'),field('ground','Link to fix',['1','2','3','4']),...[1,2,3].flatMap(n=>[field('C'+n,'Set '+n+': closure margin (mm)'),field('G'+n,'Set '+n+': Grashof margin (mm), leave blank when not applicable'),field('class'+n,'Set '+n+': classification',classes)])];
    case 'M03-P009':return [field('reachable','Is '+(variant==='primary'?120:150)+'° reachable?',yesNo),field('reason','Reason',['AD exceeds b+c','AD is less than |b−c|','The input is the shortest link']),field('assembly','Two positions mean…',['Two circle intersections; no physical transition is demonstrated','A physical branch change at the same angle is proved','The dimensions change'])];
    case 'M03-P010':return [field('changes','Does the included angle change with P?',yesNo),field('inputCircle','Point on the circle about O',['P=A','P=B','Midpoint']),field('outputCircle','Point on the circle about D',['P=A','P=B','Midpoint']),field('reason','Why does the path change?',['Point is fixed at a different location on the same coupler','Link lengths change','Transmission angle changes']),field('moment','Larger moment arm (degrees)',[variant==='primary'?'30':'150','90'])];
    default:return [];
  }
}
const numeric=(s:string|undefined,v:number,tol=0)=>s!==undefined&&s.trim()!==''&&Number.isFinite(Number(s))&&Math.abs(Number(s)-v)<=tol;
const caseRun=async(id:string)=>{const c=cases[id];if(!c)throw Error('Unknown case');return createFourBarRun(fourBarSnapshot(c.parameters));};
export async function checkReasoning(id:string,variant:Variant,a:Answers):Promise<boolean>{
  const fields=fieldsFor(id,variant);if(!fields.length||Object.keys(a).some(k=>!fields.some(f=>f.id===k)))return false;
  if(id==='M03-P002'){const r=await caseRun('P002');if(r.result.status!=='valid'&&r.result.status!=='event-limited')return false;const d=r.result.data;return numeric(a.C,Math.round(d.closureMarginSI*1000))&&numeric(a.G,Math.round(d.grashofMarginSI*1000))&&a.class===d.classification;}
  if(id==='M03-P004'){
    const r=await caseRun('P004'),q=fourBarModel.query(r,0);if(q.status!=='valid')return false;
    return numeric(a.Bx,q.data.B[0]*1000,.1)&&numeric(a.By,q.data.B[1]*1000,.1)&&numeric(a.mu,q.data.muRad/degree,.2)&&numeric(a.Px,q.data.P[0]*1000,.1)&&numeric(a.Py,q.data.P[1]*1000,.1);
  }
  if(id==='M03-P006'){const r=await caseRun('P006');return (r.result.status==='valid'||r.result.status==='event-limited')&&a.full==='No'&&numeric(a.limit,r.result.data.domain.betaRad/degree,.2);}
  if(id==='M03-P007'){
    const keys=variant==='primary'?['JM','JM','JK','KL','LM']:['KL','KL','JL','JM','KM'];
    return ['fixed','frame','input','coupler','output'].every((k,i)=>a[k]===keys[i])&&numeric(a.pins,4)&&numeric(a.mobility,1);
  }
  if(id==='M03-P008'){
    const set=problems[id]?.[variant];if(!set)return false;const start=cases[set[0]!];if(!start)return false;
    const margins=latticeMargins(start.parameters);if(!numeric(a.C,Math.round(margins.closureMarginSI*1000))||!numeric(a.G,Math.round(margins.grashofMarginSI!*1000))||a.ground!=='2')return false;
    for(let j=0;j<3;j++){const c=cases[set[3+j]!];if(!c)return false;const {closureMarginSI:C,grashofMarginSI:G}=latticeMargins(c.parameters),n=j+1;
      const label=C<0?'cannot close':C===0?'flat-only':G===0?'change-point':G!>0?'strict Grashof':'non-Grashof';
      if(!numeric(a['C'+n],Math.round(C*1000))||!(G===null?(a['G'+n]??'').trim()==='':numeric(a['G'+n],Math.round(G*1000)))||a['class'+n]!==label)return false;
    }return true;
  }
  if(id==='M03-P009')return a.reachable==='No'&&a.reason==='AD exceeds b+c'&&a.assembly==='Two circle intersections; no physical transition is demonstrated';
  if(id==='M03-P010')return a.changes==='No'&&a.inputCircle==='P=A'&&a.outputCircle==='P=B'&&a.reason==='Point is fixed at a different location on the same coupler'&&a.moment==='90';
  return false;
}
export async function revalidateObservation(raw:Observation):Promise<Observation>{
  if(!raw||typeof raw!=='object'||Object.keys(raw).sort().join(',')!=='cursorRad,observationId,query,run'||typeof raw.observationId!=='string'||!uuid.test(raw.observationId)||!Number.isFinite(raw.cursorRad)||raw.cursorRad<0||raw.cursorRad>2*Math.PI)throw Error('Invalid observation');
  const run=await verifyFourBarRun(raw.run);
  const query=run.result.status==='valid'||run.result.status==='event-limited'?fourBarModel.query(run,raw.cursorRad):null;
  if(canonicalJson(raw.query)!==canonicalJson(query))throw Error('Observation result mismatch');
  return {observationId:raw.observationId,run,cursorRad:raw.cursorRad,query};
}
function isRegular(o:Observation):o is Observation&{query:Extract<Outcome<FourBarQuery>,{status:'valid'|'event-limited'}>}{return o.query?.status==='valid';}
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
function matchCase(o:Observation,id:string,skipCursor=false){const c=cases[id];if(!c)return false;if(!same(o.run.input,fourBarSnapshot(c.parameters)))return false;
  if(skipCursor)return true;
  const target=id==='A003-reverse'?coordinate(o.run,{kind:'event',eventKind:'outer-tangent',selection:'first-half'})-degree:coordinate(o.run,c.coordinate);
  return o.cursorRad===target;}
export async function checkObservations(id:string,variant:Variant,raw:readonly Observation[]):Promise<boolean>{
  const set=problems[id]?.[variant];if(!set)return raw.length===0;
  const obs=await Promise.all(raw.map(revalidateObservation));if(new Set(obs.map(o=>o.observationId)).size!==obs.length)return false;
  if(id==='M03-P007')return obs.length===0;
  if(id==='M03-P008'){
    const expected=cases[set[0]!]?.parameters;if(!expected)return false;
    return obs.some(o=>{if(!isRegular(o)||o.run.result.status!=='valid')return false;const p=o.run.input.parametersSI,d=o.run.result.data;return same(p.lengthsSI,expected.lengthsSI)&&p.groundIndex===2&&[1,3].includes(p.inputIndex)&&p.couplerU===.5&&p.couplerV===0&&d.classification==='double-crank'&&d.domain.uninterruptedRotation&&d.oppositeInput.uninterruptedRotation;});
  }
  if(id==='M03-P009'){
    const a=obs.find(o=>isRegular(o)&&matchCase(o,set[0]!)),b=obs.find(o=>isRegular(o)&&matchCase(o,set[1]!)),bad=obs.find(o=>o.query?.status==='infeasible'&&matchCase(o,set[2]!));
    return !!a&&!!b&&!!bad&&isRegular(a)&&isRegular(b)&&a.run.runId!==b.run.runId&&Math.abs(a.query.data.muRad-b.query.data.muRad)<=1e-9+1e-8*Math.abs(a.query.data.muRad);
  }
  if(id==='M03-P010'){
    const a=obs.find(o=>isRegular(o)&&matchCase(o,set[0]!)),b=obs.find(o=>isRegular(o)&&matchCase(o,set[1]!));
    return !!a&&!!b&&isRegular(a)&&isRegular(b)&&a.run.runId!==b.run.runId&&Math.abs(a.query.data.muRad-b.query.data.muRad)<=1e-9+1e-8*Math.abs(a.query.data.muRad);
  }
  return false;
}
export async function checkAttempt(raw:Attempt):Promise<{reasoning:boolean;observations:boolean;correct:boolean;credit:'formative-only'}>{
  if(!raw||Object.keys(raw).sort().join(',')!=='answers,attemptId,attemptSchemaVersion,contentVersion,hints,objectiveId,observations,problemId,revealed,taskId,variant'||raw.attemptSchemaVersion!==1||raw.objectiveId!==objectiveFor(raw.problemId)||typeof raw.attemptId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(raw.attemptId)||raw.contentVersion!==contentVersion||!['primary','alternate'].includes(raw.variant)||typeof raw.revealed!=='boolean'||!Number.isInteger(raw.hints)||raw.hints<0||raw.hints>100||!Array.isArray(raw.observations)||raw.observations.length>12||!raw.answers||Object.getPrototypeOf(raw.answers)!==Object.prototype||Object.values(raw.answers).some(v=>typeof v!=='string'||v.length>2000))throw Error('Invalid attempt');
  const p=problems[raw.problemId];if(!p||raw.taskId!==(p.activity??null))throw Error('Invalid task identity');
  const reasoning=await checkReasoning(raw.problemId,raw.variant,raw.answers),observations=await checkObservations(raw.problemId,raw.variant,raw.observations);
  return immutableJson({reasoning,observations,correct:reasoning&&observations,credit:'formative-only'});
}
export async function checkGuidedObservation(id:string,caseId:string,raw:Observation):Promise<boolean>{
  if(!activities[id]?.includes(caseId))return false;
  const o=await revalidateObservation(raw);return matchCase(o,caseId,id==='M03-A002'&&o.run.result.status==='infeasible');
}
