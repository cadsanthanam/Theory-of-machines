// M02 lab (preview). Only the Experiment is built; other sections say so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { TryMobility } from './TryMobility';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="mobility-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryMobility /> : <section className="panel mobility-draft"><h2>Draft: not written yet</h2><p>This section of Mobility and mechanisms has not been written. The experiment is ready to try.</p><Link className="primary-link" to="/lab/M02/experiment">Open the experiment</Link></section>}
  </div>;
}
