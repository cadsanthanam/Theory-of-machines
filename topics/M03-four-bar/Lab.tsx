// M03 lab (preview). Only the Experiment is built; other sections say so rather than invent content.
import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { reviewHref } from '../../src/app/course-view';
import { TryFourBar } from './TryFourBar';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="fourbar-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryFourBar /> : <section className="panel fourbar-draft"><h2>Draft: not written yet</h2><p>This section of Four-bar chain and inversions has not been written. The experiment is ready to try.</p><Link className="primary-link" to="/lab/M03/experiment">Open the experiment</Link> <a data-testid="legacy-review-link" href={reviewHref(section)}>Try the earlier four-bar demonstration</a></section>}
  </div>;
}
