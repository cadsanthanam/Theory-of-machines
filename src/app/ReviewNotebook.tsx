import {useCallback,useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {listRecords,removeRecord,clearRecords,downloadText} from '../shared/review-notebook';
import {backupParts} from '../shared/notebook-codec';
import type {EvidenceDiagram,NotebookPresentation,ReviewRecord} from '../shared/notebook-codec';
import {inspectRecord,importNotebook} from './notebook-adapters';
import {planarProjection} from '../shared/evidence-projection';
import {clearLearningHistory} from '../shared/learning-history-store';

type DisplayRecord={record:ReviewRecord;detail:NotebookPresentation|null};
function PoseDiagram({diagram}:{diagram:EvidenceDiagram}){
  if(diagram.frame==='xy'){
    try{const p=planarProjection(diagram),[x,y]=p.origin;return <figure className="notebook-diagram"><svg viewBox="0 0 200 180" role="img" aria-label={diagram.label+' recorded planar geometry, x-y coordinates in metres'}>{p.segments.map(([[a,b],[c,d]],i)=><line key={i} x1={a} y1={b} x2={c} y2={d} stroke="currentColor" strokeWidth="2"/>)}{p.anchors.map(([a,b],i)=><g key={i}><circle cx={a} cy={b} r="2" fill="currentColor"/><text x={a+3} y={b-3} fontSize="11" fill="currentColor">{diagram.anchorLabels[i]}</text></g>)}<circle cx={x} cy={y} r="3" fill="currentColor"/>{diagram.originLabel&&<text x={x+3} y={y-3} fontSize="11" fill="currentColor">{diagram.originLabel}</text>}</svg><figcaption>{diagram.label}: recorded planar coordinates (x–y, equal aspect; schematic).</figcaption></figure>;}catch{return <p role="status">Recorded diagram cannot be displayed.</p>;}
  }
  // Schematic x-z projection of model-owned anchors. Not another scientific calculation.
  const project=(p:readonly number[])=>[100+(p[0]??0)*1200,90-(p[2]??0)*1200] as const;
  const [x,y]=project(diagram.origin);
  return <figure className="notebook-diagram"><svg viewBox="0 0 200 180" role="img" aria-label={diagram.label+' recorded orientation, x-z projection'}>
    <path d="M15 90H185M100 10V170" stroke="currentColor" opacity=".35" strokeDasharray="3 3"/>
    <text x="183" y="85" fontSize="11" fill="currentColor">x</text><text x="104" y="15" fontSize="11" fill="currentColor">z</text>
    {diagram.anchors.map((p,i)=>{const [a,b]=project(p);return <g key={i}><line x1={x} y1={y} x2={a} y2={b} stroke="currentColor" strokeWidth="2"/><text x={a+3} y={b-3} fontSize="11" fill="currentColor">{['x′','y′','z′'][i]}</text></g>;})}
    <circle cx={x} cy={y} r="3" fill="currentColor"/>
  </svg><figcaption>{diagram.label}: recorded orientation (x–z projection; overlapping axes may coincide).</figcaption></figure>;
}
function Details({record,detail}:{record:ReviewRecord;detail:NotebookPresentation}){
  return <><p>{detail.summary}</p>{detail.objective&&<p><strong>Learning objective:</strong> {detail.objective}</p>}
    {detail.rows.length>0&&<dl className="notebook-details">{detail.rows.map(([label,value],i)=><div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    {detail.diagrams?.map((diagram,i)=><PoseDiagram key={i} diagram={diagram}/>)}
    <p>Saved: {new Date(record.created).toLocaleString()}</p></>;
}
export function ReviewNotebook({compact=false,candidate=false}:{compact?:boolean;candidate?:boolean}={}){
  const [records,setRecords]=useState<DisplayRecord[]>([]),[message,setMessage]=useState('Loading notebook…'),
    [busy,setBusy]=useState(false),[parts,setParts]=useState<string[]>([]),[printing,setPrinting]=useState<DisplayRecord|null>(null);
  const generation=useRef(0),fileInput=useRef<HTMLInputElement>(null),mounted=useRef(false);
  const reload=useCallback(async()=>{
    const request=++generation.current;
    try{
      const all=await listRecords(),display:DisplayRecord[]=[];
      for(const record of all){
        if(request!==generation.current)return;
        let detail:NotebookPresentation|null=null;
        try{detail=await inspectRecord(record);}catch{/* Preserve unreadable records, never award credit. */}
        display.push({record,detail});
      }
      if(request===generation.current){setRecords(display);setMessage('');setParts([]);}
    }catch{if(request===generation.current)setMessage('Local storage is unavailable or contains an unreadable record. Your experiments remain usable.');}
  },[]);
  useEffect(()=>{mounted.current=true;void reload();const refresh=()=>{void reload();};
    window.addEventListener('tomm-notebook-changed',refresh);
    return()=>{mounted.current=false;generation.current++;window.removeEventListener('tomm-notebook-changed',refresh);};
  },[reload]);
  const perform=async(action:()=>Promise<string>)=>{
    if(busy)return;setBusy(true);setParts([]);
    try{const result=await action();await reload();if(mounted.current)setMessage(result);}
    catch(error){if(mounted.current)setMessage(error instanceof Error?error.message:'Notebook operation failed.');}
    finally{if(mounted.current)setBusy(false);}
  };
  const backup=async()=>{
    try{
      const all=await listRecords(),result=backupParts(all);
      if(result.length===1)downloadText(result[0]!,'theory-of-machines-notebook.json');
      else{setParts(result);setMessage('Download every numbered backup part. Each can be imported separately.');}
    }catch(error){setMessage(error instanceof Error?error.message:'Backup failed.');}
  };
  const correct=new Set(records.flatMap(r=>r.detail?.correctQuestion===undefined?[]:[r.record.topic+':'+r.detail.correctQuestion]));
  if(printing&&printing.detail)return <section className="notebook-print-view">
    <div className="actions notebook-no-print"><button onClick={()=>setPrinting(null)}>Back to notebook</button><button onClick={()=>window.print()}>Print / Save as PDF</button></div>
    <h1>Laboratory record</h1><h2>{printing.record.topic}</h2><p>{printing.record.note}</p>
    <Details record={printing.record} detail={printing.detail}/>
    <p>Self-study record, not a grade certificate.</p></section>;
  return <div className="notebook-page">{!compact&&<h1>Notebook</h1>}
    <p>Revisit observations and responses saved in this browser.</p><p role="status">{message}</p>
    {!compact&&<><p className="muted">{candidate?'Validated formative responses':'Validated assessment responses'}: {correct.size} correct. Earlier preview records do not count.</p>
      {candidate&&<p>Learning exposure history is stored separately in this browser. It is not imported as independent credit. Clearing either history or notebook cannot establish unseen status.</p>}
      <div className="actions">
        <button disabled={busy} onClick={()=>{void backup();}}>Download notebook</button>
        <button disabled={busy} onClick={()=>fileInput.current?.click()}>Import backup</button>
        <input ref={fileInput} type="file" accept=".json,application/json" aria-label="Notebook backup file" hidden
          onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void perform(async()=>{const count=await importNotebook(file);return count+' record(s) imported. Existing identical records were retained.';});}}/>
        <button disabled={busy||!records.length} onClick={()=>{if(window.confirm('Delete all notebook records in this browser? Download a backup first.'))void perform(async()=>{await clearRecords();return 'Notebook cleared.';});}}>Clear notebook</button>
        {candidate&&<button disabled={busy} onClick={()=>{if(window.confirm('Delete local learning exposure and attempt history? Notebook observations will remain.'))void perform(async()=>{await clearLearningHistory();return 'Learning history cleared. Prior exposure remains unknown.';});}}>Clear learning history</button>}
        <button disabled={busy} onClick={()=>{void reload();}}>Refresh</button>
      </div>
      {parts.map((part,i)=><button key={i} onClick={()=>downloadText(part,'theory-of-machines-notebook-part-'+(i+1)+'-of-'+parts.length+'.json')}>Download backup part {i+1} of {parts.length}</button>)}
    </>}
    {!records.length&&<section className="panel"><h2>Your notebook is empty</h2><p>Save an observation in the experiment or try an assessment.</p>{!compact&&<Link to="/lab/M01/experiment">Explore joint motion</Link>}</section>}
    {records.map(({record,detail})=><article className="notebook-record" key={record.id}>
      <h2>{record.topic}</h2><p>{record.kind==='observation'?'Observation':record.kind==='note'?'Note':'Practice response'} · {new Date(record.created).toLocaleString()}</p>
      <p>{record.note}</p>{(!detail||detail.historical)&&<p className="muted">{detail?.summary??'Unverified record — retained, not used for progress.'}</p>}
      {!compact&&detail&&!detail.historical&&<><details><summary>View record details</summary><Details record={record} detail={detail}/></details>
        <div className="actions"><button onClick={()=>setPrinting({record,detail})}>Print record</button>
          <button onClick={()=>downloadText(backupParts([record])[0]!,'laboratory-record.json')}>Download record JSON</button>
          {detail.csvText&&<button onClick={()=>{downloadText(detail.csvText!,record.topic==='Links, joints and constrained motion'?'joint-quantities.csv':'mechanism-quantities.csv','text/csv;charset=utf-8');}}>Download quantities CSV</button>}</div>
      </>}
      <button disabled={busy} onClick={()=>{if(window.confirm('Delete this saved record?'))void perform(async()=>{await removeRecord(record.id);return 'Record deleted.';});}}>Delete record</button>
    </article>)}
  </div>;
}
