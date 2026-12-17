// M08 lab (preview). Only the Experiment is built; other sections say so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { TryPivot } from './TryPivot';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="pivot-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryPivot /> : <section className="panel pivot-draft"><h2>Draft: not written yet</h2><p>This section of Mechanism synthesis has not been written. The experiment is ready to try.</p><Link className="primary-link" to="/lab/M08/experiment">Open the experiment</Link></section>}
  </div>;
}
