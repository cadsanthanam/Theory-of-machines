// M02 Overview, Concepts and Recap. Presentation only: the text is lesson.ts and the drawings are sketches.ts (both read the counting model).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Clock } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { metadata } from './topic';
import { concepts, jointTable, overview, prediction, recap, slips } from './lesson';
import { Sketch } from './Sketch';

const BASE = '/lab/M02/';
/** The guess a learner made on this visit, kept while they look at another section. Never stored and never marked. */
const guesses = new Map<string, number>();
export function resetGuesses(): void { guesses.clear(); }

export function Overview() {
  return <div className="mob-intro" data-testid="mob-intro">
    <section className="mob-reading">
      <h2>{overview.heading}</h2>
      {overview.paragraphs.map((p) => <p key={p}>{p}</p>)}
      <h3>Try this first</h3>
      <p>{overview.tryFirst}</p>
      <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Start the experiment</Link><Link to={BASE + 'concepts'}>Read the concepts</Link></div>
      <p className="muted">{overview.scope}</p>
    </section>
    <aside className="mob-aside">
      <div className="panel"><Sketch caseId={overview.figure.caseId} title={overview.figure.title} /></div>
      <section className="mob-goals">
        <h2>What you will learn</h2>
        <ul>{metadata.objectives.map((o) => <li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.title}</span></li>)}</ul>
        <p className="muted mob-effort"><Clock size={16} aria-hidden="true" />About {metadata.estimatedMinutes} minutes for the topic</p>
        <h2>Before you start</h2>
        <p>{overview.before}</p>
        <Link className="touch-link" to="/lab/M01/intro">Go back to Links, joints and constrained motion</Link>
      </section>
    </aside>
  </div>;
}

function Guess() {
  const [pick, setPick] = useState<number | undefined>(() => guesses.get('brace'));
  const choose = (i: number) => { guesses.set('brace', i); setPick(i); };
  return <section className="panel mob-guess" data-testid="mob-guess" aria-labelledby="mob-guess-h">
    <h2 id="mob-guess-h">Make a guess before the experiment</h2>
    <p>{prediction.question}</p>
    <div className="mob-guess-options">{prediction.options.map((o, i) => <Button key={o} aria-pressed={pick === i} tone={pick === i ? 'primary' : 'secondary'} onClick={() => choose(i)}>{o}</Button>)}</div>
    <p role="status" className="mob-guess-after">{pick === undefined ? 'This guess is not marked.' : prediction.after}</p>
    <Link className="primary-link" to={BASE + 'experiment'}>Open the experiment</Link>
  </section>;
}

export function Concepts() {
  return <div className="mob-concepts" data-testid="mob-concepts">
    <div className="mob-flow">{concepts.map((c, i) => <section key={c.title} className="mob-concept" data-testid="mob-concept">
      <h2>{i + 1}. {c.title}</h2>
      <p className="mob-gist">{c.gist}</p>
      {c.figure && <Sketch caseId={c.figure.caseId} title={c.figure.title} />}
      <details open={i === 0}><summary>Full explanation</summary>
        {c.body.map((p) => <p key={p}>{p}</p>)}
        {c.list && <ol>{c.list.map((s) => <li key={s}>{s}</li>)}</ol>}
        {i === 2 && <div className="mob-scroll" tabIndex={0} role="region" aria-label="What each joint takes away"><table className="mob-table"><thead><tr>{jointTable.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{jointTable.rows.map(([joint, allows, takes]) => <tr key={joint}><th scope="row">{joint}</th><td>{allows}</td><td>{takes}</td></tr>)}</tbody></table></div>}
      </details>
    </section>)}</div>
    <section className="panel mob-slips">
      <h2>Three slips to avoid</h2>
      <dl>{slips.map(([name, why]) => <div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}</dl>
    </section>
    <Guess />
  </div>;
}

export function Recap() {
  return <section className="mob-recap" data-testid="mob-recap">
    <p className="eyebrow">Remember</p>
    <h2>{recap.takeAway}</h2>
    <ul>{recap.ideas.map((x) => <li key={x}>{x}</li>)}</ul>
    <h3>The count at a glance</h3>
    <div className="mob-scroll" tabIndex={0} role="region" aria-label="The count at a glance"><table className="mob-table"><thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th></tr></thead>
      <tbody>{recap.table.map(([symbol, meaning]) => <tr key={symbol}><th scope="row">{symbol}</th><td>{meaning}</td></tr>)}</tbody></table></div>
    <h3>Back to the first question</h3>
    {recap.answer.map((p) => <p key={p}>{p}</p>)}
    <h3>What the count leaves out</h3>
    <ul>{recap.limits.map((x) => <li key={x}>{x}</li>)}</ul>
    <h3>Check what you remember</h3>
    <p>Answer each one in your head before you open it.</p>
    <div className="mob-recall">{recap.recall.map((r) => <details key={r.prompt}><summary>{r.prompt}</summary><p>{r.answer}</p></details>)}</div>
    <h3>Words used in this topic</h3>
    <dl className="mob-glossary">{recap.glossary.map(([word, meaning]) => <div key={word}><dt>{word}</dt><dd>{meaning}</dd></div>)}</dl>
    <div className="actions"><Button onClick={() => window.print()}>Print this page</Button><Link className="touch-link" to={recap.next.path}>Next: {recap.next.title}</Link></div>
  </section>;
}
