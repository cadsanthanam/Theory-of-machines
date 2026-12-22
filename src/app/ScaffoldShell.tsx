import { Menu, Moon, Sun, CircleHelp, BookOpen, NotebookPen, Cog, X } from 'lucide-react';
import { GlobalSearch } from './GlobalSearch';
import { useFocusMode,FocusModeProvider } from './focus-mode';
import { ReviewNotebook } from './ReviewNotebook';
import { useEffect,useRef,useState } from 'react';
import type { ReactNode } from 'react';
import { Link,useLocation } from 'react-router-dom';
import { CourseNav } from './CourseNav';
import type { BuildInfo } from './build-info';
import { findTopic } from './course-view';

type Theme='light'|'dark';
const getPref=(key:string)=>{try{return localStorage.getItem(key);}catch{return null;}};
const putPref=(key:string,value:string)=>{try{localStorage.setItem(key,value);}catch{/* optional display preference */}};
function useDesktop(){
  const [desktop,setDesktop]=useState(()=>window.matchMedia('(min-width:1200px)').matches);
  useEffect(()=>{const media=window.matchMedia('(min-width:1200px)');const update=()=>setDesktop(media.matches);media.addEventListener('change',update);update();return()=>media.removeEventListener('change',update);},[]);
  return desktop;
}
export function ScaffoldShell(props:{build:BuildInfo;children:ReactNode}){return <FocusModeProvider><Shell {...props}/></FocusModeProvider>;}
function Shell({build,children}:{build:BuildInfo;children:ReactNode}){
  const location=useLocation(),desktop=useDesktop(),{focused,setFocused}=useFocusMode();
  const notebook=useRef<HTMLDialogElement>(null),notebookTrigger=useRef<HTMLButtonElement>(null),[notebookOpen,setNotebookOpen]=useState(false);
  const activeId=findTopic(location.pathname.match(/^\/lab\/([^/]+)/)?.[1])?.id;
  const [collapsed,setCollapsed]=useState(()=>getPref('tomm-v1-sidebar')==='collapsed');
  const [theme,setTheme]=useState<Theme>(()=>{const stored=getPref('tomm-v1-theme');return stored==='dark'||stored==='light'?stored:window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';});
  const [drawerOpen,setDrawerOpen]=useState(false);
  const drawer=useRef<HTMLDialogElement>(null),menu=useRef<HTMLButtonElement>(null),main=useRef<HTMLElement>(null),navigateClose=useRef(false);
  // The visible tab, not the whole address: the Plant visit shares the Experiment's path (master U1), so it counts as a view of its own,
  // while another case or problem in the address is the same view with other numbers and must not move the page.
  const view=location.pathname+(new URLSearchParams(location.search).get('sub')==='plant'?'?sub=plant':'');
  useEffect(()=>{document.documentElement.dataset.theme=theme;},[theme]);
  useEffect(()=>{if(desktop&&drawer.current?.open)drawer.current.close();},[desktop]);
  useEffect(()=>{if(drawer.current?.open){navigateClose.current=true;drawer.current.close();}main.current?.focus({preventScroll:true});window.scrollTo(0,0);},[view]);
  useEffect(()=>{if(!location.pathname.endsWith('/experiment'))setFocused(false);},[location.pathname,setFocused]);
  useEffect(()=>{if(!focused)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&!document.querySelector('.joint-expanded')&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName)){setFocused(false);requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('[data-focus-toggle]')?.focus());}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[focused,setFocused]);
  const closeDrawer=()=>drawer.current?.close();
  const openMenu=()=>{if(desktop){setCollapsed(old=>{putPref('tomm-v1-sidebar',old?'expanded':'collapsed');return !old;});}else if(!drawer.current?.open){drawer.current?.showModal();setDrawerOpen(true);}};
  const changeTheme=()=>{const next=theme==='light'?'dark':'light';setTheme(next);putPref('tomm-v1-theme',next);};
  const onDrawerClose=()=>{setDrawerOpen(false);if(!navigateClose.current)menu.current?.focus();navigateClose.current=false;};
  const closeOnNavigate=()=>{navigateClose.current=true;closeDrawer();};
  return <>
    <a href="#main" className="skip-link" onClick={e=>{e.preventDefault();main.current?.focus();}}>Skip to content</a>
    <header className="app-header" hidden={focused}>
      <button ref={menu} className="icon-button" type="button" aria-label={desktop?(collapsed?'Expand course sidebar':'Collapse course sidebar'):'Open course navigation'} aria-expanded={desktop?!collapsed:drawerOpen} aria-controls={desktop?'desktop-course':'course-drawer'} onClick={openMenu} title="Course navigation"><Menu aria-hidden="true" size={20}/></button>
      <Link className="brand" to="/"><span className="brand-mark"><Cog size={21} aria-hidden="true"/></span><span className="brand-copy"><strong>Theory of Machines</strong><small>Virtual laboratory</small></span></Link>
      <GlobalSearch mode={build.mode}/>{build.mode==='preview'?<button ref={notebookTrigger} className="header-notebook" aria-label="Notebook" onClick={()=>{if(!notebook.current?.open){notebook.current?.showModal();setNotebookOpen(true);}}}><NotebookPen size={18} strokeWidth={1.75} aria-hidden="true"/><span>Notebook</span></button>:<Link className="header-notebook" to="/notebook" aria-label="Notebook"><NotebookPen size={18} aria-hidden="true"/><span>Notebook</span></Link>}
      <button className="icon-button" aria-label={theme==='light'?'Switch to dark theme':'Switch to light theme'} aria-pressed={theme==='dark'} title="Toggle colour theme" onClick={changeTheme}>{theme==='light'?<Moon aria-hidden="true" size={20}/>:<Sun aria-hidden="true" size={20}/>}</button>
      <Link className="icon-button" to="/help" aria-label="Help" title="Help"><CircleHelp aria-hidden="true" size={20}/></Link>
    </header>
    <div className={'shell'+(desktop&&collapsed?' sidebar-collapsed':'')+(focused?' focus-mode':'')}>
      {desktop&&<aside id="desktop-course" className="desktop-course" aria-label="Course sidebar" hidden={focused}>
        {collapsed?<nav className="rail" aria-label="Compact course navigation"><Link to="/topics" aria-label="Browse course topics" title="Browse topics"><BookOpen size={20} aria-hidden="true"/></Link></nav>:<><div className="course-heading"><h2 className="side-title">Course content</h2><Link className="icon-button" to="/topics" aria-label="Browse course topics" title="Browse topics"><BookOpen size={18} strokeWidth={1.75}/></Link></div><CourseNav mode={build.mode} activeId={activeId}/></>}
      </aside>}
      <main id="main" tabIndex={-1} ref={main}>{children}<footer className="app-footer" hidden={focused}><span>Theory of Machines · Virtual Laboratory</span>{build.mode==='preview'&&<span>Review preview: draft content, faculty review pending.</span>}<nav aria-label="Project information"><Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/licenses">Licenses</Link></nav></footer></main>
    </div>
    <dialog id="course-drawer" className="course-drawer" ref={drawer} aria-labelledby="drawer-heading" onClose={onDrawerClose} onCancel={e=>{e.preventDefault();closeDrawer();}} onKeyDownCapture={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDrawer();}}}>
      <div className="drawer-heading"><h2 id="drawer-heading">Course navigation</h2><button className="close-button" type="button" onClick={closeDrawer} aria-label="Close course navigation"><X size={20} aria-hidden="true"/></button></div>
      <Link className="drawer-catalogue" to="/topics" onClick={closeOnNavigate}>Browse all topics</Link>
      <CourseNav mode={build.mode} activeId={activeId} onNavigate={closeOnNavigate}/>
    </dialog>
    <dialog ref={notebook} className="reference-drawer" aria-label="Notebook" onClose={()=>{setNotebookOpen(false);notebookTrigger.current?.focus();}}><div className="drawer-heading"><h2>Notebook</h2><button className="icon-button" aria-label="Close notebook" onClick={()=>notebook.current?.close()}><X size={20}/></button></div>{notebookOpen&&<ReviewNotebook compact/>}<Link to="/notebook" onClick={()=>notebook.current?.close()}>Open full notebook</Link></dialog>
  </>;
}
