// M07 written sections other than Assessment: Overview, Concepts, Solved problems and Recap (preview, draft wording).
// The text is data (lesson.ts, content.ts); this file lays it out. Every figure is drawn from the model (Figures.tsx, and the
// Experiment's own Stage in the Overview), so a figure and the numbers beside it cannot disagree.
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Clock } from 'lucide-react';
import { ClampFigure, SteerFigure, WattFigure } from './Figures';
import { Card } from './Problems';
import { Stage } from './TryToggle';
import { SOLVE_TITLE, solved } from './content';
import { STEER, WATT, concepts, figureNote, figures, limits, others, overview, parts, recap, symbols } from './lesson';
import { metadata } from './topic';
import './reading.css';

const BASE = '/lab/M07/', DRAFT = 'Draft lesson: newly written, with proposed sizes, and not yet reviewed by faculty.';
function Table({ head, rows, label }: { head: readonly string[]; rows: readonly (readonly string[])[]; label: string }) {
  return <div className="tgl-scroll" role="region" aria-label={label} tabIndex={0}><table className="tgl-table">
    <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}</tr>)}</tbody>
  </table></div>;
}

export function Overview() {
  return <div className="tgl-read" data-testid="tgl-intro">
    <div className="tgl-intro">
      <section>
        <h2>{overview.heading}</h2>
        {overview.paragraphs.map((p) => <p key={p}>{p}</p>)}
        <h3>The question to answer</h3>
        <p>{overview.question}</p>
        <h3>Try this first</h3>
        <p>{overview.tryFirst}</p>
        <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Start the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'concepts'}>Read the concepts</Link></div>
      </section>
      <aside className="tgl-aside">
        <figure className="tgl-fig"><Stage H={overview.stage} /><figcaption>{overview.caption}</figcaption></figure>
        <section>
          <h3>What you will learn</h3>
          <ul className="tgl-objectives">{metadata.objectives.map((o) => <li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.title}</span></li>)}</ul>
          <p className="tgl-effort"><Clock size={16} aria-hidden="true" />About {metadata.estimatedMinutes} minutes for the topic</p>
        </section>
      </aside>
    </div>
    <section className="panel">
      <h3>Before you start</h3>
      <ul>{overview.prior.map((p) => <li key={p.to}><Link className="touch-link" to={p.to}>{p.label}</Link>: {p.text}</li>)}<li>{overview.maths}</li></ul>
      <p className="tgl-note">{DRAFT}</p>
    </section>
  </div>;
}

export function Concepts() {
  return <div className="tgl-read" data-testid="tgl-concepts">
    <section className="panel">
      <h2>{parts.heading}</h2>
      <p>{parts.text}</p>
      <ul>{parts.list.map(([name, what]) => <li key={name}><strong>{name}.</strong> {what}</li>)}</ul>
      <p>{parts.angle}</p>
    </section>
    {concepts.map((c, i) => <section className="panel" key={c.id} data-testid={'tgl-concept-' + c.id}>
      <h2>{i + 1}. {c.title}</h2>
      <p className="tgl-gist">{c.gist}</p>
      <div className="tgl-split">
        <div>
          {c.body.map((p) => <p key={p}>{p}</p>)}
          <p className="tgl-eq">{c.equation.split(/\s{4,}/).map((line) => <span key={line}>{line}</span>)}</p>
          {c.after.map((p) => <p key={p}>{p}</p>)}
        </div>
        <figure className="tgl-fig"><ClampFigure spec={figures[c.figure]!} /><figcaption>{c.caption}</figcaption></figure>
      </div>
      <p className="tgl-slip"><strong>Common mistake.</strong> {c.slip}</p>
      <details><summary>{c.ask[0]}</summary><p>{c.ask[1]}</p></details>
    </section>)}
    <section className="panel">
      <h2>Symbols and units</h2>
      <Table label="Symbols and units" head={['Symbol', 'Meaning', 'Unit']} rows={symbols} />
      <h3>What the model leaves out</h3>
      <p>{limits}</p>
    </section>
    <section className="panel" data-testid="tgl-others">
      <h2>{others.heading}</h2>
      <p className="tgl-note">{others.note}</p>
      <h3>{others.watt.title}</h3>
      <div className="tgl-split">
        <div>{others.watt.text.map((p) => <p key={p}>{p}</p>)}</div>
        <figure className="tgl-fig"><WattFigure dims={WATT} /><figcaption>{others.watt.caption}</figcaption></figure>
      </div>
      <h3>{others.steering.title}</h3>
      <div className="tgl-split">
        <div>{others.steering.text.map((p) => <p key={p}>{p}</p>)}</div>
        <figure className="tgl-fig"><SteerFigure pivots={STEER.pivots} wheelbase={STEER.wheelbase} inner={STEER.inner} /><figcaption>{others.steering.caption}</figcaption></figure>
      </div>
    </section>
    <p className="tgl-note">{DRAFT}</p>
    <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Open the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'experiment?sub=plant'}>See a toggle clamp in the plant visit</Link></div>
  </div>;
}

/** Solved problems: each worked example with its figure, beside the practice problem that follows it. */
export function Solve() {
  const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
  return <div className="lrn-page" data-testid="tgl-solve">
    <h2>Worked examples and practice</h2>
    <p className="lrn-lead">Study each worked example of {SOLVE_TITLE}. Then try its practice problem without looking. Nothing is saved.</p>
    <div className="lrn-pairs">{worked.map((w, i) => <div key={w.id} className="tgl-pair">
      <figure className="tgl-fig"><ClampFigure spec={figures[w.id]!} /><figcaption>Worked example {i + 1} {figureNote}</figcaption></figure>
      <div className="lrn-pair"><Card p={w} number={i + 1} />{practice[i] ? <Card p={practice[i]!} number={i + 1} /> : null}</div>
    </div>)}</div>
    <p className="tgl-note">{DRAFT}</p>
  </div>;
}

export function Recap() {
  return <div className="tgl-read" data-testid="tgl-summary">
    <section>
      <h2>Key ideas</h2>
      <ul>{recap.ideas.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
    <section className="panel">
      <h3>Relations to remember</h3>
      <Table label="Relations to remember" head={['What', 'Relation', 'Note']} rows={recap.table} />
      <p className="tgl-note">{limits}</p>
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
      <dl className="tgl-glossary">{recap.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
    </section>
    <p className="tgl-note">{DRAFT}</p>
    <div className="actions"><Link className="primary-link" to={recap.next.to}>{recap.next.label}<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'experiment'}>Back to the experiment</Link></div>
  </div>;
}
