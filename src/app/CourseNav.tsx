import { ChevronDown,ChevronRight } from 'lucide-react';
import { useId,useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogue,filterTopics,groupTopics,topicPath,topicStatus } from './course-view';
import type { BuildInfo } from './build-info';
import type { CatalogueEntry } from '../shared/catalogue';

interface NavProps {
  mode:BuildInfo['mode'];
  activeId?:string|undefined;
  showAll?:boolean;
  onNavigate?:()=>void;
}
export function CourseNav({mode,activeId,showAll=false,onNavigate}:NavProps){
  const [query,setQuery]=useState('');
  const [overrides,setOverrides]=useState<Record<string,boolean>>(()=>{if(showAll)return {};try{const value:unknown=JSON.parse(localStorage.getItem('tomm-v2-families')??'{}');return value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).filter(([,v])=>typeof v==='boolean')):{};}catch{return {};}});
  const toggle=(key:string,expanded:boolean)=>setOverrides(old=>{const next={...old,[key]:!expanded};if(!showAll)try{localStorage.setItem('tomm-v2-families',JSON.stringify(next));}catch{/* display preference only */}return next;});
  const id=useId(),matched=filterTopics(query);
  const item=(topic:CatalogueEntry)=><li key={topic.id}>
    <Link to={topicPath(topic.id)} onClick={onNavigate} aria-current={activeId===topic.id?'true':undefined} data-topic-id={topic.id}>
      <span className="topic-link-text">{topic.title}{showAll&&<small className={topicStatus(topic,mode)==='Preview'?'status-preview':'status-planned'}>{topicStatus(topic,mode)}</small>}</span>
    </Link>
  </li>;
  return <div className="course-list">
    {showAll&&<><label className="search-label" htmlFor={id+'-search'}>Search topics</label>
    <input id={id+'-search'} type="search" placeholder="Topic name" value={query} onChange={e=>setQuery(e.target.value)}/>
    <p className="search-count" role="status">{matched.length} of {catalogue.length} topics</p></>}
    {matched.length===0?<p>No matching topics. Try a different topic name.</p>:groupTopics(matched).map((g,i)=>{
      const key=g.family,expanded=Boolean(query.trim())||(g.topics.some(t=>t.id===activeId)||(overrides[key]??(showAll||(!activeId&&i===0))));
      const groupId=id+'-family-'+i;
      return <section className="course-family" key={key}>
        <h2><button type="button" aria-expanded={expanded} aria-controls={groupId} onClick={()=>toggle(key,expanded)} disabled={Boolean(query.trim())}>
          <span className="chevron" aria-hidden="true">{expanded?<ChevronDown size={16}/>:<ChevronRight size={16}/>}</span><span>{key}</span><small>{g.topics.length}</small>
        </button></h2>
        <div id={groupId} hidden={!expanded}>
          {key==='Dynamics and vibrations'?(['D','V'] as const).map(prefix=>{
            const subset=g.topics.filter(t=>t.id.startsWith(prefix));return subset.length?<div key={prefix}><h3>{prefix==='D'?'Dynamics':'Vibrations'}</h3><ul>{subset.map(item)}</ul></div>:null;
          }):<ul>{g.topics.map(item)}</ul>}
        </div>
      </section>;
    })}
  </div>;
}
