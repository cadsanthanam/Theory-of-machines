import {useState} from 'react';
import type {ReactNode} from 'react';
import {assetUrls,caseArtwork,teachingArtwork,bodyLabel,jointLabel} from './artwork';
import {findCase,jointNames} from './catalogue';
import type {Block,Field} from './lesson';
import type {Response} from './answers';
import type {MobilityResult} from './model';

export function Diagram({file,alt,role='teaching'}:{file:string;alt:string;role?:'teaching'|'prompt'|'solution'}){
 const url=assetUrls[file];if(!url||role==='prompt'&&teachingArtwork[file])return null;
 return <figure className="m02-figure"><img src={url} alt={alt}/><details><summary>Enlarge diagram</summary><div className="m02-enlarge"><img src={url} alt={alt}/></div></details></figure>;
}
export function CaseFigure({caseId,alt}:{caseId:string;alt?:string}){
 const a=caseArtwork(caseId),[incidence,setIncidence]=useState(false);
 return <section aria-label="Mechanism drawing"><div className="m02-actions"><button aria-pressed={!incidence} onClick={()=>setIncidence(false)}>Mechanical view</button><button aria-pressed={incidence} onClick={()=>setIncidence(true)}>Connection view</button></div>
 <Diagram role="prompt" file={incidence?a.incidence:a.primary} alt={incidence?a.incidenceDescription:alt??a.accessibleDescription}/>
 <p className="m02-caption">{a.metric&&!incidence?'Equal-aspect geometry. Lengths in metres.':'Illustrative schematic — not to scale.'}</p></section>;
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
 if(f.kind==='integer')return <label key={f.key}>{f.label}<input type="text" inputMode="text" autoComplete="off" maxLength={8} value={typeof v==='string'?v:''} onChange={e=>update(e.target.value)}/><span className="m02-caption">Whole number; include the sign.</span></label>;
 const options=fieldOptions(caseId,f);
 if(f.kind==='bodies'||f.kind==='joints')return <fieldset key={f.key}><legend>{f.label}</legend>{options.map(o=><label key={o.id} className="m02-choice"><input type="checkbox" checked={Array.isArray(v)&&v.includes(o.id)} onChange={e=>{const previous=Array.isArray(v)?v:[];update(e.target.checked?[...previous,o.id]:previous.filter(x=>x!==o.id));}}/>{o.text}</label>)}</fieldset>;
 return <label key={f.key}>{f.label}<select value={typeof v==='string'?v:''} onChange={e=>update(e.target.value)}><option value="">Choose an answer</option>{options.map(o=><option key={o.id} value={o.id}>{o.text}</option>)}</select></label>;
 })}</fieldset>;
}
export function StarFields({caseId,jointId,anchor,edges,onChange,disabled=false}:{caseId:string;jointId:string;anchor:string;edges:string[];onChange:(a:string,e:string[])=>void;disabled?:boolean}){
 const joint=findCase(caseId)?.joints.find(j=>j.id===jointId);
 if(!joint||joint.type!=='R')return <p>Select a pin to inspect its member labels.</p>;
 const members=[...joint.members].sort((a,b)=>a-b),pairs:string[]=[];for(const x of members)for(const y of members)if(x<y)pairs.push(x+':'+y);
 return <fieldset disabled={disabled} className="m02-fields"><legend>Equivalent connections at the chosen pin</legend><label>Choose the reference member<select value={anchor} onChange={e=>onChange(e.target.value,[])}><option value="">Choose a body</option>{members.map(m=><option key={m} value={m}>Body {bodyLabel(caseId,m)}</option>)}</select></label>
 <fieldset><legend>Mark the member-to-member connections</legend>{pairs.map(p=><label key={p} className="m02-choice"><input type="checkbox" checked={edges.includes(p)} onChange={e=>onChange(anchor,e.target.checked?[...edges,p]:edges.filter(x=>x!==p))}/>{p.split(':').map(x=>bodyLabel(caseId,Number(x))).join(' — ')}</label>)}</fieldset></fieldset>;
}
export function Ledger({caseId,data,diagnostic=false}:{caseId:string;data:Partial<MobilityResult>;diagnostic?:boolean}){
 const counts:[string,ReactNode][]=[['Total rigid links, n',data.n],['Moving bodies',data.movingBodies],['Physical joint locations',data.physicalJoints],['Revolute locations',data.pinLocations],['Prismatic locations',data.prismaticLocations],['Smooth contact locations',data.contactLocations],['One-freedom pairs, j₁',data.j1],['Two-freedom pairs, j₂',data.j2],['Available coordinates',data.freeCoordinates],['Nominal constraints',data.Cnom]];
 if(data.Mnom!==undefined)counts.push(['Signed nominal mobility',data.Mnom]);
 if(data.rank!==undefined)counts.push(['Rank of exact constraint differential',data.rank]);
 if(data.instantaneousDOF!==undefined)counts.push(['Instantaneous freedom',data.instantaneousDOF]);
 if(data.finiteDOF!==undefined)counts.push(['Finite local freedom',data.finiteDOF]);
 return <section aria-label={diagnostic?'Diagnostic inventory':'Mobility results'}><h3>{diagnostic?'Diagnostic inventory — not a valid assembly result':'Mobility ledger'}</h3><dl className="m02-ledger">{counts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v??'Not applicable'}</dd></div>)}</dl>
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
