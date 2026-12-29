// D12 lesson: one view for each section. The model is in model.ts; view.ts words it and lays it out.
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { Reading } from '../../src/shared/gears/Reading';
import type { SectionId } from '../../src/shared/catalogue';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import { ASSESSMENT_NOTE, items, solved } from './content';
import { figures } from './Figures';
import { lesson } from './lesson';
import { metadata } from './topic';
import { TryGyro } from './TryGyro';
import { DIRECTION_COLUMNS, directionRows } from './view';
import './lab.css';

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryGyro />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={solved} figures={figures} />
        : section === 'assessment' ? <AssessmentPage items={items} note={ASSESSMENT_NOTE} figures={figures} />
          : <>
            {section === 'summary' ? <div className="gear-read" data-testid="d12-directions"><section className="panel">
              <h2>Which way the bow goes</h2>
              <PlotTable caption="A ship whose turbine spins clockwise seen from the stern" columns={DIRECTION_COLUMNS} rows={directionRows()} />
              <p>Reverse the spin or the manoeuvre and the effect reverses.</p>
            </section></div> : null}
            <Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />
          </>}
  </div>;
}
