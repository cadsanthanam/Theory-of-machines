// M05 lab (preview pilot). Only the Experiment is built; other sections say so rather than invent content.
import {Link} from 'react-router-dom';
import type {SectionId} from '../../src/shared/catalogue';
import {TryShaper} from './TryShaper';
import './lesson.css';

export default function Lab({section}:{section:SectionId}){
 return <div className="shaper-lesson" data-testid="lesson-content">
  {section==='experiment'?<TryShaper/>:<section className="panel shaper-draft"><h2>Draft: not written yet</h2><p>This section of Quick-return mechanisms has not been written. The shaper experiment is ready to try.</p><Link className="primary-link" to="/lab/M05/experiment">Open the experiment</Link></section>}
 </div>;
}
