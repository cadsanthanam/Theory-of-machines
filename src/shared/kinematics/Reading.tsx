import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './reading.css';
import type { Spec } from '../plant/bench/spec';
import { ArrowChoices } from '../plant/bench/ArrowChoices';
const predictions = new Map<string, string>();
export type Lesson = {
  id: string;
  question: string;
  intro: string;
  task: string;
  prior: [string, string][];
  concepts: [string, string, string][];
  trap: string;
  transfer: [string, string];
  recap: string;
  quiz: string;
  options: string[];
  key: number;
  reason: string;
  /** What each quiz option gets wrong, in the order of `options`; the entry of the right option is empty. */
  feedback?: readonly string[];
};
/** Shown for a wrong quiz option whose lesson has no text of its own for it. */
export const NEUTRAL_RETRY = 'Look at the picture of your choice again, then try another answer.';
/** The status line under the quiz: the reason for the right answer, or what the chosen option gets wrong. */
export function quizReply(l: Pick<Lesson, 'key' | 'reason' | 'feedback'>, pick: number | undefined): string {
  if (pick === undefined) return 'Try any answer. This is unmarked.';
  if (pick === l.key) return 'Correct. ' + l.reason;
  return 'Try again. ' + (l.feedback?.[pick] || NEUTRAL_RETRY);
}
export const walk = ['K02', 'K01', 'K03', 'K04', 'K06', 'K05', 'K07'] as const;
export function CheckArrow({ lesson: l, station }: { lesson: Lesson; station: Spec }) {
  const [pick, choose] = useState<number>();
  return (
    <div className="kin-quiz">
      <h3>{l.quiz}</h3>
      <div className="kin-choices">
        {l.options.map((o, i) => (
          <button key={o} type="button" aria-pressed={pick === i} onClick={() => choose(i)}>
            <ArrowChoices spec={station} index={i} />
            {o}
          </button>
        ))}
      </div>
      <p role="status">{quizReply(l, pick)}</p>
    </div>
  );
}
export function Reading({
  lesson: l,
  section,
  figure,
  meta,
  station,
}: {
  station: Spec;
  lesson: Lesson;
  section: string;
  figure?: ReactNode;
  meta: { estimatedMinutes: number; objectives: readonly { title: string }[] };
}) {
  const [guess, set] = useState(() => predictions.get(l.id) ?? '');
  const next = Number(l.id.slice(-1)) + 1;
  const base = '/lab/' + l.id + '/';
  return (
    <div className="kin-read" data-testid={'kin-' + section}>
      {section === 'intro' ? (
        <>
          <section className="panel">
            <p className="eyebrow">Think about the motion</p>
            <h2>{l.question}</h2>
            <p>{l.intro}</p>
            <details>
              <summary>Learning goals · {meta.estimatedMinutes} minutes</summary>
              <ul>
                {meta.objectives.map((o) => (
                  <li key={o.title}>{o.title}</li>
                ))}
              </ul>
            </details>
            {figure}
            <label>
              What do you expect? (optional)
              <textarea
                rows={2}
                maxLength={320}
                value={guess}
                onChange={(e) => {
                  set(e.target.value);
                  predictions.set(l.id, e.target.value);
                }}
                placeholder="Write a prediction in your own words"
              />
            </label>
            <p>{l.task}</p>
            <Link className="primary-link" to={base + 'concepts'}>
              Explore the idea
            </Link>
          </section>
          <section className="panel">
            <h3>Before you start</h3>
            {l.prior.map(([id, msg]) => (
              <Link key={id} to={'/lab/' + id + '/experiment'}>
                {msg}
              </Link>
            ))}
          </section>
        </>
      ) : section === 'concepts' ? (
        <>
          <section className="panel">
            <h2>{l.question}</h2>
            {figure}
            <p>{l.task}</p>
            <p>
              Read lengths in metres, time in seconds and angles in radians in the equations. The crank turns
              anticlockwise unless stated otherwise.
            </p>
            <p>{l.trap}</p>
          </section>
          {l.concepts.map(([title, body, eq], i) => (
            <details key={title} className="panel" data-concept={l.id + '-C' + (i + 1)} open={i === 0}>
              <summary>
                {i + 1}. {title}
              </summary>
              <p>{body}</p>
              <p className="kin-eq">{eq}</p>
            </details>
          ))}
          <Link className="primary-link" to={base + 'experiment'}>
            Open the experiment
          </Link>
        </>
      ) : (
        <>
          <section className="panel">
            <p className="eyebrow">Remember</p>
            <h2>{l.recap}</h2>
            <p>{l.trap}</p>
            {guess && <p>Your prediction · {guess}</p>}
            <details>
              <summary>{l.transfer[0]}</summary>
              <p>{l.transfer[1]}</p>
            </details>
          </section>
          <details className="panel">
            <summary>Equations and conditions</summary>
            <p>
              These models use ideal rigid parts moving in a plane. Clearance, flexing and slip at a rolling
              contact are excluded.
            </p>
            {l.concepts.map(([name, , eq]) => (
              <p key={name}>
                <strong>{name}</strong> · {eq}
              </p>
            ))}
          </details>
          {next <= 7 && <Link to={'/lab/K0' + next + '/intro'}>Next topic</Link>}
          <section className="panel">
            <CheckArrow lesson={l} station={station} />
          </section>
        </>
      )}
      <div className="actions">
        <Link to={base + 'experiment?sub=plant'}>Try the strobe bench</Link>
        <Link to="/chapter/K">Kinematics chapter map</Link>
      </div>
    </div>
  );
}
