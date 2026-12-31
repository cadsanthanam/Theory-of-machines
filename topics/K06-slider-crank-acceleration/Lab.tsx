import { Carry } from '../../src/shared/plant/bench/Carry';
import { CaseLab } from '../../src/shared/learning/Board';
import { Plate } from '../../src/shared/plant/bench/Plate';
import { acc } from '../../src/shared/plant/bench/spec';
import { bench } from './bench';
import '../../src/shared/plant/bench/bench.css';
import { metadata } from './topic';
import { Reading } from '../../src/shared/kinematics/Reading';
import { lesson } from './lesson';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/learning/Learning';
import { TryAccel } from './TryAccel';
import { ASSESSMENT_NOTE, items, solved } from './content';
import '../../src/shared/kinematics/lab.css';

const station = bench(),
  still = 0,
  // The plate would print its arrow scale on top of the name "Crank". The Concepts picture leaves the scale out and gives the size in words.
  ARROW = `The arrow at B is the slider’s acceleration at the extended stop: ${acc(station.frame(still).arrows![0]!.value[0])}, toward the crank shaft.`;
const TITLE = 'acceleration on the slider-crank';

export default function Lab({ section }: { section: SectionId }) {
  return (
    <div className="vel-lesson" data-testid="lesson-content">
      {section === 'experiment' ? (
        <CaseLab cases={solved}>
          <Carry make={bench} id={lesson.id} />
          <TryAccel />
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
            <>
              <div className="kin-still">
                <Plate s={station} f={station.frame(still)} names quiz={section === 'concepts'} phase={section === 'concepts' ? 2 : 0} />
              </div>
              {section === 'concepts' ? <p data-testid="k06-arrow-size">{ARROW}</p> : null}
            </>
          }
        />
      )}
    </div>
  );
}
