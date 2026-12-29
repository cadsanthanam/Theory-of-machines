// The chain or machine of a worked example on the stage (?case=, SSOT 3.4), apart from the three activities, so that watching it answers no
// guess of theirs and marks nothing as explored. It solves nothing: every number comes through view.ts from model.ts.
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { RIG_H, RIG_W, Rig } from './Rig';
import { fig2, placeText, sig3 } from './view';
import type { LabCase } from './view';

/** How many times slower than real speed. */
const RATES = [4, 2, 1] as const;
type Rate = (typeof RATES)[number];
const rateText = (r: Rate) => (r === 1 ? 'Real speed' : `Slowed ${r} times`);

export function CaseRun({ lab }: { lab: LabCase }) {
  const [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]), [seen, setSeen] = useState(false);
  const clock = useRef({ from: 0, screen: 0 });
  const stage = useStageScale(RIG_W);
  const here = lab.at(time);
  const reach = (to: number) => { setTime(to); if (to >= lab.readyS - 1e-9) setSeen(true); };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const to = Math.min(lab.endS, clock.current.from + clock.current.screen / rate);
    reach(to);
    if (to >= lab.endS) setPlaying(false);
  });
  const atEnd = time >= lab.endS;
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (atEnd) return;
    clock.current = { from: time, screen: 0 };
    setPlaying(true);
  };
  const hold = () => { setPlaying(false); setTime(0); setSeen(false); };
  const described = `${lab.names[0]} ${placeText(here.x1Mm)} and ${lab.names[1]} ${placeText(here.x2Mm)}, at ${fig2(time)} s.`;
  const upTo = (pick: 'x1Mm' | 'x2Mm') => (time > 0 ? [...lab.samples.filter((q) => q.timeS < time), here].map((q) => [q.timeS, q[pick]] as const) : []);
  return <section className="try-velocity" data-testid="v05-case-run" aria-label="The system of a worked example" data-time={time.toFixed(4)}>
    <p className="vel-instruction">{lab.instruction}</p>
    <p className="vel-note" data-testid="v05-case">On the stage: the {lab.thing} of {lab.of}. <Link className="gear-link" to="/lab/V05/experiment" data-testid="v05-case-back">Back to the rig of the lesson</Link></p>
    <div className="v05-stage">
      <div className="v05-rigside">
        <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={described} data-testid="v05-case-rig" data-x1={here.x1Mm.toFixed(3)} data-x2={here.x2Mm.toFixed(3)}>
          <Rig {...lab.drawing} x1Mm={here.x1Mm} x2Mm={here.x2Mm} force={here.force} u={stage.u} />
        </svg>
      </div>
      <div>
        <LinePlot testId="v05-case-trace" height={260} x={{ name: 'Time', unit: 's', min: 0, max: lab.endS }} y={{ name: 'Displacement', unit: 'mm', min: -lab.limitMm, max: lab.limitMm }}
          series={[{ name: lab.names[0], points: upTo('x1Mm') }, { name: lab.names[1], points: upTo('x2Mm') }]}
          {...(time > 0 ? { cursor: { x: time, ys: [here.x1Mm, here.x2Mm] } } : {})} summary={'Displacements against time. ' + described} />
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="v05-case-says">{seen ? lab.says : ''}</p>
    <div className="vel-controls">
      <Button tone="primary" aria-disabled={atEnd || undefined} onClick={play} data-testid="v05-case-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={hold} data-testid="v05-case-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge">{rateText(rate)}</span>
      <Link className="gear-link vel-next" to="/lab/V05/solve">Back to the solved problems</Link>
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <label className="gear-select">Playback speed<select value={rate} data-testid="v05-case-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: time, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      <label className="gear-select">Time along the axis, s<input type="range" min={0} max={lab.endS} step={lab.endS / 400} value={time} aria-valuetext={`${sig3(time)} s`} onChange={(e) => { setPlaying(false); reach(Number(e.target.value)); }} data-testid="v05-case-time" /></label>
      <dl className="vel-numbers" aria-label="The case on the stage">{lab.figures.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    </div></details>
  </section>;
}
