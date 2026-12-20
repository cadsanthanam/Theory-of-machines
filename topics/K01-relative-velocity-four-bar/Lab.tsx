import { CaseRig } from "./CaseRig";
import { Carry } from '../../src/shared/plant/bench/Carry';
import { CaseLab } from '../../src/shared/learning/Board';
import { Plate } from '../../src/shared/plant/bench/Plate';
import { bench } from './bench';
import '../../src/shared/plant/bench/bench.css';
import { metadata } from './topic';
import { Reading } from '../../src/shared/kinematics/Reading';
import { lesson } from './lesson';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/learning/Learning';
import { TryVelocity } from './TryVelocity';
import { ASSESSMENT_NOTE, items, solved } from './content';
import '../../src/shared/kinematics/lab.css';

const station = bench(),
  still = 0.08;
const TITLE = 'relative velocity on the four-bar';

export default function Lab({ section }: { section: SectionId }) {
  return (
    <div className="vel-lesson" data-testid="lesson-content">
      {section === 'experiment' ? (
        <CaseLab cases={solved} motion={id => <CaseRig key={id} id={id} />}>
          <Carry make={bench} id={lesson.id} />
          <TryVelocity />
        </CaseLab>
      ) : section === 'solve' ? (
        <SolvePage title={TITLE} problems={solved} />
      ) : section === 'assessment' ? (
        <AssessmentPage title={TITLE} items={items} note={ASSESSMENT_NOTE} />
      ) : (
        <Reading
          station={station}
          key={section}
          section={section}
          lesson={lesson}
          meta={metadata}
          figure={
            <div className="kin-still">
              <Plate s={station} f={station.frame(still)} names phase={section === 'concepts' ? 2 : 0} />
            </div>
          }
        />
      )}
    </div>
  );
}
