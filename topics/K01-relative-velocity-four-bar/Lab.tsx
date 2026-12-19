// K01 lab (preview). Experiment activities 1 to 3 are built; every other section says so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { TryVelocity } from './TryVelocity';
import '../../src/shared/kinematics/lab.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="vel-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryVelocity /> : <section className="panel vel-draft"><h2>Draft: not written yet</h2><p>This section of Relative velocity: four-bar has not been written. The three experiment activities are ready to try.</p><Link className="primary-link" to="/lab/K01/experiment">Open the experiment</Link></section>}
  </div>;
}
