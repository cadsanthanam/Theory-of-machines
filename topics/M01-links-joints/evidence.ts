// M01 owns evidence validation and answer rules. Never trust an imported run or score.
import {canonicalJson,createRun,immutableJson} from '../../src/shared/scientific-run';
import {csv,exact,plain} from '../../src/shared/notebook-codec';
import type {NotebookPresentation,ReviewRecord} from '../../src/shared/notebook-codec';
import {activities,questions,activityIds,questionIds} from './lesson';
import {archivedActivities,archivedQuestions} from './lessonArchive';
import type {Exercise} from './lesson';
import {metadata} from './topic';
import {angular,coordLabel,joints,pose,validate} from './model';
import type {JointCase,Pose} from './model';
import {evidenceFromJointQuery,jointModel,validateJointSnapshot} from './run';
export type JointEvidence=ReturnType<typeof evidenceFromJointQuery>;
const base=['schemaVersion','topicId','modelVersion','contentVersion','appCommit'];
type Field=Readonly<{label:string;options?:readonly string[];value:string|number;tolerance?:number}>;
type Marked=Readonly<{prompt:string;fields:readonly Field[]}>;
type Guided=Readonly<{title:string;task:string;options:readonly string[];explanation:string}>;
// Each content version a record may name, with the model version it was published with and the text the learner saw. A record is read and checked
// against its own version. Content 0.1.0 stays readable without credit. Content 0.2.0 keeps full details and credit: its eight questions have the same
// answers as today (tests/evidence.test.ts compares the two keys), only the wording changed.
type Release=Readonly<{model:string;questions:readonly Marked[];activities:readonly Guided[]}>;
const previousContent='0.1.0';
const releases:Readonly<Record<string,Release>>={
  '0.1.0':{model:'0.1.0',questions:archivedQuestions,activities:archivedActivities},
  '0.2.0':{model:'0.1.0',questions:archivedQuestions,activities:archivedActivities},
  [metadata.contentVersion]:{model:metadata.modelApiVersion,questions,activities}
};
function releaseOf(content:unknown,model:unknown):Release{
  const found=typeof content==='string'&&Object.hasOwn(releases,content)?releases[content]:undefined;
  if(!found||found.model!==model)throw Error('Unsupported topic, model, content or application version.');
  return found;
}
const commit=/^[a-f0-9]{40}$/;
const sections=['intro','concepts','experiment','solve','assessment','summary'];
const same=(a:unknown,b:unknown)=>canonicalJson(a)===canonicalJson(b);
const requireThat=(ok:unknown,message:string)=>{if(!ok)throw Error(message);};
const fieldCorrect=(f:Field,value:string|undefined):boolean=>typeof value==='string'&&value.trim()!==''&&(typeof f.value==='number'?
  Number.isFinite(Number(value))&&Math.abs(Number(value)-f.value)<=(f.tolerance??0):value===f.value);
export function checkAnswer(exercise:Pick<Marked,'fields'>,values:readonly string[]):boolean{
  return values.length===exercise.fields.length&&exercise.fields.every((f,i)=>fieldCorrect(f,values[i]));
}
/** What went wrong in each wrong field: the named slip behind the answer, or the hint when a typed number matches no known slip. Right fields say nothing. */
export function feedbackFor(exercise:Exercise,values:readonly string[]):string[]{
  return exercise.fields.flatMap((f,i)=>{
    const value=values[i];
    if(fieldCorrect(f,value))return [];
    const slip=f.slips.find(s=>fieldCorrect({...f,value:s.answer},value));
    return [(exercise.fields.length>1?f.label+': ':'')+(slip?.says??'This number does not fit. '+exercise.hint)];
  });
}
export function matchesQuestion(index:number,joint:string,p:Pose):boolean{
  return index===6?joint==='H'&&Math.abs((p.effective.gRad??0)*180/Math.PI-240)<=.1:
    index===7&&joint==='C'&&Math.abs((p.effective.sM??0)+.018)<=.0001&&Math.abs((p.effective.gRad??0)*180/Math.PI+45)<=.1;
}
// Compare analytic outputs using the retained M01 oracle tolerance. Identity, domains,
// coordinate values, discrete results and schema are exact; cross-engine trig may differ by ulps.
function nearArray(expected:unknown,actual:unknown):boolean{
  if(Array.isArray(expected))return Array.isArray(actual)&&expected.length===actual.length&&expected.every((v,i)=>nearArray(v,actual[i]));
  return typeof expected==='number'&&typeof actual==='number'&&Number.isFinite(actual)&&Math.abs(actual-expected)<=1e-12+1e-8*Math.abs(expected);
}
function samePose(expected:Pose,actual:unknown):boolean{
  return exact(actual,['pM','R','anchorsM','f','c','effective'])&&
    expected.f===actual.f&&expected.c===actual.c&&same(expected.effective,actual.effective)&&
    nearArray(expected.pM,actual.pM)&&nearArray(expected.R,actual.R)&&nearArray(expected.anchorsM,actual.anchorsM);
}
// The comparison task requires motion, not simply visiting the home poses.
export function matchesComparison(joint:string,p:Pose):boolean{
  const rotation=Math.abs((p.effective.gRad??0)*180/Math.PI-45)<=.1;
  const travel=Math.abs((p.effective.sM??0)-.01)<=.0001;
  return joint==='R'?rotation:joint==='P'?travel:joint==='C'&&rotation&&travel;
}
export function checkModelAnswer(index:number,values:readonly string[],p?:Pose,asked:readonly Marked[]=questions):boolean{
  const exercise=asked[index];
  if(!exercise)return false;
  if(index<6)return checkAnswer(exercise,values);
  if(!p)return false;
  // The run owns numerical truth; authored tolerances and the qualitative answer remain in lesson.ts.
  const expected=index===6?[p.pM[2]*1000,p.f,p.c]:[p.f,p.c,'No'];
  return checkAnswer({fields:exercise.fields.map((f,i)=>({...f,value:expected[i]!}))},values);
}
export async function revalidateJointEvidence(raw:unknown):Promise<JointEvidence>{
  if(!exact(raw,['schemaVersion','topicId','modelVersion','contentVersion','run','cursorSI','query','assumptionsId'])||
    raw.schemaVersion!==1||raw.topicId!==metadata.id||typeof raw.contentVersion!=='string'||raw.assumptionsId!=='ideal-rigid-bilateral-joints-v1'||
    typeof raw.cursorSI!=='number'||!Number.isFinite(raw.cursorSI)||!exact(raw.run,['runId','input','result']))
    throw Error('Unsupported scientific evidence.');
  releaseOf(raw.contentVersion,raw.modelVersion);
  const input=validateJointSnapshot(raw.run.input);
  if(input.modelVersion!==raw.modelVersion)throw Error('Unsupported scientific evidence.');
  const run=await createRun(input,validateJointSnapshot,jointModel.solve);
  const query=jointModel.query(run,raw.cursorSI);
  if(run.result.status!=='valid'||query.status!=='valid'||!same(run,raw.run)||!exact(raw.query,['status','data','diagnostics'])||raw.query.status!=='valid'||!same(query.diagnostics,raw.query.diagnostics)||!samePose(query.data,raw.query.data))
    throw Error('Saved scientific results do not match the re-solved joint pose.');
  return evidenceFromJointQuery(run,raw.cursorSI,query,raw.contentVersion);
}
function responses(exercise:Marked,raw:unknown):string[]{
  if(!Array.isArray(raw)||raw.length!==exercise.fields.length||raw.some((v,i)=>typeof v!=='string'||v.length>200||!v.trim()||
    (exercise.fields[i]?.options?!exercise.fields[i]!.options!.includes(v):!Number.isFinite(Number(v)))))
    throw Error('Invalid saved assessment response.');
  return raw as string[];
}
function activityIndex(value:unknown,asked:readonly Guided[]):number{
  const i=asked.findIndex(a=>a.title===value);
  if(i<0)throw Error('Unknown saved activity.');
  return i;
}
function questionIndex(value:unknown):number{
  if(typeof value!=='number'||!Number.isInteger(value)||value<1||value>questions.length)throw Error('Unknown saved question.');
  return value-1;
}
function legacyPose(data:Record<string,unknown>):void{
  if(!Object.hasOwn(data,'settings')&&!Object.hasOwn(data,'result'))return;
  if(!Object.hasOwn(data,'settings')||!Object.hasOwn(data,'result'))throw Error('Incomplete historical pose.');
  const s=immutableJson(data.settings) as JointCase;validate(s);
  requireThat(samePose(pose(s),data.result),'Historical pose does not match the supported model.');
}
function validCommon(d:Record<string,unknown>):Release{
  requireThat(d.topicId===metadata.id&&typeof d.appCommit==='string'&&commit.test(d.appCommit),'Unsupported topic, model, content or application version.');
  return releaseOf(d.contentVersion,d.modelVersion);
}
function present(summary:string,objective:string,rows:[string,string][],captures:JointEvidence[],correctQuestion?:number):NotebookPresentation{
  const diagrams=captures.map(c=>({label:joints[c.run.input.parametersSI.joint].name,
    origin:c.query.data.pM,anchors:c.query.data.anchorsM}));
  const table:(string|number)[][]=[['Joint','Quantity','Unit','Value','Validity']];
  for(const c of captures){
    const s=c.run.input.parametersSI,p=c.query.data,name=joints[s.joint].name;
    rows.push(['Joint',name],['Model version',c.modelVersion],['Run identity',c.run.runId],...(s.drive===null?[]:[['Motion coordinate',coordLabel[s.drive]],['Cursor ('+(angular(s.drive)?'rad':'m')+')',String(c.cursorSI)]] satisfies [string,string][]),
      ['Position (m)',p.pM.join(', ')],['Orientation matrix (dimensionless)',p.R.map(r=>r.join(', ')).join('; ')],
      ['Freedoms / restraints',p.f+' / '+p.c],['Assumptions','Ideal rigid bilateral joint; no forces, friction or collision calculation.']);
    for(const [key,value] of Object.entries(p.effective)){
      if(typeof value!=='number')throw Error('Missing effective coordinate.');
      const unit=key.endsWith('Rad')?'rad':'m';
      table.push([name,key,unit,value,'valid']);rows.push([key+' ('+unit+')',String(value)]);
    }
    if(s.drive!==null)table.push([name,'cursor',angular(s.drive)?'rad':'m',c.cursorSI,'valid']);
    p.pM.forEach((v,i)=>table.push([name,'position_'+['x','y','z'][i],'m',v,'valid']));
    p.R.forEach((row,i)=>row.forEach((v,k)=>table.push([name,'R'+(i+1)+(k+1),'1',v,'valid'])));
    table.push([name,'freedoms','1',p.f,'valid'],[name,'restraints','1',p.c,'valid']);
  }
  return {historical:false,summary,objective,rows,...(captures.length?{diagrams,csvText:csv(table)}:{}),
    ...(correctQuestion===undefined?{}:{correctQuestion})};
}
// Old preview records keep original bytes and IDs. Verify known historical input domains; never grant credit.
async function historical(record:ReviewRecord,d:Record<string,unknown>):Promise<NotebookPresentation>{
  const v=d.schemaVersion;
  if(v!==undefined&&v!==1)throw Error('Unsupported historical record version.');
  const common=v===1?base:['modelVersion','contentVersion'],{questions:asked,activities:tasks}=releases[previousContent]!;
  if(v===1)validCommon(d);
  if(record.kind==='note'){
    requireThat(v===undefined&&exact(d,['section','contentVersion'])&&d.contentVersion===previousContent&&
      typeof d.section==='string'&&sections.includes(d.section),'Unsupported historical note.');
  }else{
    requireThat(d.modelVersion===releases[previousContent]!.model&&d.contentVersion===previousContent,'Unsupported historical model/content.');
    if(record.kind==='attempt'){
      const i=questionIndex(d.question);responses(asked[i]!,d.response);
      requireThat(typeof d.correct==='boolean','Invalid historical attempt.');
      const extra=i>=6?(v===1?['scientific']:['settings','result']):[];
      requireThat(exact(d,[...common,'question','correct','response',...extra]),'Unsupported historical attempt shape.');
      if(i>=6){if(v===1)await revalidateJointEvidence(d.scientific);else legacyPose(d);}
    }else{
      const i=activityIndex(d.activity,tasks);
      requireThat(typeof d.prediction==='string'&&tasks[i]!.options.includes(d.prediction),'Invalid historical prediction.');
      const extra=i===1||i===3?(v===1?['scientific']:['settings','result']):[];
      requireThat(exact(d,[...common,'activity','prediction',...extra,...(i===1?['comparedJoints']:[])]),'Unsupported historical observation shape.');
      if(i===1){requireThat(Array.isArray(d.comparedJoints)&&d.comparedJoints.length<=6&&d.comparedJoints.every(j=>typeof j==='string'&&Object.hasOwn(joints,j)),'Invalid historical joint list.');}
      if(extra.length){if(v===1)await revalidateJointEvidence(d.scientific);else legacyPose(d);}
    }
  }
  return {historical:true,summary:'Earlier preview record — retained without assessment credit.',rows:[]};
}
export async function inspectNotebookRecord(record:ReviewRecord):Promise<NotebookPresentation>{
  if(record.topic!==metadata.title||!plain(record.data))throw Error('Unknown topic record.');
  const d=record.data;
  if(d.schemaVersion!==2&&d.schemaVersion!==3)return historical(record,d);
  const {questions:asked,activities:tasks}=validCommon(d);
  // Schema 3 began with content 0.2.0; `current` means that schema, whatever later content version it names.
  const current=d.schemaVersion===3;
  requireThat(current===(d.contentVersion!==previousContent),'Unsupported record/content pairing.');
  const historicalResult:NotebookPresentation={historical:true,summary:'Earlier preview record — retained without assessment credit.',rows:[]};
  if(record.kind==='note'){
    requireThat(exact(d,[...base,'section'])&&typeof d.section==='string'&&sections.includes(d.section),'Invalid saved note.');
    return current?{historical:false,summary:'Personal note',rows:[['Section',String(d.section)]]}:historicalResult;
  }
  if(record.kind==='attempt'){
    const i=questionIndex(d.question),exercise=asked[i]!;
    requireThat(exact(d,[...base,'question','correct','response',...(current?['problemId']:[]),...(i>=6?['scientific']:[])]),'Invalid assessment record shape.');
    requireThat(!current||d.problemId===questionIds[i],'Unknown assessment identifier.');
    const values=responses(exercise,d.response),captures:JointEvidence[]=[];
    if(i>=6){const c=await revalidateJointEvidence(d.scientific);
      requireThat((!current||c.contentVersion===d.contentVersion)&&matchesQuestion(i,c.run.input.parametersSI.joint,c.query.data),'Saved pose does not meet the assessment case.');
      captures.push(c);}
    const correct=current?checkModelAnswer(i,values,captures[0]?.query.data,asked):checkAnswer(exercise,values);
    requireThat(d.correct===correct&&record.note==='Question '+(i+1)+': '+(correct?'Correct':'Try again'),'Saved assessment score does not match regrading.');
    if(!current)return historicalResult;
    return present(correct?'Correct response':'Response needs another try',metadata.objectives[Math.floor(i/2)]!.title,
      [['Question',exercise.prompt],...exercise.fields.map((f,k):[string,string]=>[f.label,values[k]!])],captures,correct?i+1:undefined);
  }
  const i=activityIndex(d.activity,tasks),activity=tasks[i]!;
  requireThat(exact(d,[...base,'activity','prediction',...(current?['activityId']:[]),...(i===1?['comparisons']:i===3?['scientific']:[])]),'Invalid observation record shape.');
  requireThat(typeof d.prediction==='string'&&activity.options.includes(d.prediction),'Invalid saved prediction.');
  requireThat(!current||d.activityId===activityIds[i],'Unknown activity identifier.');
  const captures:JointEvidence[]=[];
  if(i===1){
    if(!Array.isArray(d.comparisons)||d.comparisons.length!==3)throw Error('Three comparison poses are required.');
    for(const raw of d.comparisons)captures.push(await revalidateJointEvidence(raw));
    requireThat(same(captures.map(c=>c.run.input.parametersSI.joint).sort(),['C','P','R']),'Comparison must contain one pose for each required joint.');
    requireThat(!current||captures.every(c=>c.contentVersion===d.contentVersion&&matchesComparison(c.run.input.parametersSI.joint,c.query.data)),'Capture the specified motion for each joint.');
  }else if(i===3){
    const c=await revalidateJointEvidence(d.scientific);
    requireThat((!current||c.contentVersion===d.contentVersion)&&c.run.input.parametersSI.joint==='H'&&Math.abs((c.query.data.effective.gRad??0)*180/Math.PI-135)<=.1,'Saved screw pose does not meet the observation case.');
    captures.push(c);
  }
  if(!current)return historicalResult;
  return present(activity.title,metadata.objectives[[0,1,2,3][i]!]!.title,
    [['Task',activity.task],['Prediction',String(d.prediction)],['Observation',record.note],['Conclusion',activity.explanation]],captures);
}
