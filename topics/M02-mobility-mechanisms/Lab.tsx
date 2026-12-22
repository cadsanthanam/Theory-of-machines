// M02 lab (preview, draft). Six sections: the Experiment is TryMobility; the other five are authored in lesson.ts and content.ts
// and drawn by Sections.tsx and Problems.tsx. All of it is draft wording that has had no faculty review.
// The five written sections sit inside .mob-written: every style rule added for them is scoped to that wrapper (lesson.css).
import type { SectionId } from '../../src/shared/catalogue';
import { TryMobility } from './TryMobility';
import { Concepts, Overview, Recap } from './Sections';
import { AssessmentSection, SolveSection } from './Problems';
import './lesson.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="mobility-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryMobility />
      : <div className="mob-written">
        {section === 'intro' ? <Overview /> : section === 'concepts' ? <Concepts /> : section === 'solve' ? <SolveSection /> : section === 'assessment' ? <AssessmentSection /> : <Recap />}
        <p className="muted mob-draft-note">Draft lesson. The wording and the examples are waiting for faculty review.</p>
      </div>}
  </div>;
}
