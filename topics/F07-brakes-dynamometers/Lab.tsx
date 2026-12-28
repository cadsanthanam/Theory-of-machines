import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, ProblemCard, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE, SOLVE_NOTE } from './content';
import { PREDICTIONS, cardFigures, lessonFigures, questions, solveProblems } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryBrake } from './TryBrake';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

// The shared page shows each worked example beside a practice problem. A practice problem with no worked partner is shown under it.
const workedCount = solveProblems.filter((p) => p.kind === 'worked').length, spare = solveProblems.filter((p) => p.kind === 'practice').slice(workedCount);

// Each idea has its own "Predict first" line above its drawing. Two ideas share a drawing, so each gets a figure of its own name.
const page = { ...lesson, concepts: lesson.concepts.map((c) => (c.figure ? { ...c, figure: 'idea-' + c.id } : c)) };
const figures = {
  ...lessonFigures,
  ...Object.fromEntries(lesson.concepts.filter((c) => c.figure).map((c) => ['idea-' + c.id, <div key={c.id}>
    <p className="f07-predict"><strong>Predict first.</strong> {PREDICTIONS[c.id]}</p>{lessonFigures[c.figure!]}</div>])),
};

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryBrake />
      : section === 'solve' ? <>
        <SolvePage topicId={metadata.id} problems={solveProblems} figures={cardFigures} />
        <div className="gear-page" data-testid="f07-spare">
          {spare.length ? <><h2>One more to try</h2>{spare.map((p, i) => <ProblemCard key={p.id} p={p} number={workedCount + i + 1} figures={cardFigures} />)}</> : null}
          {SOLVE_NOTE.map((s) => <p key={s} className="gear-note">{s}</p>)}
        </div>
      </>
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={cardFigures} />
      : <Reading key={section} section={section} lesson={page} meta={metadata} figures={figures} />}
  </div>;
}
