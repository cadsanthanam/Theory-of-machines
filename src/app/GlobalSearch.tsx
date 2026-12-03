import {useEffect,useRef,useState,useId} from 'react';
import {Search,X} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {filterTopics,topicPath,topicStatus} from './course-view';
import type {BuildInfo} from './build-info';
export function GlobalSearch({mode}:{mode:BuildInfo['mode']}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),input=useRef<HTMLInputElement>(null),returnFocus=useRef<HTMLElement|null>(null),[query,setQuery]=useState(''),[active,setActive]=useState(0);
 const id=useId(),navigate=useNavigate(),results=filterTopics(query);
 const open=()=>{if(dialog.current?.open)return;if(document.querySelector('dialog[open]'))return;returnFocus.current=document.activeElement as HTMLElement;setQuery('');setActive(0);dialog.current?.showModal();input.current?.focus();};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const choose=(index:number)=>{const topic=results[index];if(topic){dialog.current?.close();navigate(topicPath(topic.id));}};
 return <><button ref={trigger} className="global-search-trigger" onClick={open} aria-label="Search topics Ctrl K" aria-keyshortcuts="Control+K Meta+K"><Search size={18} strokeWidth={1.75} aria-hidden="true"/><span>Search topics</span><kbd aria-hidden="true">Ctrl K</kbd></button>
 <dialog className="search-dialog" ref={dialog} aria-label="Search course topics" onClose={()=>{(returnFocus.current?.isConnected?returnFocus.current:trigger.current)?.focus();}}>
 <div className="search-dialog-head"><Search size={20} aria-hidden="true"/><input ref={input} role="combobox" aria-label="Search topics" aria-autocomplete="list" aria-expanded="true" aria-controls={id} aria-activedescendant={results.length?id+'-'+active:undefined} placeholder="Topic name, family or term" value={query} onChange={e=>{setQuery(e.target.value);setActive(0);}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const next=Math.max(0,Math.min(results.length-1,active+(e.key==='ArrowDown'?1:-1)));setActive(next);document.getElementById(id+'-'+next)?.scrollIntoView({block:'nearest'});}else if(e.key==='Enter'){e.preventDefault();choose(active);}}}/><button className="icon-button" aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
 <p className="search-result-count" role="status">{results.length} topics</p><div id={id} role="listbox" aria-label="Matching topics" className="search-results">{results.map((t,i)=><div key={t.id} id={id+'-'+i} role="option" aria-selected={i===active} className="search-result" onMouseDown={e=>e.preventDefault()} onClick={()=>choose(i)}><span><strong>{t.title}</strong><small>{t.family}</small></span><span className={topicStatus(t,mode)==='Preview'?'status-preview':'status-planned'}>{topicStatus(t,mode)}</span></div>)}</div>{!results.length&&<p className="search-result-count">No matching topics.</p>}<div className="search-result-count">↑ ↓ Navigate · Enter Open · Esc Close</div></dialog></>;
}
