import { Link } from 'react-router-dom';
import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE } from './content';
import { cardFigures, figures, questions, workedAndPractice } from './Figures';
import { glossary, lesson, neighbours } from './lesson';
import { metadata } from './topic';
import { TryTension } from './TryTension';
import '../../src/shared/kinematics/lab.css';
import '../../src/shared/gears/gears.css';
import './lab.css';

/** The words of the topic and where it goes next, under the Recap. The shared reading page has no place for them. */
function Words() {
  return <div className="gear-read f06-words">
    <section className="panel"><h2>Words used here</h2><div className="gear-scroll" role="region" aria-label="Table of words" tabIndex={0}><table className="gear-table">
      <thead><tr><th scope="col">In plain words</th><th scope="col">Engineering word</th><th scope="col">Unit</th></tr></thead>
      <tbody>{glossary.map(([plain, word, unit]) => <tr key={word}><th scope="row">{plain}</th><td>{word}</td><td>{unit}</td></tr>)}</tbody></table></div></section>
    <section className="panel"><h2>Where this goes next</h2>
      {[neighbours.next, neighbours.later].map((n) => <p key={n.title}><strong>{n.title}.</strong> {n.note}</p>)}
      {neighbours.back.map((b) => <p key={b.to}><Link className="gear-link" to={b.to}>{b.title}</Link> {b.note}</p>)}
    </section>
  </div>;
}

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryTension />
      : section === 'solve' ? <SolvePage topicId={metadata.id} problems={workedAndPractice} figures={cardFigures} />
      : section === 'assessment' ? <AssessmentPage items={questions} note={ASSESSMENT_NOTE} figures={cardFigures} />
      : <><Reading key={section} section={section} lesson={lesson} meta={metadata} figures={figures} />{section === 'summary' ? <Words /> : null}</>}
  </div>;
}
