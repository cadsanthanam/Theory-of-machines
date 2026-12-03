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
function MenuIcon(){return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>;}
function ThemeIcon({theme}:{theme:Theme}){return theme==='light'?<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"/></svg>:<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>;}
export function ScaffoldShell({build,children}:{build:BuildInfo;children:ReactNode}){
  const location=useLocation(),desktop=useDesktop();
  const activeId=findTopic(location.pathname.match(/^\/lab\/([^/]+)/)?.[1])?.id;
  const [collapsed,setCollapsed]=useState(()=>getPref('tomm-v1-sidebar')==='collapsed');
  const [theme,setTheme]=useState<Theme>(()=>{const stored=getPref('tomm-v1-theme');return stored==='dark'||stored==='light'?stored:window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';});
  const [drawerOpen,setDrawerOpen]=useState(false);
  const drawer=useRef<HTMLDialogElement>(null),menu=useRef<HTMLButtonElement>(null),main=useRef<HTMLElement>(null),navigateClose=useRef(false);
  useEffect(()=>{document.documentElement.dataset.theme=theme;},[theme]);
  useEffect(()=>{if(desktop&&drawer.current?.open)drawer.current.close();},[desktop]);
  useEffect(()=>{if(drawer.current?.open){navigateClose.current=true;drawer.current.close();}main.current?.focus({preventScroll:true});window.scrollTo(0,0);},[location.pathname]);
  const closeDrawer=()=>drawer.current?.close();
  const openMenu=()=>{if(desktop){setCollapsed(old=>{putPref('tomm-v1-sidebar',old?'expanded':'collapsed');return !old;});}else if(!drawer.current?.open){drawer.current?.showModal();setDrawerOpen(true);}};
  const changeTheme=()=>{const next=theme==='light'?'dark':'light';setTheme(next);putPref('tomm-v1-theme',next);};
  const onDrawerClose=()=>{setDrawerOpen(false);if(!navigateClose.current)menu.current?.focus();navigateClose.current=false;};
  const closeOnNavigate=()=>{navigateClose.current=true;closeDrawer();};
  return <>
    <a href="#main" className="skip-link" onClick={e=>{e.preventDefault();main.current?.focus();}}>Skip to content</a>
    <header className="app-header">
      <button ref={menu} className="icon-button" type="button" aria-label={desktop?(collapsed?'Expand course sidebar':'Collapse course sidebar'):'Open course navigation'} aria-expanded={desktop?!collapsed:drawerOpen} aria-controls={desktop?'desktop-course':'course-drawer'} onClick={openMenu} title="Course navigation"><MenuIcon/></button>
      <Link className="brand" to="/"><strong>Theory of Machines</strong><small>Virtual laboratory</small></Link>
      <span className="header-preview"><span aria-hidden="true" className="wide-preview">Development </span><span aria-hidden="true">Preview</span><span className="sr-only">Development preview, not a qualified release</span></span>
      <button className="icon-button" aria-label={theme==='light'?'Switch to dark theme':'Switch to light theme'} aria-pressed={theme==='dark'} title="Toggle colour theme" onClick={changeTheme}><ThemeIcon theme={theme}/></button>
      <Link className="icon-button" to="/help" aria-label="Help" title="Help"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 3m0 2v.2"/></svg></Link>
    </header>
    <div className={'shell'+(desktop&&collapsed?' sidebar-collapsed':'')}>
      {desktop&&<aside id="desktop-course" className="desktop-course" aria-label="Course sidebar">
        {collapsed?<nav className="rail" aria-label="Compact course navigation"><Link to="/" aria-label="Home" title="Home">⌂</Link><Link to="/topics" aria-label="Browse course topics" title="Browse topics">▤</Link></nav>:<><nav className="side-links" aria-label="Platform"><Link to="/">Home</Link><Link to="/topics">Browse topics</Link><Link to="/notebook">Notebook</Link></nav><h2 className="side-title">Course topics</h2><CourseNav mode={build.mode} activeId={activeId}/></>}
      </aside>}
      <main id="main" tabIndex={-1} ref={main}>{children}<footer className="app-footer"><span>Development build · No production lessons released</span><nav aria-label="Project information"><Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/licenses">Licenses</Link></nav></footer></main>
    </div>
    <dialog id="course-drawer" className="course-drawer" ref={drawer} aria-labelledby="drawer-heading" onClose={onDrawerClose} onCancel={e=>{e.preventDefault();closeDrawer();}} onKeyDownCapture={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDrawer();}}}>
      <div className="drawer-heading"><h2 id="drawer-heading">Course navigation</h2><button className="close-button" type="button" onClick={closeDrawer} aria-label="Close course navigation">×</button></div>
      <nav className="side-links" aria-label="Platform"><Link to="/" onClick={closeOnNavigate}>Home</Link><Link to="/topics" onClick={closeOnNavigate}>Browse topics</Link><Link to="/notebook" onClick={closeOnNavigate}>Notebook</Link></nav>
      <CourseNav mode={build.mode} activeId={activeId} onNavigate={closeOnNavigate}/>
    </dialog>
  </>;
}
