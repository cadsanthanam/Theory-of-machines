import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {rat,ra,rm,eq,fmt,rank,decode64,idiv,interval,context} from './reference-primitives.mjs';
import {Rejection,verify,recordMeta,sourceValue,sourceCategory,relativeField,centreFromTwist,lineThrough,intersect,classifyCertifiedZero,number,same} from './reference-checker.mjs';

function run(manifest,sourceText){
 const sourceLines=sourceText.split("\n"),results=[],negatives=[];
 const check=(id,fn)=>{try{if(fn()!==true)throw Error("false");results.push({id,pass:true});}catch(e){results.push({id,pass:false,reason:String(e)});}};
 const neg=(id,expectedCode,fn)=>{let got=null;try{fn()}catch(e){got=e instanceof Rejection?e.code:"UNEXPECTED_EXCEPTION:"+String(e)}const pass=got===expectedCode;negatives.push({id,expectedCode,actualCode:got,pass});results.push({id,pass});};
 const ground={u:["0","0"],w:"0"},f8=relativeField(ground,{u:["0","-.3"],w:"2"}),f9=relativeField({u:[".1","0"],w:"1"},{u:[".1","-.2"],w:"3"}),f12=relativeField({u:[".1","-.2"],w:"3"},{u:[".1","0"],w:"1"}),f14=relativeField({u:[".12","-.08"],w:"4"},{u:[".12","-.08"],w:"4"});
 const c8=centreFromTwist(f8),c9=centreFromTwist(f9),c14=centreFromTwist(f14);
 const f15=intersect(lineThrough([".04","0"],[".04",".06"]),lineThrough([".04",".02"],[".04",".09"]));
 const f16=intersect(lineThrough(["0","0"],[".1","0"]),lineThrough(["0",".05"],[".5",".051"]));
 const v04=e=>intersect(lineThrough(["0","0"],["1","0"]),lineThrough(["0",".1"],["1",fmt(ra(number(".1"),number(e)))]));
 const vals={"F08.I.x":fmt(c8.xy[0]),"F08.I.y":fmt(c8.xy[1]),"F08.class":c8.category,"F09.I.x":fmt(c9.xy[0]),"F09.w32":fmt(f9.w),"F12.w23":fmt(f12.w),"F14.class":c14.category,"F15.construction":f15.category,"F16.x":fmt(f16.xy[0]),"F16.y":fmt(f16.xy[1]),"F16.class":f16.category,"V04.zero.class":v04("0").category,"V04.eps001.x":fmt(v04(".001").xy[0]),"V04.eps1e8.x":fmt(v04("1e-8").xy[0])};
 const expected=manifest.map(m=>{const {commit,blob,path,line,literal}=m.source;const raw=sourceValue(m,sourceLines);return {...recordMeta(m),value:m.kind==="category"?sourceCategory(raw,m.categorySet):raw.replace(/−/g,"-"),provenance:{role:"source-expectation",commit,blob,path,line,literal}};});
 const actual=manifest.map(m=>({...recordMeta(m),value:vals[m.id.slice(4)],provenance:{role:"independent-calculation",method:m.referenceMethod}}));
 const copy=x=>JSON.parse(JSON.stringify(x));
 const baseline=verify(manifest,expected,actual,sourceLines);
 check("source-to-independent-reference",()=>baseline.length===14&&baseline.every(x=>x.pass));
 for(const [id,code,mut] of [
  ["joint-missing","MISSING_REQUIRED_FIELD",(e,a)=>{e.pop();a.pop()}],
  ["joint-blank-id","INVALID_ID",(e,a)=>{e[0].id=a[0].id=""}],
  ["joint-missing-case","RECORD_SCHEMA",(e,a)=>{delete e[0].caseId;delete a[0].caseId}],
  ["joint-invalid-branch","SEMANTIC_METADATA_MISMATCH",(e,a)=>{e[0].branch=a[0].branch="bad"}],
  ["joint-missing-coordinate","RECORD_SCHEMA",(e,a)=>{delete e[0].coordinate;delete a[0].coordinate}],
  ["joint-wrong-unit","UNIT_DIMENSION_MISMATCH",(e,a)=>{e[0].unit=a[0].unit="kg"}],
  ["joint-unknown-category","UNKNOWN_CATEGORY",(e,a)=>{e[2].value=a[2].value="invented"}],
  ["budget-injection","RECORD_SCHEMA",(e,a)=>{e[0].absoluteBudget="100";a[0].absoluteBudget="100"}],
  ["joint-wrong-dimension","UNIT_DIMENSION_MISMATCH",(e,a)=>{e[0].dimension=a[0].dimension="T"}],
  ["joint-unsupported-applicability","APPLICABILITY_MISMATCH",(e,a)=>{e[0].applicability=a[0].applicability="native-certified"}],
  ["joint-wrong-value","SOURCE_VALUE_MISMATCH",(e,a)=>{e[0].value=a[0].value="999"}],
  ["wrong-sign","NUMERICAL_MISMATCH",(e,a)=>{a[5].value="2"}],
  ["wrong-classification","CLASSIFICATION_MISMATCH",(e,a)=>{a[6].value="finite-unique"}],
  ["duplicate","DUPLICATE_ID",(e,a)=>{a.push(a[0])}],
  ["extra","UNEXPECTED_FIELD",(e,a)=>{a.push({...a[0],id:"K04.extra"})}],
  ["invalid-number","INVALID_NUMBER",(e,a)=>{a[0].value="same"}],
  ["fake-provenance","REFERENCE_PROVENANCE",(e,a)=>{a[0].provenance={role:"source-expectation",method:"F08: J u / w"}}]
 ])neg(id,code,()=>{let e=copy(expected),a=copy(actual);mut(e,a);return verify(manifest,e,a,sourceLines)});
 neg("source-V04-coordinate-mutation","SOURCE_FIELD_MISSING",()=>{let s=[...sourceLines];s[200]=s[200].replace("−100 m","−999 m");verify(manifest,expected,actual,s);});
 neg("source-F09-omitted-rate","SOURCE_FIELD_MISSING",()=>{let s=[...sourceLines];s[189]=s[189].replace("w32=2,","");verify(manifest,expected,actual,s);});
 neg("undefined-line","UNDEFINED_LINE",()=>lineThrough(["0","0"],["0","0"]));
 neg("invalid-zero-certificate","INCONSISTENT_ZERO_CERTIFICATE",()=>classifyCertifiedZero("-1","1",true));
 check("zero-overlap-unresolved",()=>classifyCertifiedZero("-1e-100","1e-100")==="unresolved"&&classifyCertifiedZero("0","0")==="unresolved");
 check("exact-zero-certified",()=>classifyCertifiedZero("0","0",true)==="zero");
 check("tiny-nonzero-certified",()=>classifyCertifiedZero("1e-100","2e-100")==="nonzero");
 check("F05-rank-one-compatible",()=>rank([["0","0"],[".06",".05"]])===1&&rank([["0","0","0"],[".06",".05","-.08"]])===1&&[["0","-1.6"],["-4/3","0"]].every(([a,b])=>eq(ra(rm(number(".06"),number(a)),rm(number(".05"),number(b))),number("-.08"))));
 check("binary64-neighbor",()=>eq(decode64(1+Number.EPSILON).value,rat((1n<<52n)+1n,1n<<52n)));
 check("exact-negative-interval",()=>{const v=idiv(interval("2","3"),interval("-4","-2"));return eq(v[0],number("-3/2"))&&eq(v[1],number("-1/2"));});
 const precision=[80,120,160].map(p=>{const c=context(p),z=c.trig(c.F(".37"));return {digits:p,value:z.map(x=>c.show(x,30))};});
 check("precision-escalation-truncated-not-outward",()=>precision.every(x=>same(x.value,precision[0].value)));
 return {schema:"r3c-a-r1-reference-pilot-results-v1",scope:"Static source-bound representative infrastructure tests; not exhaustive K04, native or outward transcendental certification.",baseline,results,negatives,precision,summary:{tests:results.length,pass:results.filter(r=>r.pass).length,failed:results.filter(r=>!r.pass).length,negativeControls:negatives.length,rejected:negatives.filter(r=>r.pass).length}};
}

const manifestBytes=readFileSync(new URL('./required-fields.json',import.meta.url));
const manifestBlob=createHash('sha1').update('blob '+manifestBytes.length+'\0').update(manifestBytes).digest('hex');if(manifestBlob!=='8c508464f8023261c96458633120a3d6ebe06df2')throw Error('required-field manifest pin mismatch');
const manifest=JSON.parse(manifestBytes.toString('utf8'));
const pin=manifest[0].source;const raw=execFileSync('git',['show',pin.commit+':'+pin.path],{maxBuffer:2**20});const hash=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');if(hash!==pin.blob)throw Error('source blob mismatch');const r=run(manifest,raw.toString('utf8'));console.log(JSON.stringify(r,null,2));if(r.summary.failed)process.exitCode=1;
