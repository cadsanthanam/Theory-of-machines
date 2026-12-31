import {describe,expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {EngineSchematic} from '../../../src/shared/plant/engine/EngineSchematic';
import {FRAME,NAME_DEG,PARTS,markOf,nameFeedback,namedAll,namedCount,nearestMark,partOf} from '../parts';
import type {Named} from '../parts';
import {CONDITION,schematicAt} from '../station';

const drawing=renderToStaticMarkup(<EngineSchematic {...schematicAt(NAME_DEG)}/>);
const ids=PARTS.map(p=>p.id);
const everything:Named=Object.fromEntries(ids.map(id=>[id,id]));
describe('the marks stand on the parts of the shared engine drawing',()=>{
 it('uses the same drawing frame, so a mark lands where the drawing has the part',()=>{
  expect(drawing).toContain(`viewBox="${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}"`);
 });
 it('points the joint marks at the pins the drawing draws, and the bar marks at points on the bars',()=>{
  const pins=[...drawing.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="4"/g)].map(m=>[Number(m[1]),Number(m[2])]);
  expect(pins).toHaveLength(3);
  (['bearing','crankpin','pistonpin'] as const).forEach((id,i)=>partOf(id).at.forEach((v,k)=>expect(v,id).toBeCloseTo(pins[i]![k]!,9)));
  const bars=[...drawing.matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"[^>]*stroke-width="5"/g)].map(m=>m.slice(1,5).map(Number));
  expect(bars).toHaveLength(2);
  (['crank','rod'] as const).forEach((id,i)=>{const [x,y]=partOf(id).at,[a,b,c,d]=bars[i]! as [number,number,number,number];
   expect(Math.hypot(x-a,y-b)+Math.hypot(x-c,y-d),id).toBeCloseTo(Math.hypot(a-c,b-d),9);expect(Math.min(Math.hypot(x-a,y-b),Math.hypot(x-c,y-d))).toBeGreaterThan(10);});
  const block=/<rect x="([-\d.]+)" y="([-\d.]+)" width="32" height="24"/.exec(drawing)!,[bx,by]=[Number(block[1]),Number(block[2])];
  const [px,py]=partOf('piston').at;expect(px>bx&&px<bx+32&&py>by&&py<by+24).toBe(true);
  const rail=/<rect x="([-\d.]+)" y="-4" width="([-\d.]+)" height="8"/.exec(drawing)!,[fx,fy]=partOf('frame').at;
  expect(fx>bx+32&&fx<Number(rail[1])+Number(rail[2])&&Math.abs(fy)<4).toBe(true); // on the guide, clear of the block
  const [cx,cy]=partOf('cylinder').at;expect(cx).toBeCloseTo(bx+32,9);expect(Math.abs(cy)).toBeLessThanOrEqual(4); // where block and guide touch
 });
 it('keeps the numbers inside the drawing and clear of each other, also on a phone 270 px wide',()=>{
  const r=11/(270/FRAME.w);
  for(const p of PARTS){
   expect(p.chip[0]-r,p.id).toBeGreaterThanOrEqual(FRAME.x);expect(p.chip[0]+r,p.id).toBeLessThanOrEqual(FRAME.x+FRAME.w);
   expect(p.chip[1]-r,p.id).toBeGreaterThanOrEqual(FRAME.y);expect(p.chip[1]+r,p.id).toBeLessThanOrEqual(FRAME.y+FRAME.h);
   for(const q of PARTS)if(q!==p)expect(Math.hypot(p.chip[0]-q.chip[0],p.chip[1]-q.chip[1]),p.id+' and '+q.id).toBeGreaterThan(2*r);
  }
 });
 it('takes a tap on a number or on its point as that mark, and a tap far from both as nothing',()=>{
  for(const p of PARTS){expect(nearestMark(p.chip[0],p.chip[1],10)).toBe(p.id);expect(nearestMark(p.at[0]+.5,p.at[1],10)).toBe(p.id);}
  expect(nearestMark(-50,85,10)).toBeNull();
 });
});
describe('the names and the feedback',()=>{
 it('has four links and four joints, each joint between two of the links, closing one loop',()=>{
  const links=PARTS.filter(p=>p.kind==='link').map(p=>p.id),js=PARTS.filter(p=>p.kind==='joint');
  expect(links).toEqual(['frame','crank','rod','piston']);expect(js.map(j=>j.pair)).toEqual(['R','R','R','P']);
  for(const id of links)expect(js.filter(j=>j.joins!.includes(id)),id).toHaveLength(2);
 });
 it('gives no name away in a clue',()=>{
  for(const p of PARTS){for(const q of PARTS)expect(p.clue.toLowerCase(),p.id).not.toContain(q.name.toLowerCase());expect(p.clue).not.toMatch(/crank|rod\b|piston|cylinder|bearing|frame/i);}
 });
 it('says what the wrong name is and whether the slip was link for joint, joint for link, or the wrong one of its kind',()=>{
  const all=new Set<string>();
  for(const m of ids)for(const p of ids){
   const text=nameFeedback(m,p);all.add(text);
   if(m===p){expect(text).toMatch(/^Correct\. /);expect(text).toContain(partOf(m).is);continue;}
   expect(text.startsWith('Not quite. '+partOf(p).is)).toBe(true);expect(text).toContain('mark '.concat(String(markOf(m))).replace(/^m/,text.includes('Mark ')?'M':'m'));
   expect(text).toContain(partOf(m).kind===partOf(p).kind?`different ${partOf(m).kind}`:partOf(m).kind==='link'?'is on a link':'is on a joint');
  }
  expect(all.size).toBe(64);
  expect(nameFeedback('cylinder','cylinder')).toContain('sliding pair in the assembled engine');expect(nameFeedback('bearing','bearing')).toContain('turning pair');
 });
 it('sums up only when all eight are named, with the counts and the condition on the piston',()=>{
  expect(namedAll({})).toBe('');expect(namedAll({...everything,rod:'crank'})).toBe('');expect(namedCount({...everything,rod:'crank'})).toBe(7);
  expect(namedAll(everything)).toBe('You named 4 links and 4 joints: 3 turning pairs and 1 sliding pair. The frame counts as a link although it stands still. The links form a loop, so this is a closed kinematic chain. '+CONDITION);
 });
});
