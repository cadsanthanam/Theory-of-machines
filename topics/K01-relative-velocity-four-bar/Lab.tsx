// K01 lab (preview). Experiment (three activities), Solved problems and Assessment are built; every other section says so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/learning/Learning';
import { TryVelocity } from './TryVelocity';
import { ASSESSMENT_NOTE, items, solved } from './content';
import '../../src/shared/kinematics/lab.css';

const TITLE = 'relative velocity on the four-bar';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="vel-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryVelocity />
      : section === 'solve' ? <SolvePage title={TITLE} problems={solved} />
      : section === 'assessment' ? <AssessmentPage title={TITLE} items={items} note={ASSESSMENT_NOTE} />
      : <section className="panel vel-draft"><h2>Draft: not written yet</h2><p>This section of Relative velocity: four-bar has not been written. The experiment, the solved problems and the questions are ready.</p><Link className="primary-link" to="/lab/K01/experiment">Open the experiment</Link></section>}
  </div>;
}
