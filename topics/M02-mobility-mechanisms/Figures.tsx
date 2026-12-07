import {useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {assetUrls,caseArtwork,bodyLabel,jointLabel} from './artwork';
import {anchors,allowFigure,matchesKind,selectLabel,selected,selectionFields} from './presentation';
import type {Marker} from './presentation';
import {findCase,jointNames} from './catalogue';
import type {Block,Field} from './lesson';
import type {Response} from './answers';
import type {MobilityResult} from './model';

export function Diagram({file,alt,role='teaching'}:{file:string;alt:string;role?:'teaching'|'prompt'|'solution'}){
 const url=assetUrls[file];if(!url||!allowFigure(file,role))return null;
 return <figure className="m02-figure"><img src={url} alt={alt}/><details><summary>Enlarge diagram</summary><div className="m02-enlarge"><img src={url} alt={alt}/></div></details></figure>;
}
export function CaseFigure({caseId,alt,fields=[],response={},onChange,data,disabled=false}:{caseId:string;alt?:string;fields?:readonly Field[];response?:Response;onChange?:(v:Response)=>void;data?:MobilityResult;disabled?:boolean}){
 const a=caseArtwork(caseId),[incidence,setIncidence]=useState(false),[expanded,setExpanded]=useState(false),[target,setTarget]=useState('inspect'),[inspection,setInspection]=useState<{kind:Marker['kind'];id:string}|null>(null),[equivalents,setEquivalents]=useState(false);
 const expandButton=useRef<HTMLButtonElement>(null),fitButton=useRef<HTMLButtonElement>(null);
 const choices=selectionFields(fields),field=choices.find(f=>f.key===target),file=incidence?a.incidence:a.primary;
 const list=[...Object.entries(a.bodyLabels).map(([label,id])=>({kind:'body' as const,id:String(id),label})),...Object.entries(a.jointLabels).map(([label,id])=>({kind:'joint' as const,id,label}))];
 const show=(m:{kind:Marker['kind'];id:string})=>!field||matchesKind(field,m.kind);
 const pressed=(m:{kind:Marker['kind'];id:string})=>field?selected(response,field,m.id):inspection?.kind===m.kind&&inspection.id===m.id;
 const choose=(m:{kind:Marker['kind'];id:string})=>{if(disabled||!show(m))return;if(field&&onChange)onChange(selectLabel(caseId,field,response,m.kind,m.id));else setInspection(old=>old?.kind===m.kind&&old.id===m.id?null:m);};
 const label=(m:{kind:Marker['kind'];label:string})=>(field?'Select ':'Inspect ')+m.kind+' '+m.label;
 const points=anchors[file]??[];
 const canonicalCommon=data?.equivalentPairs.find(pair=>pair.type==='R'&&data.equivalentPairs.filter(other=>other.joint===pair.joint).length>1)?.joint;
 const common=inspection?.kind==='joint'?inspection.id:typeof response.commonJoint==='string'?response.commonJoint:canonicalCommon;
 // Only owner-returned binary pairs; layout is schematic and not a solved physical geometry.
 const starPairs=data?.equivalentPairs.filter(pair=>pair.type==='R'&&(!common||pair.joint===common))??[];
 const starBodies=[...new Set(starPairs.flatMap(pair=>pair.members))].sort((x,y)=>x-y);
 const starPosition=(id:number):[number,number]=>{const index=starBodies.indexOf(id),theta=2*Math.PI*index/Math.max(starBodies.length,1)-Math.PI/2;return [160+95*Math.cos(theta),120+78*Math.sin(theta)];};
 return <section aria-label="Mechanism drawing"><div className="m02-actions"><button aria-pressed={!incidence} onClick={()=>setIncidence(false)}>Mechanical view</button><button aria-pressed={incidence} onClick={()=>setIncidence(true)}>Connection view</button>
 <button ref={expandButton} aria-pressed={expanded} onClick={()=>{setExpanded(true);requestAnimationFrame(()=>fitButton.current?.focus());}}>Enlarge diagram</button><button ref={fitButton} disabled={!expanded} onClick={()=>{setExpanded(false);requestAnimationFrame(()=>expandButton.current?.focus());}}>Fit diagram</button></div>
 {choices.length>0&&<label>Diagram selection mode<select aria-label="Diagram selection mode" value={field?.key??'inspect'} disabled={disabled} onChange={e=>setTarget(e.target.value)}><option value="inspect">Inspect without changing the response</option>{choices.map(f=><option key={f.key} value={f.key}>{f.label}</option>)}</select></label>}
 <div className={'m02-stage-scroll'+(expanded?' m02-stage-expanded':'')} tabIndex={expanded?0:undefined} aria-label={expanded?'Scrollable enlarged diagram':undefined}>
 <div className="m02-stage"><img src={assetUrls[file]} alt={incidence?a.incidenceDescription:alt??a.accessibleDescription}/>
 {points.filter(show).map(m=><button key={m.kind+':'+m.id} type="button" className={'m02-marker m02-marker-'+m.kind} style={{left:(m.x/640*100)+'%',top:(m.y/340*100)+'%'}} aria-label={label(m)} aria-pressed={pressed(m)} disabled={disabled} onClick={()=>choose(m)}>{m.label}</button>)}</div></div>
 <p className="m02-caption">{a.metric&&!incidence?'Equal-aspect geometry. Lengths in metres.':'Illustrative schematic — not to scale.'}</p>
 <fieldset className="m02-marker-list"><legend>{field?'Select in the diagram or list':'Inspect a label in the diagram or list'}</legend>{list.filter(show).map(m=><button key={m.kind+':'+m.id} type="button" aria-label={label(m)} aria-pressed={pressed(m)} disabled={disabled} onClick={()=>choose(m)}>{m.kind==='body'?'Body ':'Location '}{m.label}</button>)}</fieldset>
 {!points.length&&<p>Use the connection view or label list to inspect the specified restrictions.</p>}
 {data&&<><button type="button" aria-pressed={equivalents} onClick={()=>setEquivalents(v=>!v)}>Equivalent connections</button>{equivalents&&<section aria-label="Equivalent connections"><h4>Binary revolute equivalents</h4><p>Each line represents an equivalent connection, not a new physical pin. Select a joint to inspect its connections.</p>
 {starPairs.length>0?<><svg className="m02-star" viewBox="0 0 320 240" role="img" aria-label="Schematic of the admitted equivalent revolute connections">{starPairs.map((pair,i)=>{const [x1,y1]=starPosition(pair.members[0]!),[x2,y2]=starPosition(pair.members[1]!);return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2"/>;})}{starBodies.map(id=>{const [x,y]=starPosition(id);return <g key={id}><circle cx={x} cy={y} r="16" fill="white" stroke="#162333"/><text x={x} y={y+5} textAnchor="middle" fill="#162333">{bodyLabel(caseId,id)}</text></g>;})}</svg><ul>{starPairs.map((pair,i)=><li key={i}>Location {jointLabel(caseId,pair.joint)}: {pair.members.map(id=>bodyLabel(caseId,id)).join(' — ')}</li>)}</ul></>:<p>No revolute equivalents at the selected location.</p>}</section>}</>}
 </section>;
}
export function Blocks({blocks,role='teaching'}:{blocks:readonly Block[];role?:'teaching'|'prompt'|'solution'}){
 return <>{blocks.map((b,i)=>{switch(b.kind){
  case 'paragraph':return <p key={i}>{b.text}</p>;
  case 'heading':return <h3 key={i}>{b.text}</h3>;
  case 'formula':return <p key={i} className="m02-formula" aria-label={b.text}>{b.text}</p>;
  case 'figure':return <Diagram key={i} file={b.file} alt={b.text} role={role}/>;
  case 'list':return b.ordered?<ol key={i}>{b.items.map((t,j)=><li key={j}>{t}</li>)}</ol>:<ul key={i}>{b.items.map((t,j)=><li key={j}>{t}</li>)}</ul>;
  case 'table':return <div key={i} className="m02-table-wrap"><table><thead><tr>{b.rows[0]?.map((v,k)=><th key={k} scope="col">{v}</th>)}</tr></thead><tbody>{b.rows.slice(1).map((r,k)=><tr key={k}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>;
 }} )}</>;
}
function fieldOptions(caseId:string,f:Field):{id:string;text:string}[]{
 const a=caseArtwork(caseId);
 if(f.kind==='reason')return f.options;
 if(f.kind==='body'||f.kind==='bodies')return Object.entries(a.bodyLabels).map(([label,id])=>({id:String(id),text:'Body '+label}));
 return Object.entries(a.jointLabels).map(([label,id])=>({id,text:'Location '+label}));
}
export function Fields({caseId,fields,value,onChange,disabled=false}:{caseId:string;fields:readonly Field[];value:Response;onChange:(v:Response)=>void;disabled?:boolean}){
 return <fieldset className="m02-fields" disabled={disabled}><legend>Enter your response</legend>{fields.map(f=>{
 const v=value[f.key];const update=(next:string|string[])=>onChange({...value,[f.key]:next});
 if(f.kind==='integer')return <label key={f.key}>{f.label}<input data-response-field={f.key} type="text" inputMode="text" autoComplete="off" maxLength={8} value={typeof v==='string'?v:''} onChange={e=>update(e.target.value)}/><span className="m02-caption">Whole number; include the sign.</span></label>;
 const options=fieldOptions(caseId,f);
 if(f.kind==='bodies'||f.kind==='joints')return <fieldset key={f.key} data-response-field={f.key}><legend>{f.label}</legend>{options.map(o=><label key={o.id} className="m02-choice"><input type="checkbox" value={o.id} checked={Array.isArray(v)&&v.includes(o.id)} onChange={e=>{const previous=Array.isArray(v)?v:[];update(e.target.checked?[...previous,o.id]:previous.filter(x=>x!==o.id));}}/>{o.text}</label>)}</fieldset>;
 return <label key={f.key}>{f.label}<select aria-label={f.label} data-response-field={f.key} value={typeof v==='string'?v:''} onChange={e=>update(e.target.value)}><option value="">Choose an answer</option>{options.map(o=><option key={o.id} value={o.id}>{o.text}</option>)}</select></label>;
 })}</fieldset>;
}
export function StarFields({caseId,jointId,anchor,edges,onChange,disabled=false}:{caseId:string;jointId:string;anchor:string;edges:string[];onChange:(a:string,e:string[])=>void;disabled?:boolean}){
 const joint=findCase(caseId)?.joints.find(j=>j.id===jointId);
 if(!joint||joint.type!=='R')return <p>Select a pin to inspect its member labels.</p>;
 const members=[...joint.members].sort((a,b)=>a-b),pairs:string[]=[];for(const x of members)for(const y of members)if(x<y)pairs.push(x+':'+y);
 return <fieldset disabled={disabled} className="m02-fields"><legend>Equivalent connections at the chosen pin</legend><label>Choose the reference member<select aria-label="Choose the reference member" data-star-anchor value={anchor} onChange={e=>onChange(e.target.value,[])}><option value="">Choose a body</option>{members.map(m=><option key={m} value={m}>Body {bodyLabel(caseId,m)}</option>)}</select></label>
 <fieldset><legend>Mark the member-to-member connections</legend>{pairs.map(p=><label key={p} className="m02-choice"><input type="checkbox" data-star-edge value={p} checked={edges.includes(p)} onChange={e=>onChange(anchor,e.target.checked?[...edges,p]:edges.filter(x=>x!==p))}/>{p.split(':').map(x=>bodyLabel(caseId,Number(x))).join(' — ')}</label>)}</fieldset></fieldset>;
}
export function Ledger({caseId,data,diagnostic=false}:{caseId:string;data:Partial<MobilityResult>;diagnostic?:boolean}){
 const counts:[string,ReactNode][]=[['Total rigid links, n',data.n],['Moving bodies',data.movingBodies],['Physical joint locations',data.physicalJoints],['Revolute locations',data.pinLocations],['Prismatic locations',data.prismaticLocations],['Smooth contact locations',data.contactLocations],['One-freedom pairs, j₁',data.j1],['Two-freedom pairs, j₂',data.j2],['Available coordinates',data.freeCoordinates],['Nominal constraints',data.Cnom]];
 if(data.Mnom!==undefined)counts.push(['Signed nominal mobility',data.Mnom]);
 if(data.rank!==undefined)counts.push(['Rank of exact constraint differential',data.rank]);
 if(data.instantaneousDOF!==undefined)counts.push(['Instantaneous freedom',data.instantaneousDOF]);
 if(data.finiteDOF!==undefined)counts.push(['Finite local freedom',data.finiteDOF]);
 return <section aria-live="polite" aria-label={diagnostic?'Diagnostic inventory':'Mobility results'}><h3>{diagnostic?'Diagnostic inventory — not a valid assembly result':'Mobility ledger'}</h3><dl className="m02-ledger">{counts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v??'Not applicable'}</dd></div>)}</dl>
 {!diagnostic&&data.Mnom!==undefined&&<p className="m02-formula">Mnom = 3({data.n} − 1) − 2({data.j1}) − {data.j2} = {data.Mnom}</p>}
 {data.actualMobilityApplicability==='not-established'&&<p>This is a nominal count. It equals local mobility only if the assembly exists and the constraints are independent.</p>}
 {data.actualMobilityApplicability==='frame-only'&&<p>No moving bodies; this is a frame, not a mechanism.</p>}
 {data.geometryClass==='redundant-compatible'&&<p>Nominal count is negative; actual mobility cannot be negative. Check independent constraints and assembly. The specified guide restrictions repeat and leave one local translation.</p>}
 {data.geometryClass==='regular-triangle'&&<p>The fixed-length circle intersections are isolated configurations. Neither has finite local freedom.</p>}
 {data.geometryClass==='singular-locked'&&<p>Instantaneous freedom does not establish finite motion in this straight-line triangle.</p>}
 {diagnostic&&data.geometryClass==='disconnected'&&<p>Not one grounded mechanism: at least one body has no connection to the frame.</p>}
 {diagnostic&&data.geometryClass==='incompatible'&&<p>No assembly: the specified guides require incompatible offsets.</p>}
 {data.equivalentPairs&&<details><summary>Equivalent binary connections</summary><div className="m02-table-wrap"><table><thead><tr><th scope="col">Location</th><th scope="col">Pair</th><th scope="col">Members</th><th scope="col">Nominal constraints</th></tr></thead><tbody>{data.equivalentPairs.map((pair,i)=><tr key={i}><td>{jointLabel(caseId,pair.joint)}</td><td>{jointNames[pair.type]}</td><td>{pair.members.map(b=>bodyLabel(caseId,b)).join(' — ')}</td><td>{pair.constraints}</td></tr>)}</tbody></table></div></details>}
 {data.components&&<details><summary>Connected body groups</summary><ul>{data.components.map((g,i)=><li key={i}>{g.map(b=>bodyLabel(caseId,b)).join(', ')}</li>)}</ul></details>}</section>;
}
