import { ChevronLeft,ChevronRight,BookOpen,Cog,Compass,Maximize,Minimize } from 'lucide-react';
import {useFocusMode} from './focus-mode';
import { Panel } from '../shared/ui/Panel';
import { InspectionRoute } from '../shared/plant/inspectionRoute';
import { BenchTopic } from '../shared/plant/bench/benchTopic';
import { ReviewNotebook } from './ReviewNotebook';
import { RouteBoundary } from './RouteBoundary';
import type { RouteLoader } from './RouteBoundary';
import { HashRouter,Link,Navigate,Route,Routes,useNavigate,useParams,useSearchParams } from 'react-router-dom';
import { courseCatalogue } from '../course-catalogue';
import { loadKinematics,topicRegistry } from '../topic-registry';
import { sections } from '../shared/catalogue';
import type { CatalogueEntry,SectionId } from '../shared/catalogue';
import { ScaffoldShell } from './ScaffoldShell';
import { CourseNav } from './CourseNav';
import { destinations,findTopic,groupTopics,hasPlantVisit,isSection,plantPath,plantVisitLabel,reviewHref,sectionLabels,topicPath,topicStatus } from './course-view';
import type { DestinationKey } from './course-view';
import { availableStations,firstStationPath,plantMapPath,plantStations,stationPath } from './plant-visit';
import type { PlantVisitComponent } from '../shared/plant/contract';
import type { BuildInfo } from './build-info';

// Loaders, not lazy components: RouteBoundary makes the lazy component, so a failed fetch can be tried again.
const lessons = new Map(topicRegistry.map(entry=>[entry.metadata.id,(async()=>{const manifest=await entry.load() as {load:RouteLoader<{section:SectionId}>};return manifest.load();}) as RouteLoader<{section:SectionId}>]));
const plants = new Map(topicRegistry.filter(entry=>entry.metadata.plantVisit).map(entry=>[entry.metadata.id,(async()=>{const manifest=await entry.load() as {loadPlant:()=>Promise<{default:PlantVisitComponent}>};return manifest.loadPlant();}) as RouteLoader<{topicId:string}>]));
const ChapterK=loadKinematics;
// The versions a plant visit's export records (master E2), from the generated manifest registry.
const versions = new Map(topicRegistry.map(({metadata:m})=>[m.id,{id:m.id,modelApiVersion:m.modelApiVersion??null,contentVersion:m.contentVersion}]));
function Recovery(){
  return <><h1>Page not found</h1><p>The requested topic or section is not part of the current course catalogue.</p><Link className="primary-link" to="/topics">Browse course topics</Link> <Link to="/">Return to platform home</Link></>;
}
function Home({build}:{build:BuildInfo}){
  return <><p className="eyebrow">Engineering mechanics · Kinematics and dynamics</p><h1>Theory of Machines Virtual Laboratory</h1>
    <div className="intro-grid">
      <div><p>Explore the principles of mechanisms, motion, gears, cams, friction, dynamics and vibrations through engineering diagrams, experiments and problem-solving.</p><p>Start with the basics, then explore mechanisms and machine elements. New lessons will be added as the course grows.</p><div className="actions"><Link className="primary-link" to="/topics">Browse course topics</Link><Link to={topicPath('M01')}>Start learning</Link>{build.mode==='preview'&&<Link to={topicPath('M03')}>Explore four-bar mechanisms</Link>}</div></div>
      <Panel title="Start with motion" className="home-start"><Compass className="mb-3 text-primary" size={28} aria-hidden="true"/><p>Learn how links and joints determine the motion of a mechanism.</p><Link className="primary-link" to={topicPath('M01')}>Links, joints and constrained motion</Link><output hidden data-testid="catalogue-count">{courseCatalogue.length}</output><output hidden data-testid="registry-count">{topicRegistry.length}</output></Panel>
    </div>
    {firstStationPath()&&<Panel title="Virtual plant visit" className="home-plant"><Cog className="mb-3 text-primary" size={28} aria-hidden="true"/><p>Walk into a workshop, watch a machine run, look inside and change one part. Optional, and every topic is complete without it.</p><div className="actions"><Link className="primary-link" to={firstStationPath()!}>Start the plant visit</Link><Link to={plantMapPath}>See all stations</Link></div></Panel>}
    <h2>Course families</h2><div className="family-grid">{groupTopics(courseCatalogue).map(g=><section className="panel family-card" key={g.family}><h3 className="flex items-center gap-2"><BookOpen size={18} aria-hidden="true"/>{g.family}</h3><p>{g.topics.length} topics</p><Link to={topicPath(g.topics[0]!.id)}>View first topic</Link>{g.family==='Kinematics'&&ChapterK&&build.mode==='preview'&&<Link className="touch-link" to="/chapter/K">Kinematics chapter map</Link>}</section>)}</div>
    <output hidden data-testid="build-id">{build.buildId}</output>
  </>;
}
function PlantMap(){
  const stations=availableStations();
  if(stations.length===0)return <Recovery/>;
  const benches=ChapterK?courseCatalogue.filter(t=>t.family==='Kinematics'&&hasPlantVisit(t.id)):[];
  return <><p className="eyebrow">Virtual plant visit</p><h1>Visit the plant</h1>
    <p>Watch a real machine work, look inside it, change one part and see what happens. The visit is optional: every topic is complete without it.</p>
    <div className="plant-groups" data-multiple={stations.length+benches.length>1}>
    <ol className="plant-map" aria-label="Plant stations">{plantStations.map(st=>{const path=stationPath(st),open=stations.includes(st);return <li key={st.number} className={open?'plant-open':'plant-soon'}><span className="plant-number" aria-hidden="true">{st.number}</span><span className="plant-title">Station {st.number}: {st.title}</span>{open&&path?<Link className="primary-link" to={path}>Enter the station</Link>:<span className="plant-status">Coming soon</span>}</li>;})}</ol>
    {benches.length>0&&<><h2>Strobe bench · The mechanism alone</h2>
    <Link className="touch-link" to="/chapter/K">Kinematics chapter map</Link>
    <ol className="plant-map" aria-label="Strobe bench">{benches.map(t=><li className="plant-open" key={t.id}><span className="plant-number">2.{t.id.slice(-1)}</span><span className="plant-title">{t.title}</span><Link className="primary-link" to={plantPath(t.id)}>Try the bench</Link></li>)}</ol></>}
    </div>
    <div className="actions"><Link to="/topics">Skip the visit: browse course topics</Link></div></>;
}
function CataloguePage({build}:{build:BuildInfo}){
  return <><h1>Course catalogue</h1><p>Find a topic by name or browse a subject area. Lessons marked Coming soon are not yet available.</p>{firstStationPath()&&<p><Link className="touch-link" to={plantMapPath}>Virtual plant visit: see the stations</Link></p>}<div className="panel catalogue-panel"><CourseNav mode={build.mode} showAll/></div></>;
}
function TopicSections({topic,section,plant,plantActive,canFocus}:{topic:CatalogueEntry;section:SectionId;plant:boolean;plantActive:boolean;canFocus:boolean}){
  const {focused,setFocused}=useFocusMode();
  const navigate=useNavigate(),index=sections.indexOf(section),previous=sections[index-1],next=sections[index+1];
  const places=destinations(topic.id,plant),current:DestinationKey=plantActive?'plant':section;
  return <div className="sectionbar">
    <nav className="section-links" aria-label="Learning sections">{places.map(d=><Link key={d.key} to={d.path} aria-current={d.key===current?'page':undefined}>{d.label}</Link>)}</nav>
    <label className="section-picker"><span className="sr-only">Learning section</span><select aria-label="Learning section" value={current} onChange={e=>{if(e.target.value==='plant'&&plant)navigate(plantPath(topic.id));else if(isSection(e.target.value))navigate(topicPath(topic.id,e.target.value));}}>{places.map(d=><option key={d.key} value={d.key}>{d.label}</option>)}</select></label>
    <div className="section-controls"><button aria-label="Previous section" disabled={!previous} onClick={()=>{if(previous)navigate(topicPath(topic.id,previous));}}><ChevronLeft size={18} aria-hidden="true"/></button><span data-testid="section-position" aria-label={`Section ${index+1} of ${sections.length}`}>{index+1}/{sections.length}</span><button aria-label="Next section" disabled={!next} onClick={()=>{if(next)navigate(topicPath(topic.id,next));}}><ChevronRight size={18} aria-hidden="true"/></button>{canFocus&&section==='experiment'&&<button data-focus-toggle aria-label={focused?'Exit focus mode':'Enter focus mode'} title={focused?'Exit focus mode':'Focus mode'} aria-pressed={focused} onClick={()=>setFocused(x=>!x)}>{focused?<Minimize size={18}/>:<Maximize size={18}/>}</button>}</div>
  </div>;
}
function TopicPage({build}:{build:BuildInfo}){
  const navigate=useNavigate();
  const {id,section}=useParams(),topic=findTopic(id),[query]=useSearchParams();
  if(!topic||!isSection(section))return <Recovery/>;
  // sub=plant is valid only where the manifest declares a Plant visit; never map it to unrelated content (master U1).
  const plant=hasPlantVisit(topic.id),plantRequested=section==='experiment'&&query.get('sub')==='plant';
  if(plantRequested&&!plant)return <Recovery/>;
  const plantActive=plantRequested&&plant;
  const preview=topicStatus(topic,build.mode)==='Preview';
  const Lesson=build.mode==='preview'?lessons.get(topic.id):undefined,Plant=build.mode==='preview'&&plantActive?plants.get(topic.id):undefined;
  return <article className="topic-page">
    <div className="topic-head"><div className="topic-heading"><p className="eyebrow"><Link to="/topics">{topic.family}</Link><ChevronRight size={14} aria-hidden="true"/></p><h1>{topic.title}</h1></div><span className={preview?'status-preview':'status-planned'} data-testid="topic-status">{preview?'Preview':'Coming soon'}</span></div>
    <TopicSections topic={topic} section={section} plant={plant} plantActive={plantActive} canFocus={Boolean(Lesson)&&!plantActive}/>
    {Plant?<><p className="sr-only" data-testid="current-section">{plantVisitLabel}</p><InspectionRoute.Provider value={{
      current: topic.id,
      direct: query.get('view') === '360',
      stations: availableStations().map(s => ({id:s.topicId!,title:s.title})),
      choose: id => { if (id !== topic.id && hasPlantVisit(id)) navigate(plantPath(id)+'&view=360'); },
      close: () => { if (query.get('view') === '360') navigate(plantPath(topic.id), {replace:true}); },
    }}><BenchTopic.Provider value={versions.get(topic.id)??null}><RouteBoundary key={topic.id} load={Plant} props={{topicId:topic.id}} loading="Loading plant visit…" what="plant visit"/></BenchTopic.Provider></InspectionRoute.Provider></>:Lesson?<><p className="sr-only" data-testid="current-section">{sectionLabels[section]}</p><RouteBoundary key={topic.id} load={Lesson} props={{section}} loading="Loading lesson…" what="lesson"/></>:<section className="panel placeholder" data-testid="topic-placeholder">
      <p className="eyebrow" data-testid="current-section">{sectionLabels[section]}</p>
      <svg className="placeholder-icon" viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="5" width="30" height="38" rx="4"/><path d="M16 15h16M16 24h16M16 33h10"/></svg>
      <h2>{preview?'Four-bar demonstration':'Coming soon'}</h2>
      {preview?<><p>Try the interactive four-bar demonstration while the full lesson is being prepared.</p><a className="primary-link" data-testid="legacy-review-link" href={reviewHref(section)}>Open {sectionLabels[section].toLowerCase()} preview</a></>:<p>This section is coming soon. In the meantime, explore other topics in the course.</p>}
      
      <Link to="/topics">Browse course topics</Link>
    </section>}
  </article>;
}
function LegacyRoute(){
  const {legacy}=useParams();
  return isSection(legacy)?<Navigate replace to={topicPath('M03',legacy)}/>:<Recovery/>;
}
function Information({page}:{page:'notebook'|'help'|'about'|'privacy'|'licenses'}){
  if(page==='notebook')return <><h1>Notebook</h1><section className="panel prose"><h2>Your notebook is empty</h2><p>Use your notebook to revisit observations and saved experiments when lessons become available.</p><Link to="/topics">Browse course topics</Link></section></>;
  if(page==='help')return <><h1>Help</h1><div className="reading-grid"><section className="panel"><h2>Finding topics</h2><p>Use the course sidebar or search in the header (Ctrl or Command + K). Select any topic to open Overview, then use the section links or section selector on a small screen.</p><p>Coming soon marks lessons that are not yet available. Preview links let you try an early version.</p></section><section className="panel"><h2>Controls and accessibility</h2><p>Use Tab and Shift+Tab to move between controls; Enter or Space activates buttons as appropriate. Escape closes search and drawers or exits experiment focus mode. Browser Back and Forward preserve routes. The header theme button changes light and dark appearance.</p><p>Topic-specific controls and guidance will appear with their completed lessons.</p></section></div></>;
  if(page==='about')return <><h1>About the laboratory</h1><section className="panel prose"><p>A free virtual laboratory for students and teachers of mechanical engineering. Learn how machines move, construct diagrams and solve engineering problems.</p><p>Experiments use simplified engineering models to explain physical behaviour. They do not replace measurements or engineering design checks.</p><p>The course is being developed. Some lessons are not yet available.</p></section></>;
  if(page==='privacy')return <><h1>Privacy</h1><section className="panel prose"><p>You do not need an account to use the laboratory. Theme and desktop sidebar choices are stored locally in this browser when storage is available. No assessment or experiment records are created by planned routes.</p><p>The notebook stores observations, notes and practice responses locally. You can download a JSON backup, import supported backups, or delete records from the notebook. The four-bar preview may save its own display preferences and practice progress in this browser. Browser site-data controls can remove local preferences and preview data. Clearing site data also removes other records for the same origin.</p><p>The laboratory does not use analytics or tracking. The hosting provider may retain ordinary request logs. Review the provider's privacy information for its own handling of requests.</p></section></>;
  return <><h1>Licenses</h1><section className="panel prose"><p>Learning materials and software are subject to their respective copyright and license terms.</p><p>The following notices describe the licenses of software used in the laboratory.</p><a className="primary-link" href="./third-party-notices.txt">Read third-party software notices</a></section></>;
}
export function App({build}:{build:BuildInfo}){
  
  return <HashRouter><ScaffoldShell build={build}><Routes>
    <Route path="/" element={<Home build={build}/>}/>
    <Route path="/topics" element={<CataloguePage build={build}/>}/>
    {build.mode==='preview'&&ChapterK&&<Route path="/chapter/K" element={<RouteBoundary load={ChapterK} props={{}} loading="Opening Kinematics…" what="chapter map"/>}/>}
    <Route path={plantMapPath} element={<PlantMap/>}/>
    <Route path="/lab/:id/:section" element={<TopicPage build={build}/>}/>
    <Route path="/notebook" element={build.mode==='preview'?<ReviewNotebook/>:<Information page="notebook"/>}/>
    <Route path="/help" element={<Information page="help"/>}/>
    <Route path="/about" element={<Information page="about"/>}/>
    <Route path="/privacy" element={<Information page="privacy"/>}/>
    <Route path="/licenses" element={<Information page="licenses"/>}/>
    <Route path="/:legacy" element={<LegacyRoute/>}/>
    <Route path="*" element={<Recovery/>}/>
  </Routes></ScaffoldShell></HashRouter>;
}
