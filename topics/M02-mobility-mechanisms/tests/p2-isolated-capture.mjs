// Isolated capture predicate replay: not storage, browser, compiler or hashing qualification.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sourceBlobs={
  "src/shared/scientific-run.ts": "3c860786b9eb09d4a14ef58506115b615a274326",
  "topics/M02-mobility-mechanisms/model.ts": "c7b3566da0b3f6ff4fb9ddf07041ac87745e7d59",
  "topics/M02-mobility-mechanisms/catalogue.ts": "e87fad74950f4519ab60d38de2650a405d629412",
  "topics/M02-mobility-mechanisms/answers.ts": "3ff0e4fc67ec1f3332059c873e5b3db4409f08d3",
  "topics/M02-mobility-mechanisms/lesson.ts": "0b82162f739f2798d2fa04d7727630ce95677d62",
  "topics/M02-mobility-mechanisms/draft/fixtures.json": "90d69357e49ffefaa8a214c6a988597093049acb",
  "topics/M02-mobility-mechanisms/tests/p2-isolated-science.mjs": "9edb23b21d8925b4b2e77ab68215b8a9a87f6e4d",
  "topics/M02-mobility-mechanisms/evidence.ts": "a26c45d59dcf9910df85e085ea899d14d9ec1d12",
  "src/shared/notebook-codec.ts": "6eb76b0bdabc6c36e5dfd3b81358a6e7c5a17b92"
};
const ss=Object.entries(sourceBlobs).map(([p,h])=>{const b=readFileSync(p);if(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')!==h)throw Error('Blob mismatch '+p);return b.toString('utf8')});
function replayCaptures(ss){
const script=ss[6],prefix=script.slice(script.indexOf("function replay("),script.indexOf("const R=[],check=")).replace("checkStar,canonicalJson};","checkStar,canonicalJson,immutableJson};")+"\nreturn {runtime,cases,acts,reasonAnswers,fixtures};\n}";
const {runtime,cases,acts,reasonAnswers,fixtures}=Function(prefix+"\nreturn replay;")()(ss);
const exactSource=ss[8].split("\n").filter(l=>l.startsWith("export const plain=")||l.startsWith("export const exact=")).join("\n").replaceAll("export ","").replace("(v:unknown):v is Record<string,unknown>","(v)").replace("(v:unknown,keys:readonly string[]):v is Record<string,unknown>","(v,keys)");
const exact=Function(exactSource+"\nreturn exact;")();
let ev=ss[7].slice(ss[7].indexOf("function predictionField("),ss[7].indexOf("async function checkedCapture("))+"\n"+ss[7].slice(ss[7].indexOf("function validDiagnostic("),ss[7].indexOf("// Version 2 records"));
ev=ev.split("\n").filter(l=>!l.startsWith("export interface ")&&!l.startsWith("export type ")).join("\n").replaceAll("export ","").replace("(caseId:string,f:Field,value:unknown):boolean","(caseId,f,value)").replace("(activityId:string,caseId:string):Field[]","(activityId,caseId)").replace("(activityId:string,caseId:string,raw:unknown):boolean","(activityId,caseId,raw)").replace("(caseId:string,jointId:string,raw:unknown):boolean","(caseId,jointId,raw)").replace("const all:string[]","const all").replace("(activityId:string,capture:Capture):boolean","(activityId,capture)").replace("(raw:unknown):raw is DiagnosticCapture","(raw)").replace(/(?<=[\w\]\)])!(?!=)/g,"");
const api=Function("activities","findCase","exact","immutableJson","parseInteger","checkFields","checkStar","mobilityModel","snapshot",ev+"\nreturn {predictionFields,validPrediction,validStarPrediction,validateCapture,validDiagnostic};")(acts,id=>cases.find(c=>c.id===id),exact,runtime.immutableJson,runtime.parseInteger,runtime.checkFields,runtime.checkStar,runtime.mobilityModel,runtime.snapshot);
const checks=[],check=(id,pass)=>checks.push({id,pass:!!pass});
for(const a of acts)for(const o of a.observations){const id=a.id+"/"+o.caseId;const f=fixtures.activityCases.find(x=>x.id===a.id&&x.case===o.caseId);const response={};for(const field of o.fields){const v=f.expected[field.key];response[field.key]=field.kind==="reason"?reasonAnswers[field.reason]:Array.isArray(v)?v.map(String):String(v)}
const prediction={};for(const field of api.predictionFields(a.id,o.caseId)){prediction[field.key]=field.key==="feasibility"?"can-assemble":field.key==="finiteMotion"?"yes":field.kind==="integer"?"0":response[field.key]}
check(id+"/bounded prediction",api.validPrediction(a.id,o.caseId,prediction));check(id+"/extra field",!api.validPrediction(a.id,o.caseId,{...prediction,extra:"0"}));const first=Object.keys(prediction)[0];check(id+"/missing field",!api.validPrediction(a.id,o.caseId,Object.fromEntries(Object.entries(prediction).filter(([k])=>k!==first))));
if(o.diagnostic){const d={caseId:o.caseId,prediction,reason:"incompatible-offsets"};check(id+"/diagnostic",api.validDiagnostic(d));check(id+"/wrong reason",!api.validDiagnostic({...d,reason:"valid"}));check(id+"/no run envelope",!api.validDiagnostic({...d,run:{}}));continue}
const input=runtime.snapshot(o.caseId),run={input,result:runtime.mobilityModel.solve(input),runId:"test-only-unhashed"};
const capture={caseId:o.caseId,prediction,observation:response,run};if(a.id==="M02-A002"){const j=cases.find(c=>c.id===o.caseId).joints.find(j=>j.id===response.commonJoint);const anchor=Math.min(...j.members),edges=j.members.filter(x=>x!==anchor).map(x=>anchor+":"+x);capture.predictionStar={anchor:String(anchor),edges:[]};capture.observationStar={anchor:String(anchor),edges};check(id+"/duplicate star",!api.validStarPrediction(o.caseId,j.id,{anchor:String(anchor),edges:[edges[0],edges[0]]}));check(id+"/wrong observation star",!api.validateCapture(a.id,{...capture,observationStar:{anchor:String(anchor),edges:[]}}));}
check(id+"/valid capture",api.validateCapture(a.id,capture));check(id+"/wrong observation",!api.validateCapture(a.id,{...capture,observation:{}}));check(id+"/wrong case run",!api.validateCapture(a.id,{...capture,run:{...run,input:runtime.snapshot(o.caseId==="M02-F01"?"M02-F02":"M02-F01")}}));check(id+"/diagnostic result rejected",!api.validateCapture(a.id,{...capture,run:{...run,result:runtime.mobilityModel.solve(runtime.snapshot("M02-F15"))}}));
}
return checks;
}
const checks=replayCaptures(ss);console.log(JSON.stringify({checks:checks.length,passed:checks.filter(x=>x.pass).length,results:checks},null,2));if(checks.some(x=>!x.pass))process.exitCode=1;
