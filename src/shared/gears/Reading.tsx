// Overview, Concepts and Recap of a Gears topic. The Chapter 2 reading page needs a strobe bench and Chapter 2 links, so it does not fit here.
// The text is the topic's lesson.ts and the figures are the topic's own; this file only lays them out. Nothing is stored.
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Clock } from 'lucide-react';
import type { LessonData, QuickCheckData } from './lesson';
import './gears.css';

export interface ReadingProps {
  readonly section: 'intro' | 'concepts' | 'summary';
  readonly lesson: LessonData;
  readonly meta: { readonly objectives: readonly { readonly id: string; readonly title: string }[]; readonly estimatedMinutes: number };
  readonly figures: Readonly<Record<string, ReactNode>>;
}

/** Paper cannot open a closed explanation: open every one for printing and close it again afterwards. */
function usePrintOpen(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const opened: HTMLDetailsElement[] = [];
    const before = () => { root.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])').forEach((d) => { d.open = true; opened.push(d); }); };
    const after = () => { while (opened.length) opened.pop()!.open = false; };
    window.addEventListener('beforeprint', before); window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); after(); };
  }, [root]);
}

/** A one-tap question. It is not marked and not stored; each reply says what the chosen option gets wrong or right. */
export function QuickCheck({ task, options, replies }: QuickCheckData) {
  const name = useId(), [picked, setPicked] = useState<number | null>(null);
  return <fieldset className="gear-check" data-testid="gear-quick"><legend><span className="gear-tag">Quick check</span>{task}</legend>
    {options.map((o, i) => <label key={o} className={picked === i ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={i} checked={picked === i} onChange={() => setPicked(i)} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}
    <p role="status" className="gear-reply" data-testid="gear-quick-reply">{picked === null ? '' : replies[picked]}</p>
  </fieldset>;
}

const Table = ({ label, head, rows }: { label: string; head: readonly string[]; rows: readonly (readonly string[])[] }) =>
  <div className="gear-scroll" role="region" aria-label={label} tabIndex={0}><table className="gear-table"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map(([first, ...rest]) => <tr key={first}><th scope="row">{first}</th>{rest.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>;

export function Reading({ section, lesson, meta, figures }: ReadingProps) {
  const root = useRef<HTMLDivElement>(null), base = `/lab/${lesson.topicId}/`;
  usePrintOpen(root);
  const { overview, recap } = lesson;
  if (section === 'intro') return <div className="gear-read" ref={root} data-testid="gear-intro">
    <div className="gear-split">
      <section>
        <h2>{overview.question}</h2>
        {overview.paragraphs.map((p) => <p key={p}>{p}</p>)}
        <h3>Make a guess first</h3><p>{overview.guess}</p><p>{overview.guessNote}</p>
        <div className="actions"><Link className="primary-link" to={base + 'experiment'}>Start the experiment</Link><Link className="gear-link" to={base + 'concepts'}>Read the concepts</Link></div>
      </section>
      <div className="gear-aside">
        <section className="panel"><h3>{overview.figureTitle}</h3>{figures[overview.figure]}</section>
        <section><h3>What you will learn</h3>
          <ul className="gear-goals">{meta.objectives.map((o) => <li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.title}</span></li>)}</ul>
          <p className="gear-note gear-time"><Clock size={16} aria-hidden="true" />About {meta.estimatedMinutes} minutes for the topic</p></section>
      </div>
    </div>
    <section className="panel"><h3>Before you start</h3><ul className="gear-prior">{overview.prior.map((p) => <li key={p.to}><Link className="gear-link" to={p.to}>{p.label}</Link><span>{p.text}</span></li>)}</ul></section>
    <p className="gear-note">{lesson.scope}</p>
  </div>;
  if (section === 'concepts') return <div className="gear-read" ref={root} data-testid="gear-concepts">
    {lesson.concepts.map((c, i) => <section className="panel" key={c.id} data-concept={c.id}>
      <h2>{i + 1}. {c.title}</h2>
      <p className="gear-gist">{c.gist}</p>
      {c.figure ? figures[c.figure] : null}
      {c.equations?.map((e) => <p className="gear-eq" key={e}>{e}</p>)}
      {c.check ? <QuickCheck {...c.check} /> : null}
      <details open={i === 0}><summary>Full explanation</summary>{c.body.map((p) => <p key={p}>{p}</p>)}{c.example ? <p><strong>Example.</strong> {c.example}</p> : null}</details>
    </section>)}
    <section className="panel"><h2>Symbols</h2><Table label="Table of symbols" head={['Symbol', 'Meaning', 'Unit']} rows={lesson.symbols} /></section>
    <p className="gear-note">{lesson.scope}</p>
    <div className="actions"><Link className="primary-link" to={base + 'experiment'}>Open the experiment</Link><Link className="gear-link" to={base + 'solve'}>Go to the solved problems</Link></div>
  </div>;
  return <div className="gear-read" ref={root} data-testid="gear-summary">
    <section className="panel"><h2>Key ideas</h2><ul>{recap.ideas.map((x) => <li key={x}>{x}</li>)}</ul></section>
    <section className="panel"><h2>Formulas and conditions</h2><Table label="Table of formulas" head={['Quantity', 'Formula', 'Condition']} rows={recap.formulas} /></section>
    <section className="panel"><h2>Common mistakes</h2><dl className="gear-mistakes">{recap.mistakes.map((m) => <div key={m.wrong}><dt>“{m.wrong}”</dt><dd>{m.right}</dd></div>)}</dl><h3>Limits of this model</h3><p>{recap.limits}</p></section>
    <section className="panel"><h2>Check what you remember</h2><p>Answer each in your head before you open it.</p>{recap.recall.map((r) => <details key={r.prompt}><summary>{r.prompt}</summary><p>{r.answer}</p></details>)}</section>
    <div className="actions"><Link className="primary-link" to={base + 'assessment'}>Try the assessment</Link><Link className="gear-link" to={base + 'experiment'}>Back to the experiment</Link></div>
  </div>;
}
