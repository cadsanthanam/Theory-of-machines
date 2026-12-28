import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE, SOLVE_NOTE } from './content';
import { cardFigures, lessonFigures, questions, solveProblems } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryChain } from './TryChain';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryChain />
      : section === 'solve' ? <>
        <div className="gear-page f08-solve-notes" data-testid="f08-solve-notes">{SOLVE_NOTE.map((s) => <p key={s} className="gear-note">{s}</p>)}</div>
        <SolvePage topicId={metadata.id} problems={solveProblems} figures={cardFigures} />
      </>
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={cardFigures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={lessonFigures} />}
  </div>;
}
