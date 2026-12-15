import { topicRegistry } from '../topic-registry';
import { courseCatalogue } from '../course-catalogue';
import { families, sections } from '../shared/catalogue';
import type { CatalogueEntry, Family, SectionId } from '../shared/catalogue';
import type { BuildInfo } from './build-info';

export const sectionLabels:Record<SectionId,string>={
  intro:'Overview',concepts:'Concepts',experiment:'Experiment',solve:'Solved problems',assessment:'Assessment',summary:'Recap'
};
export const catalogue:readonly CatalogueEntry[]=courseCatalogue;
export const isSection=(value:string|undefined):value is SectionId=>sections.some(s=>s===value);
export const findTopic=(id:string|undefined)=>catalogue.find(topic=>topic.id===id);
export const topicPath=(id:string,section:SectionId='intro')=>'/lab/'+id+'/'+section;
// Plant visit is a subsection of the Experiment route (master U1), not a seventh canonical section.
export const plantVisitLabel='Plant visit';
export const plantPath=(id:string)=>topicPath(id,'experiment')+'?sub=plant';
export const hasPlantVisit=(id:string|undefined)=>topicRegistry.some(x=>x.metadata.id===id&&x.metadata.plantVisit!==undefined);
export type DestinationKey=SectionId|'plant';
export interface Destination {key:DestinationKey;label:string;path:string}
// Six sections; the Plant visit link follows Experiment only where the manifest declares a station.
export function destinations(id:string,plant:boolean):Destination[]{
  return sections.flatMap((s):Destination[]=>{
    const base:Destination={key:s,label:sectionLabels[s],path:topicPath(id,s)};
    return s==='experiment'&&plant?[base,{key:'plant',label:plantVisitLabel,path:plantPath(id)}]:[base];
  });
}
export const topicStatus=(topic:CatalogueEntry,mode:BuildInfo['mode'])=>mode==='preview'&&(topic.id==='M03'||topicRegistry.some(x=>x.metadata.id===topic.id))?'Preview':'Coming soon';
export function filterTopics(query:string){
  const terms=query.toLocaleLowerCase('en').trim().split(/\s+/).filter(Boolean);
  return catalogue.filter(topic=>terms.every(t=>(topic.id+' '+topic.title+' '+topic.family).toLocaleLowerCase('en').includes(t)));
}
export interface TopicGroup {family:Family;topics:readonly CatalogueEntry[]}
export function groupTopics(topics:readonly CatalogueEntry[]):TopicGroup[]{
  return families.map(family=>({family,topics:topics.filter(t=>t.family===family)})).filter(g=>g.topics.length>0);
}
export const reviewHref=(section:SectionId)=>'./review/m03/#'+section;
