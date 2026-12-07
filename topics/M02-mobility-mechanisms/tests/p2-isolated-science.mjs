// P2 isolated source replay. No TypeScript compiler, Vitest, browser, Web Crypto or storage qualification.
// Run from repository root: node topics/M02-mobility-mechanisms/tests/p2-isolated-science.mjs
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sourceBlobs={
  "src/shared/scientific-run.ts": "3c860786b9eb09d4a14ef58506115b615a274326",
  "topics/M02-mobility-mechanisms/model.ts": "c7b3566da0b3f6ff4fb9ddf07041ac87745e7d59",
  "topics/M02-mobility-mechanisms/catalogue.ts": "e87fad74950f4519ab60d38de2650a405d629412",
  "topics/M02-mobility-mechanisms/answers.ts": "3ff0e4fc67ec1f3332059c873e5b3db4409f08d3",
  "topics/M02-mobility-mechanisms/lesson.ts": "0b82162f739f2798d2fa04d7727630ce95677d62",
  "topics/M02-mobility-mechanisms/draft/fixtures.json": "90d69357e49ffefaa8a214c6a988597093049acb",
  "topics/M02-mobility-mechanisms/tests/p2-oracle.ts": "d924af2359f369b4869c33945b9fa53d25096497",
  "topics/M02-mobility-mechanisms/presentation.ts": "2cb2826acb064b392699cdda54a3485c721c72a2",
  "topics/M02-mobility-mechanisms/artwork.ts": "c0e38b011237627fd0146661ddb891f6c293b408",
  "topics/M02-mobility-mechanisms/label-anchors-a.ts": "3e42ab84ea096fa2217c321cb950384dd16c435b",
  "topics/M02-mobility-mechanisms/label-anchors-b.ts": "2d42cd93d7674507987cd1ee371adff423634f07",
  "topics/M02-mobility-mechanisms/label-anchors-c.ts": "0bad758a802d8f947d34271ac86e47afe9d751e5"
};
const paths=["src/shared/scientific-run.ts","topics/M02-mobility-mechanisms/model.ts","topics/M02-mobility-mechanisms/catalogue.ts","topics/M02-mobility-mechanisms/answers.ts","topics/M02-mobility-mechanisms/lesson.ts","topics/M02-mobility-mechanisms/draft/fixtures.json","topics/M02-mobility-mechanisms/tests/p2-oracle.ts","topics/M02-mobility-mechanisms/presentation.ts","topics/M02-mobility-mechanisms/artwork.ts","topics/M02-mobility-mechanisms/label-anchors-a.ts","topics/M02-mobility-mechanisms/label-anchors-b.ts","topics/M02-mobility-mechanisms/label-anchors-c.ts"];
const files=paths.map(path=>{const b=readFileSync(path);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==sourceBlobs[path])throw Error('Pinned blob mismatch: '+path);return b.toString('utf8');});
function replay([shared,model,cat,answers,lesson,fixture,oracle,presentation,artwork,anchorsA,anchorsB,anchorsC]){
const parse=(s,start,end)=>{const i=s.indexOf(start);if(i<0)throw Error(start);return JSON.parse(s.slice(i+start.length,s.indexOf(end,i+start.length)))};
const cases=parse(cat,"export const cases=immutableJson(", " satisfies CaseDefinition[]);");
const probs=parse(lesson,"export const problems:readonly Problem[]=immutableJson("," satisfies Problem[]);");
const acts=parse(lesson,"export const activities:readonly Activity[]=immutableJson("," satisfies Activity[]);");
const reasonAnswers=parse(lesson,"export const reasonAnswers:Readonly<Record<string,string>>=immutableJson(",");");
const fixtures=JSON.parse(fixture);
function erase(s,rep){for(const [old,v] of rep){if(!s.includes(old))throw Error("missing "+old);s=s.split(old).join(v)}return s}
let sh=shared.slice(shared.indexOf("export function canonicalJson"),shared.indexOf("export async function snapshotIdentity"));
sh=erase(sh,[["export ",""],["(value:unknown):string","(value)"],["new Set<object>()","new Set()"],["(v:unknown):string","(v)"],["const parts:string[]","const parts"],["getOwnPropertyDescriptor(v,key)!","getOwnPropertyDescriptor(v,key)"],["immutableJson<T>(value:T):T","immutableJson(value)"],["const copy:unknown","const copy"],["(v:unknown):void","(v)"],["return copy as T","return copy"]]);
let m=model.slice(model.indexOf("const invalid:Diagnostic"),model.length);
m=erase(m,[["export ",""],["invalid:Diagnostic","invalid"],["(v:unknown,keys:readonly string[]):v is Record<string,unknown>","(v,keys)"],["(raw:unknown):Topology","(raw)"],["new Set<string>()","new Set()"],["v.joints as unknown[]","v.joints"],["v as unknown as Topology","v"],["(raw:unknown):Inventory","(raw)"],["adj:number[][]","adj"],["pairs:Pair[]","pairs"],["new Set<number>()","new Set()"],["components:number[][]","components"],["members:number[]","members"],["(raw:unknown):Parameters","(raw)"],["(raw:unknown):Snapshot<Parameters>","(raw)"],["(caseId:unknown=defaultCase):Snapshot<Parameters>","(caseId=defaultCase)"],["(data:Omit<MobilityResult,'fieldStatus'>,status:'valid'|'diagnostic-only'):MobilityResult","(data,status)"],["(input:Snapshot<Parameters>):Outcome<MobilityResult>","(input)"],["nominalClass:NominalClass=","nominalClass="],["mobilityModel:Extract<Model<Parameters,MobilityResult,never>,{kind:'static'}>","mobilityModel"],["pop()!","pop()"],["findCase(caseId)!","findCase(caseId)"]]).replace(/\]!(?![=])/g,"]");
let ans=answers.slice(answers.indexOf("export function parseInteger"));
ans=erase(ans,[["export ",""],["(raw:unknown):number|undefined","(raw)"],["(raw:unknown,expected:readonly string[])","(raw,expected)"],["(caseId:string,field:Field,data:Partial<MobilityResult>):string|number|string[]|undefined","(caseId,field,data)"],["field.key as keyof MobilityResult","field.key"],["(caseId:string,fields:readonly Field[],raw:unknown,data:Partial<MobilityResult>):boolean","(caseId,fields,raw,data)"],["v as Record<string,unknown>","v"],["(problem:Problem,raw:unknown):boolean","(problem,raw)"],["(caseId:string,jointId:string,anchor:unknown,edges:unknown):boolean","(caseId,jointId,anchor,edges)"],["(fields:readonly Field[],r:Response):boolean","(fields,r)"]]);
const runtime=Function("inputCases","reasonAnswers","problems",sh+"\nconst cases=immutableJson(inputCases),findCase=id=>cases.find(c=>c.id===id),defaultCase='M02-F01',modelId='planar-mobility-count',modelVersion='0.2.0-draft',schemaVersion=1,conventionId='planar-fixed-frame-v1';\n"+m+"\n"+ans+"\nreturn {mobilityModel,snapshot,inventory,checkProblem,checkFields,parseInteger,checkStar,canonicalJson};")(cases,reasonAnswers,probs);
const R=[],check=(category,id,ok,detail)=>R.push({category,id,pass:!!ok,...(!ok?{detail}: {})});const equal=(x,y)=>runtime.canonicalJson(x)===runtime.canonicalJson(y);
for(const f of fixtures.fixtures){const o=runtime.mobilityModel.solve(f.snapshot);check("scientific",f.id,o.status===f.expected.status&&equal(o.data,{...f.expected.data,fieldStatus:f.expected.fieldStatus})&&equal(o.diagnostics.map(x=>x.code),f.expected.diagnostics),o);const c=cases.find(x=>x.id===f.id);check("catalogue",f.id,c.n===f.catalogue.n&&c.ground===f.catalogue.ground&&equal(c.joints,f.catalogue.joints.map(({token,...x})=>x)),c);
 const groups=Array.from({length:c.n},(_,i)=>new Set([i]));let j1=0,j2=0;for(const j of c.joints){const hits=groups.filter(g=>j.members.some(x=>g.has(x)));const combined=new Set(hits.flatMap(g=>[...g]));for(const g of hits)groups.splice(groups.indexOf(g),1);groups.push(combined);if(j.type==="H")j2++;else j1+=j.members.length-1;}const inv=runtime.inventory({n:c.n,ground:0,joints:c.joints});const rel=runtime.inventory({n:c.n,ground:0,joints:[...c.joints].reverse().map(j=>({...j,members:j.members.map(i=>i===0?0:c.n-i).reverse()}))});check("invariance",f.id,equal(inv.components,groups.map(g=>[...g].sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]))&&equal([j1,j2,2*j1+j2,3*(c.n-1)],[inv.j1,inv.j2,inv.Cnom,inv.freeCoordinates])&&equal([rel.j1,rel.j2,rel.connected],[inv.j1,inv.j2,inv.connected]));}
for(const k of fixtures.problemKeys){const q=probs.find(x=>x.id===k.id);const input={};for(const f of q.fields){const v=k.expected[f.key];input[f.key]=f.kind==='reason'?reasonAnswers[v]??String(v):Array.isArray(v)?v.map(String):String(v)};const outcome=runtime.checkProblem(q,input);check("problem",k.id,outcome===k.scored,{input,outcome});if(k.scored){check("answer adversary",k.id+"/extra",!runtime.checkProblem(q,{...input,extra:'1'}));const field=q.fields[0];if(field)check("answer adversary",k.id+"/wrong",!runtime.checkProblem(q,{...input,[field.key]:"unrecognized"}));}}
for(const k of fixtures.activityCases){const ac=acts.find(x=>x.id===k.id),obs=ac.observations.find(x=>x.caseId===k.case),r=fixtures.activityReasons.find(x=>x.activity===k.id);const declared=r.perCase?.[k.case]??(k.id==="M02-A002"?[r.reason]:[]);const input={};for(const f of obs.fields){const v=k.expected[f.key];input[f.key]=f.kind==='reason'?(declared.includes(f.reason)?reasonAnswers[f.reason]:"undeclared"):Array.isArray(v)?v.map(String):String(v)};const o=runtime.mobilityModel.solve(runtime.snapshot(k.case));const valid=obs.diagnostic?o.status==='infeasible':runtime.checkFields(k.case,obs.fields,input,o.data);check("activity",k.id+"/"+k.case,valid,{input,declared});}
for(const bad of [null,[],{}, {...runtime.snapshot(),extra:1},{...runtime.snapshot(),modelVersion:'0.1.0-draft'},{...runtime.snapshot(),solverConfig:{x:1}},{...runtime.snapshot(),parametersSI:{caseId:'F01'}},{...runtime.snapshot(),parametersSI:{caseId:'M02-F01',n:4}},{...runtime.snapshot(),parametersSI:{caseId:NaN}},{...runtime.snapshot(),parametersSI:{caseId:undefined}},{...runtime.snapshot(),parametersSI:new Date()},{...runtime.snapshot(),parametersSI:new Array(1)}])check("invalid","snapshot-"+R.length,runtime.mobilityModel.solve(bad).status==='invalid-input');
for(const [s,w] of [["-1",-1],["−1",-1],["0",0],["  +12 ",12],["1e0",undefined],["1.0",undefined],["121",undefined],["",undefined]])check("integer",JSON.stringify(s),runtime.parseInteger(s)===w);
for(const c of cases.filter(x=>["M02-F03","M02-F10"].includes(x.id))){const j=c.joints.find(x=>x.members.length>2);for(const a of j.members){const edges=j.members.filter(x=>x!==a).map(x=>[x,a].sort((a,b)=>a-b).join(":"));check("star",c.id+"/"+a,runtime.checkStar(c.id,j.id,String(a),edges)&&!runtime.checkStar(c.id,j.id,String(a),[...edges,edges[0]]));}}

const stripOracle=erase(oracle,[
 ["export ",""],["(index:number)","(index)"],["(max:number)","(max)"],["joints:{id:string;type:'R'|'P'|'H';members:number[]}[]","joints"],[" as const",""],["(t:ReturnType<typeof generatedTopology>)","(t)"],["(i:number):number","(i)"],["new Map<number,number[]>()","new Map()"],["(matrix:number[][]):number","(matrix)"],["reasonToChoice:Readonly<Record<string,string>>","reasonToChoice"]
]).replace(/(?<=[\w\]\)])!(?!=)/g,"");
const ref=Function(stripOracle+"\nreturn {generatedTopology,independentInventory,exactRank,reasonToChoice};")();
for(let i=0;i<200;i++){
 const t=ref.generatedTopology(i),v=runtime.inventory(t),want=ref.independentInventory(t);
 for(const [key,value] of Object.entries(want))check("P2 topology",i+"/"+key,equal(v[key],value),{input:t,actual:v[key],expected:value});
 const pairs=t.joints.flatMap(j=>{const m=[...j.members].sort((a,b)=>a-b);return j.type==="R"?m.slice(1).map(x=>({joint:j.id,type:j.type,members:[m[0],x],constraints:2})):[{joint:j.id,type:j.type,members:m,constraints:j.type==="P"?2:1}]});
 check("P2 topology",i+"/pairs",equal(v.equivalentPairs,pairs));
 check("P2 topology",i+"/constraint-sum",v.equivalentPairs.reduce((s,x)=>s+x.constraints,0)===v.Cnom);
}
for(const f of fixtures.exactGeometry){const o=runtime.mobilityModel.solve(runtime.snapshot(f.id)),rank=ref.exactRank(f.matrix);check("P2 exact geometry",f.id+"/rank",rank===f.rankWitness.rank&&o.data.rank===rank);check("P2 exact geometry",f.id+"/nullity",o.data.instantaneousDOF===f.matrix[0].length-rank);if(f.nullVector)check("P2 exact geometry",f.id+"/null residual",f.matrix.every(row=>row.reduce((s,x,i)=>s+x*f.nullVector[i],0)===0));if(f.geometry){const g=f.geometry,d=g.B_m[0]-g.A_m[0],[a2,b2]=g.squaredLengths_m2,x=(d*d+a2-b2)/(2*d),y2=a2-x*x;check("P2 exact geometry",f.id+"/finite",o.data.finiteDOF===0&&f.solutions.length===(y2===0?1:2)&&f.solutions.every(s=>s.point_m[0]===x&&s.point_m[1]**2===y2));}else check("P2 exact geometry",f.id+"/finite",o.data.finiteDOF===1&&f.samples.every(s=>f.matrix.every(row=>row.reduce((sum,x,i)=>sum+x*s.q[i],0)===0)));}
const g=fixtures.guideIncompatibility;check("P2 exact geometry","F15 coefficient/augmented",ref.exactRank(g.matrix)===2&&ref.exactRank(g.augmentedScaledRhs)===3&&runtime.mobilityModel.solve(runtime.snapshot("M02-F15")).status==="infeasible");
for(const k of fixtures.problemKeys){const q=probs.find(p=>p.id===k.id);if(!k.scored)continue;const response=Object.fromEntries(q.fields.map(f=>{const v=k.expected[f.key];return [f.key,Array.isArray(v)?v.map(String):f.kind==="reason"?ref.reasonToChoice[String(v)]:String(v)];}));check("P2 answers",k.id+"/independent key",runtime.checkProblem(q,response));check("P2 answers",k.id+"/forged fields",!runtime.checkProblem({...q,fields:[]},{}));for(const f of q.fields){if(f.kind==="reason")for(const o of f.options.filter(o=>o.id!==response[f.key]))check("P2 answers",k.id+"/"+f.key+"/"+o.id,!runtime.checkProblem(q,{...response,[f.key]:o.id}));if(Array.isArray(response[f.key])){const v=response[f.key];check("P2 answers",k.id+"/"+f.key+"/reversed",runtime.checkProblem(q,{...response,[f.key]:[...v].reverse()}));check("P2 answers",k.id+"/"+f.key+"/duplicate",!runtime.checkProblem(q,{...response,[f.key]:[...v,v[0]]}));}}}
const art=parse(artwork,"export const artwork:readonly CaseArtwork[]=immutableJson(",");");
const assetBlobs=parse(artwork,"export const assetBlobs:Readonly<Record<string,string>>=Object.freeze(",");");
const teaching=parse(artwork,"export const teachingArtwork:Readonly<Record<string,'concept'|'solution'>>=Object.freeze(",");");
const anchors=Object.assign({},...[[anchorsA,"anchorsA"],[anchorsB,"anchorsB"],[anchorsC,"anchorsC"]].map(([s,n])=>parse(s,"export const "+n+"="," as const;")));
const ps=erase(presentation.slice(presentation.indexOf("export function selectionFields")),[
 ["export ",""],["(fields:readonly Field[]):Field[]","(fields)"],["(field:Field,kind:Marker['kind']):boolean","(field,kind)"],["(caseId:string,field:Field,response:Response,kind:Marker['kind'],id:string):Response","(caseId,field,response,kind,id)"],["(response:Response,field:Field|undefined,id:string):boolean","(response,field,id)"],["(file:string,role:'teaching'|'prompt'|'solution'):boolean","(file,role)"]
]);
const pr=Function("caseArtwork","assetUrls","teachingArtwork",ps+"\nreturn {selectionFields,selectLabel,selected,allowFigure};")(id=>art.find(a=>a.case===id),assetBlobs,teaching);
for(const a of art)for(const file of [a.primary,a.incidence]){
 const markers=anchors[file],count=file==="m02-f15.svg"?0:Object.keys(a.bodyLabels).length+Object.keys(a.jointLabels).length;
 check("P2 figure",file+"/roles",pr.allowFigure(file,"prompt")&&markers.length===count&&new Set(markers.map(m=>m.kind+":"+m.id)).size===count);
 check("P2 figure",file+"/anchors",markers.every(m=>String(m.kind==="body"?a.bodyLabels[m.label]:a.jointLabels[m.label])===m.id&&m.x>=0&&m.x<=640&&m.y>=0&&m.y<=340));
}
for(const file of Object.keys(teaching))check("P2 figure",file+"/reveal",!pr.allowFigure(file,"prompt")&&pr.allowFigure(file,"solution"));
check("P2 figure","53 assets",Object.keys(assetBlobs).length===53&&Object.keys(anchors).length===46);
for(const p of probs.filter(q=>q.kind!=="worked-not-scored"))check("P2 figure",p.id+"/protected teaching",!pr.allowFigure(p.figure,"teaching"));
for(const a of acts)for(const o of a.observations){for(const f of pr.selectionFields(o.fields)){const artCase=art.find(x=>x.case===o.caseId),kind=f.kind==="body"||f.kind==="bodies"?"body":"joint",ids=kind==="body"?Object.values(artCase.bodyLabels).map(String):Object.values(artCase.jointLabels);for(const id of ids){const r=pr.selectLabel(o.caseId,f,{},kind,id);check("P2 selection",o.caseId+"/"+f.key+"/"+id,pr.selected(r,f,id)&&!pr.selected(pr.selectLabel(o.caseId,f,r,kind,id),f,id)&&equal(pr.selectLabel(o.caseId,f,r,kind,"invalid"),r));}}}

return R;
}
const results=replay(files);console.log(JSON.stringify({sourceBlobs,results},null,2));if(results.some(r=>!r.pass))process.exitCode=1;
