// M03 written sections: Overview, Concepts, Solved problems, Assessment and Recap. Preview only, DRAFT, no faculty review.
// Topic-local pages: the shared Chapter 2 pages (src/shared/kinematics/Reading.tsx, src/shared/learning/Learning.tsx) assume a strobe bench,
// a vector drawing board and velocity wording, so only their pure parts are used here (grade.ts marking, authoring.ts, read-only).
// The words are in lesson.ts, the numbers in content.ts (computed from model.ts). Answers are marked by the shared grade.ts.
// Drafts live in a page session keyed by problem, so opening another section and coming back keeps them (master U8, Solve and Assessment: "preserve answers within active session"). Nothing is saved
// beyond the page: a reload starts the sections again, and no record or score is kept.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Clock } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { feedback, markAll, printAnswer } from '../../src/shared/learning/grade';
import type { Field, Mark, Marks } from '../../src/shared/learning/grade';
import { LinkageFigure } from './Figure';
import { accuracy, practice, questions, worked } from './content';
import type { Task } from './content';
import { concepts, outcomes, overview, recap } from './lesson';
import { metadata } from './topic';
import type { SectionId } from '../../src/shared/catalogue';

interface Draft { values?: string[]; result?: Marks | null; hint?: boolean; shown?: number; answers?: boolean }
/** Session-only learner state, one entry per problem. Module scope outlives the section components, which unmount on navigation. */
const session = new Map<string, Draft>();
const draftOf = (id: string): Draft => session.get(id) ?? {};
const keep = (id: string, patch: Draft) => { session.set(id, { ...draftOf(id), ...patch }); };
/** Forget every draft (tests, and a learner who starts over). */
export function resetWrittenSession(): void { session.clear(); place.question = 0; }
/** Where the learner is in the Assessment, kept with the drafts: after a visit to the Experiment the same question is on show again
 * (master U8, Assessment: "return to same unanswered question, preserving draft answer"). */
const place = { question: 0 };
/** What marking sees of an answer: the text without the spaces round it. A choice is stored as its index and has none. */
const meaning = (v: string) => v.trim();
/** True when the learner's last check of this problem had every answer right. */
export const isRight = (id: string): boolean => !!draftOf(id).result?.allRight;

const MARK: Record<Mark, string> = { right: 'right', wrong: 'check this one', empty: 'needs an answer', 'not-a-number': 'enter a number' };

function FieldInput({ field, id, value, mark, onChange }: { field: Field; id: string; value: string; mark: Mark | null; onChange: (v: string) => void }) {
  const note = mark ? <span className="fb-mark" id={id + '-m'} data-testid="fb-mark">{MARK[mark]}</span> : null, wrong = mark !== null && mark !== 'right';
  // The choices are one radio group: the group, not each radio, carries the mark (a radio cannot be "invalid" on its own; the answer is).
  // Each radio is stretched over its whole row, so the row is the target (at least 44 by 44 px) and the dot beside the words shows the choice.
  if (field.kind === 'choice') return <fieldset className="fb-field fb-choice" role="radiogroup" aria-labelledby={id + '-l'} aria-describedby={mark ? id + '-m' : undefined} aria-invalid={wrong || undefined} data-mark={mark ?? undefined}><legend id={id + '-l'}>{field.label}</legend>
    {field.options.map((o, i) => <label key={i} className="fb-option"><input type="radio" name={id} value={i} checked={value === String(i)} onChange={() => onChange(String(i))} /><span className="fb-dot" aria-hidden="true" /><span>{o}</span></label>)}
    {note}</fieldset>;
  return <label className="fb-field" data-mark={mark ?? undefined}><span>{field.label}</span>
    <span className="fb-number"><input type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={value} aria-invalid={wrong || undefined} aria-describedby={mark ? id + '-m' : undefined} onChange={e => onChange(e.target.value)} /><span className="fb-unit">{field.unit}</span></span>
    {note}</label>;
}

function Steps({ steps }: { steps: readonly string[] }) { return <ol className="fb-steps">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>; }

function Worked({ task }: { task: Task }) {
  const steps = task.steps ?? [];
  const [shown, setShownState] = useState(() => draftOf(task.id).shown ?? 0), [answers, setAnswersState] = useState(() => draftOf(task.id).answers ?? false);
  const setShown = (n: number) => { keep(task.id, { shown: n }); setShownState(n); };
  const setAnswers = (v: boolean) => { keep(task.id, { answers: v }); setAnswersState(v); };
  return <>
    {shown > 0 && <Steps steps={steps.slice(0, shown)} />}
    <div className="fb-actions">
      {/* At the last step the button says so and stops acting, but stays in the tab order: a disabled button would drop the focus the learner has on it. */}
      <Button onClick={() => { if (shown < steps.length) setShown(shown + 1); }} aria-disabled={shown >= steps.length || undefined} data-testid="fb-step">{shown === 0 ? 'Show the first step' : shown < steps.length ? 'Show the next step' : 'All steps shown'}</Button>
      <Button tone="primary" onClick={() => setAnswers(!answers)} aria-expanded={answers} aria-controls={answers ? task.id + '-answers' : undefined} data-testid="fb-answers">{answers ? 'Hide the answers' : 'Show the answers'}</Button>
    </div>
    {answers && <dl className="fb-answers" id={task.id + '-answers'} data-testid="fb-answer-list">{task.fields.map(field => <div key={field.id}><dt>{field.label}</dt><dd>{printAnswer(field)}</dd></div>)}</dl>}
  </>;
}

function Answerable({ task, onResult }: { task: Task; onResult?: () => void }) {
  const [values, setValues] = useState<string[]>(() => draftOf(task.id).values ?? task.fields.map(() => '')), [result, setResult] = useState<Marks | null>(() => draftOf(task.id).result ?? null), [hint, setHintState] = useState(() => draftOf(task.id).hint ?? false);
  const set = (i: number, v: string) => {
    const next = values.map((x, k) => (k === i ? v : x));
    // An edit that changes only the spaces round an answer changes nothing that was marked: the marks and the credit stay.
    if (meaning(v) === meaning(values[i]!)) { keep(task.id, { values: next }); setValues(next); return; }
    keep(task.id, { values: next, result: null }); setValues(next); setResult(null); onResult?.();
  };
  const check = () => { const r = markAll(values, task.fields); keep(task.id, { result: r }); setResult(r); onResult?.(); };
  const setHint = (v: boolean) => { keep(task.id, { hint: v }); setHintState(v); };
  const message = !result ? '' : result.allRight ? 'Right. ' + task.explanation
    : result.anyEmpty ? 'Fill in every answer, then check.'
      : result.marks.includes('not-a-number') ? 'Enter each number without its unit, then check.'
        : 'Not yet. ' + feedback(task.fields, values, result, task.slip) + ' You can change an answer and check again.';
  return <>
    <div className="fb-fields">{task.fields.map((field, i) => <FieldInput key={field.id} field={field} id={`${task.id}-${field.id}`} value={values[i]!} mark={result ? result.marks[i]! : null} onChange={v => set(i, v)} />)}</div>
    <div className="fb-actions">
      <Button tone="primary" onClick={check} data-testid="fb-check">Check my answer</Button>
      <Button onClick={() => setHint(!hint)} aria-expanded={hint} aria-controls={hint ? task.id + '-hint' : undefined} data-testid="fb-hint-button">{hint ? 'Hide the hint' : 'Hint'}</Button>
    </div>
    {hint && <p className="fb-hint" id={task.id + '-hint'} data-testid="fb-hint">{task.hint}</p>}
    <p className="fb-result" role="status" data-testid="fb-result">{message}</p>
    {task.kind === 'practice' && result && !result.anyEmpty && task.steps && <details className="fb-solution" data-testid="fb-solution"><summary>Show the solution</summary><Steps steps={task.steps} /></details>}
  </>;
}

function TaskCard({ task, label, onResult }: { task: Task; label: string; onResult?: () => void }) {
  return <article className="panel fb-card" data-testid={`fb-${task.id}`} aria-labelledby={`${task.id}-h`}>
    <h3 id={`${task.id}-h`}>{label}: {task.title}</h3>
    <p className="fb-prompt">{task.prompt}</p>
    {task.given.length > 0 && <ul className="fb-given" aria-label="Given">{task.given.map((g, i) => <li key={i}>{g}</li>)}</ul>}
    {task.figure && <LinkageFigure spec={task.figure} />}
    {task.kind === 'worked' ? <Worked task={task} /> : <Answerable task={task} {...(onResult ? { onResult } : {})} />}
  </article>;
}

/** The written page for a section, inside the lesson container. Loaded on demand by Lab.tsx; the Experiment is not served from here. */
export function WrittenSection({ section }: { section: SectionId }) {
  return <div className="fourbar-lesson" data-testid="lesson-content">
    {section === 'intro' ? <OverviewPage />
      : section === 'concepts' ? <ConceptsPage />
        : section === 'solve' ? <SolvePage />
          : section === 'assessment' ? <AssessmentPage />
            : <RecapPage />}
  </div>;
}

export function OverviewPage() {
  return <div className="fb-read fb-overview" data-testid="fb-intro">
    <section className="fb-prose">
      <h2>{overview.heading}</h2>
      {overview.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      <h3>{overview.questionHeading}</h3>
      <p className="fb-question">{overview.question}</p>
      <p>{overview.questionNote}</p>
      <div className="actions"><Link className="primary-link" to="/lab/M03/experiment">Start the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link className="touch-link" to="/lab/M03/concepts">Read the concepts</Link></div>
    </section>
    <aside className="fb-aside">
      <LinkageFigure spec={concepts[0]!.figure!} />
      <section>
        <h2>What you will learn</h2>
        <ul className="fb-outcomes">{outcomes.map(o => <li key={o.text}><CircleCheck size={17} strokeWidth={1.75} aria-hidden="true" /><span>{o.text}</span></li>)}</ul>
        <p className="muted fb-time"><Clock size={16} aria-hidden="true" />About {metadata.estimatedMinutes} minutes for the topic</p>
      </section>
      <section>
        <h2>Before you start</h2>
        <ul className="fb-before">{overview.before.map(b => <li key={b.to}><Link to={b.to}>{b.label}</Link>: {b.text}</li>)}</ul>
        <p>{overview.maths}</p>
      </section>
    </aside>
  </div>;
}

export function ConceptsPage() {
  return <div className="fb-read" data-testid="fb-concepts">
    <section className="fb-prose">
      <h2>Six short ideas</h2>
      <p className="fb-question">{overview.question}</p>
      <p>Read the one-line idea first. Open the full explanation when you want it.</p>
    </section>
    <div className="fb-concepts">{concepts.map((c, i) => <section className="panel fb-concept" key={c.title} data-testid={`fb-concept-${i + 1}`}>
      <h2>{i + 1}. {c.title}</h2>
      <p className="fb-gist">{c.gist}</p>
      {c.figure && <LinkageFigure spec={c.figure} />}
      {c.rules && <ul className="fb-rules" aria-label="Rule">{c.rules.map(r => <li key={r}>{r}</li>)}</ul>}
      <details className="fb-more" open={i === 0}><summary>Full explanation</summary>
        {c.body.map((p, k) => <p key={k}>{p}</p>)}
        {c.table && <div className="fb-table-wrap"><table className="fb-table"><thead><tr>{c.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{c.table.rows.map(row => <tr key={row[0]}>{row.map((cell, k) => k === 0 ? <th key={k} scope="row">{cell}</th> : <td key={k}>{cell}</td>)}</tr>)}</tbody></table></div>}
        {c.example && <p className="fb-example"><strong>Example.</strong> {c.example}</p>}
        {c.slip && <p className="fb-slip"><strong>Watch out.</strong> {c.slip}</p>}
      </details>
      <details className="fb-check"><summary>Check yourself: {c.check.question}</summary><p>{c.check.answer}</p></details>
    </section>)}</div>
    <div className="actions"><Link className="primary-link" to="/lab/M03/experiment">Try it in the experiment<ArrowRight size={16} aria-hidden="true" /></Link><Link className="touch-link" to="/lab/M03/solve">Go to the solved problems</Link></div>
  </div>;
}

export function SolvePage() {
  return <div className="fb-page" data-testid="fb-solve">
    <h2>Worked examples and practice</h2>
    <p className="fb-lead">Study each worked example a step at a time. Then try the practice problem beside it without looking.</p>
    <p className="fb-lead" data-testid="fb-accuracy">{accuracy}</p>
    <div className="fb-pairs">{worked.map((w, i) => <div key={w.id} className="fb-pair"><TaskCard task={w} label={`Worked example ${i + 1}`} /><TaskCard task={practice[i]!} label={`Practice ${i + 1}`} /></div>)}</div>
    <div className="actions"><Link className="primary-link" to="/lab/M03/assessment">Next: Assessment<ArrowRight size={16} aria-hidden="true" /></Link></div>
  </div>;
}

export function AssessmentPage() {
  const [current, setCurrentState] = useState(() => place.question), [, refresh] = useState(0), last = questions.length - 1;
  const setCurrent = (n: number) => { const to = Math.min(last, Math.max(0, n)); place.question = to; setCurrentState(to); };
  const report = () => refresh(n => n + 1), right = questions.filter(q => isRight(q.id)), task = questions[current]!;
  return <div className="fb-page" data-testid="fb-assessment">
    <h2>Check your understanding</h2>
    <p className="fb-lead">Eight questions, in any order. You can change an answer and check again as often as you like. Nothing is saved and nothing is scored against you.</p>
    <p className="fb-lead" data-testid="fb-accuracy">{accuracy}</p>
    <div className="fb-assess">
      <div className="panel fb-navigator">
        <h3>Question {current + 1} of {questions.length}</h3>
        <nav aria-label="Assessment questions" className="fb-question-grid">{questions.map((q, i) => <Button key={q.id} aria-label={`Question ${i + 1}${isRight(q.id) ? ', right' : ''}`} aria-current={current === i ? 'step' : undefined} tone={current === i ? 'primary' : 'secondary'} onClick={() => setCurrent(i)}>{i + 1}{isRight(q.id) ? ' ✓' : ''}</Button>)}</nav>
        <div className="fb-actions"><Button aria-disabled={current === 0 || undefined} onClick={() => setCurrent(current - 1)}>Previous question</Button><Button aria-disabled={current === last || undefined} onClick={() => setCurrent(current + 1)}>Next question</Button></div>
      </div>
      <TaskCard key={task.id} task={task} label={`Question ${current + 1}`} onResult={report} />
    </div>
    <section className="fb-progress" aria-label="Progress in this visit">
      <h2>Right so far in this visit</h2>
      <p role="status" data-testid="fb-count">{right.length} of {questions.length} questions right</p>
      <ul>{outcomes.map((o, i) => <li key={o.text}>{o.text} <strong data-testid={`fb-outcome-${i + 1}`}>{questions.filter(q => q.outcome === i + 1 && isRight(q.id)).length} of {questions.filter(q => q.outcome === i + 1).length} right</strong></li>)}</ul>
    </section>
    <div className="actions"><Link className="primary-link" to="/lab/M03/summary">Next: Recap<ArrowRight size={16} aria-hidden="true" /></Link><Link className="touch-link" to="/lab/M03/experiment">Open the experiment</Link></div>
  </div>;
}

export function RecapPage() {
  return <div className="fb-read" data-testid="fb-summary">
    <section className="fb-prose">
      <h2>{recap.heading}</h2>
      <ul>{recap.ideas.map(x => <li key={x}>{x}</li>)}</ul>
      <div className="fb-table-wrap"><table className="fb-table"><thead><tr>{recap.table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{recap.table.rows.map(row => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td></tr>)}</tbody></table></div>
      <h3>{recap.namesHeading}</h3>
      <dl className="fb-names" data-testid="fb-names">{recap.names.map(n => <div key={n.plain}><dt>{n.plain}</dt><dd>{n.meaning}</dd></div>)}</dl>
      <h3>{recap.slipsHeading}</h3>
      <ul>{recap.slips.map(x => <li key={x}>{x}</li>)}</ul>
      <h3>{recap.limitsHeading}</h3>
      <ul>{recap.limits.map(x => <li key={x}>{x}</li>)}</ul>
      <h3>{recap.recallHeading}</h3>
      <p>{recap.recallNote}</p>
      <div className="fb-recall">{recap.recall.map(r => <details key={r.prompt}><summary>{r.prompt}</summary><p>{r.answer}</p></details>)}</div>
      <div className="actions fb-no-print"><Button onClick={() => window.print()}>Print this page</Button><Link className="touch-link" to="/lab/M03/experiment">Back to the experiment</Link><Link className="primary-link" to={recap.next.to}>{recap.next.label}<ArrowRight size={16} aria-hidden="true" /></Link></div>
    </section>
  </div>;
}
