import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { items, practice, worked } from './content';
import { figures } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryEngine } from './TryEngine';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

const solved = [...worked, ...practice];
const NOTE = 'After a wrong answer you can open hints one at a time, and after the last hint the full solution. Then try again.';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson d01-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryEngine />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={solved} figures={figures} />
      : section === 'assessment' ? <AssessmentPage items={items} note={NOTE} figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
