// Strobe bench export, layout 4 (master E2): input SI values, solver configuration, run ID and full-precision values come from
// the topic's run adapter (master S2). A case that cannot supply them is refused; see benchExport in Bench.tsx.
import {existsSync,readdirSync} from 'node:fs';
import {describe,it,expect,vi,afterEach} from 'vitest';
const download=vi.hoisted(()=>vi.fn());
vi.mock('../../src/shared/review-notebook',async original=>({...await original<object>(),downloadText:download}));
const {benchExport,saveBench,nextStamp,BENCH_EXPORT_SCHEMA}=await import('../../src/shared/plant/bench/Bench');
import type {MakeSpec,Quantity,Spec} from '../../src/shared/plant/bench/spec';
import {defineSweptRun,wholeRange} from '../../src/shared/plant/bench/runAdapter';
import type {BenchRun} from '../../src/shared/plant/bench/runAdapter';
import {snapshotIdentity} from '../../src/shared/scientific-run';
import type {BenchStamp} from '../../src/shared/plant/bench/Bench';
// Read-only use of the real Chapter 2 benches, their manifests and their run adapters.
import {bench as k01} from '../../topics/K01-relative-velocity-four-bar/bench';
import {metadata as k01Meta} from '../../topics/K01-relative-velocity-four-bar/topic';
import {fourBarVelocityRun} from '../../topics/K01-relative-velocity-four-bar/run';
import {bench as k02} from '../../topics/K02-slider-crank-velocity/bench';
import {metadata as k02Meta} from '../../topics/K02-slider-crank-velocity/topic';
import {sliderCrankVelocityRun} from '../../topics/K02-slider-crank-velocity/run';
import {bench as k03} from '../../topics/K03-compound-linkage-velocity/bench';
import {metadata as k03Meta} from '../../topics/K03-compound-linkage-velocity/topic';
import {shaperVelocityRun} from '../../topics/K03-compound-linkage-velocity/run';
import {bench as k04,engineNumbers,linkNumbers} from '../../topics/K04-instantaneous-centres/bench';
import {engineCentres,fourBarCentres} from '../../topics/K04-instantaneous-centres/model';
import {metadata as k04Meta} from '../../topics/K04-instantaneous-centres/topic';
import {engineCentresRun,fourBarCentresRun,wheelRun} from '../../topics/K04-instantaneous-centres/run';
import {bench as k05} from '../../topics/K05-four-bar-acceleration/bench';
import {metadata as k05Meta} from '../../topics/K05-four-bar-acceleration/topic';
import {fourBarAccelerationRun} from '../../topics/K05-four-bar-acceleration/run';
import {bench as k06} from '../../topics/K06-slider-crank-acceleration/bench';
import {metadata as k06Meta} from '../../topics/K06-slider-crank-acceleration/topic';
import {sliderCrankAccelerationRun} from '../../topics/K06-slider-crank-acceleration/run';
import {bench as k07} from '../../topics/K07-coriolis-acceleration/bench';
import {metadata as k07Meta} from '../../topics/K07-coriolis-acceleration/topic';
import {armRun} from '../../topics/K07-coriolis-acceleration/run';

afterEach(()=>{download.mockReset();vi.unstubAllGlobals();});
// A hand-written spec whose readings exercise quoting and spreadsheet formulas. Not a Chapter 2 model.
const readings=['=HYPERLINK("x")','+1 m/s','-2 m/s','@cell','Slider "B" · 0.50 m/s','A, B · 1.0 m/s²'];
const frame=(t:number)=>({parts:[],handle:[0,0],pivot:[0,0],cursor:360*t/3,coordinateSI:t/7,
  quantities:[{name:'speed, "raw"',valueSI:t/3,unitSI:'m/s'}],read:readings[Math.round(t*100)%readings.length]!,
  arrows:[{at:[10,20],value:[0.1,-0.2],kind:'v',max:1},{at:[1/3,2],value:[Math.PI,-1e-17],kind:'a',max:1}]});
const place={label:'crank angle',unitSI:'rad',minSI:0,maxSI:1} as const;
const typed=defineSweptRun({topicId:'K99',modelId:'typed',modelVersion:'0.1.0',conventionId:'K-xy-ccw-v1',
  parameters:{gapM:{label:'gap',unitSI:'m'}},solver:{method:{label:'method',unitSI:'',value:'=typed'},grid:{label:'grid',unitSI:'1',value:9}},
  coordinate:place,upstream:[],refuse:()=>null,solve:()=>wholeRange(place,false),at:()=>({status:'valid',data:{},diagnostics:[]})});
const source=typed.source({gapM:0.1}),run=await source.capture(),runId=run.runId;
const spec={id:'K99',run:source,results:[{name:'peak',valueSI:2/3,unitSI:'m/s'}],badge:'Crank 2.0 rad/s',cards:['Wider gap'],cases:['First','Second'],frame} as unknown as Spec;
const topic={id:'K99',modelApiVersion:'0.1.0',contentVersion:'0.3.0'};
const build={commit:'a'.repeat(40),buildId:'b'.repeat(64),mode:'preview'} as const;
const saved='2026-12-22T09:30:00.000Z',id='0123456789abcdef',stamp={exportId:id,savedUtc:saved};
const ref=():{current:BenchStamp|null}=>({current:null});
const tail=(json:string)=>`${2/3},0.1,"'=typed",9,"typed","0.1.0","${runId}","${json}","${id}","${saved}"`;
const mid=(i:number)=>`${i/100/7},${i/100/3}`;
const deg=(i:number)=>String(360*(i/100)/3);
const table=(csv:string)=>{expect(csv.startsWith('\uFEFF')).toBe(true);return csv.slice(1).split('\r\n');};
const HEADER='"sample","fraction of cycle (1)","cursor (deg)","validity","reason","arrow","quantity","point x (mm)","point y (mm)","x component (m/s)","y component (m/s)","x component (m/s²)","y component (m/s²)","reading (display text, rounded)","coordinate: crank angle (rad)","value: speed, ""raw"" (m/s)","case result: peak (m/s)","input: gap (m)","solver: method","solver: grid (1)","model","model version","run id","companion JSON","export id","saved (UTC)"';

it('writes a BOM-marked CSV with units in headers, validity, full precision, quoting, formula guard and its JSON name',()=>{
  const {csv,names}=benchExport(spec,1,'note',topic,build,stamp,run);
  expect(names).toEqual({csv:`K99-bench-case-2-${id}.csv`,json:`K99-bench-case-2-${id}.json`});
  const rows=table(csv);
  expect(rows[0]).toBe(HEADER);
  expect(rows).toHaveLength(1+101*2+1);expect(rows.at(-1)).toBe('');
  expect(rows[1]).toBe(`0,0,0,"valid","",1,"velocity",10,20,0.1,-0.2,"","","'=HYPERLINK(""x"")",${mid(0)},${tail(`K99-bench-case-2-${id}.json`)}`);
  expect(rows[2]).toBe(`0,0,0,"valid","",2,"acceleration",${String(1/3)},2,"","",${String(Math.PI)},-1e-17,"'=HYPERLINK(""x"")",${mid(0)},${tail(`K99-bench-case-2-${id}.json`)}`);
  expect(rows[3]).toBe(`1,0.01,${deg(1)},"valid","",1,"velocity",10,20,0.1,-0.2,"","","'+1 m/s",${mid(1)},${tail(`K99-bench-case-2-${id}.json`)}`);
  expect(rows[5]!.endsWith(`"'-2 m/s",${mid(2)},${tail(`K99-bench-case-2-${id}.json`)}`)).toBe(true);
  expect(rows[7]!.endsWith(`"'@cell",${mid(3)},${tail(`K99-bench-case-2-${id}.json`)}`)).toBe(true);
  expect(rows[9]!.endsWith(`"Slider ""B"" · 0.50 m/s",${mid(4)},${tail(`K99-bench-case-2-${id}.json`)}`)).toBe(true);
  expect(csv).not.toContain('\\"');
  expect(BENCH_EXPORT_SCHEMA).toBe(4);
});

it('marks non-finite values and failed positions invalid with a reason, never a silent null or NaN',()=>{
  const broken={...spec,frame:(t:number)=>{
    if(t===0.5)throw Error('no pose');
    const f=frame(t);return t===0.25?{...f,cursor:Number.NaN}:t===0.75?{...f,arrows:[{...f.arrows[0]!,value:[Infinity,0]}]}:f;
  }} as unknown as Spec;
  const out=benchExport(broken,0,'',topic,build,stamp,run),record=JSON.parse(out.json),rows=table(out.csv);
  expect(out.invalidSamples).toBe(3);expect(record.invalidSamples).toBe(3);
  expect(record.samples[25]).toMatchObject({cursorDeg:null,validity:'invalid',reason:'cursor not a finite number at this position'});
  expect(record.samples[50]).toMatchObject({cursorDeg:null,coordinateSI:null,quantities:[],reading:null,validity:'invalid',reason:'could not be calculated at this position',arrows:[]});
  expect(record.samples[75]).toMatchObject({validity:'invalid',reason:'an arrow is not a finite number at this position'});
  expect(record.samples[75].arrows[0]).toEqual({arrow:1,kind:'v',quantity:'velocity',unit:'m/s',atMM:null,vectorSI:null,validity:'invalid',reason:'not a finite number at this position'});
  expect(out.csv).not.toMatch(/NaN|Infinity/);
  expect(rows.filter(r=>r.startsWith('50,'))).toEqual([`50,0.5,"","invalid","could not be calculated at this position","","","","","","","","","","","",${tail(`K99-bench-case-1-${id}.json`)}`]);
  expect(rows.find(r=>r.startsWith('75,'))).toContain('"invalid","not a finite number at this position",1,"velocity","","","","","",""');
});

it('tells the learner what happened, and refuses without the topic versions or a mismatched topic',async()=>{
  vi.stubGlobal('__TOMM_BUILD_INFO__',{...build,lockSha256:'c'.repeat(64),catalogueSha256:'d'.repeat(64)});
  const first=ref();
  expect(await saveBench(spec,0,'',topic,'csv',first)).toMatch(/^Downloaded K99-bench-case-1-[0-9a-f]{16}\.csv\.$/);
  expect(download).toHaveBeenLastCalledWith(expect.stringMatching(/^\uFEFF"sample"/),`K99-bench-case-1-${first.current!.exportId}.csv`,'text/csv;charset=utf-8');
  const nan={...spec,frame:(t:number)=>({...frame(t),cursor:t<0.02?Number.NaN:1})} as unknown as Spec;
  expect(await saveBench(nan,0,'',topic,'json',ref())).toBe('2 of 101 positions could not be calculated. They are marked “invalid” in the file, with the reason.');
  expect(download).toHaveBeenCalledTimes(2);
  expect(await saveBench(spec,0,'',null,'csv',ref())).toMatch(/could not be made/);
  expect(await saveBench(spec,0,'',{...topic,id:'K01'},'csv',ref())).toMatch(/could not be made/);
  vi.unstubAllGlobals();
  expect(await saveBench(spec,0,'',topic,'csv',ref())).toMatch(/could not be made/);
  expect(download).toHaveBeenCalledTimes(2);
});

it('gives the CSV and JSON of one state one export id and time, and a new pair when the state changes',async()=>{
  vi.stubGlobal('__TOMM_BUILD_INFO__',build);
  const press=ref(),files=()=>download.mock.calls.slice(-1)[0] as [string,string];
  await saveBench(spec,1,'note',topic,'csv',press);const csv=files(),pair=press.current!;
  await saveBench(spec,1,'note',topic,'json',press);const json=files();
  expect(press.current).toBe(pair);
  const record=JSON.parse(json[0]);
  expect(record).toMatchObject({exportId:pair.exportId,savedUtc:pair.savedUtc,csvFile:csv[1]});
  expect(json[1]).toBe(`K99-bench-case-2-${pair.exportId}.json`);
  expect(table(csv[0]).slice(1,-1).every(r=>r.endsWith(`"${json[1]}","${pair.exportId}","${pair.savedUtc}"`))).toBe(true);
  expect(record.case).toEqual({index:1,name:'Wider gap',notice:'Second',inputDescription:spec.badge});
  await saveBench(spec,1,'note, edited',topic,'json',press);
  expect(press.current!.exportId).not.toBe(pair.exportId);
  await saveBench(spec,0,'note, edited',topic,'json',press);
  expect(JSON.parse(files()[0]).case).toMatchObject({index:0,name:'Original',notice:'First'});
});

it('keeps a stamp for the same state and makes a new one, with the time of that press, for another',()=>{
  const at=new Date('2026-12-22T10:00:00Z'),one=nextStamp(null,'a',at);
  expect(one).toMatchObject({key:'a',savedUtc:'2026-12-22T10:00:00.000Z'});expect(one.exportId).toMatch(/^[0-9a-f]{16}$/);
  expect(nextStamp(one,'a',new Date())).toBe(one);
  const two=nextStamp(one,'b',new Date('2026-12-22T10:05:00Z'));
  expect(two.exportId).not.toBe(one.exportId);expect(two.savedUtc).toBe('2026-12-22T10:05:00.000Z');
});

it('refuses a case that cannot supply its run, inputs, solver settings, results or full-precision values, instead of exporting blanks',async()=>{
  const make=(s:unknown,r:BenchRun=run,t=topic)=>()=>benchExport(s as Spec,0,'',t,build,stamp,r);
  expect(make(spec)).not.toThrow();
  const without=(patch:object)=>({...spec,frame:(t:number)=>({...frame(t),...patch})});
  for(const s of [{...spec,results:[]},without({quantities:[]}),without({coordinateSI:undefined}),
    {...spec,frame:(t:number)=>t===0.5?{...frame(t),quantities:[{name:'other',valueSI:1,unitSI:'m'}]}:frame(t)}])expect(make(s)).toThrow();
  for(const patch of [{parametersSI:{}},{solverConfig:{}},{topicId:'K01'},{modelVersion:'0.2.0'}])expect(make(spec,{...run,input:{...run.input,...patch}})).toThrow();
  expect(make(spec,{...run,runId:''})).toThrow();
  expect(make(spec,{...run,result:{status:'infeasible',diagnostics:[]}})).toThrow();
  vi.stubGlobal('__TOMM_BUILD_INFO__',build);
  expect(await saveBench({...spec,run:undefined} as unknown as Spec,0,'',topic,'csv',ref())).toMatch(/could not be made/);
  expect(download).not.toHaveBeenCalled();
});

it('marks a value that is not finite invalid with its reason in both files',()=>{
  const out=benchExport({...spec,frame:(t:number)=>({...frame(t),quantities:[{name:'speed, "raw"',valueSI:t===0.5?Number.NaN:t/3,unitSI:'m/s'}]})} as unknown as Spec,0,'',topic,build,stamp,run);
  const row=JSON.parse(out.json).samples[50];
  expect(row).toMatchObject({validity:'invalid',reason:'speed, "raw" is not a finite number at this position'});
  expect(row.quantities).toEqual([{name:'speed, "raw"',valueSI:null,unitSI:'m/s',validity:'invalid',reason:'not a finite number at this position'}]);
  expect(out.invalidSamples).toBe(1);expect(out.csv).not.toMatch(/NaN/);
});

it('gives each value that is not finite its own reason in its own CSV cell',()=>{
  const two=(t:number)=>[{name:'one',valueSI:t===0.5?Number.NaN:1,unitSI:'m'},{name:'two',valueSI:t===0.5?Infinity:2,unitSI:'s'},{name:'three',valueSI:3,unitSI:'1'}];
  const out=benchExport({...spec,frame:(t:number)=>({...frame(t),quantities:two(t)})} as unknown as Spec,0,'',topic,build,stamp,run),rows=readCsv(out.csv);
  const why='invalid: not a finite number at this position';
  for(const row of rows)expect([row['value: one (m)'],row['value: two (s)'],row['value: three (1)'],row.validity]).toEqual(row.sample===50?[why,why,3,'invalid']:[1,2,3,'valid']);
  expect(JSON.parse(out.json).samples[50].quantities.map((q:{validity:string})=>q.validity)).toEqual(['invalid','invalid','valid']);
});

it('refuses a case result that is not finite and tells the learner which one, in both formats',async()=>{
  vi.stubGlobal('__TOMM_BUILD_INFO__',build);
  for(const valueSI of [Number.NaN,Infinity,-Infinity])for(const format of ['csv','json']){
    const s={...spec,results:[{name:'peak',valueSI:1,unitSI:'m/s'},{name:'greatest speed',valueSI,unitSI:'m/s'}]} as Spec;
    expect(()=>benchExport(s,0,'',topic,build,stamp,run)).toThrow();
    expect(await saveBench(s,0,'',topic,format,ref())).toBe('The file could not be made: this case has no number for the greatest speed. Your observation is still here.');
  }
  expect(download).not.toHaveBeenCalled();
});

/** A strict reader of the files the shared csv() writes: quoted text, plain numbers. */
function readCsv(text:string):Record<string,string|number>[]{
  const rows:(string|number)[][]=[[]];let i=1;
  while(i<text.length){
    if(text[i]==='"'){
      let cell='';i++;
      for(;;){if(text[i]==='"'){if(text[i+1]!=='"')break;i++;}cell+=text[i++];}
      i++;rows.at(-1)!.push(/^'[\s\uFEFF]*[=+\-@]/u.test(cell)?cell.slice(1):cell);
    }else{const end=/[,\r]/g;end.lastIndex=i;const j=end.exec(text)!.index;rows.at(-1)!.push(Number(text.slice(i,j)));i=j;}
    if(text[i]===',')i++;else{expect(text.slice(i,i+2)).toBe('\r\n');i+=2;if(i<text.length)rows.push([]);}
  }
  const [head,...body]=rows;
  expect(new Set(head).size).toBe(head!.length);
  return body.map(row=>{expect(row).toHaveLength(head!.length);return Object.fromEntries(head!.map((h,k)=>[h,row[k]!]));});
}
type Params=Record<string,number>;
interface Adapter{run(p:Params):Promise<BenchRun>;at(r:BenchRun,x:number|null):Record<string,unknown>}
const adapter=(a:unknown):Adapter=>{
  const x=a as {run:Adapter['run'];model:{kind:string;query?:(r:BenchRun,c:number)=>{status:string;data:Record<string,unknown>}}};
  return {run:p=>x.run(p),at:(r,c)=>{
    // a static model has its whole answer in the run, and no coordinate
    if(x.model.kind==='static'){expect(c).toBeNull();expect(r.result.status).toBe('valid');return (r.result as {data:Record<string,unknown>}).data;}
    const q=x.model.query!(r,c!);expect(q.status).toBe('valid');return q.data;}};
};
const size=(v:unknown)=>Math.hypot(...(v as [number,number]));
const first=(v:unknown)=>(v as [number,number])[0];
/** Each reading value as the run's own output, where the topic's own run holds it. */
interface Case{id:string;make:MakeSpec;/** the run of another topic that owns some of the numbers */owner?:(p:Params)=>{adapter:Adapter;input:Params};meta:{id:string;modelApiVersion:string;contentVersion:string};adapter:(choice:number)=>Adapter;outputs:(d:Record<string,unknown>,p:Params,choice:number,owned:Record<string,unknown>,x:number|null)=>number[]}
const CASES:Case[]=[
  {id:'K01',make:k01,meta:k01Meta,adapter:()=>adapter(fourBarVelocityRun),outputs:d=>[size(d.vA),size(d.vB)]},
  {id:'K02',make:k02,meta:k02Meta,adapter:()=>adapter(sliderCrankVelocityRun),outputs:(d,p)=>[Math.abs(first(d.vB)),(d.xMm as number)/1000,(Math.round(p.rodM!*1000)+40-(d.xMm as number))/1000]},
  {id:'K03',make:k03,meta:k03Meta,adapter:()=>adapter(shaperVelocityRun),outputs:d=>[size(d.B),d.vR as number,d.omegaL as number]},
  {id:'K04',make:k04,meta:k04Meta,adapter:c=>adapter(c===1?engineCentresRun:c===2?fourBarCentresRun:wheelRun),outputs:(d,_p,c)=>{
    const n=(k:string)=>d[k] as number,at=(k:string)=>(d[k] as {speed:number}).speed;
    return c===1?[(d.I13 as [number,number])[1]/1000,n('distA')/1000,n('omega3'),n('pistonSpeed')]:c===2?[n('d12')/1000,n('d14')/1000,n('ratio'),n('omega4')]:[at('contact'),n('centre'),at('side'),at('top'),n('omega')];
  }},
  // the speed of B comes from K01, the declared owner of the velocities
  {id:'K05',make:k05,meta:k05Meta,adapter:()=>adapter(fourBarAccelerationRun),
    owner:p=>({adapter:adapter(fourBarVelocityRun),input:{crankM:p.crankM!,couplerM:p.couplerM!,rockerM:p.rockerM!,frameM:p.frameM!,branch:p.branch!,omega2RadS:p.omega2RadS!,couplerFraction:0.5}}),outputs:(d,_p,_c,k01Run)=>[size(k01Run.vB),size(d.aB)]},
  // the velocity comes from K02, the declared owner of the velocities
  {id:'K06',make:k06,meta:k06Meta,adapter:()=>adapter(sliderCrankAccelerationRun),
    owner:p=>({adapter:adapter(sliderCrankVelocityRun),input:{crankM:p.crankM!,rodM:p.rodM!,omegaRadS:p.omegaRadS!}}),outputs:(d,_p,_c,k02Run)=>[first(k02Run.vB),first(d.aB),(d.xMm as number)/1000]},
  {id:'K07',make:k07,meta:k07Meta,adapter:()=>adapter(armRun),outputs:(d,_p,_c,_o,rho)=>[d.coriolis as number,d.towardPivot as number,rho!]},
];
const PER:Record<string,[string,number]>={'m/s':['m/s',1],'m/s²':['m/s²',1],'rad/s':['rad/s',1],mm:['m',1000],'°':['rad',180/Math.PI],s:['s',1]};
/** Every number with a unit in a sentence must be the rounding of one of the full-precision values. */
function covered(sentence:string,values:readonly Quantity[]):void{
  for(const m of sentence.matchAll(/(\d+(?:\.\d+)?) ?(rad\/s|m\/s²|m\/s|mm|°|s\b)/gu)){
    const [unit,scale]=PER[m[2]!]!,shown=Number(m[1]),half=0.5*10**-((m[1]!.split('.')[1]??'').length)+1e-9;
    expect(values.some(v=>v.unitSI===unit&&v.valueSI!==null&&Math.abs(Math.abs(v.valueSI*scale)-shown)<=half),`${m[0]} in "${sentence}"`).toBe(true);
  }
}

// No case on the bench today stands where a K04 centre is at infinity, so the same number functions are swept through such a position.
const DEG=Math.PI/180,LEVEL=Math.acos(-0.375);
it.each([
  {name:'engine',choice:1,pose:90*DEG,make:()=>engineCentresRun.source({crankM:0.04,rodM:0.14,omegaRadS:100}),at:(x:number)=>engineNumbers(engineCentres(40,140,x,100)),adapter:engineCentresRun,rest:[0,4]},
  {name:'four-bar',choice:2,pose:LEVEL,make:()=>fourBarCentresRun.source({crankM:0.06,couplerM:0.1,rockerM:0.07,frameM:0.12,omega2RadS:10}),at:(x:number)=>linkNumbers(fourBarCentres([60,100,70,120],x,10)),adapter:fourBarCentresRun,rest:[1,10]},
])('K04 $name: at a centre at infinity both files say not applicable with the reason, and the inputs still give the same run ID',async({choice,pose,make,at,adapter:made,rest})=>{
  const place=(t:number)=>pose+(t-0.5)*10*DEG,base=k04(choice),source=make(),captured=await source.capture();
  const s:Spec={...base,run:source,results:at(pose),frame:t=>({...base.frame(t),coordinateSI:place(t),quantities:at(place(t))})};
  const out=benchExport(s,choice,'',k04Meta,build,stamp,captured),record=JSON.parse(out.json),rows=readCsv(out.csv);
  const again=await adapter(made).run(record.inputSI);
  expect(again.runId).toBe(record.runId);expect(out.invalidSamples).toBe(0);
  const query=(x:number)=>(made as typeof engineCentresRun).model.query(again as never,x);
  const reason=query(record.samples[50].coordinateSI).diagnostics[0]!.message;
  for(const i of [49,50,51]){
    const sample=record.samples[i],row=rows.find(r=>r.sample===i)!,inCsv=(k:number)=>row[`value: ${sample.quantities[k].name} (${sample.quantities[k].unitSI})`];
    expect(sample.validity).toBe('valid');expect(row.validity).toBe('valid');
    for(const k of [0,1]){
      if(i===50){
        expect(sample.quantities[k]).toEqual({name:s.results[k]!.name,valueSI:null,unitSI:'m',validity:'not-applicable',reason});
        expect(inCsv(k)).toBe('not applicable: '+reason);
      }else{
        expect(query(sample.coordinateSI).diagnostics).toEqual([]);
        expect(sample.quantities[k].validity).toBe('valid');expect(Math.abs(sample.quantities[k].valueSI)).toBeGreaterThan(0);expect(inCsv(k)).toBe(sample.quantities[k].valueSI);
      }
    }
    for(const k of [2,3])expect(sample.quantities[k].validity).toBe('valid');
  }
  for(const k of [0,1]){
    expect(record.caseResults[k]).toMatchObject({valueSI:null,validity:'not-applicable',reason});
    expect(rows[0]![`case result: ${s.results[k]!.name} (m)`]).toBe('not applicable: '+reason);
    expect(record.samples[50].quantities[k+2].valueSI).toBeCloseTo(rest[k]!,9);
  }
});

it('covers every topic that has a bench',()=>{
  const benches=readdirSync('topics').filter(d=>existsSync(`topics/${d}/bench.ts`)).map(d=>d.split('-')[0]);
  expect(CASES.map(c=>c.id)).toEqual(benches.sort());
});

describe.each(CASES)('$id bench export',({make,meta,adapter:of,owner,outputs})=>{
  const versions={id:meta.id,modelApiVersion:meta.modelApiVersion,contentVersion:meta.contentVersion};
  it.each([0,1,2,3])('case %i: both files give back the inputs, solver settings, run ID and full-precision values, and the inputs give the same run ID',async choice=>{
    const s=make(choice),captured=await s.run.capture(),out=benchExport(s,choice,'What I saw.',versions,build,stamp,captured);
    const record=JSON.parse(out.json),rows=readCsv(out.csv),a=of(choice);
    expect(record).toMatchObject({
      exportSchema:'tomm-strobe-bench',exportSchemaVersion:BENCH_EXPORT_SCHEMA,topic:versions,
      app:{commit:build.commit,buildId:build.buildId,mode:'preview'},exportId:id,savedUtc:saved,convention:'K-xy-ccw-v1',
      case:{index:choice,name:['Original',...s.cards][choice],notice:s.cases[choice],inputDescription:s.badge},assumptions:'Ideal rigid mechanism in plane',
      observation:'What I saw.',sampling:{coordinate:'fraction of cycle',from:0,to:1,samples:101},csvFile:out.names.csv,invalidSamples:0,runResult:{status:'valid'},
    });
    expect(record.units).toMatchObject({fraction:'1',cursorDeg:'deg',atMM:'mm',vectorSI:{v:'m/s','Δv':'m/s',a:'m/s²',n:'m/s²',c:'m/s²'}});
    // JSON: the whole snapshot can be rebuilt, hashes to the recorded run ID, and is what the adapter makes from the inputs alone
    const snapshot={topicId:record.topic.id,modelId:record.model.modelId,modelVersion:record.model.modelVersion,schemaVersion:record.model.schemaVersion,
      conventionId:record.convention,parametersSI:record.inputSI,solverConfig:record.solverConfig};
    expect(await snapshotIdentity(snapshot)).toBe(record.runId);
    const again=await a.run(record.inputSI);
    expect(again.runId).toBe(record.runId);expect(again.input).toEqual(snapshot);
    const owns=owner?.(record.inputSI),ownerRun=owns&&await owns.adapter.run(owns.input);
    // CSV: the same inputs and settings, from the headers and their units
    const row0=rows[0]!,named=(p:string,k:string,f:{label:string;unitSI:string})=>row0[p+': '+f.label+(f.unitSI?` (${f.unitSI})`:'')]??`missing ${k}`;
    const fromCsv=Object.fromEntries(Object.entries(record.inputFields).map(([k,f])=>[k,named('input',k,f as {label:string;unitSI:string})]));
    expect(fromCsv).toEqual(record.inputSI);
    expect((await a.run(fromCsv as Params)).runId).toBe(row0['run id']);
    expect(Object.fromEntries(Object.entries(record.solverFields).map(([k,f])=>[k,named('solver',k,f as {label:string;unitSI:string})]))).toEqual(record.solverConfig);
    expect(rows.every(r=>r['run id']===record.runId&&r['export id']===id&&r['saved (UTC)']===saved&&r['companion JSON']===out.names.json&&r.validity==='valid'&&r['model version']===meta.modelApiVersion)).toBe(true);
    // results behind the sentences
    for(const [k,q] of s.results.entries()){
      expect(record.caseResults[k]).toEqual({...q,validity:'valid'});
      expect(row0[`case result: ${q.name} (${q.unitSI})`]).toBe(q.valueSI);
    }
    const inputs=Object.entries(s.run.parameters).map(([k,f])=>({name:f.label,valueSI:captured.input.parametersSI[k]!,unitSI:f.unitSI}));
    for(const sentence of [s.outcome,...s.why])covered(sentence,[...s.results,...inputs]);
    // every position: the exported number is the bench's own, is the run's own output there, and stands behind the reading
    expect(record.samples).toHaveLength(101);
    for(let i=0;i<=100;i++){
      const f=s.frame(i/100),sample=record.samples[i],row=rows.find(r=>r.sample===i)!;
      const zero=(x:number|null)=>x===0?0:x; // JSON and CSV have no negative zero
      expect(sample).toMatchObject({fraction:i/100,cursorDeg:f.cursor,validity:'valid',reading:f.read});
      expect(sample.quantities).toEqual(f.quantities.map(q=>({...q,valueSI:zero(q.valueSI),validity:'valid'})));
      expect(f.quantities.map(q=>row[`value: ${q.name} (${q.unitSI})`])).toEqual(f.quantities.map(q=>zero(q.valueSI)));
      expect(sample.arrows.map((x:{vectorSI:number[]})=>x.vectorSI)).toEqual((f.arrows??[]).map(x=>[zero(x.value[0]),zero(x.value[1])]));
      covered(f.read,[...f.quantities,...inputs]);
      const {runCoordinate}=record.sampling;
      if(runCoordinate)expect(row[`coordinate: ${runCoordinate.label} (${runCoordinate.unitSI})`]).toBe(sample.coordinateSI);
      else{expect(s.run.coordinate).toBeNull();expect(record.sampling.runCoordinateReason).toMatch(/no coordinate/);expect(Object.keys(row).some(k=>k.startsWith('coordinate: '))).toBe(false);}
      const values=outputs(a.at(again,sample.coordinateSI),record.inputSI,choice,owns?owns.adapter.at(ownerRun!,sample.coordinateSI):{},sample.coordinateSI);
      expect(values).toHaveLength(sample.quantities.length);
      for(const [k,value] of values.entries())expect(sample.quantities[k].valueSI,`${f.quantities[k]!.name} at ${i}`).toBe(zero(value));
    }
  });
  it('gives each case with its own inputs its own run ID',async()=>{
    const runs=await Promise.all([0,1,2,3].map(c=>make(c).run.capture()));
    const inputs=runs.map(r=>JSON.stringify([r.input.modelId,r.input.parametersSI]));
    expect(new Set(runs.map(r=>r.runId)).size).toBe(new Set(inputs).size);
  });
});
