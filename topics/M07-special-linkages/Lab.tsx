// M07 lab (preview). Only the Experiment is built; other sections say so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { TryToggle } from './TryToggle';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="toggle-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryToggle /> : <section className="panel toggle-draft"><h2>Draft: not written yet</h2><p>This section of Special linkages has not been written. The experiment is ready to try.</p><Link className="primary-link" to="/lab/M07/experiment">Open the experiment</Link></section>}
  </div>;
}
