// Strobe bench export (master E2): shared CSV quoting and formula guard, units in headers, build identity and UTC time.
import {it,expect} from 'vitest';
import {benchExport} from '../../src/shared/plant/bench/Bench';
import type {Spec} from '../../src/shared/plant/bench/spec';

// A hand-written spec whose readings exercise quoting and spreadsheet formulas. Not a Chapter 2 model.
const readings=['=HYPERLINK("x")','+1 m/s','-2 m/s','@cell','Slider "B" · 0.50 m/s','A, B · 1.0 m/s²'];
const spec={
  id:'K99',badge:'Crank 2.0 rad/s',
  frame:(t:number)=>({parts:[],handle:[0,0],pivot:[0,0],cursor:360*t/3,read:readings[Math.round(t*100)%readings.length]!,
    arrows:[{at:[10,20],value:[0.1,-0.2],kind:'v',max:1}]}),
} as unknown as Spec;
const build={commit:'a'.repeat(40),buildId:'b'.repeat(64),mode:'preview'} as const;
const saved='2026-12-22T09:30:00.000Z';
const deg=(i:number)=>String(360*(i/100)/3);
const lines=(text:string)=>text.split('\r\n');

it('writes CSV with units in the headers, doubled quotes, a formula guard and full precision',()=>{
  const {csv}=benchExport(spec,1,'note',build,saved);
  const rows=lines(csv);
  expect(rows[0]).toBe('"fraction of cycle (no unit)","cursor (deg)","reading (units as written)"');
  expect(rows).toHaveLength(103);expect(rows.at(-1)).toBe('');
  expect(rows[1]).toBe(`0,0,"'=HYPERLINK(""x"")"`);
  expect(rows[2]).toBe(`0.01,${deg(1)},"'+1 m/s"`);
  expect(rows[3]).toBe(`0.02,${deg(2)},"'-2 m/s"`);
  expect(rows[4]).toBe(`0.03,${deg(3)},"'@cell"`);
  expect(rows[5]).toBe(`0.04,${deg(4)},"Slider ""B"" · 0.50 m/s"`);
  expect(rows[6]).toBe(`0.05,${deg(5)},"A, B · 1.0 m/s²"`);
  expect(csv).not.toContain('\\"');
  expect(rows[101]!.startsWith('1,120,')).toBe(true);
});

it('records the build commit and mode, a UTC save time, units and sampling, and no invented run identity',()=>{
  const record=JSON.parse(benchExport(spec,1,'My observation',build,saved).json);
  expect(record.app).toEqual({commit:build.commit,buildId:build.buildId,mode:'preview'});
  expect(benchExport(spec,1,'',{...build,mode:'production'},saved).json).toContain('"mode": "production"');
  expect(record.savedUtc).toBe(saved);
  expect(record).toMatchObject({topicId:'K99',case:1,input:'Crank 2.0 rad/s',observation:'My observation',convention:'K-xy-ccw-v1'});
  expect(record.sampling).toMatchObject({coordinate:'fraction',from:0,to:1,samples:101});
  expect(record.units).toMatchObject({cursorDegrees:'deg',atMM:'mm',vector:{v:'m/s',a:'m/s²'}});
  expect(record.rows).toHaveLength(101);
  expect(record.rows[1]).toEqual({fraction:0.01,cursorDegrees:360*(1/100)/3,reading:'+1 m/s',arrowsSI:[{kind:'v',atMM:[10,20],vector:[0.1,-0.2]}]});
  expect(record).not.toHaveProperty('runId');expect(record).not.toHaveProperty('version');
});

it('refuses a nonfinite coordinate instead of writing it',()=>{
  const broken={...spec,frame:(t:number)=>({...spec.frame(t),cursor:Number.NaN})} as Spec;
  expect(()=>benchExport(broken,0,'',build,saved)).toThrow(/Nonfinite/);
});
