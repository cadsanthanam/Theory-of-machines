// M07 lab (preview, draft). All six sections are authored: the Experiment (TryToggle), the reading sections and the solved
// problems (Reading.tsx, lesson.ts, content.ts), and the Assessment (Problems.tsx). Nothing is faculty-approved.
import type { SectionId } from '../../src/shared/catalogue';
import { Assessment } from './Problems';
import { Concepts, Overview, Recap, Solve } from './Reading';
import { TryToggle } from './TryToggle';
import { ASSESSMENT_NOTE, SOLVE_TITLE, items } from './content';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="toggle-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryToggle />
      : section === 'intro' ? <Overview />
      : section === 'concepts' ? <Concepts />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <Assessment title={SOLVE_TITLE} items={items} note={ASSESSMENT_NOTE} />
      : <Recap />}
  </div>;
}
