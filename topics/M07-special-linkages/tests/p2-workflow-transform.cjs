// Supplemental connector-only type erasure; native tests import real TS.
function loadWorkflows(src,env,host){
 const instantiate=(s,e,keys)=>Function(...Object.keys(e),s+'\nreturn {'+keys.join(',')+'};')(...Object.values(e));
 const basic=s=>s.replace(/^import .*$/gm,'').replace(/^export type .*$/gm,'').replace(/\bexport\s+(?=(?:async\s+)?function\b|const\b|class\b)/g,'').replace(/\bprivate\s+(?:readonly\s+)?/g,'').replace(/(?<=[\w\]\)])!(?!=)/g,'').replace(/\bas const\b/g,'').replace(/\bas string\[\]/g,'').replace(/\bas unknown as ReviewRecord/g,'').replace(/\bas T\b/g,'');
 const type=s=>s.replace(/:\s*(?:readonly\s+)?(?:number|string|boolean|unknown|void|Case|Capture|Mode|Parameters|Pose|SpecialRun|SessionState|Problem|Target|Check|ReviewRecord|NotebookPresentation|AbortController)(?:\[\])*(?:\|(?:null|undefined))?(?=\s*[,)=;{])/g,'').replace(/:\s*1\|-1(?=[,)=;{])/g,'').replace(/:\s*\.25\|\.5\|1\|2(?=[,)=;{])/g,'');
 let a=basic(src.admission.slice(src.admission.indexOf('export class LatestRunAdmission'))).replace(/class LatestRunAdmission<P,O>/,'class LatestRunAdmission').replace(/async request\(snapshot:Snapshot<P>,build:RunBuilder<P,O>\):Promise<Admission<P,O>>/,'async request(snapshot,build)').replace(/:\s*AbortController\|null/g,'').replace(/cancel\(\):void/,'cancel()');
 const admission=instantiate(a,{...env,AbortController:host.AbortController},['LatestRunAdmission']);
 let s=basic(src.session).replace(/:Record<Mode,Case>/g,'').replace(/:RunBuilder<Parameters,Domain>/g,'').replace(/new LatestRunAdmission<Parameters,Domain>/g,'new LatestRunAdmission').replace(/new Set<\(\)=>void>/g,'new Set').replace(/:\s*Outcome<unknown>\|null/g,'').replace(/:\s*Snapshot<Parameters>/g,'').replace(/:\s*Partial<SessionState>/g,'').replace(/:\s*\{q:number;message:string\}/g,'').replace(/subscribe=\(f:\(\)=>void\)/,'subscribe=(f)').replace(/constructor\(initial:Case=defaults.P,builder=buildRun\)\{/,'constructor(initial=defaults.P,builder=buildRun){this.builder=builder;');
 const session=instantiate(type(s),{...env,...admission},['defaults','SpecialSession','sameCase','admitted','buildRun']);
 let l=basic(src.learning).replace(/kind:Check\['kind'\]/g,'kind').replace(/:readonly string\[\]/g,'').replace(/:Case\|undefined/g,'');
 const learning=instantiate(type(l),{...env,...session},['grade','targetMatches','CONTENT_VERSION']);
 const parse=(a,b)=>{const i=src.lesson.indexOf(a),j=b?src.lesson.indexOf(b,i):src.lesson.length;return JSON.parse(src.lesson.slice(i+a.length,j).trim().replace(/;$/,''));};
 const lesson={content:parse('export const content:ContentBlock[]=','export const problems:Problem[]='),problems:parse('export const problems:Problem[]=','export const activities:Activity[]='),activities:parse('export const activities:Activity[]=')};
 let c=basic(src.codec.slice(src.codec.indexOf('export const NOTEBOOK_CAP'),src.codec.indexOf(src.codec.includes('export interface SpatialEvidenceDiagram')?'export interface SpatialEvidenceDiagram':'export interface EvidenceDiagram')))
  .replace(/\(v:unknown\):v is Record<string,unknown>/g,'(v)').replace(/\(v:unknown,keys:readonly string\[\]\):v is Record<string,unknown>/g,'(v,keys)')
  .replace(/:\s*readonly ReviewRecord\[\]/g,'').replace(/:\s*\{records:ReviewRecord\[\];added:number\}/g,'').replace(/:\s*readonly \(readonly \(string\|number\)\[\]\)\[\]/g,'')
  .replace(/new Set<string>/g,'new Set').replace(/new Map<string,ReviewRecord>/g,'new Map');
 const codec=instantiate(type(c),{...env,TextEncoder:host.TextEncoder},['plain','exact','validateRecord','backupParts','parseBackup','csv']);
 let e=basic(src.evidence).replace(/^type ComparisonKind=.*$/m,'').replace(/investigationId\?:string/g,'investigationId').replace(/:ComparisonKind/g,'').replace(/:\s*Promise<(?:Capture|NotebookPresentation)>/g,'').replace(/:\s*\[string,string\]\[\]/g,'').replace(/:\s*\[string,string\](?==>)/g,'').replace(/:\s*\(string\|number\)\[\]\[\]/g,'').replace(/:\s*typeof verified/g,'').replace(/:\s*\{record:ReviewRecord;capture:Capture;index:number;prediction:string;investigationId:string\}\[\]/g,'').replace(/:\s*readonly ReviewRecord\[\]/g,'');
 const evidence=instantiate(type(e),{...env,...session,...learning,...lesson,...codec},['observationData','attemptData','revalidateCapture','restoreActivity','inspectNotebookRecord','runCSV','comparisonData']);
 return {...session,...learning,...lesson,...codec,...evidence};
}
module.exports=loadWorkflows;
