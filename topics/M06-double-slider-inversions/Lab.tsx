// M06 lab (preview). Only the Experiment is built; other sections say so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { TryDoubleSlider } from './TryDoubleSlider';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="double-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryDoubleSlider /> : <section className="panel double-draft"><h2>Draft: not written yet</h2><p>This section of Double-slider inversions has not been written. The experiment is ready to try.</p><Link className="primary-link" to="/lab/M06/experiment">Open the experiment</Link></section>}
  </div>;
}
