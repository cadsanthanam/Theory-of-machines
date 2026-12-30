import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE } from './content';
import { figures, questionPage, solvedPage } from './Figures';
import { GLOSSARY, GOALS, lesson } from './lesson';
import { metadata } from './topic';
import { TrySwing } from './TrySwing';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

// What the Overview lists: the goals in plain words, under the manifest's objective identifiers.
const plainGoals = { ...metadata, objectives: metadata.objectives.map((o, i) => ({ ...o, title: GOALS[i]! })) };

function Words() {
  return <div className="gear-read"><section className="panel"><h2>Words used here</h2><div className="gear-scroll" role="region" aria-label="Table of words" tabIndex={0}><table className="gear-table">
    <thead><tr><th scope="col">Plain words</th><th scope="col">Term</th></tr></thead>
    <tbody>{GLOSSARY.map(([plainWord, term]) => <tr key={term}><th scope="row">{plainWord}</th><td>{term}</td></tr>)}</tbody></table></div></section></div>;
}

function Solve() {
  const { problems, figures: cardFigures } = solvedPage();
  return <SolvePage topicId={metadata.id} problems={problems} figures={cardFigures} />;
}
function Assessment() {
  const { problems, figures: cardFigures } = questionPage();
  return <AssessmentPage items={problems} note={ASSESSMENT_NOTE} figures={cardFigures} />;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TrySwing />
      : section === 'solve' ? <Solve />
      : section === 'assessment' ? <Assessment />
      : <><Reading key={section} section={section} lesson={lesson} meta={plainGoals} figures={figures} />{section === 'summary' ? <Words /> : null}</>}
  </div>;
}
