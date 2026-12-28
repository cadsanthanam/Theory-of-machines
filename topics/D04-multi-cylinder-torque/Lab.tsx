import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { items, solved } from './content';
import { figures } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryShaft } from './TryShaft';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryShaft />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={solved} figures={figures} />
      : section === 'assessment' ? <AssessmentPage items={items} note="Draft questions, faculty review pending." figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
