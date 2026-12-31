import {useEffect,useRef,useState,useId} from 'react';
import {Search,X} from 'lucide-react';
import {useLocation,useNavigate} from 'react-router-dom';
import {filterTopics,topicPath,topicStatus} from './course-view';
import type {BuildInfo} from './build-info';
export function GlobalSearch({mode}:{mode:BuildInfo['mode']}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),input=useRef<HTMLInputElement>(null),returnFocus=useRef<HTMLElement|null>(null),leaving=useRef(false),[query,setQuery]=useState(''),[active,setActive]=useState(0);
 const id=useId(),navigate=useNavigate(),location=useLocation(),results=filterTopics(query);
 // Focus goes back to the control that opened Search (master U6, U10). The button passes itself: Safari does not focus a button
 // that is clicked, so document.activeElement is then <body>, and focusing <body> leaves a keyboard user with no place on the page.
 // Ctrl K returns to the control that had focus, or to the Search button when nothing had.
 const open=(opener?:HTMLElement|null)=>{if(dialog.current?.open)return;if(document.querySelector('dialog[open]'))return;const focused=document.activeElement;returnFocus.current=opener??(focused instanceof HTMLElement&&focused!==document.body&&focused!==document.documentElement?focused:trigger.current);leaving.current=false;setQuery('');setActive(0);dialog.current?.showModal();input.current?.focus();};
 // Every way of closing ends in the dialog's close event: Escape, the close button, a chosen result. A result that leads to another
 // page moves focus to the page's main region (ScaffoldShell), so Search then returns focus to nothing.
 const closed=()=>{if(leaving.current){leaving.current=false;return;}const target=returnFocus.current?.isConnected?returnFocus.current:trigger.current;target?.focus();if(document.activeElement!==target)trigger.current?.focus();};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const choose=(index:number)=>{const topic=results[index];if(!topic)return;const path=topicPath(topic.id);leaving.current=path!==location.pathname;dialog.current?.close();navigate(path);};
 return <><div className="global-search-control"><button ref={trigger} className="global-search-trigger" onClick={()=>open(trigger.current)} aria-label="Search topics" aria-keyshortcuts="Control+K Meta+K"><Search size={18} strokeWidth={1.75} aria-hidden="true"/><span>Search topics</span></button><kbd aria-hidden="true">Ctrl K</kbd></div>
 <dialog className="search-dialog" ref={dialog} aria-label="Search course topics" onClose={closed}>
 <div className="search-dialog-head"><Search size={20} aria-hidden="true"/><input ref={input} role="combobox" aria-label="Search topics" aria-autocomplete="list" aria-expanded="true" aria-controls={id} aria-activedescendant={results.length?id+'-'+active:undefined} placeholder="Topic name, family or term" value={query} onChange={e=>{setQuery(e.target.value);setActive(0);}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const next=Math.max(0,Math.min(results.length-1,active+(e.key==='ArrowDown'?1:-1)));setActive(next);document.getElementById(id+'-'+next)?.scrollIntoView({block:'nearest'});}else if(e.key==='Enter'){e.preventDefault();choose(active);}}}/><button className="icon-button" aria-label="Close search" onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
 <p className="search-result-count" role="status">{results.length} topics</p><div id={id} role="listbox" aria-label="Matching topics" className="search-results">{results.map((t,i)=><div key={t.id} id={id+'-'+i} role="option" aria-selected={i===active} className="search-result" onMouseDown={e=>e.preventDefault()} onClick={()=>choose(i)}><span><strong>{t.title}</strong><small>{t.family}</small></span><span className={topicStatus(t,mode)==='Preview'?'status-preview':'status-planned'}>{topicStatus(t,mode)}</span></div>)}</div>{!results.length&&<p className="search-result-count">No matching topics.</p>}<div className="search-result-count">↑ ↓ Navigate · Enter Open · Esc Close</div></dialog></>;
}
