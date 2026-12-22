import { ChevronDown,ChevronRight } from 'lucide-react';
import { useEffect,useId,useState } from 'react';
import { listRecords } from '../shared/review-notebook';
import { Link } from 'react-router-dom';
import { catalogue,filterTopics,groupTopics,topicPath,topicStatus } from './course-view';
import { inspectRecord } from './notebook-adapters';
import { topicRegistry } from '../topic-registry';
import { firstStationPath,plantMapPath } from './plant-visit';
import type { BuildInfo } from './build-info';
import type { CatalogueEntry } from '../shared/catalogue';

// The sidebar ring counts assessment questions answered correctly, never topic completion. Only M01 has a ring so far, and the
// topic does not yet publish its question count, so the total is stated here once.
const ring={topicId:'M01',questions:8} as const;
// Credit comes only from the topic's own validator, the same path the notebook uses (master E1, S3). A historical, stale,
// tampered or unreadable record, or one this build cannot validate, earns nothing. If the records cannot be read or the
// validator cannot be fetched (offline, or a redeploy while the page is open), the count is unknown, not zero: this rejects.
async function correctQuestions(topicId:string):Promise<number>{
  const title=catalogue.find(t=>t.id===topicId)?.title,ids=new Set<number>();
  const attempts=(await listRecords()).filter(record=>record.kind==='attempt'&&record.topic===title);
  if(attempts.length===0)return 0;
  // Fetch the validator first, so that a failed download is not mistaken for records that earn no credit.
  const entry=topicRegistry.find(x=>x.metadata.id===topicId);
  if(!entry)return 0;
  const manifest=await entry.load() as {loadNotebookEvidence?:()=>Promise<unknown>};
  if(!manifest.loadNotebookEvidence)return 0;
  await manifest.loadNotebookEvidence();
  for(const record of attempts){
    try{const detail=await inspectRecord(record);if(!detail.historical&&detail.correctQuestion!==undefined)ids.add(detail.correctQuestion);}
    catch{/* Unverified record: kept in the notebook, never credited. */}
  }
  return ids.size;
}
// A count still running after this long (a store or download that never answers) is shown as not checked. If it finishes later,
// and is still the latest, its result replaces that.
const ringTimeoutMs=10_000;
type Count={state:'checking'}|{state:'unknown'}|{state:'known';correct:number};
const ringLabel=(count:Count)=>count.state==='known'?count.correct+' of '+ring.questions+' questions answered correctly':
  count.state==='checking'?'Checking questions answered correctly':'Questions answered correctly could not be checked';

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
  // Without browser storage nothing can have been saved, so the count is known to be zero.
  const [count,setCount]=useState<Count>(()=>typeof indexedDB==='undefined'?{state:'known',correct:0}:{state:'checking'});
  const activeFamily=catalogue.find(t=>t.id===activeId)?.family;
  useEffect(()=>{if(!showAll&&activeFamily)setOverrides(old=>({...old,[activeFamily]:true}));},[activeFamily,showAll]);
  useEffect(()=>{if(showAll||mode!=='preview'||typeof indexedDB==='undefined')return;let mounted=true,request=0,timer:ReturnType<typeof setTimeout>|undefined;
    // Only the latest recount may update the ring; a slower earlier one is discarded. A count that could not be made is shown
    // as unknown and made again on the next notebook change.
    const refresh=()=>{const mine=++request,settle=(next:Count)=>{if(mounted&&mine===request)setCount(next);};
      clearTimeout(timer);timer=setTimeout(()=>settle({state:'unknown'}),ringTimeoutMs);
      const done=(next:Count)=>{if(mine===request)clearTimeout(timer);settle(next);};
      correctQuestions(ring.topicId).then(correct=>done({state:'known',correct}),()=>done({state:'unknown'}));};
    refresh();window.addEventListener('tomm-notebook-changed',refresh);return()=>{mounted=false;clearTimeout(timer);window.removeEventListener('tomm-notebook-changed',refresh);};},[mode,showAll]);
  const id=useId(),matched=filterTopics(query);
  const item=(topic:CatalogueEntry)=><li key={topic.id}>
    <Link to={topicPath(topic.id)} onClick={onNavigate} aria-current={activeId===topic.id?'true':undefined} data-topic-id={topic.id}>
      {!showAll&&mode==='preview'&&topic.id===ring.topicId&&<span className="topic-progress" role="img" data-state={count.state} title={ringLabel(count)+(count.state==='unknown'?'; checked again when the notebook changes':'; not topic completion')} aria-label={ringLabel(count)}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="var(--control-border)" strokeWidth="2" strokeDasharray={count.state==='known'?undefined:'3 3'}/>{count.state==='known'&&<circle cx="10" cy="10" r="7" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray={(count.correct/ring.questions*44)+' 44'} transform="rotate(-90 10 10)"/>}</svg></span>}<span className="topic-link-text">{topic.title}{showAll&&<small className={topicStatus(topic,mode)==='Preview'?'status-preview':'status-planned'}>{topicStatus(topic,mode)}</small>}</span>
    </Link>
  </li>;
  return <div className="course-list">
    {!showAll&&firstStationPath()&&<Link className="touch-link plant-link" to={plantMapPath} onClick={onNavigate}>Virtual plant visit</Link>}
    {showAll&&<><label className="search-label" htmlFor={id+'-search'}>Search topics</label>
    <input id={id+'-search'} type="search" placeholder="Topic name" value={query} onChange={e=>setQuery(e.target.value)}/>
    <p className="search-count" role="status">{matched.length} of {catalogue.length} topics</p></>}
    {matched.length===0?<p>No matching topics. Try a different topic name.</p>:groupTopics(matched).map((g,i)=>{
      const key=g.family,expanded=Boolean(query.trim())||(overrides[key]??(showAll||g.topics.some(t=>t.id===activeId)||(!activeId&&i===0)));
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
