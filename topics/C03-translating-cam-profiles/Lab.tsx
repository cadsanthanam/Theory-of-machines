import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, ProblemCard } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE } from './content';
import { figures, questionPage, solvedPage } from './Figures';
import { GLOSSARY, GOALS, lesson } from './lesson';
import { metadata } from './topic';
import { TryProfile } from './TryProfile';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

// Each worked example stands beside a practice problem. The topic lays the page out itself because it has one practice problem more than
// worked examples, and that card must come before the row that leads on.

function Solve() {
  const { problems, figures: cardFigures } = solvedPage();
  const worked = problems.filter((p) => p.kind === 'worked'), practice = problems.filter((p) => p.kind === 'practice');
  return <div className="gear-page" data-testid="gear-solve">
    <h2>Worked examples and practice</h2>
    <p>Study a worked example one step at a time. Then try its practice problem without looking.</p>
    {worked.map((w, i) => <div key={w.id} className="gear-pair"><ProblemCard p={w} number={i + 1} figures={cardFigures} />{practice[i] ? <ProblemCard p={practice[i]} number={i + 1} figures={cardFigures} /> : null}</div>)}
    {practice.length > worked.length ? <div data-testid="c03-spare"><h2>One more to try</h2>{practice.slice(worked.length).map((p, i) => <ProblemCard key={p.id} p={p} number={worked.length + i + 1} figures={cardFigures} />)}</div> : null}
    <div className="actions"><Link className="primary-link" to={`/lab/${metadata.id}/assessment`}>Next: Assessment</Link><Link className="gear-link" to={`/lab/${metadata.id}/experiment`}>Back to the experiment</Link></div>
  </div>;
}

// What the Overview lists: the goals in plain words, under the manifest's objective identifiers.
const plainGoals = { ...metadata, objectives: metadata.objectives.map((o, i) => ({ ...o, title: GOALS[i]! })) };

function Words() {
  return <div className="gear-read"><section className="panel"><h2>Words used here</h2><div className="gear-scroll" role="region" aria-label="Table of words" tabIndex={0}><table className="gear-table">
    <thead><tr><th scope="col">Plain words</th><th scope="col">Term</th></tr></thead>
    <tbody>{GLOSSARY.map(([plainWord, term]) => <tr key={term}><th scope="row">{plainWord}</th><td>{term}</td></tr>)}</tbody></table></div></section></div>;
}

function Assessment() {
  const { problems, figures: cardFigures } = questionPage();
  return <AssessmentPage items={problems} note={ASSESSMENT_NOTE} figures={cardFigures} />;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryProfile />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <Assessment />
      : <><Reading key={section} section={section} lesson={lesson} meta={plainGoals} figures={figures} />{section === 'summary' ? <Words /> : null}</>}
  </div>;
}
