import { Drawing,resetDrawings,constructionState } from './Board';
// The written sections of a Chapter 2 topic: Solved problems (worked examples, practice) and Assessment (unseen items, free retry).
// One component set for all topics; each topic supplies its problems as data (content.ts) and the numbers come from the topic's model, checked by that topic's tests.
// Answers are marked by grade.ts (KC4). Drafts live in a session store keyed by problem id, so opening another section (the Experiment, to use the drawing tool) and coming back keeps them (master U8). Nothing is saved beyond the page: a reload starts the sections again (no account, no record).
import { useState } from 'react';
import { Button } from '../ui/Button';
import { AngleRing, ArrowCandidates, VelocityTrace } from './TaskFigures';
import { markAll, printAnswer, feedback } from './grade';
import type { Field, Mark } from './grade';
import type { Problem } from './types';
import './learning.css';

type Result = ReturnType<typeof markAll>;
interface Draft { values?: string[]; res?: Result | null; hint?: boolean; shown?: Record<string, number>; answers?: boolean }
/** Session-only learner state, one entry per problem id (ids are unique across topics). Module scope outlives the section components that unmount on navigation. */
const session = new Map<string, Draft>();
const draftOf = (id: string): Draft => session.get(id) ?? {};
const keep = (id: string, patch: Draft) => { session.set(id, { ...draftOf(id), ...patch }); };
/** Forget every draft (tests, and a learner who starts over). */
export function resetLearningSession(): void { session.clear(); resetDrawings(); }

const FEEDBACK: Record<Mark, string> = { right: 'right', wrong: 'check this one', empty: 'needs an answer', 'not-a-number': 'enter a number' };

function FieldInput({ f, value, mark, onChange, id }: { f: Field; value: string; mark: Mark | null; onChange: (v: string) => void; id: string }) {
  const bad = mark !== null && mark !== 'right';
  if (f.kind === 'choice') {
    return <fieldset className="lrn-field lrn-choice" data-mark={mark ?? undefined}><legend>{f.label}</legend>
      {f.options.map((o, i) => <label key={i} className="lrn-option"><input type="radio" name={id} value={i} checked={value === String(i)} onChange={() => onChange(String(i))} />{o}</label>)}
      {mark ? <span className="lrn-mark" data-testid="lrn-mark">{FEEDBACK[mark]}</span> : null}</fieldset>;
  }
  if (f.id==='theta' && f.unit==='°') return <div className="lrn-field" data-mark={mark ?? undefined}>
    <AngleRing label={f.label} value={value} change={onChange} />
    {mark && <span className="lrn-mark" data-testid="lrn-mark">{FEEDBACK[mark]}</span>}
  </div>;
  return <label className="lrn-field"  data-mark={mark ?? undefined}><span>{f.label}</span>
    <span className="lrn-number"><input type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={value} aria-invalid={bad || undefined} aria-describedby={mark ? id + '-m' : undefined} onChange={(e) => onChange(e.target.value)} /><span className="lrn-unit">{f.unit}</span></span>
    {mark ? <span className="lrn-mark" id={id + '-m'} data-testid="lrn-mark">{FEEDBACK[mark]}</span> : null}</label>;
}

function Worked({ p }: { p: Problem }) {
  const [shown, setShownState] = useState<Record<string, number>>(() => draftOf(p.id).shown ?? {}), [answers, setAnswersState] = useState(() => draftOf(p.id).answers ?? false);
  const setShown = (v: Record<string, number>) => { keep(p.id, { shown: v }); setShownState(v); };
  const setAnswers = (v: boolean) => { keep(p.id, { answers: v }); setAnswersState(v); };
  return <>
    {(p.methods ?? []).map((m, mi) => {
      const n = shown[m.name] ?? 0;
      return <div key={m.name} className="lrn-method" data-testid={`lrn-method-${mi}`}><h4>{m.name}</h4>
        {n > 0 ? <ol>{m.steps.slice(0, n).map((s, i) => <li key={i}>{s}</li>)}</ol> : null}
        <Button onClick={() => setShown({ ...shown, [m.name]: n + 1 })} disabled={n >= m.steps.length} data-testid={`lrn-step-${mi}`}>{n === 0 ? 'Show the first step' : n < m.steps.length ? 'Show the next step' : 'All steps shown'}</Button></div>;
    })}
    <Button tone="primary" onClick={() => setAnswers(true)} aria-pressed={answers} data-testid="lrn-answers">Show the answers</Button>
    {answers ? <dl className="lrn-answers" data-testid="lrn-answer-list">{p.fields.map((f) => <div key={f.id}><dt>{f.label}</dt><dd>{printAnswer(f)}</dd></div>)}</dl> : null}
  </>;
}

function Answerable({ p, onResult }: { p: Problem; onResult?: () => void }) {
  const [values, setValues] = useState<string[]>(() => draftOf(p.id).values ?? p.fields.map(() => '')), [res, setRes] = useState<Result | null>(() => draftOf(p.id).res ?? null), [hint, setHintState] = useState(() => draftOf(p.id).hint ?? false);
  const set = (i: number, v: string) => { const next = values.map((x, k) => (k === i ? v : x)); keep(p.id, { values: next, res: null }); setValues(next); setRes(null); onResult?.(); };
  const check = () => { const r = markAll(values, p.fields); keep(p.id, { res: r }); setRes(r); onResult?.(); };
  const setHint = (v: boolean) => { keep(p.id, { hint: v }); setHintState(v); };
  return <>
    {p.arrowAngles && <ArrowCandidates angles={p.arrowAngles} choice={values[0]??''}/>}
    {p.velocityTrace && <VelocityTrace trace={p.velocityTrace}/>}
    <div className="lrn-fields">{p.fields.map((f, i) => <FieldInput key={f.id} f={f} id={`${p.id}-${f.id}`} value={values[i]!} mark={res ? res.marks[i]! : null} onChange={(v) => set(i, v)} />)}</div>
    <div className="lrn-actions">
      <Button tone="primary" onClick={check} data-testid="lrn-check">Check my answer</Button>
      {p.hint && p.kind!=='item' ? <Button onClick={() => setHint(true)} aria-pressed={hint} data-testid="lrn-hint-button">Hint</Button> : null}
    </div>
    {hint && p.hint && p.kind!=='item' ? <p className="lrn-hint" data-testid="lrn-hint">{p.hint}</p> : null}
    <p className="lrn-result" role="status" data-testid="lrn-result">{!res ? '' : res.allRight ? p.kind==='item' && p.diagram && constructionState(p)!=='complete' ? 'Answer fields correct. Complete the drawing to finish this item.' : `Right. ${p.explanation}` : res.anyEmpty ? 'Fill in every answer, then check.' : 'Not yet. '+feedback(p.fields,values,res,p.slip)}</p>
  </>;
}

export function ProblemCard({ p, number, onResult }: { p: Problem; number: number; onResult?: () => void }) {
  const label = p.kind === 'worked' ? 'Worked example' : p.kind === 'practice' ? 'Practice' : 'Question';
  return <article className="panel lrn-card" data-testid={`lrn-${p.id}`} aria-labelledby={`${p.id}-h`}>
    <h3 id={`${p.id}-h`}>{label} {number}</h3>
    <p className="lrn-prompt">{p.prompt}</p>
    {p.given && p.given.length ? <ul className="lrn-given" aria-label="Given">{p.given.map((g, i) => <li key={i}>{g}</li>)}</ul> : null}
    {p.kind==='item' && p.diagram && <p data-testid="drawing-state" role="status">Drawing · {{complete:'checked',started:'in progress',retry:'try that vector again',empty:'still to do',none:''}[constructionState(p)]}</p>}
    <Drawing p={p} {...(onResult ? {onChange:onResult} : {})}/>
    {p.kind === 'worked' ? <Worked p={p} /> : <Answerable p={p} {...(onResult ? { onResult } : {})} />}
  </article>;
}

/** Solved problems: the worked examples first, then the practice problems, each practice problem after the example it follows. */
export function SolvePage({ title, problems }: { title: string; problems: readonly Problem[] }) {
  const worked = problems.filter((p) => p.kind === 'worked'), practice = problems.filter((p) => p.kind === 'practice');
  return <div className="lrn-page" data-testid="lrn-solve">
    <h2>Worked examples and practice</h2>
    <p className="lrn-lead">Study each worked example of {title}. Then try its practice problem without looking.</p>
    <div className="lrn-pairs">{worked.map((w, i) => <div key={w.id} className="lrn-pair"><ProblemCard p={w} number={i + 1} />{practice[i] ? <ProblemCard p={practice[i]!} number={i + 1} /> : null}</div>)}</div>
  </div>;
}

/** Assessment: every item can be tried again, nothing is recorded. The count is of items answered right in this visit. */
export function AssessmentPage({ title, items, note }: { title: string; items: readonly Problem[]; note?: string }) {
  // Both parts are evaluated from their current session state, including after undo and navigation.
  const [, refresh] = useState(0);
  const report = () => refresh(n=>n+1);
  const answers = items.filter(p=>draftOf(p.id).res?.allRight);
  const boards = items.filter(p=>p.diagram);
  const checked = boards.filter(p=>constructionState(p)==='complete');
  const right = answers.filter(p=>!p.diagram || checked.includes(p));
  return <div className="lrn-page" data-testid="lrn-assessment">
    <h2>Check your understanding</h2>
    <p className="lrn-lead">Try every question on {title}. You can change an answer and check again as often as you like. Nothing is saved.</p>
    {note ? <p className="lrn-note" data-testid="lrn-note">{note}</p> : null}
    <p className="lrn-count" role="status" data-testid="lrn-count">{right.length} of {items.length} right so far</p>
    {boards.length > 0 && <p data-testid="lrn-parts">Correct answer sets {answers.length}/{items.length} · Checked drawings {checked.length}/{boards.length}</p>}
    <div className="lrn-items">{items.map((p, i) => <ProblemCard key={p.id} p={p} number={i + 1} onResult={report} />)}</div>
  </div>;
}
