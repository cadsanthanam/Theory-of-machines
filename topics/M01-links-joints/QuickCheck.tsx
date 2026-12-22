import {useId,useState} from 'react';
import type {Activity} from './lesson';
import type {JointCase} from './model';
/** What a choice says back: the explanation when it is right, otherwise the slip behind that option. */
export const checkFeedback=(a:Pick<Activity,'answer'|'explanation'|'slips'>,picked:string):string=>picked===a.answer?'Correct. '+a.explanation:'Not quite. '+a.slips.find(s=>s.answer===picked)!.says;
// One-tap check under a concept. Uses the authored guided-activity question; nothing is stored (no progress record yet, chapter SSOT X6).
export function QuickCheck({activity,onCase}:{activity:Activity;onCase:(settings:JointCase)=>void}){
 const name=useId(),[picked,setPicked]=useState<string|null>(null);
 return <fieldset className="quick-check"><legend>Quick check</legend><p>{activity.task}</p>
  <div className="quick-options">{activity.options.map(o=><label key={o} className={'quick-option'+(picked===o?' picked':'')}><input type="radio" name={name} value={o} checked={picked===o} onChange={()=>setPicked(o)}/><span className="quick-dot" aria-hidden="true"/>{o}</label>)}</div>
  <p role="status" className="joint-feedback">{picked===null?'':checkFeedback(activity,picked)}</p>
  {activity.cases&&<div className="actions">{activity.cases.map(c=><button key={c.label} type="button" onClick={()=>onCase(c.settings)}>Try it: {c.label}</button>)}</div>}</fieldset>;
}
