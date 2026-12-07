import {describe,it,expect} from 'vitest';
import {entries,sectionBlocks,sourceAssetFiles} from '../lesson';
describe('M04 B06 content identity and role separation',()=>{
 it('keeps all six routes, 21 problems, four activities and sixteen asset references',()=>{
  expect(Object.keys(sectionBlocks)).toEqual(['intro','concepts','experiment','solve','assessment','summary']);
  expect(entries.filter(e=>e.kind==='activity').map(e=>e.id).sort()).toEqual(Array.from({length:4},(_,i)=>'M04-A'+String(i+1).padStart(3,'0')));
  expect(entries.filter(e=>e.kind!=='activity').map(e=>e.id).sort()).toEqual(Array.from({length:21},(_,i)=>'M04-P'+String(i+1).padStart(3,'0')));
  expect(new Set(sourceAssetFiles).size).toBe(16);
  for(const entry of entries){expect(entry.prompt.length).toBeGreaterThan(0);expect(entry.reveal.length).toBeGreaterThan(0);expect(entry.revealId.startsWith(entry.id+'-')).toBe(true);}
 });
 it('keeps the neutral assessment artwork in the question and the solutions separate',()=>{
  const question=entries.find(e=>e.id==='M04-P011')!;
  expect(question.prompt.some(b=>b.kind==='figure'&&b.file==='p011-neutral.svg')).toBe(true);
  expect(question.prompt).not.toEqual(question.reveal);
 });
});
