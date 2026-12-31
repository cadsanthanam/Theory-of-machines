// The six learner sections of F04. The written sections use the shared lesson and problem pages with F04's own text and figures.
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';
import type { SectionId } from '../../src/shared/catalogue';
import { Reading } from '../../src/shared/gears/Reading';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { ASSESSMENT_NOTE } from './content';
import { assessmentCards, figures, solveCards } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryClutch } from './TryClutch';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryClutch />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={solveCards} figures={figures} />
      : section === 'assessment' ? <AssessmentPage items={assessmentCards} note={ASSESSMENT_NOTE} figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
