import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, ProblemCard } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE, SOLVE_NOTE } from './content';
import { cardFigures, lessonFigures, questions, solveProblems } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryBrake } from './TryBrake';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

const worked = solveProblems.filter((p) => p.kind === 'worked'), practice = solveProblems.filter((p) => p.kind === 'practice');

// The layout of the shared Solved page, with the practice problem that has no worked partner above the way on: the shared page
// pairs them one to one and would leave the fourth out.
function Solve() {
  const base = `/lab/${metadata.id}/`;
  return <div className="gear-page" data-testid="gear-solve">
    <h2>Worked examples and practice</h2>
    <p>Study a worked example one step at a time. Then try its practice problem without looking.</p>
    {SOLVE_NOTE.map((s) => <p key={s} className="gear-note">{s}</p>)}
    {worked.map((w, i) => <div key={w.id} className="gear-pair"><ProblemCard p={w} number={i + 1} figures={cardFigures} />{practice[i] ? <ProblemCard p={practice[i]} number={i + 1} figures={cardFigures} /> : null}</div>)}
    <h2>One more to try</h2>
    <div data-testid="f07-spare">{practice.slice(worked.length).map((p, i) => <ProblemCard key={p.id} p={p} number={worked.length + i + 1} figures={cardFigures} />)}</div>
    <div className="actions"><Link className="primary-link" to={base + 'assessment'}>Next: Assessment</Link><Link className="gear-link" to={base + 'experiment'}>Back to the experiment</Link></div>
  </div>;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryBrake />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={cardFigures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={lessonFigures} />}
  </div>;
}
