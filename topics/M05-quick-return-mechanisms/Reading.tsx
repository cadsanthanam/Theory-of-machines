// M05 reading sections: Overview, Concepts and Recap. Topic-local page; the text is data in lesson.ts and the figures are drawn from the model.
// Draft content for the preview build only. No learner record is written here.
import {Link} from 'react-router-dom';
import {ArrowRight,CircleCheck,Clock} from 'lucide-react';
import {Button} from '../../src/shared/ui/Button';
import {metadata} from './topic';
import {concepts,mistakes,overview,recap,symbols,think} from './lesson';
import {EndsFigure,PartsFigure} from './Figures';

const base='/lab/M05/';
function Overview(){
 return <div className="shaper-read shaper-intro" data-testid="shaper-intro">
  <section className="shaper-intro-text">
   <h2>{overview.question}</h2>
   {overview.story.map(p=><p key={p}>{p}</p>)}
   <h3>{overview.guessTitle}</h3>
   <p>{overview.guess}</p>
   <div className="shaper-actions"><Link className="primary-link" to={base+'experiment'}>Start the experiment</Link><Link to={base+'concepts'}>Read the concepts</Link></div>
  </section>
  <div className="shaper-intro-side">
   <section className="panel"><h2>{overview.figureTitle}</h2><PartsFigure/></section>
   <section className="shaper-goals">
    <h2>What you will learn</h2>
    <ul>{metadata.objectives.map(o=><li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true"/><span>{o.title}</span></li>)}</ul>
    <p className="muted shaper-effort"><Clock size={16} aria-hidden="true"/>About {metadata.estimatedMinutes} minutes for the topic</p>
   </section>
   <section className="shaper-before">
    <h2>Before you start</h2>
    <ul>{overview.before.map(b=><li key={b.to}><Link to={b.to}>{b.title}</Link><span>{b.why}</span></li>)}</ul>
   </section>
  </div>
 </div>;
}
function Concepts(){
 return <div className="shaper-read" data-testid="shaper-concepts">
  {/* Asked before the ideas below answer it. */}
  <section className="panel" data-testid="shaper-think">
   <h2>Think first</h2>
   <p>{think.prompt}</p>
   <details><summary>Show the answer</summary><p>{think.answer}</p></details>
  </section>
  {concepts.map((c,i)=><section className="panel shaper-concept" key={c.title} data-concept={i+1}>
   <h2>{i+1}. {c.title}</h2>
   <p className="shaper-gist">{c.gist}</p>
   {c.figure==='parts'?<PartsFigure/>:c.figure==='ends'?<EndsFigure/>:null}
   <p className="shaper-formula">{c.formula}</p>
   <details open={i===0}><summary>Full explanation</summary>
    {c.body.map(p=><p key={p}>{p}</p>)}
    {c.example?<p className="shaper-example"><strong>Example.</strong> {c.example}</p>:null}
   </details>
  </section>)}
  <section className="panel">
   <h2>Symbols and units</h2>
   <div className="shaper-table" role="region" aria-label="Symbols and units" tabIndex={0}><table><thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th><th scope="col">Unit</th></tr></thead>
    <tbody>{symbols.map(([symbol,meaning,unit])=><tr key={symbol}><th scope="row">{symbol}</th><td>{meaning}</td><td>{unit}</td></tr>)}</tbody></table></div>
  </section>
  <section className="panel">
   <h2>Common mistakes</h2>
   <dl className="shaper-mistakes">{mistakes.map(([wrong,right])=><div key={wrong}><dt>{wrong}</dt><dd>{right}</dd></div>)}</dl>
  </section>
  <div className="shaper-actions"><Link className="primary-link" to={base+'experiment'}>Open the experiment<ArrowRight size={16} aria-hidden="true"/></Link></div>
 </div>;
}
function Recap(){
 return <div className="shaper-read" data-testid="shaper-recap">
  <section>
   <h2>Key ideas</h2>
   <ul>{recap.ideas.map(x=><li key={x}>{x}</li>)}</ul>
  </section>
  <section className="panel">
   <h2>Formulas</h2>
   <div className="shaper-table" role="region" aria-label="Formulas" tabIndex={0}><table><thead><tr><th scope="col">Quantity</th><th scope="col">Formula</th><th scope="col">Example</th></tr></thead>
    <tbody>{recap.table.map(([quantity,formula,value])=><tr key={quantity}><th scope="row">{quantity}</th><td>{formula}</td><td>{value}</td></tr>)}</tbody></table></div>
   <p className="muted">{recap.tableNote}</p>
  </section>
  <section>
   <h2>What this model leaves out</h2>
   <ul>{recap.limits.map(x=><li key={x}>{x}</li>)}</ul>
  </section>
  <section>
   <h2>Check what you remember</h2>
   <p>Answer each one in your head before you open the answer.</p>
   <div className="shaper-recall">{recap.recall.map(r=><details key={r.prompt}><summary>{r.prompt}</summary><p>{r.answer}</p></details>)}</div>
  </section>
  <section>
   <h2>Glossary</h2>
   <dl className="shaper-glossary">{recap.glossary.map(([term,meaning])=><div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
  </section>
  <div className="shaper-actions shaper-no-print"><Button onClick={()=>window.print()}>Print this page</Button><Link to={recap.next.to}>Next topic: {recap.next.title}</Link></div>
 </div>;
}
export function Reading({section}:{section:'intro'|'concepts'|'summary'}){
 return section==='intro'?<Overview/>:section==='concepts'?<Concepts/>:<Recap/>;
}
