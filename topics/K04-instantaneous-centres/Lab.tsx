import { useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ClampFigure } from './ClampFigure';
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
import { TryCentres } from './TryCentres';
import { ASSESSMENT_NOTE, items, solved } from './content';
import '../../src/shared/kinematics/lab.css';

const station = bench(),
  still = 0;
const TITLE = 'instantaneous centres';

/** Puts the clamp pictures inside the Concepts block on the speed ratio. The shared page takes text only for a block, so the pictures are placed into the
 * block it has drawn, which it marks with the block's ID. */
function WithClamp({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<HTMLElement | null>(null);
  const block = page?.querySelector('[data-concept="K04-C7"]');
  return (
    <div ref={setPage}>
      {children}
      {block ? createPortal(<ClampFigure />, block) : null}
    </div>
  );
}

export default function Lab({ section }: { section: SectionId }) {
  return (
    <div className="vel-lesson" data-testid="lesson-content">
      {section === 'experiment' ? (
        <CaseLab cases={solved}>
          <Carry make={bench} id={lesson.id} />
          <TryCentres />
        </CaseLab>
      ) : section === 'solve' ? (
        <SolvePage title={TITLE} problems={solved} />
      ) : section === 'assessment' ? (
        <AssessmentPage title={TITLE} items={items} note={ASSESSMENT_NOTE} />
      ) : (
        <WithClamp key={section}>
        <Reading
          station={station}
          section={section}
          lesson={lesson}
          meta={metadata}
          figure={
            <div className="kin-still">
              <Plate s={station} f={station.frame(still)} names phase={section === 'concepts' ? 2 : 0} />
            </div>
          }
        />
        </WithClamp>
      )}
    </div>
  );
}
