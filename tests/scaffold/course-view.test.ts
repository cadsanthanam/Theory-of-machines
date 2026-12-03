import { it,expect } from 'vitest';
import { catalogue,filterTopics,findTopic,groupTopics,isSection,reviewHref,sectionLabels,topicPath,topicStatus } from '../../src/app/course-view';
import { sections } from '../../src/shared/catalogue';
it('exposes all canonical topic-section paths exactly once',()=>{
  const routes=catalogue.flatMap(t=>sections.map(s=>topicPath(t.id,s)));
  expect(routes.length).toBe(312);expect(new Set(routes).size).toBe(312);
  expect(groupTopics(catalogue).map(g=>g.topics.length)).toEqual([8,7,7,5,8,17]);
  expect(Object.keys(sectionLabels)).toEqual([...sections]);
});
it('searches titles and IDs case-insensitively without using candidate tasks',()=>{
  expect(filterTopics('g06').map(t=>t.id)).toEqual(['G06']);
  expect(filterTopics('four-bar').map(t=>t.id)).toEqual(['M03','K01','K05']);
  expect(filterTopics('  DYNAMICS  ').some(t=>t.id==='D01')).toBe(true);
  expect(filterTopics('Explain why a motion is constrained')).toEqual([]);
});
it('distinguishes only the authorized review from planned routes',()=>{
  expect(catalogue.every(t=>topicStatus(t,'production')==='Coming soon')).toBe(true);
  expect(catalogue.filter(t=>topicStatus(t,'preview')==='Preview').map(t=>t.id)).toEqual(process.env.TOMM_BUILD_MODE==='preview'?['M01','M03']:['M03']);
  expect(reviewHref('solve')).toBe('./review/m03/#solve');
});
it('does not silently alias unknown topics or sections',()=>{
  expect(findTopic('M99')).toBeUndefined();expect(findTopic('m01')).toBeUndefined();
  expect(isSection('experiment')).toBe(true);expect(isSection('simulation')).toBe(false);
});
