import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE } from './content';
import { cardFigures, figures, questions, workedAndPractice } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryMotion } from './TryMotion';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryMotion />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={workedAndPractice} figures={cardFigures} />
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={cardFigures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
