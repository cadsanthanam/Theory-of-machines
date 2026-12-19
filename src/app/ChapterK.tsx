import { bench as b1 } from '../../topics/K01-relative-velocity-four-bar/bench';
import { bench as b2 } from '../../topics/K02-slider-crank-velocity/bench';
import { bench as b3 } from '../../topics/K03-compound-linkage-velocity/bench';
import { bench as b4 } from '../../topics/K04-instantaneous-centres/bench';
import { bench as b5 } from '../../topics/K05-four-bar-acceleration/bench';
import { bench as b6 } from '../../topics/K06-slider-crank-acceleration/bench';
import { bench as b7 } from '../../topics/K07-coriolis-acceleration/bench';
import '../shared/plant/bench/bench.css';
const rigs = [b1, b2, b3, b4, b5, b6, b7];
import { lesson as k1 } from '../../topics/K01-relative-velocity-four-bar/lesson';
import { lesson as k2 } from '../../topics/K02-slider-crank-velocity/lesson';
import { lesson as k3 } from '../../topics/K03-compound-linkage-velocity/lesson';
import { lesson as k4 } from '../../topics/K04-instantaneous-centres/lesson';
import { lesson as k5 } from '../../topics/K05-four-bar-acceleration/lesson';
import { lesson as k6 } from '../../topics/K06-slider-crank-acceleration/lesson';
import { lesson as k7 } from '../../topics/K07-coriolis-acceleration/lesson';
const lessons = [k1, k2, k3, k4, k5, k6, k7];
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckArrow, walk } from '../shared/kinematics/Reading';
import { findTopic, hasPlantVisit, plantPath, topicPath } from './course-view';
export default function ChapterK() {
  const [topic, choose] = useState(0);
  const l = lessons[topic]!;
  return (
    <div className="kin-read">
      <p className="eyebrow">Chapter 2 · Kinematics</p>
      <h1>Velocity and acceleration</h1>
      <section className="panel">
        <h2>Chapter map</h2>
        {lessons.map((item) => (
          <div key={item.id}>
            <Link to={topicPath(item.id)}>{findTopic(item.id)?.title}</Link>
            <p>{item.recap}</p>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Strobe bench</h2>
        <p>
          Start with a straight slider, then compare turning links. Each dot records the same interval of time.
        </p>
        <ol>
          {walk.filter(hasPlantVisit).map((id, i) => (
            <li key={id}>
              <Link to={plantPath(id)}>
                {i === 0 ? 'Start here · ' : ''}
                {findTopic(id)?.title}
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="panel">
        <h2>Read the arrows</h2>
        <div className="kin-choices">
          {lessons.map((v, i) => (
            <button type="button" key={v.id} aria-pressed={topic === i} onClick={() => choose(i)}>
              {findTopic(v.id)?.title}
            </button>
          ))}
        </div>
        <CheckArrow key={l.id} lesson={l} station={rigs[topic]!()} />
        <Link to={topicPath(l.id, 'experiment')}>Test the idea in the experiment</Link>
      </section>
    </div>
  );
}
