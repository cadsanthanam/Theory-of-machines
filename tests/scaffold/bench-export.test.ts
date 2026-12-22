// Strobe bench export (master E2). What the bench contract cannot carry yet (input SI values, solver configuration, run ID,
// full-precision values shown only as reading text) is recorded as absent with a reason; see benchExport in Bench.tsx.
import {it,expect,vi,afterEach} from 'vitest';
const download=vi.hoisted(()=>vi.fn());
vi.mock('../../src/shared/review-notebook',async original=>({...await original<object>(),downloadText:download}));
const {benchExport,saveBench,nextStamp,BENCH_EXPORT_SCHEMA}=await import('../../src/shared/plant/bench/Bench');
import type {Spec} from '../../src/shared/plant/bench/spec';
import type {BenchStamp} from '../../src/shared/plant/bench/Bench';
// Read-only use of a real Chapter 2 bench and its manifest.
import {bench as k02} from '../../topics/K02-slider-crank-velocity/bench';
import {metadata as k02Meta} from '../../topics/K02-slider-crank-velocity/topic';

afterEach(()=>{download.mockReset();vi.unstubAllGlobals();});
// A hand-written spec whose readings exercise quoting and spreadsheet formulas. Not a Chapter 2 model.
const readings=['=HYPERLINK("x")','+1 m/s','-2 m/s','@cell','Slider "B" · 0.50 m/s','A, B · 1.0 m/s²'];
const frame=(t:number)=>({parts:[],handle:[0,0],pivot:[0,0],cursor:360*t/3,read:readings[Math.round(t*100)%readings.length]!,
  arrows:[{at:[10,20],value:[0.1,-0.2],kind:'v',max:1},{at:[1/3,2],value:[Math.PI,-1e-17],kind:'a',max:1}]});
const spec={id:'K99',badge:'Crank 2.0 rad/s',cards:['Wider gap'],cases:['First','Second'],frame} as unknown as Spec;
const topic={id:'K99',modelApiVersion:'0.1.0',contentVersion:'0.3.0'};
const build={commit:'a'.repeat(40),buildId:'b'.repeat(64),mode:'preview'} as const;
const saved='2026-12-22T09:30:00.000Z',id='0123456789abcdef',stamp={exportId:id,savedUtc:saved};
const ref=():{current:BenchStamp|null}=>({current:null});
const tail=(json:string)=>`"${json}","${id}","${saved}"`;
const deg=(i:number)=>String(360*(i/100)/3);
const table=(csv:string)=>{expect(csv.startsWith('\uFEFF')).toBe(true);return csv.slice(1).split('\r\n');};
const HEADER='"sample","fraction of cycle (1)","cursor (deg)","validity","reason","arrow","quantity","point x (mm)","point y (mm)","x component (m/s)","y component (m/s)","x component (m/s²)","y component (m/s²)","reading (display text, rounded)","companion JSON","export id","saved (UTC)"';

it('writes a BOM-marked CSV with units in headers, validity, full precision, quoting, formula guard and its JSON name',()=>{
  const {csv,names}=benchExport(spec,1,'note',topic,build,stamp);
  expect(names).toEqual({csv:`K99-bench-case-2-${id}.csv`,json:`K99-bench-case-2-${id}.json`});
  const rows=table(csv);
  expect(rows[0]).toBe(HEADER);
  expect(rows).toHaveLength(1+101*2+1);expect(rows.at(-1)).toBe('');
  expect(rows[1]).toBe(`0,0,0,"valid","",1,"velocity",10,20,0.1,-0.2,"","","'=HYPERLINK(""x"")",${tail(`K99-bench-case-2-${id}.json`)}`);
  expect(rows[2]).toBe(`0,0,0,"valid","",2,"acceleration",${String(1/3)},2,"","",${String(Math.PI)},-1e-17,"'=HYPERLINK(""x"")",${tail(`K99-bench-case-2-${id}.json`)}`);
  expect(rows[3]).toBe(`1,0.01,${deg(1)},"valid","",1,"velocity",10,20,0.1,-0.2,"","","'+1 m/s",${tail(`K99-bench-case-2-${id}.json`)}`);
  expect(rows[5]!.endsWith(`"'-2 m/s",${tail(`K99-bench-case-2-${id}.json`)}`)).toBe(true);
  expect(rows[7]!.endsWith(`"'@cell",${tail(`K99-bench-case-2-${id}.json`)}`)).toBe(true);
  expect(rows[9]!.endsWith(`"Slider ""B"" · 0.50 m/s",${tail(`K99-bench-case-2-${id}.json`)}`)).toBe(true);
  expect(csv).not.toContain('\\"');
});

it('marks non-finite values and failed positions invalid with a reason, never a silent null or NaN',()=>{
  const broken={...spec,frame:(t:number)=>{
    if(t===0.5)throw Error('no pose');
    const f=frame(t);return t===0.25?{...f,cursor:Number.NaN}:t===0.75?{...f,arrows:[{...f.arrows[0]!,value:[Infinity,0]}]}:f;
  }} as unknown as Spec;
  const out=benchExport(broken,0,'',topic,build,stamp),record=JSON.parse(out.json),rows=table(out.csv);
  expect(out.invalidSamples).toBe(3);expect(record.invalidSamples).toBe(3);
  expect(record.samples[25]).toMatchObject({cursorDeg:null,validity:'invalid',reason:'cursor not a finite number at this position'});
  expect(record.samples[50]).toMatchObject({cursorDeg:null,reading:null,validity:'invalid',reason:'could not be calculated at this position',arrows:[]});
  expect(record.samples[75]).toMatchObject({validity:'invalid',reason:'an arrow is not a finite number at this position'});
  expect(record.samples[75].arrows[0]).toEqual({arrow:1,kind:'v',quantity:'velocity',unit:'m/s',atMM:null,vectorSI:null,validity:'invalid',reason:'not a finite number at this position'});
  expect(out.csv).not.toMatch(/NaN|Infinity/);
  expect(rows.filter(r=>r.startsWith('50,'))).toEqual([`50,0.5,"","invalid","could not be calculated at this position","","","","","","","","","",${tail(`K99-bench-case-1-${id}.json`)}`]);
  expect(rows.find(r=>r.startsWith('75,'))).toContain('"invalid","not a finite number at this position",1,"velocity","","","","","",""');
});

it('tells the learner what happened, and refuses without the topic versions or a mismatched topic',()=>{
  vi.stubGlobal('__TOMM_BUILD_INFO__',{...build,lockSha256:'c'.repeat(64),catalogueSha256:'d'.repeat(64)});
  const first=ref();
  expect(saveBench(spec,0,'',topic,'csv',first)).toMatch(/^Downloaded K99-bench-case-1-[0-9a-f]{16}\.csv\.$/);
  expect(download).toHaveBeenLastCalledWith(expect.stringMatching(/^\uFEFF"sample"/),`K99-bench-case-1-${first.current!.exportId}.csv`,'text/csv;charset=utf-8');
  const nan={...spec,frame:(t:number)=>({...frame(t),cursor:t<0.02?Number.NaN:1})} as unknown as Spec;
  expect(saveBench(nan,0,'',topic,'json',ref())).toBe('2 of 101 positions could not be calculated. They are marked “invalid” in the file, with the reason.');
  expect(download).toHaveBeenCalledTimes(2);
  expect(saveBench(spec,0,'',null,'csv',ref())).toMatch(/could not be made/);
  expect(saveBench(spec,0,'',{...topic,id:'K01'},'csv',ref())).toMatch(/could not be made/);
  vi.unstubAllGlobals();
  expect(saveBench(spec,0,'',topic,'csv',ref())).toMatch(/could not be made/);
  expect(download).toHaveBeenCalledTimes(2);
});

it('gives the CSV and JSON of one state one export id and time, and a new pair when the state changes',()=>{
  vi.stubGlobal('__TOMM_BUILD_INFO__',build);
  const press=ref(),files=()=>download.mock.calls.slice(-1)[0] as [string,string];
  saveBench(spec,1,'note',topic,'csv',press);const csv=files(),pair=press.current!;
  saveBench(spec,1,'note',topic,'json',press);const json=files();
  expect(press.current).toBe(pair);
  const record=JSON.parse(json[0]);
  expect(record).toMatchObject({exportId:pair.exportId,savedUtc:pair.savedUtc,csvFile:csv[1]});
  expect(json[1]).toBe(`K99-bench-case-2-${pair.exportId}.json`);
  expect(table(csv[0]).slice(1,-1).every(r=>r.endsWith(`"${json[1]}","${pair.exportId}","${pair.savedUtc}"`))).toBe(true);
  expect(record.case).toEqual({index:1,name:'Wider gap',notice:'Second',inputDescription:spec.badge});
  saveBench(spec,1,'note, edited',topic,'json',press);
  expect(press.current!.exportId).not.toBe(pair.exportId);
  saveBench(spec,0,'note, edited',topic,'json',press);
  expect(JSON.parse(files()[0]).case).toMatchObject({index:0,name:'Original',notice:'First'});
});

it('keeps a stamp for the same state and makes a new one, with the time of that press, for another',()=>{
  const at=new Date('2026-12-22T10:00:00Z'),one=nextStamp(null,'a',at);
  expect(one).toMatchObject({key:'a',savedUtc:'2026-12-22T10:00:00.000Z'});expect(one.exportId).toMatch(/^[0-9a-f]{16}$/);
  expect(nextStamp(one,'a',new Date())).toBe(one);
  const two=nextStamp(one,'b',new Date('2026-12-22T10:05:00Z'));
  expect(two.exportId).not.toBe(one.exportId);expect(two.savedUtc).toBe('2026-12-22T10:05:00.000Z');
});

it('records every E2 field it can provide for a real bench (K02), and states the ones it cannot',()=>{
  const versions={id:k02Meta.id,modelApiVersion:k02Meta.modelApiVersion,contentVersion:k02Meta.contentVersion};
  const s=k02(1),out=benchExport(s,1,'Rod length changes the slider speed.',versions,build,stamp),record=JSON.parse(out.json);
  expect(record).toMatchObject({
    exportSchema:'tomm-strobe-bench',exportSchemaVersion:BENCH_EXPORT_SCHEMA,
    topic:{id:'K02',modelApiVersion:k02Meta.modelApiVersion,contentVersion:k02Meta.contentVersion},
    app:{commit:build.commit,buildId:build.buildId,mode:'preview'},exportId:id,savedUtc:saved,convention:'K-xy-ccw-v1',
    case:{index:1,name:'Shorter rod',notice:s.cases[1],inputDescription:s.badge},assumptions:'Ideal rigid mechanism in plane',
    observation:'Rod length changes the slider speed.',
    sampling:{coordinate:'fraction of cycle',from:0,to:1,samples:101},csvFile:`K02-bench-case-2-${id}.csv`,invalidSamples:0,
    inputSI:null,solverConfig:null,runId:null,
  });
  for(const reason of ['inputSIReason','solverConfigReason','runIdReason'])expect(record[reason]).toMatch(/^not available: /);
  expect(record.units).toMatchObject({fraction:'1',cursorDeg:'deg',atMM:'mm',vectorSI:{v:'m/s','Δv':'m/s',a:'m/s²',n:'m/s²',c:'m/s²'}});
  expect(record.samples).toHaveLength(101);
  // Full precision: the JSON holds exactly what the bench computed for each position.
  for(const i of [0,37,100]){
    const f=s.frame(i/100),row=record.samples[i];
    expect(row).toMatchObject({sample:i,fraction:i/100,cursorDeg:f.cursor,validity:'valid',reading:f.read});
    expect(row.arrows.map((a:{vectorSI:number[]})=>a.vectorSI)).toEqual((f.arrows??[]).map(a=>[a.value[0],a.value[1]]));
  }
  const rows=table(out.csv);
  expect(rows[0]).toBe(HEADER);
  expect(rows.slice(1,-1).every(r=>r.endsWith(','+tail(`K02-bench-case-2-${id}.json`)))).toBe(true);
  expect(rows.slice(1,-1).every(r=>r.includes(',"valid",'))).toBe(true);
});
