// M07 answer cards for the practice problems and the assessment. Topic-local, because the shared page gives one line of feedback
// for a whole problem, and this lesson answers each wrong option and each known wrong number with the slip it stands for (content.ts advise).
// Worked examples use the shared card unchanged. Marking is the shared grade.ts; the layout uses the shared lrn- classes.
// Drafts live in a session store keyed by problem id, so opening another section and coming back keeps them (master U8). Nothing is saved beyond the page.
import { useState } from 'react';
import { Button } from '../../src/shared/ui/Button';
import { ProblemCard } from '../../src/shared/learning/Learning';
import { markAll } from '../../src/shared/learning/grade';
import type { Field, Mark, Marks } from '../../src/shared/learning/grade';
import type { Problem } from '../../src/shared/learning/types';
import { advise } from './content';

interface Draft { values?: string[]; res?: Marks | null; hint?: boolean }
const session = new Map<string, Draft>();
const draftOf = (id: string): Draft => session.get(id) ?? {};
const keep = (id: string, patch: Draft) => { session.set(id, { ...draftOf(id), ...patch }); };
/** Forget every answer (tests, and a learner who starts over). */
export function resetAnswers(): void { session.clear(); }

const WORD: Record<Mark, string> = { right: 'right', wrong: 'check this one', empty: 'needs an answer', 'not-a-number': 'enter a number' };

function FieldInput({ field, value, mark, onChange, id }: { field: Field; value: string; mark: Mark | null; onChange: (v: string) => void; id: string }) {
  const bad = mark !== null && mark !== 'right', note = mark ? <span className="lrn-mark" id={id + '-m'} data-testid="tgl-mark">{WORD[mark]}</span> : null;
  if (field.kind === 'choice') return <fieldset className="lrn-field lrn-choice" data-mark={mark ?? undefined} aria-describedby={mark ? id + '-m' : undefined}><legend>{field.label}</legend>
    {field.options.map((o, i) => <label key={i} className="lrn-option"><input type="radio" name={id} value={i} checked={value === String(i)} onChange={() => onChange(String(i))} />{o}</label>)}
    {note}</fieldset>;
  // The input is named by the label text alone; its unit and its verdict are its description, so a screen reader says each once.
  const described = [field.unit ? id + '-u' : '', mark ? id + '-m' : ''].filter(Boolean).join(' ') || undefined;
  return <label className="lrn-field" data-mark={mark ?? undefined}><span id={id + '-l'}>{field.label}</span>
    <span className="lrn-number"><input type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={value} aria-labelledby={id + '-l'} aria-invalid={bad || undefined} aria-describedby={described} onChange={(e) => onChange(e.target.value)} />{field.unit ? <span className="lrn-unit" id={id + '-u'}>{field.unit}</span> : null}</span>
    {note}</label>;
}

/** A practice problem or a question: answers, Check, an optional hint (practice only) and one line of feedback about the first answer that is not right. */
export function AnswerCard({ p, number, onResult }: { p: Problem; number: number; onResult?: () => void }) {
  const [values, setValues] = useState<string[]>(() => draftOf(p.id).values ?? p.fields.map(() => '')), [res, setRes] = useState<Marks | null>(() => draftOf(p.id).res ?? null), [hint, setHint] = useState(() => draftOf(p.id).hint ?? false);
  const set = (i: number, v: string) => { const next = values.map((x, k) => (k === i ? v : x)); keep(p.id, { values: next, res: null }); setValues(next); setRes(null); onResult?.(); };
  const check = () => { const r = markAll(values, p.fields); keep(p.id, { res: r }); setRes(r); onResult?.(); };
  const showHint = () => { keep(p.id, { hint: true }); setHint(true); };
  const result = !res ? '' : res.allRight ? `Right. ${p.explanation}` : res.anyEmpty ? 'Fill in every answer, then check.' : `Not yet. ${advise(p, values, res.marks)} You can change an answer and check again.`;
  return <article className="panel lrn-card" data-testid={`tgl-${p.id}`} aria-labelledby={`${p.id}-h`}>
    <h3 id={`${p.id}-h`}>{p.kind === 'practice' ? 'Practice' : 'Question'} {number}</h3>
    <p className="lrn-prompt">{p.prompt}</p>
    {p.given && p.given.length ? <ul className="lrn-given" aria-label="Given">{p.given.map((g) => <li key={g}>{g}</li>)}</ul> : null}
    <div className="lrn-fields">{p.fields.map((field, i) => <FieldInput key={field.id} field={field} id={`${p.id}-${field.id}`} value={values[i]!} mark={res ? res.marks[i]! : null} onChange={(v) => set(i, v)} />)}</div>
    <div className="lrn-actions">
      <Button tone="primary" onClick={check} data-testid="tgl-check">Check my answer</Button>
      {p.hint && p.kind === 'practice' ? <Button onClick={showHint} aria-pressed={hint} data-testid="tgl-hint-button">Hint</Button> : null}
    </div>
    {hint && p.hint && p.kind === 'practice' ? <p className="lrn-hint" data-testid="tgl-hint">{p.hint}</p> : null}
    <p className="lrn-result" role="status" data-testid="tgl-result">{result}</p>
  </article>;
}

/** A worked example (the shared card) or a practice problem (the card above). */
export function Card({ p, number }: { p: Problem; number: number }) {
  return p.kind === 'worked' ? <ProblemCard p={p} number={number} /> : <AnswerCard p={p} number={number} />;
}

/** Assessment: every question can be tried again, nothing is recorded. The count is of questions answered right in this visit. */
export function Assessment({ title, items, note }: { title: string; items: readonly Problem[]; note: string }) {
  const [, refresh] = useState(0), right = items.filter((p) => draftOf(p.id).res?.allRight).length;
  return <div className="lrn-page" data-testid="tgl-assessment">
    <h2>Check your understanding</h2>
    <p className="lrn-lead">Try every question on {title}. You can change an answer and check again as often as you like. Nothing is saved.</p>
    <p className="lrn-note" data-testid="tgl-note">{note}</p>
    <p className="lrn-count" role="status" data-testid="tgl-count">{right} of {items.length} right so far</p>
    <div className="lrn-items">{items.map((p, i) => <AnswerCard key={p.id} p={p} number={i + 1} onResult={() => refresh((n) => n + 1)} />)}</div>
  </div>;
}
