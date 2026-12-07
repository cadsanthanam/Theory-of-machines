import {describe,it,expect} from 'vitest';
import {readFileSync,readdirSync} from 'node:fs';
import {lesson,figureUrls} from '../lesson';
import type {Block} from '../lesson';
import {metadata} from '../topic';
import {presets,practicePresets} from '../presets';
import {topicMetadataSchema} from '../../../src/shared/catalogue';
import {canonicalJson} from '../../../src/shared/scientific-run';
const bank=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8')) as {records:{id:string;scope:string;parametersSI:unknown;modelId:string}[];problemMap:Record<string,string[]>;activityMap:Record<string,string[]>;gridCases:unknown[];inventory:{families:string[]}};
const figures=(b:readonly Block[])=>b.flatMap(x=>x.kind==='figure'?[x.file]:[]);
describe('Exact pinned learning inventory',()=>{
 it('valid draft manifest, no runtime guide dependency, all six sections',()=>{expect(topicMetadataSchema.parse(metadata).status).toBe('draft');expect(metadata.sections).toEqual(['intro','concepts','experiment','solve','assessment','summary']);expect(metadata.objectives.map(x=>x.id)).toEqual(['LO1','LO2','LO3','LO4']);expect(metadata.modelDependencies).toEqual([]);});
 it('all stable problem and activity identities and mappings',()=>{expect(lesson.problems.map(x=>x.id)).toEqual(Object.keys(bank.problemMap));expect([...lesson.activities.map(x=>x.id),...lesson.assessmentActivities.map(x=>x.id)]).toEqual(Object.keys(bank.activityMap));for(const p of lesson.problems){expect(p.fixtures).toEqual(bank.problemMap[p.id]);expect(p.variants).toHaveLength(p.activity?2:1);if(p.activity)expect(bank.activityMap[p.activity]).toEqual([p.id]);}for(const a of lesson.activities)expect(a.fixtures).toEqual(bank.activityMap[a.id]);});
 it('44 actual figures, 52 role-mapped references in manuscript, no question-only solution asset',()=>{const all=new Set<string>();const add=(b:readonly Block[])=>figures(b).forEach(x=>all.add(x));add(lesson.sections.intro);add(lesson.sections.summary);add(lesson.sections.tools);lesson.sections.concepts.forEach(b=>{add(b.body);add(b.feedback);});lesson.activities.forEach(a=>{add(a.body);add(a.feedback);});for(const p of lesson.problems)for(const v of p.variants){add(v.question);add(v.solution);v.hints.forEach(add);for(const x of figures(v.question))expect(figures(v.solution)).not.toContain(x);}expect(all.size).toBe(44);expect(Object.keys(figureUrls).sort()).toEqual([...all].sort());expect(readdirSync(new URL('../assets',import.meta.url)).filter(x=>x.endsWith('.svg')).sort()).toEqual([...all].sort());const md=readFileSync(new URL('../draft/content.md',import.meta.url),'utf8');expect(md.match(/!\[[^\]]+\]\(\.\.\/assets\//g)).toHaveLength(52);});
 it('static preset inputs equal the exact fixture records, no assessment preset in general exploration',()=>{for(const [id,p] of Object.entries(presets)){const f=bank.records.find(x=>x.id===id)!;expect(f.scope).toBe('static-dyad');expect(p.modelId).toBe(f.modelId);expect(canonicalJson(p.parametersSI)).toBe(canonicalJson(f.parametersSI));expect(Object.keys(p).sort()).toEqual(['modelId','parametersSI']);}for(const id of practicePresets)expect(bank.problemMap['M08-P010']).not.toContain(id);});
 it('preserves conditional owner-bound reference families and refuses to present them as static practice',()=>{expect(bank.records).toHaveLength(89);expect(bank.gridCases).toHaveLength(21);expect(bank.inventory.families).toHaveLength(53);expect(lesson.problems.filter(x=>x.conditional).map(x=>x.id)).toEqual(['M08-P005','M08-P006','M08-P007','M08-P008','M08-P011','M08-P012']);expect(lesson.activities.filter(x=>x.conditional).map(x=>x.id)).toEqual(['M08-A003','M08-A004']);for(const f of bank.records.filter(x=>x.scope!=='static-dyad'))expect(presets[f.id]).toBeUndefined();});
});

it('assessment-only solved artwork is never in the corresponding initial question, hint, common help or other variant',()=>{
 const publicBlocks=[...lesson.sections.intro,...lesson.sections.summary,...lesson.sections.tools,...lesson.sections.concepts.flatMap(x=>x.body),...lesson.activities.flatMap(x=>x.body)];
 const exposed=new Set(figures(publicBlocks));
 for(const p of lesson.problems.filter(x=>x.activity))for(const v of p.variants){
  const own=figures(v.solution);
  for(const x of own){expect(exposed.has(x)).toBe(false);expect(figures(v.question)).not.toContain(x);expect(v.hints.flatMap(figures)).not.toContain(x);}
  for(const alternate of p.variants.filter(x=>x.id!==v.id))for(const x of figures(alternate.solution))expect(figures(v.question)).not.toContain(x);
 }
});
