import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, ProblemCard, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE } from './content';
import { cardFigures, figures, questions, workedAndPractice } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryProfile } from './TryProfile';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

// The shared page shows each worked example beside a practice problem. A practice problem with no worked partner is shown under it.
const worked = workedAndPractice.filter((p) => p.kind === 'worked').length, spare = workedAndPractice.filter((p) => p.kind === 'practice').slice(worked);

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryProfile />
      : section === 'solve' ? <>
        <SolvePage topicId={metadata.id} problems={workedAndPractice} figures={cardFigures} />
        {spare.length ? <div className="gear-page" data-testid="c03-spare"><h2>One more to try</h2>{spare.map((p, i) => <ProblemCard key={p.id} p={p} number={worked + i + 1} figures={cardFigures} />)}</div> : null}
      </>
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={cardFigures} />
      : <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />}
  </div>;
}
