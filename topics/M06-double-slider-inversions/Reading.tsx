// M06 written sections other than Assessment: Overview, Concepts, Solved problems and Recap (preview, draft wording).
// The text is data (lesson.ts, content.ts); this file lays it out. Figures are drawn by the Experiment's own stage from the model,
// so a figure and the numbers beside it cannot disagree. Topic-local because the shared Chapter 2 reading page is built around a
// strobe bench that this topic does not have.
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Clock } from 'lucide-react';
import { ProblemCard } from '../../src/shared/learning/Learning';
import { Stage } from './TryDoubleSlider';
import { SOLVE_TITLE, solved } from './content';
import { concepts, figureNotes, figures, limits, overview, recap, shared, symbols } from './lesson';
import type { FigureSpec } from './lesson';
import { metadata } from './topic';
import './reading.css';

const BASE = '/lab/M06/';
function Figure({ spec, caption }: { spec: FigureSpec; caption: string }) {
  return <figure className="ds-figure"><Stage m={spec.m} v={spec.v} deg={spec.deg} show={spec.show ?? 'all'} names /><figcaption>{caption}</figcaption></figure>;
}
function Table({ head, rows, label }: { head: readonly string[]; rows: readonly (readonly string[])[]; label: string }) {
  return <div className="ds-scroll" role="region" aria-label={label} tabIndex={0}><table className="ds-table">
    <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}</tr>)}</tbody>
  </table></div>;
}

export function Overview() {
  return <div className="ds-read" data-testid="ds-intro">
    <div className="ds-intro">
      <section>
        <h2>{overview.heading}</h2>
        {overview.paragraphs.map((p) => <p key={p}>{p}</p>)}
        <h3>The question to answer</h3>
        <p>{overview.question}</p>
        <h3>Try this first</h3>
        <p>{overview.tryFirst}</p>
        <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Start the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'concepts'}>Read the concepts</Link></div>
      </section>
      <aside className="ds-aside">
        <Figure spec={figures.trammel!} caption={overview.caption} />
        <section>
          <h3>What you will learn</h3>
          <ul className="ds-objectives">{metadata.objectives.map((o) => <li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.title}</span></li>)}</ul>
          <p className="ds-effort"><Clock size={16} aria-hidden="true" />About {metadata.estimatedMinutes} minutes for the topic</p>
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
  return <div className="ds-read" data-testid="ds-concepts">
    <section className="panel">
      <h2>{shared.heading}</h2>
      <p>{shared.text}</p>
      <ul>{shared.parts.map(([machine, parts]) => <li key={machine}><strong>{machine}:</strong> {parts}</li>)}</ul>
      <p>{shared.yokePiece}</p>
      <Table label="The two sliding joints of each machine" head={['Machine', 'Its two sliding joints', 'What it does']} rows={shared.rows} />
      <p className="ds-note">{shared.separate}</p>
    </section>
    {concepts.map((c, i) => <section className="panel ds-concept" key={c.id} data-testid={'ds-concept-' + c.id}>
      <h2>{i + 1}. {c.title}</h2>
      <p className="ds-gist">{c.gist}</p>
      <div className="ds-split">
        <div>
          {c.body.map((p) => <p key={p}>{p}</p>)}
          <p className="ds-eq">{c.equation}</p>
          {c.after.map((p) => <p key={p}>{p}</p>)}
        </div>
        <Figure spec={figures[c.id]!} caption={c.caption} />
      </div>
      <p className="ds-slip"><strong>Common mistake.</strong> {c.slip}</p>
      <details><summary>{c.ask[0]}</summary><p>{c.ask[1]}</p></details>
    </section>)}
    <section className="panel">
      <h2>Symbols and units</h2>
      <Table label="Symbols and units" head={['Symbol', 'Meaning', 'Unit']} rows={symbols} />
      <h3>What the model leaves out</h3>
      <p>{limits}</p>
    </section>
    <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Open the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'experiment?sub=plant'}>See an Oldham coupling in the plant visit</Link></div>
  </div>;
}

/** Solved problems: each worked example with its figure, beside the practice problem that follows it. The cards are the shared ones. */
export function Solve() {
  const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
  return <div className="lrn-page" data-testid="lrn-solve">
    <h2>Worked examples and practice</h2>
    <p className="lrn-lead">Study each worked example of {SOLVE_TITLE}. Then try its practice problem without looking. Nothing is saved.</p>
    <div className="lrn-pairs">{worked.map((w, i) => <div key={w.id} className="ds-pair">
      <Figure spec={figures[w.id]!} caption={`Worked example ${i + 1} ${figureNotes[figures[w.id]!.show ?? 'machine']}`} />
      <div className="lrn-pair"><ProblemCard p={w} number={i + 1} />{practice[i] ? <ProblemCard p={practice[i]!} number={i + 1} /> : null}</div>
    </div>)}</div>
  </div>;
}

export function Recap() {
  return <div className="ds-read" data-testid="ds-summary">
    <section>
      <h2>Key ideas</h2>
      <ul>{recap.ideas.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
    <section className="panel">
      <h3>Relations to remember</h3>
      <Table label="Relations to remember" head={['Machine', 'Relations', 'Conditions']} rows={recap.table} />
      <p className="ds-note">{limits}</p>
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
      <dl className="ds-glossary">{recap.glossary.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
    </section>
    <div className="actions"><Link className="primary-link" to={recap.next.to}>{recap.next.label}<ArrowRight size={16} aria-hidden="true" /></Link><Link to={BASE + 'experiment'}>Back to the experiment</Link></div>
  </div>;
}
