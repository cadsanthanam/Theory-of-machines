// M06 lab (preview, draft). All six sections are authored: the Experiment (TryDoubleSlider), the reading sections and the
// solved problems (Reading.tsx, lesson.ts, content.ts), and the Assessment on the shared page. Nothing is faculty-approved.
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage } from '../../src/shared/learning/Learning';
import { Concepts, Overview, Recap, Solve } from './Reading';
import { TryDoubleSlider } from './TryDoubleSlider';
import { ASSESSMENT_NOTE, SOLVE_TITLE, items } from './content';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="double-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryDoubleSlider />
      : section === 'intro' ? <Overview />
      : section === 'concepts' ? <Concepts />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <AssessmentPage title={SOLVE_TITLE} items={items} note={ASSESSMENT_NOTE} />
      : <Recap />}
  </div>;
}
