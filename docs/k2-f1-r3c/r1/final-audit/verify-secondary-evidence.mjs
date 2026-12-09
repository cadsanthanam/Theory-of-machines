// Offline reproducible targeted check: Node >=18, from checkout.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const auditEvidence=function auditEvidence(only,lines){
 const proofs={},tests=[];const assert=(id,p,detail)=>{tests.push({id,pass:p===true,detail});if(p!==true)throw Error(id)};
 // Independently transcribed integer millimetres from pinned static source rows. All differences squared exactly.
 const geom={F01:[[0,0],[30,40],[150,90],[270,0],[270,50,130,150],182],F02:[[0,0],[0,60],[80,120],[170,0],[170,60,100,150],183],F03:[[0,0],[30,40],[150,40],[120,0],[120,50,120,50],184],F05:[[0,0],[40,0],[100,0],[150,0],[150,40,60,50],186],F07:[[0,0],[30,40],[90,120],[180,0],[180,50,100,150],188],F11:[[0,0],[0,-60],[80,-120],[170,0],[170,60,100,150],192],V01:[[0,0],[30,40],[150,90],[270,0],[270,50,130,150],198],V02:[[0,0],[30,-40],[150,-90],[270,0],[270,50,130,150],199],V03:[[0,0],[30,40],[150,90],[270,0],[270,50,130,150],200]};
 for(const [id,[O,A,B,D,L,ln]] of Object.entries(geom)){
  assert(id+".source-label",lines[ln-1].startsWith("| "+id),ln);
  let points=[[O,D],[O,A],[A,B],[D,B]];
  for(let i=0;i<4;i++){let [a,b]=points[i],sq=(BigInt(a[0])-BigInt(b[0]))**2n+(BigInt(a[1])-BigInt(b[1]))**2n,ex=BigInt(L[i])**2n,k="K04.fixture."+id+".closure."+"gabc"[i];assert(k,sq===ex,{squaredDistanceMm2:String(sq),squaredLengthMm2:String(ex)});proofs[k]={method:"exact integer coordinate differences squared; 1 mm²=10^-6 m²",valueMm2:String(sq),sourceLine:ln};}
 }
 // Canonical first nonzero component positive for normalized line normals. y=0 is (0,1,0).
 // Second y=b+s*x; canonical normal has first component |s|/sqrt(1+s²); det=-|s|/sqrt(1+s²).
 for(let [id,num,den,ln] of [["F16",1n,500n,197],["V04.eps001",1n,1000n,201],["V04.eps1e8",1n,100000000n,201],["V04.neg001",-1n,1000n,209]]){
  let k="K04.fixture."+id+".line.det",d2=num*num+den*den,sq=num*num;assert(k+".sign-and-square",d2>sq&&sq>0n,{sign:"negative",squaredExact:`${sq}/${d2}`});
  proofs[k]={method:"exact normalized determinant sign and square, using canonical normal orientation; symbolic irrational result, no rounding allowance inferred",value:`-1/sqrt(${d2})`,squaredExact:`1/${d2}`,unit:"1",sourceLine:ln};
 }
 const d=only.map(r=>{let k=r.id,s=r.source,p=proofs[k];if(p)return{id:k,source:s,disposition:"INDEPENDENT_STATIC_PROOF",proof:p,native:"not-executed",approval:"pending"};
 if(k.startsWith("K04.fixture.F05.pair.")){let pair=k.split(".")[4];return{id:k,source:s,disposition:"SOURCE_POLICY_SEPARATED_FROM_PHYSICAL_CLASS",meaning:pair==="12"?"Known frame/input twist is nonzero angular rate and zero relative velocity at O, hence unique physical centre O in the prescribed mathematical field. Authored F05 explicitly withholds ALL current twist-based IC output. Do not misrepresent withheld output as a mathematical nonunique centre.":"Rank-one compatible differentiated system does not uniquely determine all rates. Authored F05 withholds current twist-based IC claims; do not assign a physical class without independent unique twist proof.",native:"not-executed",approval:"pending"}}
 if(k.startsWith("K04.fixture.V03.construction."))return{id:k,source:s,disposition:"STATIC_APPLICABILITY_PROOF",meaning:"All absolute twists vanish; each relative twist is zero. Ordinary unique-centre Kennedy construction is not applicable. Structural anchors remain topology, not unique ICs.",native:"not-executed",approval:"pending"};
 if(/K04.fixture.F(04|06|10|13|14).relative.no-/.test(k))return{id:k,source:s,disposition:"STATIC_APPLICABILITY_PROOF",meaning:/no-finite-xy$/.test(k)?"Prescribed w=0 and nonzero u gives uniform nonzero velocity everywhere, hence no finite zero.":"Prescribed equal absolute fields or zero guide translation gives zero relative velocity everywhere; no unique finite point or direction.",native:"not-executed",approval:"pending"};
 if(k.startsWith("K04.fixture.V05.")||k.startsWith("K04.fixture.V06."))return{id:k,source:s,disposition:"OWNER_NATIVE_BLOCKED",meaning:"Preserve stated input/failure/withhold predicate; no owner execution performed. V06 needs actual accepted owner event and neighbor inputs.",native:"blocked",approval:"pending"};
 if(k.endsWith(".graphical-placement"))return{id:k,source:s,disposition:"GRAPHICAL_APPLICABILITY_REVIEW",meaning:"Source-specific no-placement rule; F16 off-viewport and V04 near-parallel cases are not finite placement grading targets; coincident or parallel cases require class/direction. No native grade exercised.",native:"not-executed",approval:"pending"};
 if(k.startsWith("K04.contract.gate."))return{id:k,source:s,disposition:"GOVERNANCE_BLOCKED",meaning:r.sourceExpectation.value,native:"blocked",approval:"pending"};
 return{id:k,source:s,disposition:"EXPLICIT_SPECIFICATION_PREDICATE_NATIVE_OPEN",meaning:r.sourceExpectation.value,native:"not-executed",approval:"pending"};
 });
 assert("complete-secondary-only-disposition",d.length===119&&new Set(d.map(x=>x.id)).size===119,d.length);assert("all-new-proofs-linked",Object.keys(proofs).every(k=>d.some(x=>x.id===k)),Object.keys(proofs).length);
 return {schema:"k04-secondary-only-evidence-disposition-v1",scope:"Exactly 119 previously secondary-enumeration-only IDs. Static proof and source-policy dispositions are review evidence, not native execution or approved scientific closure.",records:d,tests,summary:{records:d.length,checks:tests.length,passes:tests.filter(t=>t.pass).length,byDisposition:d.reduce((a,r)=>(a[r.disposition]=(a[r.disposition]??0)+1,a),{})}};
};
const pin={"commit":"accb3955e91e4459550c7617f7d2a3157b7712e9","blob":"c867729321f11b188468891e5747bce319fe1ec0","path":"topics/K04-instantaneous-centres/SSOT.md"};
const raw=execFileSync('git',['show',pin.commit+':'+pin.path]);if(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')!==pin.blob)throw Error('source mismatch');
const rows=Array.from({length:8},(_,i)=>JSON.parse(readFileSync(new URL('../residual/review-records-'+String(i+1).padStart(2,'0')+'.json',import.meta.url),'utf8'))).flat();
const only=rows.filter(x=>!x.evidence.some(e=>['static-reference','answer-rule','selected-contract','fixture-disposition','residual-disposition'].includes(e.kind)));
const actual=auditEvidence(only,raw.toString('utf8').split('\n'));
if(JSON.stringify(actual)!==JSON.stringify(JSON.parse(readFileSync(new URL('./SECONDARY-EVIDENCE-DISPOSITION.json',import.meta.url),'utf8'))))throw Error('replay mismatch');console.log(JSON.stringify(actual.summary,null,2));
