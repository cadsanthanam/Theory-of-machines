// M03 lab (preview, DRAFT): the Experiment and the five written sections. Words in lesson.ts, numbers in content.ts (from model.ts), pages in Written.tsx.
import type { SectionId } from '../../src/shared/catalogue';
import { TryFourBar } from './TryFourBar';
import { AssessmentPage, ConceptsPage, OverviewPage, RecapPage, SolvePage } from './Written';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="fourbar-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryFourBar />
      : section === 'intro' ? <OverviewPage />
        : section === 'concepts' ? <ConceptsPage />
          : section === 'solve' ? <SolvePage />
            : section === 'assessment' ? <AssessmentPage />
              : <RecapPage />}
  </div>;
}
