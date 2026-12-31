import type { SectionId } from '../../src/shared/catalogue';
import { AssessmentPage, SolvePage } from '../../src/shared/gears/Problems';
import { Reading } from '../../src/shared/gears/Reading';
import { ASSESSMENT_NOTE, itemCards, solvedCards } from './content';
import { figures, figuresWhile, pageOf } from './Figures';
import { conceptsSoFar, GLOSSARY, GOALS, lesson, lessonWith } from './lesson';
import { HeldCards, Progress, useSearches } from './Searching';
import { metadata } from './topic';
import { TryDesign } from './TryDesign';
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

// The three pages that print least-size searches draw first and fill the searched values in afterwards (Searching.tsx).
function Concepts() {
  const list = conceptsSoFar(), next = useSearches(list.flatMap((c) => c.searching));
  const searching = list.filter((c) => c.searching.length).flatMap((c) => (c.concept.figure ? [c.concept.figure as keyof typeof figures] : []));
  return <div data-searching={next}>
    <Progress waiting={next !== undefined} />
    <Reading section="concepts" lesson={lessonWith(list.map((c) => c.concept))} meta={plainGoals} figures={figuresWhile(searching)} />
  </div>;
}
const Solved = () => <HeldCards draw={solvedCards} page={(cards) => { const { problems, figures: extras } = pageOf(cards); return <SolvePage topicId={metadata.id} problems={problems} figures={extras} />; }} />;
const Assessment = () => <HeldCards draw={itemCards} page={(cards) => { const { problems, figures: extras } = pageOf(cards); return <AssessmentPage items={problems} note={ASSESSMENT_NOTE} figures={extras} />; }} />;

export default function Lab({ section }: { section: SectionId }) {
  return <div className="gear-lesson" data-testid="lesson-content">
    {section === 'experiment' ? <TryDesign />
      : section === 'solve' ? <Solved />
      : section === 'assessment' ? <Assessment />
      : section === 'concepts' ? <Concepts />
      : <><Reading key={section} section={section} lesson={lesson} meta={plainGoals} figures={figures} />{section === 'summary' ? <Words /> : null}</>}
  </div>;
}
