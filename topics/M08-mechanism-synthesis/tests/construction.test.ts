import {it,expect} from 'vitest';
import {buildDyadRun,dyadSnapshot} from '../model';
import {addChord,beginConstruction,checkConstruction,checkMeasuredConstruction,drawCircle,drawCircleThroughLocation,intersectLines,measureConstruction,measuredDistances,placeCenter,selectOffsetCenter,setLineEquation,setLineThroughPoint,setMidpoint,setPerpendicular,validateConstruction,validateMeasurements} from '../construction';
import type {Dyad2,Dyad3} from '../model';
const two:Dyad2={pointsSI:[[0,0],[.06,0]],offsetSI:.04};
const three:Dyad3={pointsSI:[[0,0],[.06,0],[0,.08]]};
it('two-position learner construction is not a solved-centre shortcut',async()=>{
  const run=await buildDyadRun(dyadSnapshot(two,'M08-dyad2-exact'));
  let c=beginConstruction(two);expect(checkConstruction(c,run).ok).toBe(false);
  c=addChord(c,two,0,1);c=setMidpoint(c,two,0,[.029,.001]);
  c=setPerpendicular(c,two,0);c=selectOffsetCenter(c,two,.04);c=drawCircle(c,two,0);
  expect(checkConstruction(c,run).message).toContain('midpoint');
  c=setMidpoint(c,two,0);expect(c.center).toBeNull();expect(c.circle).toBeNull();
  c=setPerpendicular(c,two,0);c=selectOffsetCenter(c,two,-.04);c=drawCircle(c,two,0);
  expect(checkConstruction(c,run).ok).toBe(false);
  c=selectOffsetCenter(c,two,.04);c=drawCircle(c,two,1);
  expect(checkConstruction(c,run,true).ok).toBe(true);
  for(const d of measuredDistances(c,two))expect(d).toBeCloseTo(.05,12);
  expect(Object.isFrozen(c.chords[0]!.line!.direction)).toBe(true);
  expect(()=>validateConstruction({...c,extra:true},two)).toThrow();
  expect(()=>validateConstruction(c,{...two,offsetSI:-.04})).toThrow();
  expect(checkConstruction({...c,chords:[]},run).ok).toBe(false);
});
it('keyboard line equation, selected parents, distinct bisectors and physical accuracy',async()=>{
  const run=await buildDyadRun(dyadSnapshot(three,'M08-dyad3-exact'));
  let c=beginConstruction(three);c=addChord(c,three,0,1);
  expect(()=>addChord(c,three,1,0)).toThrow();
  c=setMidpoint(c,three,0);c=setLineEquation(c,three,0,1,0,.03);
  c=addChord(c,three,1,2);c=setMidpoint(c,three,1);c=setPerpendicular(c,three,1);
  c=intersectLines(c,three);c=drawCircle(c,three,0);
  expect(checkConstruction(c,run).ok).toBe(true);
  expect(checkConstruction(c,run,true).ok).toBe(false); // guided pair is fixed
  c=placeCenter(c,three,[.03,.04]);c=drawCircle(c,three,0,.051);
  expect(checkConstruction(c,run).ok).toBe(false);
  c=drawCircle(c,three,0,.05);expect(checkConstruction(c,run).ok).toBe(true);
  c=setLineEquation(c,three,0,1,0,.031);c=intersectLines(c,three);c=drawCircle(c,three,0);
  expect(checkConstruction(c,run).ok).toBe(false);
});
it('no graphical credit for mathematically rejected target data',async()=>{
  const p:Dyad3={pointsSI:[[0,0],[.06,0],[.12,0]]};
  const run=await buildDyadRun(dyadSnapshot(p,'M08-dyad3-exact'));
  let c=beginConstruction(p);c=addChord(c,p,0,1);c=setMidpoint(c,p,0);c=setPerpendicular(c,p,0);
  c=addChord(c,p,0,2);c=setMidpoint(c,p,1);c=setPerpendicular(c,p,1);
  expect(()=>intersectLines(c,p)).toThrow();
  expect(checkConstruction(c,run).ok).toBe(false);
});

it('measurement is explicit and depends on the complete learner object graph',async()=>{
 const run=await buildDyadRun(dyadSnapshot(two,'M08-dyad2-exact'));
 let c=beginConstruction(two);c=addChord(c,two,0,1);c=setMidpoint(c,two,0);c=setPerpendicular(c,two,0);c=selectOffsetCenter(c,two,.04);c=drawCircle(c,two,0);
 expect(checkMeasuredConstruction(c,null,run).ok).toBe(false);
 const m=measureConstruction(c,two);expect(checkMeasuredConstruction(c,m,run).ok).toBe(true);
 const alternate=drawCircle(c,two,1);expect(checkConstruction(alternate,run).ok).toBe(true);expect(checkMeasuredConstruction(alternate,m,run).ok).toBe(false);
 expect(()=>validateMeasurements({...m,distancesSI:[0,.05]},c,two)).toThrow();
 c=setMidpoint(c,two,0);expect(c.chords[0]!.line).toBeNull();expect(c.center).toBeNull();expect(c.circle).toBeNull();
});
it('pointer-coordinate equivalents use only learner midpoint and line, no hidden snapping',async()=>{
 const run=await buildDyadRun(dyadSnapshot(two,'M08-dyad2-exact'));
 let c=beginConstruction(two);c=addChord(c,two,0,1);c=setMidpoint(c,two,0,[.03,0]);c=setLineThroughPoint(c,two,0,[.03,.01]);c=placeCenter(c,two,[.03,.04]);c=drawCircleThroughLocation(c,two,[0,0]);
 expect(checkMeasuredConstruction(c,measureConstruction(c,two),run).ok).toBe(true);
 c=setLineThroughPoint(c,two,0,[.04,.01]);expect(c.center).toBeNull();expect(c.circle).toBeNull();expect(()=>setLineThroughPoint(c,two,0,[.03,0])).toThrow();
});
it('angle, midpoint, radius and signed offset checks retain physical units',async()=>{
 const run=await buildDyadRun(dyadSnapshot(two,'M08-dyad2-exact'));
 let c=beginConstruction(two);c=addChord(c,two,0,1);c=setMidpoint(c,two,0);c=setPerpendicular(c,two,0);c=selectOffsetCenter(c,two,.04);c=drawCircle(c,two,0);
 const base=c;const adjust=(angle:number)=>({...base,chords:[{...base.chords[0]!,line:{point:base.chords[0]!.midpoint!,direction:[Math.sin(angle*Math.PI/180),Math.cos(angle*Math.PI/180)]}}]});
 // Use a line passing through the learner centre to isolate the angle error in a 1 mm offset case separately.
 expect(checkConstruction(adjust(.201),run).message).toContain('perpendicular');
 expect(checkConstruction({...base,chords:[{...base.chords[0]!,midpoint:[.030101,0]}]},run).message).toContain('midpoint');
 expect(checkConstruction({...base,circle:{...base.circle!,radiusM:.050101}},run).ok).toBe(false);
 expect(checkConstruction({...base,center:{...base.center!,point:[.03,.039899]}},run).message).toContain('offset');
});
