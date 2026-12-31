// F01 lesson (preview-only draft): the six sections. Overview, Concepts and Recap use the shared reading page, the Assessment the shared
// question cards. The Solved page is laid out here, because the fourth practice problem has no worked example beside it, and the Recap adds
// the word list and the neighbouring topics, for which the shared lesson shape has no place.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, ProblemCard } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE, MARKING_NOTE, METHODS, METHODS_INTRO, SIZES_NOTE, items, solved } from './content';
import type { F01Problem } from './content';
import { figures } from './Figures';
import { glossary, lesson, neighbours } from './lesson';
import { metadata } from './topic';
import { TryFriction } from './TryFriction';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

/** The two hints go in the place of the figure, opened one at a time, so the card's own single hint is left out. */
function withTwoHints(p: F01Problem): F01Problem {
  if (!p.hints) return p;
  const { hint: _, ...rest } = p; void _;
  return { ...rest, figure: 'hints-' + p.id };
}
const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice').map(withTwoHints);
const questions = items.map(withTwoHints);
const base = `/lab/${metadata.id}/`;

function Solve() {
  return <div className="gear-page" data-testid="gear-solve">
    <h2>Worked examples and practice</h2>
    <p>Study a worked example one step at a time. Then try, without looking, a practice problem that uses the same method. The list below says which.</p>
    <section className="panel f01-methods"><p>{METHODS_INTRO}</p>
      <ul>{METHODS.map((m) => <li key={m.name}><strong>{m.name}.</strong> {m.text}</li>)}</ul>
      <p>{SIZES_NOTE}</p>
      <details><summary>How answers are marked</summary><p>{MARKING_NOTE}</p></details>
    </section>
    {worked.map((w, i) => <div key={w.id} className="gear-pair"><ProblemCard p={w} number={i + 1} figures={figures} />{practice[i] ? <ProblemCard p={practice[i]} number={i + 1} figures={figures} /> : null}</div>)}
    {practice.slice(worked.length).map((p, i) => <div key={p.id} className="gear-pair" data-testid="f01-extra">
      <p className="gear-note">Practice {worked.length + i + 1} has no worked example of its own. It uses the friction angle, as Worked example {worked.length} does.</p>
      <ProblemCard p={p} number={worked.length + i + 1} figures={figures} />
    </div>)}
    <div className="actions"><Link className="primary-link" to={base + 'assessment'}>Next: Assessment</Link><Link className="gear-link" to={base + 'experiment'}>Back to the experiment</Link></div>
  </div>;
}

function Words() {
  return <div className="gear-read">
    <section className="panel" data-testid="f01-words"><h2>Words used in this topic</h2>
      <div className="gear-scroll" role="region" aria-label="Words used in this topic" tabIndex={0}><table className="gear-table">
        <thead><tr><th scope="col">Plain words</th><th scope="col">Engineering word</th><th scope="col">Unit</th></tr></thead>
        <tbody>{glossary.map(([plain, word, unit]) => <tr key={plain}><th scope="row">{plain}</th><td>{word}</td><td>{unit}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section className="panel" data-testid="f01-neighbours"><h2>Where next</h2>
      <p>Next: <strong>{neighbours.next.title}</strong>. {neighbours.next.note}</p>
      <p>Back: <Link className="gear-link" to={neighbours.back.to}>{neighbours.back.title}</Link> {neighbours.back.note}</p>
    </section>
  </div>;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson f01-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryFriction />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
    {section === 'summary' ? <Words /> : null}
  </div>;
}
