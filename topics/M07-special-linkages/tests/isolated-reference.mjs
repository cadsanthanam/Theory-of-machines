// Independent local arithmetic check of the actual compiled model. No production solver is used as an oracle.
// Usage: node tests/isolated-reference.mjs /absolute/path/to/compiled/model.js /absolute/path/to/compiled/scientific-run.js
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url),m=require(process.argv[2]),shared=require(process.argv[3]);
const checks={P:0,T:0,S:0,W:0,validation:0,identity:0},errors={P:0,T:0,S:0};let cases={P:0,T:0,S:0,guard:0};
const close=(mode,a,b,atol)=>{assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=atol+1e-8*Math.abs(b),`${mode}: ${a} vs ${b}`);checks[mode]++;errors[mode]=Math.max(errors[mode],Math.abs(a-b));};
const check=(mode,condition,message)=>{assert.ok(condition,message);checks[mode]++;};
const run=p=>shared.createRun(m.snapshot(p),m.validateSnapshot,m.solve),r=Math.PI/180;
const next=(x,dir)=>{if(x===0)return dir*Number.MIN_VALUE;const a=new Float64Array([x]),b=new BigUint64Array(a.buffer);b[0]+=BigInt(Math.sign(x)===dir?1:-1);return a[0];};
const guards=[];
for(let mm=60;mm<=130;mm++){
 const c=mm/1000,R=await run({crankSI:c});
 check('P',R.result.status===(mm===60?'infeasible':mm<85||mm>=120?'event-limited':'valid'),'run partition '+mm);
 if(mm===60)continue;
 for(let qd=-90;qd<=90;qd++){
  const q=qd*r,pose=m.query(R,q),P=[c*(1+Math.cos(q)),c*Math.sin(q)],rho=Math.hypot(...P),expected=mm===120&&qd===0?'underdetermined':rho>.24?'infeasible':rho<.12?'unsupported':'valid';
  check('P',pose.status===expected,`${mm}, ${qd}: ${pose.status} / ${expected}`);
  if(pose.status!=='valid')continue;
  cases.P++;const d=pose.data,a=d.anchors,Q=[.0144*P[0]/rho**2,.0144*P[1]/rho**2];
  close('P',a.Q[0],Q[0],1e-10);close('P',a.Q[1],Q[1],1e-10);
  for(const [u,v,l] of [['O','U',.15],['O','V',.15],['P','U',.09],['P','V',.09],['Q','U',.09],['Q','V',.09],['C','P',c]])close('P',Math.hypot(a[u][0]-a[v][0],a[u][1]-a[v][1]),l,1e-10);
  close('P',d.quantities.e.valueSI,0,1e-10);
 }
 for(const e of R.result.data.events){const side=e.kind==='collapse'?-Math.sign(e.q):Math.sign(e.q)||1,bound=side>0?e.guardMax:e.guardMin;
  check('P',m.query(R,e.q).status===(e.kind==='collapse'?'event-limited':'underdetermined'),'exact event');
  const endpoint=m.query(R,bound);check('P',endpoint.status==='singular','closed guard '+mm+' '+bound);
  for(const direction of e.q===0?[-1,1]:[side]){
   const q=next(direction>0?e.guardMax:e.guardMin,direction),p=m.query(R,q);check('P',p.status==='valid',`nearest admitted ${mm} ${q}: ${p.status}`);cases.guard++;
   const a=p.data.anchors,h=p.data.quantities.h.valueSI,sep=p.data.quantities.separation.valueSI;
   check('P',h>0&&sep>0,'positive near-event heights');const relH=Math.abs(Math.hypot(a.U[0]-a.V[0],a.U[1]-a.V[1])/2-h)/h,relSep=Math.abs(Math.hypot(a.P[0]-a.Q[0],a.P[1]-a.Q[1])-sep)/sep;
   check('P',Math.max(relH,relSep)<3e-5,'proposed consistency diagnostic');guards.push({cMm:mm,q,h,sep,relative:Math.max(relH,relSep)});
  }
 }
 for(const [i,step] of [1,.5,.25].entries()){const rows=m.sampleRun(R,step),reg=rows.filter(x=>x.result.status==='valid');check('P',rows.length<=750&&rows.length===R.result.data.grids[i].count,'bounded sample count');check('P',reg.length===R.result.data.grids[i].regularCount,'regular sample count');}
}
for(let mm=50;mm<=150;mm+=5){const ell=mm/1000,R=await run({linkSI:ell});check('T',R.result.status==='event-limited','toggle run');for(let deg=-60;deg<=60;deg++){const q=deg*r,p=m.query(R,q);cases.T++;check('T',p.status===(deg===0?'event-limited':'valid'),'toggle status');const a=p.data.quantities,y=ell*Math.sin(q),x=2*Math.sqrt(ell**2-y**2);close('T',a.x.valueSI,x,1e-10);close('T',a.y.valueSI,y,1e-10);if(deg===0){check('T',a.signedRatio.valueSI===null&&a.MA.status==='singular','null aligned ratio');continue;}const independent=-Math.sqrt(ell**2-y**2)/(2*y);close('T',a.signedRatio.valueSI,independent,1e-9);close('T',a.MA.valueSI,Math.abs(independent),1e-9);close('T',a.yPrime.valueSI-a.signedRatio.valueSI*a.xPrime.valueSI,0,1e-10);}
 for(const q of [-1e-11,1e-11,-1e-6,1e-6])check('T',m.query(R,q).status===(Math.abs(q)<=1e-10?'event-limited':'valid'),'near alignment');}
for(let ti=8;ti<=20;ti++)for(let Li=20;Li<=40;Li++)for(const turnSide of ['left','right']){const t=ti/10,L=Li/10,R=await run({trackSI:t,wheelbaseSI:L,turnSide});for(let deg=0;deg<=60;deg++){const q=deg*r,p=m.query(R,q);cases.S++;check('S',p.status==='valid','steering status');const a=p.data.quantities;if(!deg){check('S',a.R.valueSI===null&&a.gap.valueSI===null&&a.outerRad.valueSI===0,'straight limit');continue;}const innerLeg=L/Math.tan(q),radius=innerLeg+t/2,outer=Math.atan(L/(innerLeg+t));close('S',a.R.valueSI,radius,1e-10);close('S',a.outerRad.valueSI,outer,1e-9);close('S',a['I.x'].valueSI,turnSide==='left'?-radius:radius,1e-10);close('S',p.data.intercepts[1].valueSI-p.data.intercepts[0].valueSI,t,1e-10);check('S',a.outerRad.valueSI<q,'outer angle smaller');}
 const p=m.query(R,1e-11);check('S',p.status==='valid'&&p.data.quantities.R.status==='singular'&&p.data.quantities.gap.valueSI===t,'distant centre');}
const w=await run({rockerSI:.1,shape:'W1',halfWindowRad:10*r});check('W',w.result.status==='unsupported','owner unavailable');check('W',m.query(w,0).status==='unsupported','no substitute pose');
for(const invalid of [{crankSI:.059},{crankSI:.1001},{crankSI:.1,extra:0},{linkSI:.049},{linkSI:NaN},{trackSI:.7,wheelbaseSI:0,turnSide:'left'},{rockerSI:.101,shape:'W1',halfWindowRad:10*r}])check('validation',!m.specialModel.validate(invalid).ok,'strict parameter validation');
const first=await run({crankSI:.1}),again=await run({crankSI:.1});check('identity',first.runId===again.runId&&Object.isFrozen(first.input)&&Object.isFrozen(first.result.data),'immutable deterministic identity');check('identity',first.runId!==(await run({crankSI:.11})).runId,'different case identity');check('validation',m.query(first,NaN).status==='invalid-input','nonfinite cursor');
const summary={status:'isolated checks executed; not pinned Vitest or browser qualification',node:process.version,checks,cases,errors,guards};console.log(JSON.stringify({...summary,guards:undefined},null,2));if(process.env.M07_RESULTS)writeFileSync(process.env.M07_RESULTS,JSON.stringify(summary,null,2)+'\n');
