// M04 lab (preview draft). The Experiment is "Turn the crank"; the other five sections are authored for the in-line slider-crank only.
// Solved problems and Assessment use the shared learning pages with this topic's problems (content.ts); Overview, Concepts and Recap are topic-local (Sections.tsx).
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/learning/Learning';
import { ASSESSMENT_NOTE, items, solved } from './content';
import { TOPIC_TITLE } from './lesson';
import { Concepts, Overview, Recap } from './Sections';
import { TrySliderCrank } from './TrySliderCrank';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="slider-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TrySliderCrank />
      : section === 'solve' ? <SolvePage title={TOPIC_TITLE} problems={solved} />
      : section === 'assessment' ? <AssessmentPage title={TOPIC_TITLE} items={items} note={ASSESSMENT_NOTE} />
      : section === 'intro' ? <Overview />
      : section === 'concepts' ? <Concepts />
      : <Recap />}
  </div>;
}
