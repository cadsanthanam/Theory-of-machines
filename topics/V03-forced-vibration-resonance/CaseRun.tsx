// The block of a worked example on the rig (?case=, SSOT 3.4): its own force, its own time axis and scales, apart from the three activities,
// so that watching it answers no guess of the rig and marks nothing as explored. It solves nothing: every number comes through view.ts.
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { RIG_H, RIG_W, Rig } from './Rig';
import { RATES, at, caseRun, caseSentence, instantText, lineOf, rateText, sig, steadyAt } from './view';
import type { LabCase, Rate } from './view';

export function CaseRun({ lab }: { lab: LabCase }) {
  const [part, setPart] = useState(0), [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]), [seen, setSeen] = useState(false);
  const clock = useRef({ from: 0, screen: 0 });
  const stage = useStageScale(RIG_W);
  const c = lab.parts[part]![1], run = useMemo(() => caseRun(c, lab.kind), [c, lab.kind]);
  const here = lab.kind === 'steady' ? steadyAt(c, time) : at(c, time);
  const moveTo = (t: number) => { setTime(t); if (t >= run.readyS - 1e-9) setSeen(true); };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const t = Math.min(run.endS, clock.current.from + clock.current.screen / rate);
    moveTo(t);
    if (t >= run.endS) setPlaying(false);
  });
  const hold = () => { setPlaying(false); setTime(0); setSeen(false); };
  const atEnd = time >= run.endS;
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (atEnd) return;
    clock.current = { from: time, screen: 0 };
    setPlaying(true);
  };
  const shown = time > 0 ? [...run.samples.filter((q) => q.timeS < time), here] : [];
  const x = { name: 'Time', unit: 's', min: 0, max: run.endS, step: run.stepS };
  const xMm = 1000 * here.displacement, text = instantText(c, here);
  return <section className="try-velocity" data-testid="v03-case-run" aria-label="The block of a worked example" data-time={time.toFixed(4)}>
    <p className="vel-instruction">{lab.kind === 'steady' ? 'Press Play to watch the steady swing.' : 'Press Play: the force is switched on with the block at rest.'}</p>
    <p className="vel-note" data-testid="v03-case">On the rig: the block of {lab.of}. <Link className="gear-link" to="/lab/V03/experiment" data-testid="v03-case-back">Back to the rig of the lesson</Link></p>
    <div className="v03-stage">
      <div>
        <LinePlot testId="v03-case-trace" height={230} x={x} y={{ name: 'Displacement', unit: 'mm', min: -run.limitMm, max: run.limitMm }} series={[{ name: 'Displacement', points: lineOf(shown) }]}
          {...(time > 0 ? { cursor: { x: time, ys: [xMm] } } : {})} summary={'Displacement against time. ' + text} />
        <LinePlot testId="v03-case-force" height={150} x={x} y={{ name: 'Force', unit: 'N', min: -run.limitN, max: run.limitN, step: run.stepN }} series={[{ name: 'Force', points: lineOf(shown, 'force') }]}
          {...(time > 0 ? { cursor: { x: time, ys: [here.force] } } : {})} summary={'Force against time. ' + text} />
      </div>
      <div className="v03-rigside">
        <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={text} data-testid="v03-case-rig" data-x={xMm.toFixed(3)}>
          <Rig xMm={xMm} mass={`${c.massKg} kg`} spring={`${c.stiffnessNPerM} N/m`} u={stage.u} damper={c.dampingNsPerM > 0} forceN={here.force} forceLabel="F" scale />
        </svg>
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="v03-case-says">{seen ? caseSentence(c, lab.kind) : ''}</p>
    <div className="vel-controls">
      <Button tone="primary" aria-disabled={atEnd || undefined} onClick={play} data-testid="v03-case-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={hold} data-testid="v03-case-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge">{rateText(rate)}</span>
      <Link className="gear-link vel-next" to="/lab/V03/solve">Back to the solved problems</Link>
    </div>
    <div className="gear-controls">
      {lab.parts.length > 1 ? <fieldset className="gear-options"><legend>Part of the problem</legend>{lab.parts.map(([name], i) =>
        <label key={name} className={part === i ? 'gear-option picked' : 'gear-option'}><input type="radio" name="v03-part" checked={part === i} onChange={() => { setPart(i); hold(); }} /><span className="gear-dot" aria-hidden="true" />{name}</label>)}</fieldset> : null}
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <label className="gear-select">Playback speed<select value={rate} data-testid="v03-case-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: time, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      <label className="gear-select">Time along the axis, s<input type="range" min={0} max={run.endS} step={run.endS / 500} value={time} aria-valuetext={`${sig(time)} s`} onChange={(e) => { setPlaying(false); moveTo(Number(e.target.value)); }} data-testid="v03-case-time" /></label>
      <dl className="vel-numbers" aria-label="The case on the rig">
        <div><dt>Mass m</dt><dd>{c.massKg} kg</dd></div>
        <div><dt>Spring stiffness k</dt><dd>{c.stiffnessNPerM} N/m</dd></div>
        <div><dt>Damping coefficient c</dt><dd>{c.dampingNsPerM} N·s/m</dd></div>
        <div><dt>Force F₀</dt><dd>{c.forceAmplitudeN} N</dd></div>
        <div><dt>Forcing speed ω</dt><dd>{sig(c.forcingRadPerS)} rad/s</dd></div>
      </dl>
    </div></details>
  </section>;
}
