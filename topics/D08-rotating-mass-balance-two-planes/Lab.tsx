import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { Concepts } from './Concepts';
import { ASSESSMENT_NOTE, SOLVE_NOTE } from './content';
import { assessmentItems, figures, solveProblems } from './Figures';
import { useDrawings } from './Kit';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryBalance } from './TryBalance';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

export default function Lab({ section }: { section: SectionId }) {
  // A drawn answer is marked against the drawing, so the two pages with a drawing kit are told when it changes.
  const drawings = useDrawings();
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryBalance />
      : section === 'solve' ? <>
        <div className="gear-page" data-testid="d08-solve-note">{SOLVE_NOTE.map((s) => <p key={s} className="gear-note">{s}</p>)}</div>
        <SolvePage topicId={metadata.id} problems={solveProblems(drawings)} figures={figures} />
      </>
      : section === 'assessment' ? <AssessmentPage items={assessmentItems(drawings)} note={ASSESSMENT_NOTE} figures={figures} />
      : section === 'concepts' ? <Concepts figures={figures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
