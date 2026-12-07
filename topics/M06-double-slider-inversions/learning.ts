// Stable task/preset metadata and the single topic-owned learner scoring policy.
import {immutableJson} from '../../src/shared/scientific-run';
import {snapshot,buildRun,query,topology,sameInput} from './model';
import type {ModelId,Parameters} from './model';
import {exactCase,makeCapture} from './session';
import type {Case,Capture} from './session';
export type ProblemId=`M06-P00${1|2|3|4|5|6|7|8|9}`|'M06-P010';
export type ActivityId=`M06-A00${1|2|3|4}`;
export type ObjectiveId='LO1'|'LO2'|'LO3'|'LO4';
const T='m06-trammel',Y='m06-yoke',O='m06-oldham';
export const preset=(id:ModelId,p:Parameters,deg:number):Case=>exactCase(snapshot(id,p),deg===360?2*Math.PI:deg*Math.PI/180);
const t=(a:number,b:number,w:number,q:number)=>preset(T,{a,b,omega:w},q);
const y=(r:number,w:number,q:number)=>preset(Y,{r,omega:w},q);
const o=(e:number,w:number,q:number)=>preset(O,{e,omega:w},q);
export const problemCases:Readonly<Record<Exclude<ProblemId,'M06-P007'>,Case>>=immutableJson({'M06-P001':t(.06,.04,2,60),'M06-P002':t(.05,.02,-3,90),'M06-P003':y(.03,4,60),'M06-P004':y(.045,-2,180),'M06-P005':o(.02,5,45),'M06-P006':o(.03,-4,90),'M06-P008':t(.08,.03,1,30),'M06-P009':y(.025,-6,90),'M06-P010':o(.012,-8,30)});
export const activityCases:Readonly<Record<ActivityId,readonly Case[]>>=immutableJson({'M06-A001':[t(.02,.01,2,0),t(.02,.01,2,90),y(.03,2,0),y(.03,2,90),o(.03,2,0),o(.03,2,90)],'M06-A002':[t(.06,.04,2,0),t(.06,.04,2,90),t(.04,.04,2,45),t(0,.04,2,45),t(.04,0,2,45)],'M06-A003':[y(.03,4,0),y(.03,4,90),y(.03,4,180),y(.06,4,90)],'M06-A004':[o(.02,5,0),o(.02,5,45),o(.02,5,90),o(.02,5,180),o(.02,5,360),o(0,5,45)]});
export const activities=Object.freeze([{id:'M06-A001',objective:'LO1',title:'Change the fixed link'},{id:'M06-A002',objective:'LO2',title:'Change the tracing point'},{id:'M06-A003',objective:'LO3',title:'Where is the yoke moving fastest?'},{id:'M06-A004',objective:'LO4',title:'Follow the centre and the mark separately'}] as const);
export const problems=Object.freeze([{id:'M06-P001',objective:'LO2',kind:'worked',fixture:'T1'},{id:'M06-P002',objective:'LO2',kind:'practice',fixture:'T2'},{id:'M06-P003',objective:'LO3',kind:'worked',fixture:'Y1'},{id:'M06-P004',objective:'LO3',kind:'practice',fixture:'Y2'},{id:'M06-P005',objective:'LO4',kind:'worked',fixture:'O1'},{id:'M06-P006',objective:'LO4',kind:'practice',fixture:'O2'},{id:'M06-P007',objective:'LO1',kind:'assessment',fixture:'topology'},{id:'M06-P008',objective:'LO2',kind:'assessment',fixture:'T3'},{id:'M06-P009',objective:'LO3',kind:'assessment',fixture:'Y3'},{id:'M06-P010',objective:'LO4',kind:'assessment',fixture:'O3'}] as const);
export type Unit='mm'|'m/s'|'m/s²'|'deg'|'rad/s'|'s'|'1';
const tolerances:Record<Unit,readonly [number,number,number]>={mm:[1000,.1,1e-9],'m/s':[1,.002,1e-11],'m/s²':[1,.02,1e-10],deg:[180/Math.PI,.1,1e-12*180/Math.PI],'rad/s':[1,.02,1e-12],s:[1,.02,1e-11],'1':[1,.01,1e-12]};
export type Field={label:string;unit?:Unit;options?:readonly string[]};
type Rule=Field&{answer:(captures:readonly Capture[])=>number|string};
const number=(label:string,unit:Unit,answer:Rule['answer']):Rule=>({label,unit,answer});
const choose=(label:string,options:readonly string[],answer:string):Rule=>({label,options,answer:()=>answer});
const row=(label:string,unit:Unit,k:number,i:number,j=0)=>number(label,unit,c=>c[j]!.query.rows[k]![i]!);
const metric=(label:string,unit:Unit,key:string,j=0)=>number(label,unit,c=>{const v=c[j]!.run.result;if(v.status!=='valid')throw Error('Missing valid result.');const x=v.data.metrics[key];if(typeof x!=='number')throw Error('Quantity not applicable.');return x;});
const rate=(label:string,j=0)=>number(label,'rad/s',c=>c[j]!.query.bodyRate_rad_s);
const angle=(label:string,j=0)=>number(label,'deg',c=>c[j]!.query.bodyAngle_rad);
const point=(label:string,i:number,j=0)=>[row(label+' x','mm',0,i,j),row(label+' y','mm',0,i+1,j)];
const velocity=(label:string,i:number,j=0)=>[row(label+' x','m/s',1,i,j),row(label+' y','m/s',1,i+1,j)];
const shapes=['Ellipse','Circle','Horizontal segment','Vertical segment'] as const;
const groundRules=(label:string,ground:1|2|3):Rule[]=>[choose(label+' — fixed link',['1','2','3','4'],String(ground)),...topology.edges.map(e=>choose(label+' — pair '+e[0]+e[1],['P','R'],String(e[2])))];
const groundBank=[...groundRules('Trammel',1),...groundRules('Yoke',2),...groundRules('Coupling',3)];
const eqGround=choose('Equivalent yoke ground',['1','2','3','4'],'4');
const problemRules:Record<ProblemId,readonly Rule[]>={
 'M06-P001':[...point('P',4),...velocity('P velocity',4),metric('Width','mm','width'),metric('Height','mm','height')],
 'M06-P002':[...point('P',4),...velocity('P velocity',4),rate('Physical bar angular velocity')],
 'M06-P003':[row('X','mm',0,0),row('Velocity','m/s',1,0),row('Acceleration','m/s²',2,0),metric('Stroke','mm','stroke')],
 'M06-P004':[row('X','mm',0,0),row('Velocity','m/s',1,0),row('Acceleration','m/s²',2,0),metric('Stroke','mm','stroke')],
 'M06-P005':[...point('C',0),row('s','mm',0,2),row('t','mm',0,3),rate('Output angular velocity'),metric('Orbit diameter','mm','diameter'),metric('Maximum slot speed','m/s','maxSlotSpeed')],
 'M06-P006':[...point('C',0),row('s','mm',0,2),row('t','mm',0,3),row('Signed s rate','m/s',1,2),row('Signed t rate','m/s',1,3),rate('Output angular velocity'),metric('Orbit diameter','mm','diameter'),metric('Maximum slot speed','m/s','maxSlotSpeed')],
 'M06-P007':[...groundBank,eqGround,choose('Reason',['A','B','C'],'A')],
 'M06-P008':[...point('P',4),metric('Width','mm','width'),metric('Height','mm','height'),rate('Physical bar angular velocity'),choose('b becomes zero',shapes,'Horizontal segment'),choose('a becomes zero',shapes,'Vertical segment'),choose('a = b = 30 mm',shapes,'Circle')],
 'M06-P009':[row('X','mm',0,0),row('Velocity','m/s',1,0),row('Acceleration','m/s²',2,0),metric('Stroke','mm','stroke'),choose('Velocity direction',['Left','Right','Stationary'],'Right'),choose('Reason',['A','B','C'],'B')],
 'M06-P010':[rate('Output angular rate'),...point('C',0),row('s','mm',0,2),row('t','mm',0,3),row('Signed s rate','m/s',1,2),row('Signed t rate','m/s',1,3),metric('Maximum slot speed','m/s','maxSlotSpeed'),metric('Centre circuits per shaft revolution','1','orbitTurns'),choose('Orbital direction',['Clockwise','Counterclockwise'],'Clockwise'),choose('Centre and body comparison',['A','B','C'],'C')]
};
const bodyRates=(j:number)=>['Input','Output','Disc'].map(label=>rate(label+' angular rate',j));
const activityRules:Record<ActivityId,readonly Rule[]>={
 'M06-A001':[...groundBank,eqGround,choose('Trammel motion',['Trace a locus','Reciprocate a yoke','Transmit shaft rotation'],'Trace a locus'),choose('Yoke motion',['Trace a locus','Reciprocate a yoke','Transmit shaft rotation'],'Reciprocate a yoke'),choose('Coupling motion',['Trace a locus','Reciprocate a yoke','Transmit shaft rotation'],'Transmit shaft rotation'),choose('Equivalent ground reasoning',['A','B','C'],'B')],
 'M06-A002':[...activityCases['M06-A002'].flatMap((_,j)=>point('Observation '+(j+1)+' P',4,j)),choose('Equal pin distances',shapes,'Circle'),choose('BP = 0',shapes,'Vertical segment'),choose('AP = 0',shapes,'Horizontal segment'),angle('Bar at 0°',0),angle('Bar at 90°',1),choose('Bar turns as phase increases',['Clockwise','Counterclockwise'],'Clockwise')],
 'M06-A003':[...activityCases['M06-A003'].flatMap((_,j)=>[row('Observation '+(j+1)+' X','mm',0,0,j),row('Observation '+(j+1)+' velocity','m/s',1,0,j),row('Observation '+(j+1)+' acceleration','m/s²',2,0,j)]),metric('30 mm crank stroke','mm','stroke',0),metric('30 mm crank peak speed','m/s','maxSpeed',0),metric('60 mm crank stroke','mm','stroke',3),metric('60 mm crank peak speed','m/s','maxSpeed',3),choose('Reason',['A','B','C'],'C')],
 'M06-A004':[...activityCases['M06-A004'].slice(0,5).flatMap((_,j)=>[...point('Observation '+(j+1)+' C',0,j),angle('Observation '+(j+1)+' accumulated body angle',j)]),row('45° s','mm',0,2,1),row('45° t','mm',0,3,1),row('45° signed s rate','m/s',1,2,1),row('45° signed t rate','m/s',1,3,1),metric('Orbit diameter','mm','diameter',1),...bodyRates(1),...point('Zero-offset C',0,5),row('Zero-offset s','mm',0,2,5),row('Zero-offset t','mm',0,3,5),row('Zero-offset s rate','m/s',1,2,5),row('Zero-offset t rate','m/s',1,3,5),...bodyRates(5).map(r=>({...r,label:'Zero-offset '+r.label})),choose('Zero-offset orbital phase',['Defined','Undefined'],'Undefined'),choose('Zero-offset orbital rate',['Defined','Undefined'],'Undefined'),choose('Centre and mark reasoning',['A','B','C'],'B')]
};
export const matchesCase=(capture:Capture,c:Case)=>capture.run.result.status==='valid'&&sameInput(capture.run.input,c.input)&&Math.abs(capture.cursorSI-c.theta)<=1e-10&&capture.query.thetaRad===capture.cursorSI;
export function fieldsFor(id:ProblemId|ActivityId):readonly Field[]{const rules=id in problemRules?problemRules[id as ProblemId]:activityRules[id as ActivityId];if(!rules)throw Error('Unknown task.');return rules.map(({label,unit,options})=>({label,...(unit?{unit}:{}),...(options?{options}:{})}));}
export function numericAnswer(value:string,expectedSI:number,unit:Unit):boolean{
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim()))return false;
  const [scale,tolerance,zero]=tolerances[unit],expected=expectedSI*scale,n=Number(value);
  return Number.isFinite(n)&&Math.abs(n-expected)<=tolerance&&(Math.abs(expected)<=zero||Math.sign(n)===Math.sign(expected));
}
function grade(rules:readonly Rule[],values:readonly string[],captures:readonly Capture[]):readonly boolean[]{
  if(values.length!==rules.length)return rules.map(()=>false);
  return rules.map((r,i)=>{const v=values[i]!,expected=r.answer(captures);return typeof expected==='number'&&r.unit?numericAnswer(v,expected,r.unit):v===expected;});
}
export async function gradeProblem(id:ProblemId,values:readonly string[]):Promise<readonly boolean[]>{
  const c=id==='M06-P007'?null:problemCases[id];const captures=c?[makeCapture(await buildRun(c.input),c.theta)]:[];
  return grade(problemRules[id],values,captures);
}
export function gradeActivity(id:ActivityId,values:readonly string[],captures:readonly Capture[]):readonly boolean[]{
  const cs=activityCases[id],rules=activityRules[id];if(captures.length!==cs.length||!captures.every((c,i)=>matchesCase(c,cs[i]!)))return rules.map(()=>false);
  return grade(rules,values,captures);
}
export async function getExactProblemRun(id:Exclude<ProblemId,'M06-P007'>){const c=problemCases[id],run=await buildRun(c.input);return query(run,c.theta);}
