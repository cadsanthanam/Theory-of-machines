// Solved problems and Assessment of a Gears topic. Marking is the shared pure grade.ts. These cards are used instead of the Chapter 2 cards because
// each wrong answer here gets the sentence written for the slip behind it (lesson.ts, adviceFor), and because the Chapter 2 cards expect a drawing board.
// Answers are kept for the visit, by problem id, so opening another section and coming back keeps them (master U8). Nothing is saved or sent.
// Any edit that changes an answer clears its marks and feedback, because they described the old answer.
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';
import { markAll } from '../learning/grade';
import type { Field, Mark, Marks } from '../learning/grade';
import { adviceFor } from './lesson';
import type { GearProblem } from './lesson';
import './gears.css';

type Figures = Readonly<Record<string, ReactNode>>;
interface Draft { values?: string[]; res?: Marks | null; tried?: boolean; hint?: boolean; steps?: number; solution?: boolean }
const session = new Map<string, Draft>();
const draftOf = (id: string): Draft => session.get(id) ?? {};
/** Forget every answer of this visit (tests). */
export function resetGearProblems(): void { session.clear(); }

const WORD: Record<Mark, string> = { right: 'right', wrong: 'check this one', empty: 'needs an answer', 'not-a-number': 'enter a number' };
/** The answer as the page prints it, with a true minus sign and the unit. */
export const shownAnswer = (f: Field): string => (f.kind === 'choice' ? f.options[f.answer]! : `${f.expected < 0 ? '−' : ''}${Math.abs(f.expected).toFixed(f.decimals)}${f.unit ? ' ' + f.unit : ''}`);

function FieldInput({ f, id, value, mark, onChange }: { f: Field; id: string; value: string; mark: Mark | null; onChange: (v: string) => void }) {
  const note = mark ? <span className="gear-mark" id={id + '-m'} data-mark={mark} data-testid="gear-mark">{WORD[mark]}</span> : null, says = mark ? id + '-m' : undefined;
  if (f.kind === 'choice') return <fieldset className="gear-field" aria-describedby={says}><legend>{f.label}</legend>
    <div className={f.options.every((o) => o.length <= 14) ? 'gear-choices gear-short' : 'gear-choices'}>{f.options.map((o, i) => <label key={o} className={value === String(i) ? 'gear-option picked' : 'gear-option'}><input type="radio" name={id} value={i} checked={value === String(i)} aria-describedby={says} onChange={() => onChange(String(i))} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}</div>{note}</fieldset>;
  return <div className="gear-field"><label htmlFor={id}>{f.label}{f.unit ? <span className="gear-unit"> ({f.unit})</span> : null}</label>
    <input id={id} type="text" inputMode="text" autoComplete="off" spellCheck={false} value={value} aria-invalid={(mark !== null && mark !== 'right') || undefined} aria-describedby={says} onChange={(e) => onChange(e.target.value)} />{note}</div>;
}

function useDraft(id: string): [Draft, (patch: Draft) => void] {
  const [draft, set] = useState(() => draftOf(id));
  return [draft, (patch) => { const next = { ...draftOf(id), ...patch }; session.set(id, next); set(next); }];
}

function Steps({ p }: { p: GearProblem }) {
  const [d, keep] = useDraft(p.id), steps = p.methods?.[0]?.steps ?? [], count = d.steps ?? 0, done = count >= steps.length;
  return <>
    <ol className="gear-steps" aria-live="polite" hidden={count === 0} data-testid="gear-steps">{steps.slice(0, count).map((s) => <li key={s}>{s}</li>)}</ol>
    <div className="gear-actions">
      <Button tone="primary" aria-disabled={done || undefined} onClick={() => { if (!done) keep({ steps: count + 1 }); }} data-testid="gear-step">{count === 0 ? 'Show the first step' : done ? 'All steps shown' : 'Show the next step'}</Button>
      <Button aria-expanded={!!d.solution} onClick={() => keep({ solution: !d.solution })} data-testid="gear-answers">{d.solution ? 'Hide the answers' : 'Show the answers'}</Button>
    </div>
    {d.solution ? <dl className="gear-answers" data-testid="gear-answer-list">{p.fields.map((f) => <div key={f.id}><dt>{f.label}</dt><dd>{shownAnswer(f)}</dd></div>)}</dl> : null}
  </>;
}

function Answerable({ p, onResult }: { p: GearProblem; onResult?: (() => void) | undefined }) {
  const [d, keep] = useDraft(p.id), values = d.values ?? p.fields.map(() => ''), res = d.res ?? null, practice = p.kind === 'practice', steps = p.methods?.[0]?.steps;
  const set = (i: number, v: string) => {
    const next = values.map((x, k) => (k === i ? v : x)), same = values[i]!.trim() === v.trim();
    keep(same ? { values: next } : { values: next, res: null });
    if (!same) onResult?.();
  };
  const check = () => { const r = markAll(values, p.fields); keep({ res: r, tried: !!d.tried || !r.anyEmpty }); onResult?.(); };
  return <>
    <div className="gear-fields">{p.fields.map((f, i) => <FieldInput key={f.id} f={f} id={`${p.id}-${f.id}`} value={values[i]!} mark={res ? res.marks[i]! : null} onChange={(v) => set(i, v)} />)}</div>
    <div className="gear-actions">
      <Button tone="primary" onClick={check} data-testid="gear-check">Check my answer</Button>
      {practice && p.hint ? <Button aria-expanded={!!d.hint} onClick={() => keep({ hint: !d.hint })} data-testid="gear-hint-button">{d.hint ? 'Hide the hint' : 'Hint'}</Button> : null}
      {practice && steps && d.tried ? <Button aria-expanded={!!d.solution} onClick={() => keep({ solution: !d.solution })} data-testid="gear-solution-button">{d.solution ? 'Hide the solution' : 'Show the solution'}</Button> : null}
    </div>
    {practice && p.hint && d.hint ? <p className="gear-feedback" data-testid="gear-hint">{p.hint}</p> : null}
    <p className="gear-feedback" role="status" data-testid="gear-result">{!res ? '' : res.allRight ? `Right. ${p.explanation}` : adviceFor(p, values, res)}</p>
    {practice && steps && d.tried && d.solution ? <ol className="gear-steps" data-testid="gear-solution">{steps.map((s) => <li key={s}>{s}</li>)}</ol> : null}
  </>;
}

const LABEL = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
export function ProblemCard({ p, number, figures = {}, onResult }: { p: GearProblem; number: number; figures?: Figures; onResult?: () => void }) {
  return <article className="panel gear-card" data-testid={`gear-${p.id}`} aria-labelledby={`${p.id}-h`}>
    <h3 id={`${p.id}-h`}>{LABEL[p.kind]} {number}</h3>
    <p>{p.prompt}</p>
    {p.given?.length ? <ul className="gear-given" aria-label="Given">{p.given.map((g) => <li key={g}>{g}</li>)}</ul> : null}
    {p.figure ? figures[p.figure] : null}
    {p.kind === 'worked' ? <Steps p={p} /> : <Answerable p={p} onResult={onResult} />}
  </article>;
}

/** Worked examples, each followed by the practice problem of the same kind. */
export function SolvePage({ topicId, problems, figures = {} }: { topicId: string; problems: readonly GearProblem[]; figures?: Figures }) {
  const worked = problems.filter((p) => p.kind === 'worked'), practice = problems.filter((p) => p.kind === 'practice');
  return <div className="gear-page" data-testid="gear-solve">
    <h2>Worked examples and practice</h2>
    <p>Study a worked example one step at a time. Then try its practice problem without looking.</p>
    {worked.map((w, i) => <div key={w.id} className="gear-pair"><ProblemCard p={w} number={i + 1} figures={figures} />{practice[i] ? <ProblemCard p={practice[i]} number={i + 1} figures={figures} /> : null}</div>)}
    <div className="actions"><Link className="primary-link" to={`/lab/${topicId}/assessment`}>Next: Assessment</Link><Link className="gear-link" to={`/lab/${topicId}/experiment`}>Back to the experiment</Link></div>
  </div>;
}

export function AssessmentPage({ items, note, figures = {} }: { items: readonly GearProblem[]; note?: string; figures?: Figures }) {
  const [, refresh] = useState(0), right = items.filter((p) => draftOf(p.id).res?.allRight).length;
  return <div className="gear-page" data-testid="gear-assessment">
    <h2>Check your understanding</h2>
    <p>Answer without the notes. You can change an answer and check again as often as you like. Nothing is saved.</p>
    {note ? <p className="gear-note">{note}</p> : null}
    <p className="gear-count" role="status" data-testid="gear-count">{right} of {items.length} right so far</p>
    {items.map((p, i) => <ProblemCard key={p.id} p={p} number={i + 1} figures={figures} onResult={() => refresh((n) => n + 1)} />)}
  </div>;
}
