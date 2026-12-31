import { it,expect } from 'vitest';
import { catalogue,destinations,filterTopics,findTopic,groupTopics,hasPlantVisit,isSection,plantPath,reviewHref,sectionLabels,topicPath,topicStatus } from '../../src/app/course-view';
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
  expect(catalogue.filter(t=>topicStatus(t,'preview')==='Preview').map(t=>t.id)).toEqual(process.env.TOMM_BUILD_MODE==='preview'?['M01','M02','M03','M04','M05','M06','M07','M08','K01','K02','K03','K04','K05','K06','K07','G01','G02','G03','G04','G05','G06','G07','C01','C02','C03','C04','C05','F01','F02','F03','F04','F05','F06','F07','F08','D01','D02','D03','D04','D05','D06','D07','D08','D09','D10','D11','D12','V01','V02','V03','V04','V05']:['M03']);
  expect(reviewHref('solve')).toBe('./review/m03/#solve');
});
it('does not silently alias unknown topics or sections',()=>{
  expect(findTopic('M99')).toBeUndefined();expect(findTopic('m01')).toBeUndefined();
  expect(isSection('experiment')).toBe(true);expect(isSection('simulation')).toBe(false);
});
it('labels the six sections Overview to Recap without changing slugs or routes',()=>{
  expect(Object.values(sectionLabels)).toEqual(['Overview','Concepts','Experiment','Solved problems','Assessment','Recap']);
  expect(topicPath('M01','solve')).toBe('/lab/M01/solve');
});
it('limits station access outside Mechanisms to the seven preview benches',()=>{
  const stations=catalogue.filter(t=>t.family!=='Mechanisms'&&hasPlantVisit(t.id));
  expect(stations.map(t=>t.id)).toEqual(process.env.TOMM_BUILD_MODE==='preview'?['K01','K02','K03','K04','K05','K06','K07']:[]);
});
it.each([{catalogue:catalogue.filter(t=>t.family==='Mechanisms')}])('adds a Plant visit link after Experiment only where a mechanism station is declared',({catalogue})=>{
  expect(destinations('M05',false).map(d=>d.label)).toEqual(Object.values(sectionLabels));
  const seven=destinations('M05',true);
  expect(seven.map(d=>d.key)).toEqual(['intro','concepts','experiment','plant','solve','assessment','summary']);
  expect(seven[3]).toEqual({key:'plant',label:'Plant visit',path:'/lab/M05/experiment?sub=plant'});
  expect(plantPath('M05')).toBe(seven[3]!.path);
  // Only the owner-authorised pilot station exists, and only in the preview build.
  expect(catalogue.filter(t=>hasPlantVisit(t.id)).map(t=>t.id)).toEqual(process.env.TOMM_BUILD_MODE==='preview'?['M01','M02','M03','M04','M05','M06','M07','M08']:[]);
});
