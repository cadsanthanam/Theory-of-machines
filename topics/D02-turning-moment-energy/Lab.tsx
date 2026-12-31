// D02 lesson (preview-only draft): the six sections. Overview, Concepts and Recap use the shared reading page, the Assessment the shared
// question cards. The Solved page is laid out here, because the shared one shows a practice problem only beside a worked example and D02
// has six practice problems for five worked examples.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, ProblemCard } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { items, practice, worked } from './content';
import { figures, slotOf } from './Figures';
import { lesson } from './lesson';
import { HatchDefs } from './Plots';
import { metadata } from './topic';
import { TryEnergy } from './TryEnergy';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

// The shared problem cards show all hints at once and only for practice; here the hints open one at a time from the card's figure slot.
const solved = [...worked, ...practice.map((p) => ({ ...p, hint: '', figure: slotOf(p.id) }))];
const questions = items.map((p) => ({ ...p, figure: slotOf(p.id) }));
const NOTE = 'After a wrong answer you can open hints one at a time, and after the last hint the full solution. Then try again.';
const extra = solved.filter((p) => p.kind === 'practice').slice(worked.length);

function Solve() {
  const base = `/lab/${metadata.id}/`;
  return <div className="gear-page" data-testid="gear-solve">
    <h2>Worked examples and practice</h2>
    <p>Study a worked example one step at a time. Then try its practice problem without looking.</p>
    {worked.map((w, i) => <div key={w.id} className="gear-pair"><ProblemCard p={w} number={i + 1} figures={figures} /><ProblemCard p={solved[worked.length + i]!} number={i + 1} figures={figures} /></div>)}
    {extra.map((p, i) => <div key={p.id} className="gear-pair" data-testid="d02-extra">
      <p className="gear-note">Practice {worked.length + i + 1} has no worked example of its own. It uses the method of Worked example 1, over a cycle of two turns.</p>
      <ProblemCard p={p} number={worked.length + i + 1} figures={figures} />
    </div>)}
    <div className="actions"><Link className="primary-link" to={base + 'assessment'}>Next: Assessment</Link><Link className="gear-link" to={base + 'experiment'}>Back to the experiment</Link></div>
  </div>;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson d02-lesson" data-testid="lesson-content">
    <HatchDefs />
    {section === 'experiment' ? <TryEnergy />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <AssessmentPage items={questions} note={NOTE} figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
