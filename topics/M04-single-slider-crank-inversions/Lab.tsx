// M04 lab (preview). Only the Experiment is built; other sections say so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { TrySliderCrank } from './TrySliderCrank';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="slider-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TrySliderCrank /> : <section className="panel slider-draft"><h2>Draft: not written yet</h2><p>This section of Single-slider crank inversions has not been written. The experiment is ready to try.</p><Link className="primary-link" to="/lab/M04/experiment">Open the experiment</Link></section>}
  </div>;
}
