// The Concepts page of D08. The shared reading page (Reading.tsx) puts the word list at the foot, asks each question after the text that
// answers it and holds no table; topic SSOT 3.2 wants the words first and each prediction prompt before the text that answers it, and
// the manuscript has three tables, so this page is the topic's own. It lays out the text of lesson.ts in the shared classes and nothing
// else. Nothing is stored.
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { QuickCheck } from '../../src/shared/gears/Reading';
import type { QuickCheckData } from '../../src/shared/gears/lesson';
import { PREDICTIONS, SETUP, TABLES, lesson } from './lesson';
import type { ConceptTable } from './lesson';

/** The optional, unmarked prompt before the text that answers it: the shared quick check under its own name. */
function Predict({ task, options, replies }: QuickCheckData) {
  const name = useId(), [picked, setPicked] = useState<number | null>(null);
  return <fieldset className="gear-check" data-testid="gear-quick" data-predict="true"><legend><span className="gear-tag">Predict first</span>{task}</legend>
    {options.map((o, i) => <label key={o} className={picked === i ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={i} checked={picked === i} onChange={() => setPicked(i)} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}
    <p role="status" className="gear-reply" data-testid="gear-quick-reply">{picked === null ? '' : replies[picked]}</p>
  </fieldset>;
}

/** A table that scrolls on its own when the screen is narrower than it. */
function Table({ label, head, rows }: Omit<ConceptTable, 'after'>) {
  return <div className="gear-scroll" role="region" aria-label={label} tabIndex={0}><table className="gear-table">
    <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((cell, n) => (n === 0 ? <th key={n} scope="row">{cell}</th> : <td key={n}>{cell}</td>))}</tr>)}</tbody>
  </table></div>;
}

export function Concepts({ figures }: { figures: Readonly<Record<string, ReactNode>> }) {
  const root = useRef<HTMLDivElement>(null), base = `/lab/${lesson.topicId}/`;
  // Paper cannot open a closed explanation: every one is opened for printing and closed again afterwards.
  useEffect(() => {
    const opened: HTMLDetailsElement[] = [];
    const before = () => { root.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])').forEach((d) => { d.open = true; opened.push(d); }); };
    const after = () => { while (opened.length) opened.pop()!.open = false; };
    window.addEventListener('beforeprint', before); window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); after(); };
  }, []);
  return <div className="gear-read" ref={root} data-testid="gear-concepts">
    <section className="panel" data-words="true"><h2>Words and symbols</h2>
      <Table label="Table of symbols" head={['Symbol', 'Meaning', 'Unit']} rows={lesson.symbols} />
    </section>
    {lesson.concepts.map((c, i) => {
      const predicts = PREDICTIONS.has(c.id), setup = SETUP[c.id] ?? 0, table = TABLES[c.id];
      const text = c.body.slice(setup), cut = table ? table.after - setup : text.length;
      return <section className="panel" key={c.id} data-concept={c.id}>
        <h2>{i + 1}. {c.title}</h2>
        {c.body.slice(0, setup).map((p) => <p key={p}>{p}</p>)}
        {c.check && predicts ? <Predict {...c.check} /> : null}
        <p className="gear-gist">{c.gist}</p>
        {c.figure ? figures[c.figure] : null}
        {c.equations?.map((e) => <p className="gear-eq" key={e}>{e}</p>)}
        {c.check && !predicts ? <QuickCheck {...c.check} /> : null}
        <details open={i === 0}><summary>Full explanation</summary>
          {text.slice(0, cut).map((p) => <p key={p}>{p}</p>)}
          {table ? <Table label={table.label} head={table.head} rows={table.rows} /> : null}
          {text.slice(cut).map((p) => <p key={p}>{p}</p>)}
          {c.example ? <p><strong>Example.</strong> {c.example}</p> : null}
        </details>
      </section>;
    })}
    <p className="gear-note">{lesson.scope}</p>
    <div className="actions"><Link className="primary-link" to={base + 'experiment'}>Open the experiment</Link><Link className="gear-link" to={base + 'solve'}>Go to the solved problems</Link></div>
  </div>;
}
