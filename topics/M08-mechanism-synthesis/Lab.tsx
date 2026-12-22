// M08 lab (preview, draft). All six sections are authored: the Experiment (TryPivot), the reading sections (Reading.tsx, lesson.ts),
// and Solved problems and Assessment (Problems.tsx, content.ts). Nothing is faculty-approved.
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentSection, SolveSection } from './Problems';
import { Concepts, Overview, Recap } from './Reading';
import { TryPivot } from './TryPivot';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="pivot-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryPivot />
      : section === 'intro' ? <Overview />
      : section === 'concepts' ? <Concepts />
      : section === 'solve' ? <SolveSection />
      : section === 'assessment' ? <AssessmentSection />
      : <Recap />}
  </div>;
}
