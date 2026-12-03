import { HashRouter,Link,Navigate,Route,Routes,useNavigate,useParams } from 'react-router-dom';
import { courseCatalogue } from '../course-catalogue';
import { topicRegistry } from '../topic-registry';
import { sections } from '../shared/catalogue';
import type { CatalogueEntry,SectionId } from '../shared/catalogue';
import { ScaffoldShell } from './ScaffoldShell';
import { CourseNav } from './CourseNav';
import { findTopic,groupTopics,isSection,reviewHref,sectionLabels,topicPath,topicStatus } from './course-view';
import type { BuildInfo } from './build-info';

function Recovery(){
  return <><h1>Page not found</h1><p>The requested topic or section is not part of the current course catalogue.</p><Link className="primary-link" to="/topics">Browse course topics</Link> <Link to="/">Return to platform home</Link></>;
}
function Home({build}:{build:BuildInfo}){
  return <><p className="eyebrow">Course development preview</p><h1>Theory of Machines Virtual Laboratory</h1>
    <div className="intro-grid">
      <div><p>Explore the principles of mechanisms, motion, gears, cams, friction, dynamics and vibrations through engineering diagrams, experiments and problem-solving.</p><p>Learning modules will be published individually after academic and scientific review. This course catalogue is provisional; it is not an assertion of complete syllabus coverage.</p><div className="actions"><Link className="primary-link" to="/topics">Browse course topics</Link><Link to={topicPath('M01')}>Start with M01</Link>{build.mode==='preview'&&<Link to={topicPath('M03')}>Four-bar development preview</Link>}</div></div>
      <dl className="course-stats panel"><div><dt>Provisional topics</dt><dd data-testid="catalogue-count">{courseCatalogue.length}</dd></div><div><dt>Learning section routes</dt><dd>{courseCatalogue.length*sections.length}</dd></div><div><dt>Eligible production modules</dt><dd data-testid="registry-count">{topicRegistry.length}</dd></div></dl>
    </div>
    <h2>Course families</h2><div className="family-grid">{groupTopics(courseCatalogue).map(g=><section className="panel family-card" key={g.family}><h3>{g.family}</h3><p>{g.topics.length} proposed topics</p><Link to={topicPath(g.topics[0]!.id)}>View first topic</Link></section>)}</div>
    <details className="build-details"><summary>Build information</summary><dl><dt>Build identity</dt><dd><code data-testid="build-id">{build.buildId}</code></dd><dt>Source commit</dt><dd><code>{build.commit}</code></dd><dt>Build mode</dt><dd>{build.mode}</dd></dl></details>
  </>;
}
function CataloguePage({build}:{build:BuildInfo}){
  return <><h1>Course catalogue</h1><p>Browse {courseCatalogue.length} proposed topics. Coming soon means the topic has not been released. Preview identifies a separate unqualified demonstration.</p><div className="panel catalogue-panel"><CourseNav mode={build.mode} showAll/></div></>;
}
function TopicSections({topic,section}:{topic:CatalogueEntry;section:SectionId}){
  const navigate=useNavigate(),index=sections.indexOf(section),previous=sections[index-1],next=sections[index+1];
  return <div className="sectionbar">
    <nav className="section-links" aria-label="Learning sections">{sections.map(s=><Link key={s} to={topicPath(topic.id,s)} aria-current={s===section?'page':undefined}>{sectionLabels[s]}</Link>)}</nav>
    <label className="section-picker"><span className="sr-only">Learning section</span><select aria-label="Learning section" value={section} onChange={e=>{if(isSection(e.target.value))navigate(topicPath(topic.id,e.target.value));}}>{sections.map(s=><option key={s} value={s}>{sectionLabels[s]}</option>)}</select></label>
    <div className="section-controls"><button aria-label="Previous section" disabled={!previous} onClick={()=>{if(previous)navigate(topicPath(topic.id,previous));}}>‹</button><span data-testid="section-position" aria-label={`Section ${index+1} of ${sections.length}`}>{index+1}/{sections.length}</span><button aria-label="Next section" disabled={!next} onClick={()=>{if(next)navigate(topicPath(topic.id,next));}}>›</button></div>
  </div>;
}
function TopicPage({build}:{build:BuildInfo}){
  const {id,section}=useParams(),topic=findTopic(id);
  if(!topic||!isSection(section))return <Recovery/>;
  const preview=topicStatus(topic,build.mode)==='Preview';
  return <article className="topic-page">
    <div className="topic-head"><div><p className="eyebrow"><Link to="/topics">Course catalogue</Link> / {topic.family} / {topic.id}</p><h1>{topic.title}</h1></div><span className={preview?'status-preview':'status-planned'} data-testid="topic-status">{preview?'Development preview':'Coming soon'}</span></div>
    <TopicSections topic={topic} section={section}/>
    <section className="panel placeholder" data-testid="topic-placeholder">
      <p className="eyebrow" data-testid="current-section">{sectionLabels[section]}</p>
      <svg className="placeholder-icon" viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="5" width="30" height="38" rx="4"/><path d="M16 15h16M16 24h16M16 33h10"/></svg>
      <h2>{preview?'Four-bar development preview':'Coming soon'}</h2>
      {preview?<><p>The existing M03 demonstration is available separately for review. It is not a qualified production lesson. The corresponding production learning section remains under development.</p><a className="primary-link" data-testid="legacy-review-link" href={reviewHref(section)}>Open {sectionLabels[section].toLowerCase()} preview</a></>:<p>This learning section is under development. Its reviewed explanations, experiments or exercises will appear here after the topic is implemented and qualified.</p>}
      <p className="muted">No assessment, observation or scientific result is recorded by visiting this placeholder.</p>
      <Link to="/topics">Browse course topics</Link>
    </section>
  </article>;
}
function LegacyRoute(){
  const {legacy}=useParams();
  return isSection(legacy)?<Navigate replace to={topicPath('M03',legacy)}/>:<Recovery/>;
}
function Information({page,build}:{page:'notebook'|'help'|'about'|'privacy'|'licenses';build:BuildInfo}){
  if(page==='notebook')return <><h1>Notebook</h1><section className="panel prose"><h2>No production learning records yet</h2><p>Local observations, saved scientific cases and objective-level progress will become available with qualified topics. Browsing planned sections does not create records or scores.</p><Link to="/topics">Browse course topics</Link></section></>;
  if(page==='help')return <><h1>Help</h1><div className="reading-grid"><section className="panel"><h2>Finding topics</h2><p>Use the sidebar or course catalogue. Search by topic name or ID. Select any topic to open Introduction, then use the six section links or section selector on a small screen.</p><p>Coming soon identifies unfinished material. A Preview link opens a separate development demonstration, not a released lesson.</p></section><section className="panel"><h2>Controls and accessibility</h2><p>Use Tab and Shift+Tab to move between controls; Enter or Space activates buttons as appropriate. Escape closes the mobile navigation dialog. Browser Back and Forward preserve routes. The header theme button changes light and dark appearance.</p><p>Topic-specific controls and guidance will appear with their completed lessons.</p></section></div></>;
  if(page==='about')return <><h1>About the laboratory</h1><section className="panel prose"><p>A free, English-first browser-based learning platform for undergraduate engineering students and faculty. The course will teach physical behaviour, graphical construction, numerical analysis and engineering judgment.</p><p>Simulations will be educational idealizations, not measured experiments, certified engineering designs or secure examinations. The catalogue is provisional pending official syllabus review.</p><p>Current build: {build.mode} development scaffold; no production lessons are released.</p></section></>;
  if(page==='privacy')return <><h1>Privacy</h1><section className="panel prose"><p>The course scaffold does not require an account or collect personal information. Theme and desktop sidebar choices are stored locally in this browser when storage is available. No assessment or experiment records are created by planned routes.</p><p>The separate M03 preview may retain its own local theme and concept-check progress; it is not part of production notebook storage. Browser site-data controls can remove local preferences and preview data. Clearing site data also removes other records for the same origin.</p><p>No analytics, tracking or external AI service is included. The hosting provider may retain ordinary request logs. Review the provider's privacy information for its own handling of requests.</p></section></>;
  return <><h1>Licenses</h1><section className="panel prose"><p>Project publication licensing and original learning-material rights remain subject to owner approval. No third-party teaching material is granted a license by this page.</p><p>Third-party software retains its own licenses. The notices below are generated from the actual locked runtime dependencies.</p><a className="primary-link" href="./third-party-notices.txt">Read third-party software notices</a></section></>;
}
export function App({build}:{build:BuildInfo}){
  if(topicRegistry.length!==0)throw new Error('W2 scaffold has no qualified topic renderer; eligible modules require the next reviewed implementation.');
  return <HashRouter><ScaffoldShell build={build}><Routes>
    <Route path="/" element={<Home build={build}/>}/>
    <Route path="/topics" element={<CataloguePage build={build}/>}/>
    <Route path="/lab/:id/:section" element={<TopicPage build={build}/>}/>
    <Route path="/notebook" element={<Information page="notebook" build={build}/>}/>
    <Route path="/help" element={<Information page="help" build={build}/>}/>
    <Route path="/about" element={<Information page="about" build={build}/>}/>
    <Route path="/privacy" element={<Information page="privacy" build={build}/>}/>
    <Route path="/licenses" element={<Information page="licenses" build={build}/>}/>
    <Route path="/:legacy" element={<LegacyRoute/>}/>
    <Route path="*" element={<Recovery/>}/>
  </Routes></ScaffoldShell></HashRouter>;
}
