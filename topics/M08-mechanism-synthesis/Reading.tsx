// M08 reading sections: Overview, Concepts and Recap (preview, draft wording). The text is data (lesson.ts); this file lays it out.
// Figures are drawn from the model by Figure.tsx, so a figure and the numbers beside it cannot disagree.
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Clock } from 'lucide-react';
import { Figure } from './Figure';
import { concepts, figures, limits, overview, recap, symbols } from './lesson';
import { metadata } from './topic';
import './reading.css';

const BASE = '/lab/M08/';
function Table({ head, rows, label }: { head: readonly string[]; rows: readonly (readonly string[])[]; label: string }) {
  return <div className="pv-scroll" role="region" aria-label={label} tabIndex={0}><table className="pv-table">
    <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}</tr>)}</tbody>
  </table></div>;
}

export function Overview() {
  return <div className="pv-read" data-testid="pv-intro">
    <div className="pv-intro">
      <section>
        <h2>{overview.heading}</h2>
        {overview.paragraphs.map((p) => <p key={p}>{p}</p>)}
        <h3>The question to answer</h3>
        <p>{overview.question}</p>
        <h3>Try this first</h3>
        <p>{overview.tryFirst}</p>
        <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Start the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'concepts'}>Read the concepts</Link></div>
      </section>
      <aside className="pv-aside">
        <Figure spec={figures.overview!} caption={overview.caption} />
        <section>
          <h3>What you will learn</h3>
          <ul className="pv-objectives">{metadata.objectives.map((o) => <li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.title}</span></li>)}</ul>
          <p className="pv-effort"><Clock size={16} aria-hidden="true" />About {metadata.estimatedMinutes} minutes for the topic</p>
        </section>
      </aside>
    </div>
    <section className="panel">
      <h3>Before you start</h3>
      <ul>{overview.prior.map((p) => <li key={p.to}><Link className="touch-link" to={p.to}>{p.label}</Link>: {p.text}</li>)}<li>{overview.maths}</li></ul>
    </section>
  </div>;
}

export function Concepts() {
  return <div className="pv-read" data-testid="pv-concepts">
    {concepts.map((c, i) => { const figure = figures[c.id]; return <section className="panel pv-concept" key={c.id} data-testid={'pv-concept-' + c.id}>
      <h2>{i + 1}. {c.title}</h2>
      <p className="pv-gist">{c.gist}</p>
      <div className={figure ? 'pv-split' : undefined}>
        <div>
          {c.body.map((p) => <p key={p}>{p}</p>)}
          {c.list && <ul>{c.list.map(([name, text]) => <li key={name}><strong>{name}.</strong> {text}</li>)}</ul>}
          {c.equation && <p className="pv-eq">{c.equation}</p>}
          {c.after.map((p) => <p key={p}>{p}</p>)}
        </div>
        {figure && <Figure spec={figure} caption={c.caption ?? ''} />}
      </div>
      <p className="pv-slip"><strong>Common mistake.</strong> {c.slip}</p>
      <details><summary>{c.ask[0]}</summary><p>{c.ask[1]}</p></details>
    </section>; })}
    <section className="panel">
      <h2>Symbols and units</h2>
      <Table label="Symbols and units" head={['Symbol', 'Meaning', 'Unit']} rows={symbols} />
      <h3>What the model leaves out</h3>
      <p>{limits}</p>
    </section>
    <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Open the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'solve'}>Go to the solved problems</Link></div>
  </div>;
}

export function Recap() {
  return <div className="pv-read" data-testid="pv-summary">
    <section>
      <h2>Key ideas</h2>
      <ul>{recap.ideas.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
    <section className="panel">
      <h3>Relations to remember</h3>
      <Table label="Relations to remember" head={['Idea', 'Relation', 'When it holds']} rows={recap.table} />
      <p className="pv-note">{limits}</p>
    </section>
    <section className="panel">
      <h3>Common mistakes</h3>
      <ul>{concepts.map((c) => <li key={c.id}>{c.slip}</li>)}</ul>
    </section>
    <section className="panel">
      <h3>Check what you remember</h3>
      <p>Answer each in your head before you open the answer.</p>
      {recap.recall.map((r) => <details key={r.prompt}><summary>{r.prompt}</summary><p>{r.answer}</p></details>)}
      <details><summary>{recap.transfer[0]}</summary><p>{recap.transfer[1]}</p></details>
    </section>
    <section className="panel">
      <h3>Words used</h3>
      <dl className="pv-glossary">{recap.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
    </section>
    <div className="actions"><Link className="primary-link" to={recap.next.to}>{recap.next.label}<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'experiment'}>Back to the experiment</Link><Link to="/plant">All plant stations</Link></div>
  </div>;
}
