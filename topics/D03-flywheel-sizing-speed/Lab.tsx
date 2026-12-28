import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { items, practice, worked } from './content';
import { figures, slotOf } from './Figures';
import { lesson } from './lesson';
import { HatchDefs } from './Plots';
import { metadata } from './topic';
import { TryFlywheel } from './TryFlywheel';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

// The shared problem cards show all hints at once and only for practice; here the hints open one at a time from the card's figure slot.
const solved = [...worked, ...practice.map((p) => ({ ...p, hint: '', figure: slotOf(p.id) }))];
const questions = items.map((p) => ({ ...p, figure: slotOf(p.id) }));
const NOTE = 'After a wrong answer you can open hints one at a time, and after the last hint the full solution. Then try again.';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson d03-lesson" data-testid="lesson-content">
    <HatchDefs />
    {section === 'experiment' ? <TryFlywheel />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={solved} figures={figures} />
      : section === 'assessment' ? <AssessmentPage items={questions} note={NOTE} figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
