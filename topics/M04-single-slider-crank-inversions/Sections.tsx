// M04 Overview, Concepts and Recap (master L1, U8). Topic-local: the Chapter 2 reading component needs a strobe bench and Chapter 2 links,
// so it does not fit here. The text is in lesson.ts, the figures in Figures.tsx; this file only lays them out. Nothing is stored.
import { useEffect, useId, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Clock } from 'lucide-react';
import { EndsFigure, LinkageFigure } from './Figures';
import { assumptions, checks, concepts, overview, recap, symbols } from './lesson';
import type { Concept } from './lesson';
import { metadata } from './topic';
import './reading.css';

const BASE = '/lab/M04/';

/** Paper cannot open a closed explanation. Every closed one inside the page is opened for printing and closed again afterwards. */
function usePrintOpen(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const opened: HTMLDetailsElement[] = [];
    const before = () => { root.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])').forEach((d) => { d.open = true; opened.push(d); }); };
    const after = () => { while (opened.length) opened.pop()!.open = false; };
    window.addEventListener('beforeprint', before); window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); after(); };
  }, [root]);
}

/** One-tap check above the explanation that answers it. Unmarked and not stored; a wrong pick names its slip and gives no answer away.
    The question is inside the legend, so a screen reader announces the group with its question. */
function QuickCheck({ task, options, answer, slips, explanation }: { task: string; options: readonly string[]; answer: number; slips: readonly string[]; explanation: string }) {
  const name = useId(), [picked, setPicked] = useState<number | null>(null);
  return <fieldset className="sc-check" data-testid="sc-check"><legend><span className="sc-check-tag">Quick check</span>{' '}<span className="sc-check-task">{task}</span></legend>
    <div className="sc-options">{options.map((o, i) => <label key={o} className={'sc-option' + (picked === i ? ' is-picked' : '')}>
      <input type="radio" name={name} value={i} checked={picked === i} onChange={() => setPicked(i)} />{o}</label>)}</div>
    <p role="status" className="sc-check-result">{picked === null ? '' : picked === answer ? 'Correct. ' + explanation : `Not quite. ${slips[picked]} Open the full explanation below, then try again.`}</p>
  </fieldset>;
}
const figureOf = (c: Concept) => c.figure === 'parts' ? <LinkageFigure mode="parts" /> : c.figure === 'triangles' ? <LinkageFigure mode="triangles" /> : c.figure === 'ends' ? <EndsFigure /> : null;

export function Overview() {
  return <div className="sc-read" data-testid="sc-intro">
    <div className="sc-intro">
      <section className="sc-intro-text">
        <p className="eyebrow">Think about the motion</p>
        <h2>{overview.question}</h2>
        {overview.paragraphs.map((p) => <p key={p}>{p}</p>)}
        <h3>{overview.guessTitle}</h3>
        <p>{overview.guess}</p>
        <p>{overview.guessNote}</p>
        <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Start the experiment</Link><Link to={BASE + 'concepts'}>Read the concepts</Link></div>
      </section>
      <aside className="sc-intro-side">
        <section className="panel"><h3>The slider-crank</h3><LinkageFigure mode="parts" /></section>
        <section className="sc-goals"><h3>What you will learn</h3>
          <ul>{metadata.objectives.map((o) => <li key={o.id}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.title}</span></li>)}</ul>
          <p className="muted sc-time"><Clock size={16} aria-hidden="true" />About {metadata.estimatedMinutes} minutes for the topic</p>
        </section>
      </aside>
    </div>
    <section className="panel"><h3>Before you start</h3>
      <ul className="sc-prior">{overview.prior.map((p) => <li key={p.to}><Link className="touch-link" to={p.to}>{p.label}</Link><span>{p.text}</span></li>)}</ul>
    </section>
    <p className="sc-scope" data-testid="sc-scope">{overview.scope}</p>
  </div>;
}

export function Concepts() {
  const root = useRef<HTMLDivElement>(null);
  usePrintOpen(root);
  return <div className="sc-read" data-testid="sc-concepts" ref={root}>
    <section className="panel"><h2>Symbols</h2>
      <div className="sc-scroll" role="region" aria-label="Table of symbols" tabIndex={0}><table className="sc-table sc-symbols"><thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th><th scope="col">Unit</th></tr></thead>
        <tbody>{symbols.map(([s, meaning, unit]) => <tr key={s}><th scope="row">{s}</th><td>{meaning}</td><td>{unit}</td></tr>)}</tbody></table></div>
    </section>
    {concepts.map((c, i) => <section className="panel sc-concept" key={c.id} data-concept={c.id}>
      <h2>{i + 1}. {c.title}</h2>
      <p className="sc-gist">{c.gist}</p>
      {figureOf(c)}
      {c.check ? <QuickCheck {...checks[c.check]} /> : null}
      <details className="sc-more" open={i === 0}><summary>Full explanation</summary>
        {c.body.map((p) => <p key={p}>{p}</p>)}
        {c.equation ? <p className="sc-eq">{c.equation}</p> : null}
        {c.example ? <p>{c.example}</p> : null}
      </details>
    </section>)}
    <p className="sc-scope">{assumptions}</p>
    <div className="actions"><Link className="primary-link" to={BASE + 'experiment'}>Open the experiment</Link><Link to={BASE + 'solve'}>Go to the solved problems</Link></div>
  </div>;
}

export function Recap() {
  const root = useRef<HTMLDivElement>(null);
  usePrintOpen(root);
  return <div className="sc-read" data-testid="sc-summary" ref={root}>
    <section className="panel"><p className="eyebrow">Remember</p><h2>Key ideas</h2>
      <ul className="sc-ideas">{recap.ideas.map((x) => <li key={x}>{x}</li>)}</ul>
    </section>
    <section className="panel"><h2>Formulas and conditions</h2>
      <div className="sc-scroll" role="region" aria-label="Table of formulas" tabIndex={0}><table className="sc-table"><thead><tr><th scope="col">Quantity</th><th scope="col">Formula</th><th scope="col">Condition</th></tr></thead>
        <tbody>{recap.table.map(([q, formula, condition]) => <tr key={q}><th scope="row">{q}</th><td className="sc-formula">{formula}</td><td>{condition}</td></tr>)}</tbody></table></div>
      <p>r is the crank length, l the rod length, θ the crank angle from the line of stroke and x the distance of the piston pin from the crank pivot.</p>
    </section>
    <section className="panel"><h2>A common mistake</h2><p>{recap.mistake}</p><h3>Limits of this model</h3><p>{recap.limits}</p></section>
    <section className="panel"><h2>Check what you remember</h2><p>Answer each in your head before you open it.</p>
      <div className="sc-recall">{recap.recall.map((r) => <details key={r.objective}><summary>{r.prompt}</summary><p>{r.answer}</p></details>)}</div>
    </section>
    <div className="actions"><Link className="primary-link" to={recap.next.to}>{recap.next.label}</Link><Link to={BASE + 'experiment?sub=plant'}>Visit the engine house</Link><Link to={BASE + 'assessment'}>Try the assessment</Link></div>
  </div>;
}
