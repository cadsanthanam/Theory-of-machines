import {useRef,useState} from 'react';
import {BookOpen, X} from 'lucide-react';
import {addRecord} from '../../src/shared/review-notebook';
import {ReviewNotebook} from '../../src/app/ReviewNotebook';
import {metadata} from './topic';
import type {SectionId} from '../../src/shared/catalogue';
type Tab='Glossary'|'Formulas'|'Notes'|'Notebook';
export function ReferenceRail({section,restricted}:{section:SectionId;restricted:boolean}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),[tab,setTab]=useState<Tab>('Glossary'),[open,setOpen]=useState(false),[note,setNote]=useState(''),[message,setMessage]=useState(''),[saving,setSaving]=useState(false);
 const locked=section==='assessment'||restricted;
 const selectTab=(t:Tab)=>{setTab(t);setMessage('');};
 const save=async()=>{if(!note.trim()||saving)return;setSaving(true);setMessage('');try{await addRecord({topic:'Links, joints and constrained motion',kind:'note',note:note.trim(),data:{schemaVersion:3,topicId:metadata.id,section,modelVersion:metadata.modelApiVersion,contentVersion:metadata.contentVersion,appCommit:__TOMM_BUILD_INFO__.commit}});setNote('');setMessage('Saved to notebook.');}catch{setMessage('Could not save. Your note is still here.');}finally{setSaving(false);}};
 return <><button ref={trigger} className="reference-trigger" onClick={()=>{setTab(locked?'Notes':'Glossary');dialog.current?.showModal();setOpen(true);}}><BookOpen size={17} strokeWidth={1.75} aria-hidden="true"/>Reference &amp; notes</button>
 <dialog className="reference-drawer" ref={dialog} aria-label="Lesson reference" onClose={()=>{setOpen(false);trigger.current?.focus();}}><div className="drawer-heading"><h2>Reference &amp; notes</h2><button className="icon-button" aria-label="Close reference" onClick={()=>dialog.current?.close()}><X size={20} aria-hidden="true"/></button></div>
 <div className="reference-tabs" role="group" aria-label="Reference sections">{(['Glossary','Formulas','Notes','Notebook'] as const).map(t=><button key={t} aria-pressed={tab===t} disabled={locked&&t!=='Notes'} onClick={()=>selectTab(t)}>{t}</button>)}</div>
 {locked&&<p className="muted">References are available after this question or prediction. You can still write a note.</p>}
 {!locked&&tab==='Glossary'&&<dl className="reference-definitions">{[['Frame','Reference body.'],['Link','A rigid body or rigid group.'],['Joint','Connection restricting relative motion.'],['Freedom','Independent coordinate.'],['Lead','Axial travel per revolution.'],['Closure','How contact is maintained.']].map(([word,definition])=><div key={word}><dt>{word}</dt><dd>{definition}</dd></div>)}</dl>}
 {!locked&&tab==='Formulas'&&<div className="reference-definitions"><h3>Spatial joint</h3><p className="formula">f = 6 − c</p><p>f: independent freedoms; c: independent restraints.</p><h3>Helical joint</h3><p className="formula">s = Lθ / (2π)</p><p>θ in radians; L in mm/revolution; s in mm. For degrees use s = Lθ / 360°.</p><p>Positive rotation gives positive advance in the model.</p></div>}
 {tab==='Notes'&&<div><label className="joint-field">Your note<textarea value={note} maxLength={2000} rows={7} onChange={e=>{setNote(e.target.value);setMessage('');}}/></label><button disabled={!note.trim()||saving} onClick={()=>{void save();}}>Save note</button><p role="status">{message}</p></div>}
 {!locked&&tab==='Notebook'&&open&&<ReviewNotebook compact/>}</dialog></>;
}
