// M05 lab (preview draft). Experiment: TryShaper. Overview, Concepts and Recap: Reading (lesson.ts). Solved problems and Assessment:
// the shared written-section pages with this topic's problems (content.ts). Crank and slotted lever only; not reviewed by faculty.
import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import type {SectionId} from '../../src/shared/catalogue';
import {AssessmentPage,SolvePage} from '../../src/shared/learning/Learning';
import {TryShaper} from './TryShaper';
import {Reading} from './Reading';
import {answerRule,items,solved} from './content';
import './lesson.css';

const TITLE='the shaper drive';
export default function Lab({section}:{section:SectionId}){
 return <div className="shaper-lesson" data-testid="lesson-content">
  {section==='experiment'?<TryShaper/>
  :section==='solve'?<><SolvePage title={TITLE} problems={solved}/>
    <p className="shaper-rule" data-testid="shaper-rule">{answerRule}</p>
    <div className="shaper-actions shaper-after"><Link className="primary-link" to="/lab/M05/assessment">Next: Assessment<ArrowRight size={16} aria-hidden="true"/></Link><Link to="/lab/M05/experiment">Open the experiment</Link></div></>
  :section==='assessment'?<><AssessmentPage title={TITLE} items={items} note={answerRule}/>
    <div className="shaper-actions shaper-after"><Link className="primary-link" to="/lab/M05/summary">Next: Recap<ArrowRight size={16} aria-hidden="true"/></Link><Link to="/lab/M05/concepts">Read the concepts again</Link></div></>
  :<Reading section={section}/>}
 </div>;
}
