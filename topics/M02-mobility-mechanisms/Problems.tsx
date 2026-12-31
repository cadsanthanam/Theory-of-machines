// M02 Solved problems and Assessment. Topic-local cards because each problem needs its drawing and counting-specific feedback;
// marking is the shared pure grade.ts (whole numbers are marked exactly). Answers are kept for the visit in a module store keyed by
// problem id, so opening the Experiment and coming back keeps them (master U8). Nothing is stored beyond the page and nothing is sent.
//
// Rules for a problem the learner answers (practice and assessment):
//   1. "Check my answer" marks the answers as they stand. The marks and the feedback line describe those answers.
//   2. An edit that changes only spaces leaves the marks, the feedback and the credit as they are. Any other edit clears the marks and
//      the feedback, because they described the old answer; a question then stops counting as right until it is checked again.
//   3. An assessment hint is offered after the first check that is not all right, and from then on it stays offered. A hint that is
//      open stays open while the learner edits. A practice hint is offered from the start.
//   4. A practice solution is offered after the first check of a complete answer, and from then on it stays offered.
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../src/shared/ui/Button';
import { markAll, printAnswer } from '../../src/shared/learning/grade';
import type { Field, Mark, Marks } from '../../src/shared/learning/grade';
import { metadata } from './topic';
import { ASSESSMENT_LEAD, FIELD_HELP, SOLVE_LEAD, items, optionKeys, solved } from './content';
import type { MobilityProblem } from './content';
import { Sketch } from './Sketch';

interface Draft { values?: string[]; res?: Marks | null; tried?: boolean; attempted?: boolean; hint?: boolean; steps?: number; answers?: boolean; solution?: boolean }
const session = new Map<string, Draft>();
const draftOf = (id: string): Draft => session.get(id) ?? {};
const keep = (id: string, patch: Draft) => { session.set(id, { ...draftOf(id), ...patch }); };
let current = 0; // the question on show, kept while the learner looks at another section
/** Forget every answer of this visit (tests). */
export function resetProblems(): void { session.clear(); current = 0; }

/** Two entries are the same answer when they differ only by spaces (rule 2). */
const sameAnswer = (a: string, b: string) => a.trim() === b.trim();
const WORD: Record<Mark, string> = { right: 'right', wrong: 'check this one', empty: 'needs an answer', 'not-a-number': 'enter a whole number' };

/** A field's label at the head of a sentence about it. A label that is a question keeps its own mark; any other gets a colon. */
const named = (label: string) => (/[?.!:]$/.test(label) ? label : label + ':');
/** What to say after a check that is not all right: the first field that needs work and what to look at, never the answer.
 *  A wrong option of a choice gets the slip written for that option, so the learner reads the mistake they made (`picked` in content.ts).
 *  Otherwise the problem's own slip for that field comes first; the general help for the kind of answer is used only when it has none. */
export function adviceFor(p: MobilityProblem, res: Marks, values: readonly string[]): string {
  if (res.anyEmpty) return 'Fill in every answer, then check.';
  const i = res.marks.findIndex((m) => m !== 'right'), f = p.fields[i];
  if (!f) return '';
  if (res.marks[i] === 'not-a-number') return `${named(f.label)} type a whole number, with no unit.`;
  const chosen = f.kind === 'choice' ? p.picked[optionKeys(f)[Number(values[i])] ?? ''] : undefined;
  return `Not yet. ${named(f.label)} ${chosen ?? p.slips[f.id] ?? FIELD_HELP[f.id] ?? ''}`;
}

function FieldInput({ f, id, value, mark, onChange }: { f: Field; id: string; value: string; mark: Mark | null; onChange: (v: string) => void }) {
  const note = mark ? <span className="mob-mark" id={id + '-m'} data-mark={mark} data-testid="mob-mark">{WORD[mark]}</span> : null;
  const says = mark ? id + '-m' : undefined;
  // The mark of a choice belongs to the whole group: it is tied to the group and to each of its options, so it is read out with either.
  if (f.kind === 'choice') return <fieldset className="mob-field mob-choice" aria-describedby={says}><legend>{f.label}</legend>
    {f.options.map((o, i) => <label key={o} className={value === String(i) ? 'mob-option picked' : 'mob-option'}><input type="radio" name={id} value={i} checked={value === String(i)} aria-describedby={says} onChange={() => onChange(String(i))} /><span className="mob-dot" aria-hidden="true" />{o}</label>)}{note}</fieldset>;
  return <div className="mob-field"><label htmlFor={id}>{f.label}</label>
    <input id={id} type="text" inputMode="numeric" autoComplete="off" spellCheck={false} value={value} aria-invalid={(mark !== null && mark !== 'right') || undefined} aria-describedby={says} onChange={(e) => onChange(e.target.value)} />{note}</div>;
}

function Worked({ p }: { p: MobilityProblem }) {
  const steps = p.methods?.[0]?.steps ?? [];
  const [shown, setShown] = useState(() => draftOf(p.id).steps ?? 0), [answers, setAnswers] = useState(() => draftOf(p.id).answers ?? false);
  const done = shown >= steps.length;
  const next = () => { if (done) return; const n = shown + 1; keep(p.id, { steps: n }); setShown(n); };
  const toggle = () => { keep(p.id, { answers: !answers }); setAnswers(!answers); };
  // The step button is never removed from the keyboard order: after the last step it stays focusable and says that it is finished
  // (aria-disabled, not disabled), so the focus is not lost. A new step is announced because the list is a live region.
  // A reveal button names the panel it opens (aria-controls) only while that panel is on the page; aria-expanded says the rest.
  return <>
    <ol className="mob-steps" data-testid="mob-steps" aria-live="polite" hidden={shown === 0}>{steps.slice(0, shown).map((s) => <li key={s}>{s}</li>)}</ol>
    <div className="mob-actions">
      <Button tone="primary" onClick={next} aria-disabled={done || undefined} data-testid="mob-step">{shown === 0 ? 'Show the first step' : done ? 'All steps shown' : 'Show the next step'}</Button>
      <Button onClick={toggle} aria-expanded={answers} aria-controls={answers ? p.id + '-answers' : undefined} data-testid="mob-answers">{answers ? 'Hide the answers' : 'Show the answers'}</Button>
    </div>
    {answers && <dl id={p.id + '-answers'} className="mob-answer-list" data-testid="mob-answer-list">{p.fields.map((f) => <div key={f.id}><dt>{f.label}</dt><dd>{printAnswer(f)}</dd></div>)}</dl>}
  </>;
}

function Answerable({ p, onResult }: { p: MobilityProblem; onResult?: () => void }) {
  const [values, setValues] = useState<string[]>(() => draftOf(p.id).values ?? p.fields.map(() => '')), [res, setRes] = useState<Marks | null>(() => draftOf(p.id).res ?? null);
  const [hint, setHint] = useState(() => draftOf(p.id).hint ?? false), [solution, setSolution] = useState(() => draftOf(p.id).solution ?? false);
  const [tried, setTried] = useState(() => draftOf(p.id).tried ?? false), [attempted, setAttempted] = useState(() => draftOf(p.id).attempted ?? false);
  const set = (i: number, v: string) => {
    const next = values.map((x, k) => (k === i ? v : x)), same = sameAnswer(values[i]!, v);
    keep(p.id, same ? { values: next } : { values: next, res: null });
    setValues(next);
    if (!same) { setRes(null); onResult?.(); } // rule 2
  };
  const check = () => {
    const r = markAll(values, p.fields), failed = tried || !r.allRight, complete = attempted || !r.anyEmpty;
    keep(p.id, { res: r, tried: failed, attempted: complete }); setRes(r); setTried(failed); setAttempted(complete); onResult?.();
  };
  const mayHint = !!p.hint && (p.kind === 'practice' || tried); // rule 3
  const maySolve = p.kind === 'practice' && attempted; // rule 4
  // The explanation is on the page once. After a right check it follows "Right.", unless the solution is open: then the solution
  // already says it, and the status line only points there.
  const solving = solution && maySolve, praise = solving ? 'Right. The solution below says why.' : `Right. ${p.explanation}`;
  return <>
    <div className="mob-fields">{p.fields.map((f, i) => <FieldInput key={f.id} f={f} id={`${p.id}-${f.id}`} value={values[i]!} mark={res ? res.marks[i]! : null} onChange={(v) => set(i, v)} />)}</div>
    <div className="mob-actions">
      <Button tone="primary" onClick={check} data-testid="mob-check">Check my answer</Button>
      {mayHint && <Button onClick={() => { keep(p.id, { hint: !hint }); setHint(!hint); }} aria-expanded={hint} aria-controls={hint ? p.id + '-hint' : undefined} data-testid="mob-hint-button">{hint ? 'Hide the hint' : 'Hint'}</Button>}
      {maySolve && <Button onClick={() => { keep(p.id, { solution: !solution }); setSolution(!solution); }} aria-expanded={solution} aria-controls={solution ? p.id + '-solution' : undefined} data-testid="mob-solution-button">{solution ? 'Hide the solution' : 'Show the solution'}</Button>}
    </div>
    {hint && mayHint && <p id={p.id + '-hint'} className="mob-hint" data-testid="mob-hint">{p.hint}</p>}
    <p className="mob-feedback" role="status" data-testid="mob-result">{!res ? '' : res.allRight ? praise : adviceFor(p, res, values)}</p>
    {solving && <p id={p.id + '-solution'} className="mob-solution" data-testid="mob-solution">{p.explanation}</p>}
  </>;
}

const LABEL = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
export function ProblemCard({ p, number, onResult, heading }: { p: MobilityProblem; number: number; onResult?: () => void; heading?: RefObject<HTMLHeadingElement | null> }) {
  return <article className="panel mob-card" data-testid={`mob-${p.id}`} aria-labelledby={`${p.id}-h`}>
    <h3 id={`${p.id}-h`} ref={heading} tabIndex={heading ? -1 : undefined}>{LABEL[p.kind]} {number}</h3>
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
  // When the learner moves to another question the focus goes to its heading, so a screen reader reads "Question n" and the keyboard
  // continues from the new question. Nothing is focused on arrival in the section.
  const heading = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const go = (i: number) => { if (i === at) return; moved.current = true; current = i; setAt(i); };
  useEffect(() => { if (moved.current) { moved.current = false; heading.current?.focus(); } }, [at]);
  const right = items.filter(isRight), p = items[at]!;
  return <div className="mob-page" data-testid="mob-assessment">
    <h2>Check your understanding</h2>
    <p className="mob-lead">{ASSESSMENT_LEAD}</p>
    <p className="mob-tally" role="status" data-testid="mob-count">{right.length} of {items.length} right so far</p>
    <div className="mob-navigator">
      <nav aria-label="Assessment questions" className="mob-question-grid">{items.map((q, i) => <Button key={q.id} tone={i === at ? 'primary' : 'secondary'} aria-current={i === at ? 'step' : undefined} aria-label={`Question ${i + 1}${isRight(q) ? ', right' : draftOf(q.id).res ? ', tried' : ''}`} onClick={() => go(i)}>{i + 1}{isRight(q) ? ' ✓' : ''}</Button>)}</nav>
      <div className="mob-actions"><Button disabled={at === 0} onClick={() => go(at - 1)}>Previous question</Button><Button disabled={at === items.length - 1} onClick={() => go(at + 1)}>Next question</Button></div>
    </div>
    <ProblemCard key={p.id} p={p} number={at + 1} heading={heading} onResult={() => refresh((n) => n + 1)} />
    <section className="mob-progress" data-testid="mob-progress">
      <h3>Right so far on this visit</h3>
      {metadata.objectives.map((o) => { const mine = items.filter((q) => q.lo === o.id); return <p key={o.id}>{o.title}: <strong>{mine.filter(isRight).length} of {mine.length}</strong></p>; })}
      <div className="actions"><Link to="/lab/M02/experiment">Open the experiment</Link><Link className="primary-link" to="/lab/M02/summary">Next: Recap</Link></div>
    </section>
  </div>;
}
