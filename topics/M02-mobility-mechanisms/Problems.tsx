// M02 Solved problems and Assessment. Topic-local cards because each problem needs its drawing and counting-specific feedback;
// marking is the shared pure grade.ts (whole numbers are marked exactly). Answers are kept for the visit in a module store keyed by
// problem id, so opening the Experiment and coming back keeps them (master U8). Nothing is stored beyond the page and nothing is sent.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../src/shared/ui/Button';
import { markAll, printAnswer } from '../../src/shared/learning/grade';
import type { Field, Mark, Marks } from '../../src/shared/learning/grade';
import { metadata } from './topic';
import { ASSESSMENT_LEAD, FIELD_HELP, SOLVE_LEAD, items, solved } from './content';
import type { MobilityProblem } from './content';
import { Sketch } from './Sketch';

interface Draft { values?: string[]; res?: Marks | null; hint?: boolean; steps?: number; answers?: boolean; solution?: boolean }
const session = new Map<string, Draft>();
const draftOf = (id: string): Draft => session.get(id) ?? {};
const keep = (id: string, patch: Draft) => { session.set(id, { ...draftOf(id), ...patch }); };
let current = 0; // the question on show, kept while the learner looks at another section
/** Forget every answer of this visit (tests). */
export function resetProblems(): void { session.clear(); current = 0; }

const WORD: Record<Mark, string> = { right: 'right', wrong: 'check this one', empty: 'needs an answer', 'not-a-number': 'enter a whole number' };

/** What to say after a check that is not all right: the first field that needs work and the method for it, never the answer. */
export function adviceFor(p: MobilityProblem, res: Marks): string {
  if (res.anyEmpty) return 'Fill in every answer, then check.';
  const i = res.marks.findIndex((m) => m !== 'right'), f = p.fields[i];
  if (!f) return '';
  if (res.marks[i] === 'not-a-number') return `${f.label}: type a whole number, with no unit.`;
  return `Not yet. ${f.label}: ${f.kind === 'choice' ? p.slip : FIELD_HELP[f.id] ?? p.slip}`;
}

function FieldInput({ f, id, value, mark, onChange }: { f: Field; id: string; value: string; mark: Mark | null; onChange: (v: string) => void }) {
  const note = mark ? <span className="mob-mark" id={id + '-m'} data-mark={mark} data-testid="mob-mark">{WORD[mark]}</span> : null;
  if (f.kind === 'choice') return <fieldset className="mob-field mob-choice"><legend>{f.label}</legend>
    {f.options.map((o, i) => <label key={o} className={value === String(i) ? 'mob-option picked' : 'mob-option'}><input type="radio" name={id} value={i} checked={value === String(i)} onChange={() => onChange(String(i))} /><span className="mob-dot" aria-hidden="true" />{o}</label>)}{note}</fieldset>;
  return <div className="mob-field"><label htmlFor={id}>{f.label}</label>
    <input id={id} type="text" inputMode="numeric" autoComplete="off" spellCheck={false} value={value} aria-invalid={(mark !== null && mark !== 'right') || undefined} aria-describedby={mark ? id + '-m' : undefined} onChange={(e) => onChange(e.target.value)} />{note}</div>;
}

function Worked({ p }: { p: MobilityProblem }) {
  const steps = p.methods?.[0]?.steps ?? [];
  const [shown, setShown] = useState(() => draftOf(p.id).steps ?? 0), [answers, setAnswers] = useState(() => draftOf(p.id).answers ?? false);
  const next = () => { const n = Math.min(shown + 1, steps.length); keep(p.id, { steps: n }); setShown(n); };
  const reveal = () => { keep(p.id, { answers: true }); setAnswers(true); };
  return <>
    {shown > 0 && <ol className="mob-steps" data-testid="mob-steps">{steps.slice(0, shown).map((s) => <li key={s}>{s}</li>)}</ol>}
    <div className="mob-actions">
      <Button tone="primary" onClick={next} disabled={shown >= steps.length} data-testid="mob-step">{shown === 0 ? 'Show the first step' : shown < steps.length ? 'Show the next step' : 'All steps shown'}</Button>
      <Button onClick={reveal} aria-pressed={answers} data-testid="mob-answers">Show the answers</Button>
    </div>
    {answers && <dl className="mob-answer-list" data-testid="mob-answer-list">{p.fields.map((f) => <div key={f.id}><dt>{f.label}</dt><dd>{printAnswer(f)}</dd></div>)}</dl>}
  </>;
}

function Answerable({ p, onResult }: { p: MobilityProblem; onResult?: () => void }) {
  const [values, setValues] = useState<string[]>(() => draftOf(p.id).values ?? p.fields.map(() => '')), [res, setRes] = useState<Marks | null>(() => draftOf(p.id).res ?? null);
  const [hint, setHint] = useState(() => draftOf(p.id).hint ?? false), [solution, setSolution] = useState(() => draftOf(p.id).solution ?? false);
  const set = (i: number, v: string) => { const next = values.map((x, k) => (k === i ? v : x)); keep(p.id, { values: next, res: null }); setValues(next); setRes(null); onResult?.(); };
  const check = () => { const r = markAll(values, p.fields); keep(p.id, { res: r }); setRes(r); onResult?.(); };
  // An assessment hint is offered only after a first try; a practice hint is there from the start.
  const mayHint = !!p.hint && (p.kind === 'practice' || (res !== null && !res.allRight));
  return <>
    <div className="mob-fields">{p.fields.map((f, i) => <FieldInput key={f.id} f={f} id={`${p.id}-${f.id}`} value={values[i]!} mark={res ? res.marks[i]! : null} onChange={(v) => set(i, v)} />)}</div>
    <div className="mob-actions">
      <Button tone="primary" onClick={check} data-testid="mob-check">Check my answer</Button>
      {mayHint && <Button onClick={() => { keep(p.id, { hint: true }); setHint(true); }} aria-pressed={hint} data-testid="mob-hint-button">Hint</Button>}
      {p.kind === 'practice' && res !== null && !res.anyEmpty && <Button onClick={() => { keep(p.id, { solution: true }); setSolution(true); }} aria-pressed={solution} data-testid="mob-solution-button">Show the solution</Button>}
    </div>
    {hint && mayHint && <p className="mob-hint" data-testid="mob-hint">{p.hint}</p>}
    <p className="mob-feedback" role="status" data-testid="mob-result">{!res ? '' : res.allRight ? `Right. ${p.explanation}` : adviceFor(p, res)}</p>
    {solution && p.kind === 'practice' && !res?.allRight && <p className="mob-solution" data-testid="mob-solution">{p.explanation}</p>}
  </>;
}

const LABEL = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
export function ProblemCard({ p, number, onResult }: { p: MobilityProblem; number: number; onResult?: () => void }) {
  return <article className="panel mob-card" data-testid={`mob-${p.id}`} aria-labelledby={`${p.id}-h`}>
    <h3 id={`${p.id}-h`}>{LABEL[p.kind]} {number}</h3>
    <p className="mob-prompt">{p.prompt}</p>
    <Sketch caseId={p.caseId} title={p.title} />
    {p.given && p.given.length > 0 && <ul className="mob-given" aria-label="Given">{p.given.map((g) => <li key={g}>{g}</li>)}</ul>}
    {p.kind === 'worked' ? <Worked p={p} /> : <Answerable p={p} {...(onResult ? { onResult } : {})} />}
  </article>;
}

export function SolveSection() {
  const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
  return <div className="mob-page" data-testid="mob-solve">
    <h2>Worked examples and practice</h2>
    <p className="mob-lead">{SOLVE_LEAD}</p>
    <div className="mob-pairs">{worked.map((w, i) => <div key={w.id} className="mob-pair"><ProblemCard p={w} number={i + 1} />{practice[i] && <ProblemCard p={practice[i]} number={i + 1} />}</div>)}</div>
    <div className="actions"><Link className="primary-link" to="/lab/M02/assessment">Next: Assessment</Link><Link to="/lab/M02/experiment">Back to the experiment</Link></div>
  </div>;
}

const isRight = (p: MobilityProblem) => draftOf(p.id).res?.allRight === true;
export function AssessmentSection() {
  const [at, setAt] = useState(() => current), [, refresh] = useState(0);
  const go = (i: number) => { current = i; setAt(i); };
  const right = items.filter(isRight), p = items[at]!;
  return <div className="mob-page" data-testid="mob-assessment">
    <h2>Check your understanding</h2>
    <p className="mob-lead">{ASSESSMENT_LEAD}</p>
    <p className="mob-tally" role="status" data-testid="mob-count">{right.length} of {items.length} right so far</p>
    <div className="mob-navigator">
      <nav aria-label="Assessment questions" className="mob-question-grid">{items.map((q, i) => <Button key={q.id} tone={i === at ? 'primary' : 'secondary'} aria-current={i === at ? 'step' : undefined} aria-label={`Question ${i + 1}${isRight(q) ? ', right' : draftOf(q.id).res ? ', tried' : ''}`} onClick={() => go(i)}>{i + 1}{isRight(q) ? ' ✓' : ''}</Button>)}</nav>
      <div className="mob-actions"><Button disabled={at === 0} onClick={() => go(at - 1)}>Previous question</Button><Button disabled={at === items.length - 1} onClick={() => go(at + 1)}>Next question</Button></div>
    </div>
    <ProblemCard key={p.id} p={p} number={at + 1} onResult={() => refresh((n) => n + 1)} />
    <section className="mob-progress" data-testid="mob-progress">
      <h3>Right so far on this visit</h3>
      {metadata.objectives.map((o) => { const mine = items.filter((q) => q.lo === o.id); return <p key={o.id}>{o.title}: <strong>{mine.filter(isRight).length} of {mine.length}</strong></p>; })}
      <div className="actions"><Link to="/lab/M02/experiment">Open the experiment</Link><Link className="primary-link" to="/lab/M02/summary">Next: Recap</Link></div>
    </section>
  </div>;
}
