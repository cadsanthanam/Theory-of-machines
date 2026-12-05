// M05 grading, activity admission and reasoning rules. Model-owned values are never taken from DOM or display rounding.
import {canonicalJson} from '../../src/shared/scientific-run';
import {getCase} from './cases';
import {solve,snapshot,query,designAccept,TAU} from './model';
import type {Cycle,Field,Mode,Parameters} from './model';
import type {QuickReturnSession} from './run';
import {problems,activities} from './lesson';
export type Capture=ReturnType<QuickReturnSession['capture']>;
export type Answers=Readonly<Record<string,string>>;
export type Assistance=Readonly<{hints:number;revealed:boolean;fixedCaseExposed:boolean}>;
export type Captures=Readonly<Record<string,readonly Capture[]>>;
export interface AnswerField {key:string;label:string;unit?:string;options?:readonly string[];expected:number|string|null;tolerance?:number}
export interface Check {complete:boolean;correct:boolean;independent:boolean;message:string}
const numeric=(key:string,label:string,unit:string,expected:number|null,tolerance:number):AnswerField=>({key,label,unit,expected,tolerance});
const choice=(key:string,label:string,options:readonly string[],expected:string):AnswerField=>({key,label,options,expected});
const mm=(v:number|null)=>v===null?null:1000*v;
const degrees=(v:number|null)=>v===null?null:180*v/Math.PI;
export function decimal(text:string):number|null{
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text.trim()))return null;
 const n=Number(text);return Number.isFinite(n)?n:null;
}
export function fieldsComplete(fields:readonly AnswerField[],answers:Answers){
 return Object.keys(answers).length===fields.length&&fields.every(f=>Object.hasOwn(answers,f.key)&&typeof answers[f.key]==='string'&&answers[f.key]!.trim()!=='');
}
export function fieldsCorrect(fields:readonly AnswerField[],answers:Answers){
 return Object.keys(answers).length===fields.length&&fieldsComplete(fields,answers)&&fields.every(f=>{
   const value=answers[f.key]!;
   if(typeof f.expected==='string')return value===f.expected;
   const n=decimal(value);return f.expected!==null&&n!==null&&Math.abs(n-f.expected)<=(f.tolerance??0);
 });
}
function cycleFor(id:string):Cycle{
 const c=getCase(id),r=solve(c.mode,snapshot(c.mode,c.parameters));
 if(r.status!=='valid')throw Error('Specified learning geometry is not available.');
 return r.data;
}
function timingFields(prefix:string,label:string,c:Cycle,includeExtrema=false,includeRatio=true,includeAngles=true):AnswerField[]{
 return [...(includeExtrema?[numeric(prefix+'min',label+' minimum ram coordinate','mm',mm(c.ramMin.valueSI),.1),numeric(prefix+'max',label+' maximum ram coordinate','mm',mm(c.ramMax.valueSI),.1)]:[]),
 numeric(prefix+'stroke',label+' stroke','mm',mm(c.stroke.valueSI),.1),
 ...(includeAngles?[numeric(prefix+'cutAngle',label+' cutting angle','°',degrees(c.cutAngle.valueSI),.1),numeric(prefix+'returnAngle',label+' return angle','°',degrees(c.returnAngle.valueSI),.1)]:[]),
 numeric(prefix+'cutTime',label+' cutting time','s',c.cutTime.valueSI,.002),
 numeric(prefix+'returnTime',label+' return time','s',c.returnTime.valueSI,.002),
 ...(includeRatio?[numeric(prefix+'ratio',label+' cutting / return time','1',c.ratio.valueSI,.005)]:[])];
}
const directions=(prefix:string,label:string)=>[choice(prefix+'cutDir',label+' cutting direction',['Right (+x)','Left (−x)'],'Left (−x)'),choice(prefix+'retDir',label+' return direction',['Right (+x)','Left (−x)'],'Right (+x)')];
export function topologyFields(prefix:string,label:string,mode:Mode):AnswerField[]{
 const c=mode==='M05-CSL';
 return [
  ...[['centre','Crank centre','C'],['pivot','Fixed slot pivot','O'],['block','Sliding block','B'],['pin','Fixed-radius rod pin','P'],['ram','Ram pin','R']].map(([k,q,v])=>choice(prefix+k,label+' — '+q,['O','C','B','P','R'],v!)),
  choice(prefix+'crank',label+' — crank',['CB','OP','PR'],'CB'),
  choice(prefix+'slot',label+' — slotted member',['CB','Strip through O, B and P','PR'],'Strip through O, B and P'),
  choice(prefix+'rod',label+' — connecting rod',['CB','OP','PR'],'PR'),
  choice(prefix+'inside',label+' — position of O',['Inside driver circle','Outside driver circle'],c?'Outside driver circle':'Inside driver circle'),
  choice(prefix+'motion',label+' — motion of slot',['Rocks between limits','Turns continuously'],c?'Rocks between limits':'Turns continuously'),
  choice(prefix+'event',label+' — ram reversal condition',['OP horizontal','OB tangent to driver circle'],c?'OB tangent to driver circle':'OP horizontal'),
  choice(prefix+'reason',label+' — relation of B and P',['B is fixed to the arm at OP','B slides; OP stays fixed','BP remains constant'],'B slides; OP stays fixed')
 ];
}
const strokeReason=choice('strokeReason','Why can the strokes differ even at equal time ratio?',['Both strokes must be equal','Stroke depends on crank radius alone','Rocking: 2Lr/d; Whitworth: 2L'],'Rocking: 2Lr/d; Whitworth: 2L');
const distanceReason=choice('distanceReason','Within a single cycle, compare the travel distances.',['Return covers more distance','Cut and return cover the same distance','Cut covers more distance'],'Cut and return cover the same distance');
const timeReason=choice('timeReason','Why is the return faster?',['Shorter return path','Smaller driver-angle interval at the same driver speed','Motor speed changes within the cycle'],'Smaller driver-angle interval at the same driver speed');
const speedReason=choice('speedReason','What changes when only the uniform driver speed doubles?',['Both times halve; stroke and ratio unchanged','Stroke doubles','Only return time changes'],'Both times halve; stroke and ratio unchanged');
export interface ActivityStep {key:string;label:string;start:string;required?:string;mode:Mode;editable:readonly Field[];capture:'reversals'|'quarters';prediction:string}
export const activitySteps:Readonly<Record<string,readonly ActivityStep[]>>={
 'M05-A001':[
  {key:'csl',label:'First arrangement',start:'F-C1',required:'F-C1',mode:'M05-CSL',editable:[],capture:'reversals',prediction:'Will the slot rock or turn continuously? Why?'},
  {key:'wh',label:'Second arrangement',start:'F-W1',required:'F-W1',mode:'M05-WH',editable:[],capture:'quarters',prediction:'What will the slot do during one driver revolution?'}],
 'M05-A002':[
  {key:'base',label:'Original rocking case',start:'F-C1',required:'F-C1',mode:'M05-CSL',editable:[],capture:'reversals',prediction:'Which stroke takes less time? Does its distance change?'},
  {key:'radius',label:'Change crank radius',start:'F-C1',required:'F-C1R',mode:'M05-CSL',editable:['r'],capture:'reversals',prediction:'What changes if r increases to 150 mm?'},
  {key:'speed',label:'Change driver speed',start:'F-C1',required:'F-C1N',mode:'M05-CSL',editable:['omega'],capture:'reversals',prediction:'What changes if driver speed increases to 120 rpm?'},
  {key:'wh',label:'Whitworth comparison',start:'F-W1',required:'F-W1',mode:'M05-WH',editable:[],capture:'reversals',prediction:'Will travel and timing match the first arrangement?'}],
 'M05-A003':[
  {key:'csl',label:'Rocking design',start:'F-A003Cstart',mode:'M05-CSL',editable:['r'],capture:'reversals',prediction:'Which way must you change r to achieve the target?'},
  {key:'wh',label:'Whitworth design',start:'F-A003Wstart',mode:'M05-WH',editable:['d'],capture:'reversals',prediction:'Which way must you change d to achieve the target?'}]
};
export function fixedDesign(mode:Mode,target:2|2.5):Partial<Parameters>{
 const id=target===2?(mode==='M05-CSL'?'F-A003Cstart':'F-A003Wstart'):(mode==='M05-CSL'?'F-C5':'F-W5');
 const p=getCase(id).parameters;
 return mode==='M05-CSL'?{d:p.d,L:p.L,rodLength:p.rodLength,omega:p.omega}:{r:p.r,L:p.L,rodLength:p.rodLength,omega:p.omega};
}
export function designInput(mode:Mode,target:2.5,value:number):Parameters{
 const fixed=fixedDesign(mode,target);
 return mode==='M05-CSL'?{d:fixed.d!,r:value,L:fixed.L!,rodLength:fixed.rodLength!,omega:fixed.omega!}:{d:value,r:fixed.r!,L:fixed.L!,rodLength:fixed.rodLength!,omega:fixed.omega!};
}
export function matchesCase(c:Capture,id:string){
 const spec=getCase(id);
 return c.run.result.status==='valid'&&canonicalJson(c.run.input)===canonicalJson(snapshot(spec.mode,spec.parameters));
}
function validGroup(group:readonly Capture[]|undefined):group is readonly Capture[]{
 if(!group?.length)return false;
 try{return group.every(c=>{
  const mode=c.run.input.modelId;
  if(mode!=='M05-CSL'&&mode!=='M05-WH')return false;
  if(c.run.result.status!=='valid'||c.run.runId!==group[0]!.run.runId||canonicalJson(c.run.input)!==canonicalJson(group[0]!.run.input)||c.pose.theta.valueSI!==c.cursorSI)return false;
  const solved=solve(mode,c.run.input);
  if(solved.status!=='valid'||canonicalJson(solved)!==canonicalJson(c.run.result))return false;
  const q=query(mode,{...c.run,result:solved},c.cursorSI);
  return q.status==='valid'&&canonicalJson(q.data)===canonicalJson(c.pose);
 });}catch{return false;}
}
export function requiredCoordinates(c:Capture,policy:'reversals'|'quarters'):number[]{
 if(c.run.result.status!=='valid')return [];
 const d=c.run.result.data;
 return policy==='quarters'?[0,Math.PI/2,Math.PI,3*Math.PI/2,TAU]:d.thetaMin&&d.thetaMax?[d.thetaMin.valueSI,d.thetaMax.valueSI]:[];
}
function checkGroup(group:readonly Capture[]|undefined,step:ActivityStep,design:boolean){
 if(!validGroup(group))return false;
 const c=group[0]!;
 if(step.required&&!matchesCase(c,step.required))return false;
 if(design&&!designAccept(c.run,step.mode,fixedDesign(step.mode,2),2,.01))return false;
 const req=requiredCoordinates(c,step.capture);
 return req.length>0&&group.length===req.length&&req.every(q=>group.some(x=>x.cursorSI===q));
}
function cycleOf(group:readonly Capture[]|undefined):Cycle|null{
 const result=group?.[0]?.run.result;return result?.status==='valid'?result.data:null;
}
export function activityFields(id:string,captures:Captures):AnswerField[]{
 if(id==='M05-A001')return [...topologyFields('csl-','First arrangement','M05-CSL'),...topologyFields('wh-','Second arrangement','M05-WH')];
 const steps=activitySteps[id]??[];
 const rows=steps.flatMap(step=>{
  const c=cycleOf(captures[step.key]);
  if(id==='M05-A003'){
   const params=captures[step.key]?.[0]?.run.input.parametersSI;
   return [numeric(step.key+'-dimension',step.label+' chosen '+(step.mode==='M05-CSL'?'crank radius r':'pivot separation d'),'mm',params?mm(params[step.mode==='M05-CSL'?'r':'d']):null,.1),
   numeric(step.key+'-ratio',step.label+' actual cutting / return time','1',c?.ratio.valueSI??null,.005),
   numeric(step.key+'-stroke',step.label+' stroke','mm',c?mm(c.stroke.valueSI):null,.1),numeric(step.key+'-cutTime',step.label+' cutting time','s',c?.cutTime.valueSI??null,.002),numeric(step.key+'-returnTime',step.label+' return time','s',c?.returnTime.valueSI??null,.002)];}
  const e=cycleFor(step.required!);
  return [...timingFields(step.key+'-',step.label,e,true),
   numeric(step.key+'-thetaMin',step.label+' driver angle at minimum ram position','°',degrees(e.thetaMin?.valueSI??null),.1),
   numeric(step.key+'-thetaMax',step.label+' driver angle at maximum ram position','°',degrees(e.thetaMax?.valueSI??null),.1),
   numeric(step.key+'-tMin',step.label+' elapsed time at minimum position','s',e.thetaMin?e.thetaMin.valueSI*e.period.valueSI/TAU:null,.002),
   numeric(step.key+'-tMax',step.label+' elapsed time at maximum position','s',e.thetaMax?e.thetaMax.valueSI*e.period.valueSI/TAU:null,.002),
   numeric(step.key+'-period',step.label+' cycle period','s',e.period.valueSI,.002),
   numeric(step.key+'-cutSpeed',step.label+' mean cutting speed magnitude','m/s',Math.abs(e.meanCutVelocity.valueSI!),.001),numeric(step.key+'-returnSpeed',step.label+' mean return speed magnitude','m/s',e.meanReturnVelocity.valueSI,.001),...directions(step.key+'-',step.label)];
 });
 return id==='M05-A003'?[...rows,strokeReason]:[...rows,distanceReason,timeReason,speedReason];
}
function checked(complete:boolean,correct:boolean,help:Assistance):Check{
 // P2-R: no approved durable exposure ledger exists. Neither a fresh UI
 // nor imported assistance flags can establish independence, including after clear/delete.
 return {complete,correct:complete&&correct,independent:false,message:!complete?'Complete the required responses and paused observations first.':correct?(help.revealed||help.fixedCaseExposed||help.hints>0?'Your response meets the stated conditions with assistance.':'Your response meets the stated conditions. Record it as formative practice.'):'Not quite. Review the geometry, units and the relevant hint, then try again.'};
}
export function checkActivity(id:string,answers:Answers,captures:Captures,predictions:Answers,observation:string,help:Assistance):Check{
 const steps=activitySteps[id];
 if(!steps||!activities.some(x=>x.id===id))throw Error('Unknown activity.');
 const fs=activityFields(id,captures);
 const complete=Object.keys(captures).length===steps.length&&Object.keys(predictions).length===steps.length&&Object.keys(captures).every(k=>steps.some(s=>s.key===k))&&steps.every(s=>typeof predictions[s.key]==='string'&&predictions[s.key]!.trim()!==''&&checkGroup(captures[s.key],s,id==='M05-A003'))&&observation.trim()!==''&&fieldsComplete(fs,answers);
 const result=checked(complete,fieldsCorrect(fs,answers),help);
 if(id==='M05-A003'&&!complete&&steps.some(s=>validGroup(captures[s.key])&&!checkGroup(captures[s.key],s,true)))return {...result,message:'Check the fixed dimensions and actual cutting/return ratio, then capture both exact endpoints of each design.'};
 return result;
}
export function problemFields(id:string,captures:Captures={}):AnswerField[]{
 switch(id){
 case 'M05-P002':return timingFields('','',cycleFor('F-C3'));
 case 'M05-P004':return timingFields('','',cycleFor('F-W3'),true,false);
 case 'M05-P006':{
  const c=cycleFor('F-C4'),w=cycleFor('F-W4');
  return [numeric('r','Rocking crank radius','mm',mm(getCase('F-C4').parameters.r),.1),numeric('d','Whitworth pivot separation','mm',mm(getCase('F-W4').parameters.d),.1),...timingFields('c-','Rocking',c,false,false,false),...timingFields('w-','Whitworth',w,false,false,false),choice('ratios','Select controlling geometry ratios',['r/d for both','r/d for rocking; d/r for Whitworth','d/r for both'],'r/d for rocking; d/r for Whitworth')];
 }
 case 'M05-P007':return [...topologyFields('first-','First arrangement','M05-CSL'),...topologyFields('second-','Second arrangement','M05-WH')];
 case 'M05-P008':return [
  numeric('sum','(a) Sum of driver angles','°',360,.1),numeric('q','(a) Time ratio','1',11/7,.005),numeric('tc','(a) Cutting time','s',11/12,.002),numeric('tr','(a) Return time','s',7/12,.002),
  numeric('vc','(a) Signed mean cutting velocity','m/s',-.12,.001),numeric('vr','(a) Signed mean return velocity','m/s',33/175,.001),
  ...timingFields('c-','(b) Rocking',cycleFor('F-A008C')),...directions('c-','(b) Rocking'),
  ...timingFields('w-','(b) Whitworth',cycleFor('F-A008W')),...directions('w-','(b) Whitworth')
 ];
 case 'M05-P009':return [numeric('c-stroke','Rocking stroke from your design','mm',cycleOf(captures.csl)?.stroke.valueSI==null?null:mm(cycleOf(captures.csl)!.stroke.valueSI),.1),numeric('w-stroke','Whitworth stroke from your design','mm',cycleOf(captures.wh)?.stroke.valueSI==null?null:mm(cycleOf(captures.wh)!.stroke.valueSI),.1),strokeReason];
 default:return [];
 }
}
export function checkProblem(id:string,answers:Answers,captures:Captures,help:Assistance):Check{
 const p=problems.find(x=>x.id===id);if(!p||p.kind==='worked')throw Error('No graded response for this example.');
 const fs=problemFields(id,captures);
 const designs=id!=='M05-P009'||(['csl','wh'] as const).every(key=>{
  const g=captures[key],mode=key==='csl'?'M05-CSL':'M05-WH';
  return validGroup(g)&&g.length===1&&designAccept(g[0]!.run,mode,fixedDesign(mode,2.5),2.5,.01);
 });
 const complete=fs.length>0&&fieldsComplete(fs,answers)&&(id==='M05-P009'?designs&&Object.keys(captures).length===2:Object.keys(captures).length===0);
 const result=checked(complete,fieldsCorrect(fs,answers),help);
 return {...result,independent:false,...(id==='M05-P009'&&!designs?{message:'Record both valid paused designs with the specified fixed dimensions and an actual ratio within 2.5 ± 0.01. Adjust the missing length if needed.'}:{})};
}
