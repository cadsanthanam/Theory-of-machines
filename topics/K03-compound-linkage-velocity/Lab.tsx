// K03 lab (preview). The Experiment (three activities), Solved problems and Assessment are built; every other section says so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/learning/Learning';
import { TryQuickReturn } from './TryQuickReturn';
import { ASSESSMENT_NOTE, items, solved } from './content';
import '../../src/shared/kinematics/lab.css';

const TITLE = 'velocity in the shaper drive';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="vel-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryQuickReturn />
      : section === 'solve' ? <SolvePage title={TITLE} problems={solved} />
      : section === 'assessment' ? <AssessmentPage title={TITLE} items={items} note={ASSESSMENT_NOTE} />
      : <section className="panel vel-draft"><h2>Draft: not written yet</h2><p>This section of Compound linkage velocity has not been written. The experiment, the solved problems and the questions are ready.</p><Link className="primary-link" to="/lab/K03/experiment">Open the experiment</Link></section>}
  </div>;
}
