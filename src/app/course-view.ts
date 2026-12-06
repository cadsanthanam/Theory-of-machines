import { topicRegistry } from '../topic-registry';
import { courseCatalogue } from '../course-catalogue';
import { families, sections } from '../shared/catalogue';
import type { CatalogueEntry, Family, SectionId } from '../shared/catalogue';
import type { BuildInfo } from './build-info';

export const sectionLabels:Record<SectionId,string>={
  intro:'Introduction',concepts:'Concepts',experiment:'Experiment',solve:'Solve',assessment:'Assessment',summary:'Summary'
};
export const catalogue:readonly CatalogueEntry[]=courseCatalogue;
export const isSection=(value:string|undefined):value is SectionId=>sections.some(s=>s===value);
export const findTopic=(id:string|undefined)=>catalogue.find(topic=>topic.id===id);
export const topicPath=(id:string,section:SectionId='intro')=>'/lab/'+id+'/'+section;
export const topicStatus=(topic:CatalogueEntry,mode:BuildInfo['mode'])=>mode==='candidate'?(topicRegistry.some(x=>x.metadata.id===topic.id)?'Local review':'Coming soon'):mode==='preview'&&(topic.id==='M03'||topicRegistry.some(x=>x.metadata.id===topic.id))?'Preview':'Coming soon';
export function filterTopics(query:string){
  const terms=query.toLocaleLowerCase('en').trim().split(/\s+/).filter(Boolean);
  return catalogue.filter(topic=>terms.every(t=>(topic.id+' '+topic.title+' '+topic.family).toLocaleLowerCase('en').includes(t)));
}
export interface TopicGroup {family:Family;topics:readonly CatalogueEntry[]}
export function groupTopics(topics:readonly CatalogueEntry[]):TopicGroup[]{
  return families.map(family=>({family,topics:topics.filter(t=>t.family===family)})).filter(g=>g.topics.length>0);
}
export const reviewHref=(section:SectionId)=>'./review/m03/#'+section;
