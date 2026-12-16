import {useId,useState} from 'react';
// One-tap check under a figure. Reuses the authored guided-activity question; nothing is stored (no progress record yet, chapter SSOT X6).
export function QuickCheck({task,options,answer,explanation}:{task:string;options:readonly string[];answer:string;explanation:string}){
 const name=useId(),[picked,setPicked]=useState<string|null>(null);
 return <fieldset className="quick-check"><legend>Quick check</legend><p>{task}</p>
  <div className="quick-options">{options.map(o=><label key={o} className={'quick-option'+(picked===o?' picked':'')}><input type="radio" name={name} value={o} checked={picked===o} onChange={()=>setPicked(o)}/><span className="quick-dot" aria-hidden="true"/>{o}</label>)}</div>
  <p role="status" className="joint-feedback">{picked===null?'':picked===answer?'Correct. '+explanation:'Not quite. Look at the figure again and try another answer.'}</p></fieldset>;
}
