// Reproducible connector-isolate supplement, NOT a TypeScript compiler.
// Execute only on the source blobs identified in the evidence. Remove known
// type-only constructs, preserve runtime source, and use test-only host shims.
// Native Vitest imports the actual TS modules without this transformation.
function loadIsolated(src,host){
 const trimImports=s=>s.replace(/^import .*$/gm,'');
 const cut=(s,start,end)=>{const a=s.indexOf(start),b=s.indexOf(end,a);if(a<0||b<0)throw Error('Missing type-only range '+start);return s.slice(0,a)+s.slice(b);};
 const basic=s=>s.replace(/\bexport\s+(?=(?:async\s+)?function\b|const\b|class\b)/g,'')
  .replace(/\bprivate\s+/g,'')
  .replace(/\bas const\b/g,'')
  .replace(/\bas (?:FourBarParameters\['lengthsSI'\]|\[(?:number|bigint)(?:,(?:number|bigint))+\]|Record<string,string>|T|Attempt|Observation)\b/g,'')
  .replace(/\bas (?:Record<string,string>|FourBarParameters\['lengthsSI'\]|\[(?:number|bigint)(?:,\s*(?:number|bigint))+\])/g,'')
  .replace(/(?<=[\w\]\)])!(?!=)/g,'')
  .replace(/\bArray<string>\(/g,'Array(')
  .replace(/\bnew Set<(?:object|number|\(\)=>void)>\(/g,'new Set(')
  .replace(/:\s*(?:\[(?:number|bigint|string)(?:,\s*(?:number|bigint|string))+\](?:\[\])*)\s*(?=[,)=;{])/g,'')
  .replace(/\??:\s*(?:readonly\s+)?(?:number|string|bigint|unknown|boolean|void|T|Failure|LengthRoles|RegularInterval|FourBarDomain|FourBarEvent|FourBarParameters|Classification|FourBarRunData|FourBarQuery|FourBarRun|Point|CaseCoordinate|Case|Capture|SessionState|Sample|Answers|Observation|Attempt|Variant|Field|ReviewRecord|NotebookPresentation|AbortController)(?:\[\])*(?:\s*\|\s*(?:null|undefined|boolean|number|string|1|-1|Case|Sample))*\s*(?=[,)=;{])/g,'')
  .replace(/:\s*1\|-1(?=[,)=;{])/g,'')
  .replace(/:\s*'(?:inside)'\|'outside'\|'unresolved'(?=\s*\{)/g,'')
  .replace(/:\s*(?:Outcome<FourBarQuery>|Outcome<T>|Promise<boolean>|Promise<FourBarRun>|Promise<Observation>|Promise<NotebookPresentation>)(?=\s*\{)/g,'')
  .replace(/:\s*Outcome<FourBarQuery>\|null(?=[,)])/g,'')
  .replace(/:\s*(?:Snapshot<FourBarParameters>|Snapshot<P>)(?=[,)=;{])/g,'');
 function instantiate(s,env,names){
   const keys=Object.keys(env);
   try{return Function(...keys,s+'\nreturn {'+names.join(',')+'};')(...keys.map(k=>env[k]));}catch(e){throw Error('Transform '+names[0]+': '+e.message+'\n'+s.split('\n').filter(x=>/\)\s*:\s*|\bconst \w+\s*:|\bfunction \w+<|\bas \w+<|\bprivate\b/.test(x)).join('\n'));}
 }
 let shared=src.scientific.slice(src.scientific.indexOf('// Do not reconstruct'));
 shared=shared.replace(/function immutableJson<T>\(value:T\):T/g,'function immutableJson(value)')
   .replace(/async function createRun<P,O>\([\s\S]*?\):Promise<Run<P,O>>\{/,'async function createRun(raw, validateSnapshot, solve){')
   .replace(/const parts:string\[\]/g,'const parts')
   .replace(/function visit\(v:unknown\):string/g,'function visit(v)')
   .replace(/function freeze\(v:unknown\):void/g,'function freeze(v)')
   .replace(/async function snapshotIdentity\(input:unknown\):Promise<string>/,'async function snapshotIdentity(input)');
 const scientific=instantiate(basic(shared),{globalThis:{crypto:host.crypto},TextEncoder:host.TextEncoder},['canonicalJson','immutableJson','snapshotIdentity','createRun']);
 let d=cut(src.domain,'export type LengthRoles','export function distances');
 const domain=instantiate(basic(d),{},['TAU','nearEvent','physicalSide','distanceAllowed','buildDomain','contains','distances']);
 let m=cut(trimImports(src.model),'export type FourBarParameters','const diagnostic');
 m=m.replace(/function fail<T>/,'function fail').replace(/const exact=\(v:unknown,keys:readonly string\[\]\):v is Record<string,unknown>=>/,'const exact=(v,keys)=>')
  .replace(/export function latticeMargins\(raw:unknown\):\{closureMarginSI:number;grashofMarginSI:number\|null\}/,'export function latticeMargins(raw)')
  .replace(/export const fourBarModel:Extract<Model<FourBarParameters,FourBarRunData,FourBarQuery>,\{kind:'swept'\}>=/,'export const fourBarModel=')
  .replace(/function pose\(p:FourBarParameters,r:LengthRoles,domain:FourBarDomain,theta:number,event\?:FourBarEvent\)/,'function pose(p,r,domain,theta,event)')
  .replace(/new WeakSet<object>\(/g,'new WeakSet(');
 const model=instantiate(basic(m),{...scientific,...domain},['modelId','modelVersion','fourBarModel','fourBarSnapshot','createFourBarRun','verifyFourBarRun','latticeMargins']);
 let a=src.admission.slice(src.admission.indexOf('export class LatestRunAdmission'));
 a=a.replace(/class LatestRunAdmission<P,O>/,'class LatestRunAdmission')
  .replace(/async request\(snapshot:Snapshot<P>,build:RunBuilder<P,O>\):Promise<Admission<P,O>>/,'async request(snapshot,build)');
 const admission=instantiate(basic(a),{...scientific,AbortController:host.AbortController},['LatestRunAdmission']);
 let ses=cut(trimImports(src.session),'export type Capture','const initial');
 ses=ses.replace(/const good=\(q:Outcome<FourBarQuery>\|null\):q is Extract<Outcome<FourBarQuery>,\{status:'valid'\|'event-limited'\}>=>/,'const good=(q)=>')
  .replace(/new LatestRunAdmission<FourBarParameters,FourBarRunData>\(/,'new LatestRunAdmission(')
  .replace(/subscribe=\(fn:\(\)=>void\)/,'subscribe=(fn)')
  .replace(/set\(patch:Partial<SessionState>\)/,'set(patch)')
  .replace(/async apply\(c:Case,opts:\{entry\?:boolean;recover\?:boolean;remember\?:boolean;resetCase\?:Case\}=\{\}\):Promise<boolean>/,'async apply(c,opts={})')
  .replace(/eventDirection\(\):1\|-1\|null/,'eventDirection()')
  .replace(/capture\(\):Capture/,'capture()');
 const session=instantiate(basic(ses),{...scientific,...domain,...model,...admission,crypto:host.crypto},['degree','good','coordinate','FourBarSession']);
 let sp=trimImports(src.sampling).replace(/^export type Sample=.*$/m,'').replace(/step:1\|\.5\|\.25=1/,'step=1').replace(/rows:readonly Sample\[\]/g,'rows').replace(/:Sample\[\]\[\]/g,'').replace(/:Sample\[\]/g,'');
 const sampling=instantiate(basic(sp),{...model,...domain,...session},['sampleRun','regularSegments']);
 const json=(start,end)=>{const a=src.lesson.indexOf(start),b=src.lesson.indexOf(end,a);if(a<0||b<0)throw Error('Lesson declaration unavailable');return JSON.parse(src.lesson.slice(a+start.length,b).trim().replace(/;$/,''));};
 const lesson={blocks:json('export const blocks:readonly Block[]=','export type CaseCoordinate'),cases:json('export const cases:Readonly<Record<string,Case>>=','export const problems'),problems:json('export const problems:Readonly<Record<string,{cases?:string[];activity?:string;primary?:string[];alternate?:string[]}>>=','export const activities'),activities:json('export const activities:Readonly<Record<string,readonly string[]>>=','export const figureUrls'),contentVersion:'0.9.0-draft'};
 let as=cut(trimImports(src.assessment),'export type Variant','export const objectiveFor');
 as=as.replace(/const field=\(id:string,label:string,options\?:string\[\]\):Field=>/,'const field=(id,label,options)=>')
   .replace(/function isRegular\(o:Observation\):o is Observation&\{query:Extract<Outcome<FourBarQuery>,\{status:'valid'\|'event-limited'\}>\}/,'function isRegular(o)')
   .replace(/function checkAttempt\(raw:Attempt\):Promise<\{reasoning:boolean;observations:boolean;correct:boolean;credit:'formative-only'\}>/,'function checkAttempt(raw)')
   .replace(/:Promise<Observation>/g,'').replace(/:Field\[\]/g,'');
 const assessment=instantiate(basic(as),{...scientific,...model,...lesson,...session},['objectiveFor','fieldsFor','checkReasoning','checkAttempt','checkObservations','revalidateObservation','checkGuidedObservation']);
 const codecSource=src.codec.split('\n').filter(x=>x.startsWith('export const plain=')||x.startsWith('export const exact=')).join('\n')+'\n'+src.codec.slice(src.codec.indexOf('export function csv('),src.codec.indexOf(src.codec.includes('export interface SpatialEvidenceDiagram')?'export interface SpatialEvidenceDiagram':'export interface EvidenceDiagram'));
 const codec=instantiate(basic(codecSource.replace(/const plain=\(v:unknown\):v is Record<string,unknown>=>/,'const plain=(v)=>').replace(/const exact=\(v:unknown,keys:readonly string\[\]\):v is Record<string,unknown>=>/,'const exact=(v,keys)=>').replace(/function csv\(rows:readonly \(readonly \(string\|number\)\[\]\)\[\]\):string/,'function csv(rows)')),{},['plain','exact','csv']);
 let ev=trimImports(src.evidence).replace(/:Readonly<Record<string,readonly string\[\]>>/g,'').replace(/:\(string\|number\)\[\]\[\]/g,'').replace(/build:\{commit:string;release:string\}/,'build').replace(/activityId:string\|null=null/g,'activityId=null').replace(/caseId:string\|null=null/g,'caseId=null');
 const evidence=instantiate(basic(ev),{...scientific,...model,...lesson,...session,...sampling,...assessment,...codec},['observationRecord','attemptRecord','inspectNotebookRecord','verifiedExport','runCsv']);
 return {...scientific,...domain,...model,...admission,...session,...sampling,...lesson,...assessment,...evidence};
}

// Test-only SHA-256 and UTF-8 shims. They are never imported by application code.
function digest(bytes){
 const a=Array.from(bytes),len=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let j=7;j>=0;j--)a.push(Math.floor(len/256**j)%256);
 const primes=[];for(let n=2;primes.length<64;n++)if(primes.every(p=>n%p))primes.push(n);
 const h=primes.slice(0,8).map(p=>Math.floor((Math.sqrt(p)%1)*2**32)|0),k=primes.map(p=>Math.floor((Math.cbrt(p)%1)*2**32)|0),r=(v,n)=>(v>>>n)|(v<<(32-n));
 for(let off=0;off<a.length;off+=64){const w=[];for(let j=0;j<16;j++){const i=off+j*4;w[j]=(a[i]<<24)|(a[i+1]<<16)|(a[i+2]<<8)|a[i+3]}for(let j=16;j<64;j++){const x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0}
 let [A,B,C,D,E,F,G,H]=h;for(let j=0;j<64;j++){const t1=(H+(r(E,6)^r(E,11)^r(E,25))+((E&F)^(~E&G))+k[j]+w[j])|0,t2=((r(A,2)^r(A,13)^r(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,H]=[(t1+t2)|0,A,B,C,(D+t1)|0,E,F,G]}[A,B,C,D,E,F,G,H].forEach((v,j)=>h[j]=(h[j]+v)|0)}
 return Uint8Array.from(h.flatMap(v=>[v>>>24,(v>>>16)&255,(v>>>8)&255,v&255]));
}
class Encoder{encode(s){const a=[];for(const x of s){let n=x.codePointAt(0);if(n>=0xd800&&n<=0xdfff)n=0xfffd;if(n<128)a.push(n);else if(n<2048)a.push(192|(n>>6),128|(n&63));else if(n<65536)a.push(224|(n>>12),128|((n>>6)&63),128|(n&63));else a.push(240|(n>>18),128|((n>>12)&63),128|((n>>6)&63),128|(n&63));}return Uint8Array.from(a)}}
class Abort{constructor(){this.signal={aborted:false}}abort(){this.signal.aborted=true}}
function isolatedHost(){
 const hex=x=>Array.from(x,n=>n.toString(16).padStart(2,'0')).join('');
 if(hex(digest(new Encoder().encode('abc')))!=='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')throw Error('SHA shim self-check failed');
 let seq=1000;
 return {TextEncoder:Encoder,AbortController:Abort,crypto:{subtle:{digest:async(name,bytes)=>{if(name!=='SHA-256')throw Error('unexpected digest');return digest(bytes).buffer}},randomUUID:()=> '00000000-0000-4000-8000-'+String(++seq).padStart(12,'0')}};
}
module.exports={loadIsolated,isolatedHost};

