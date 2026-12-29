// The machine or instrument of a worked example on the stage (?case=, SSOT 3.4), apart from the three activities, so that watching it answers
// no guess of theirs and marks nothing as explored. It solves nothing: every number comes through view.ts from model.ts.
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { RIG_H, RIG_W, Rig } from './Rig';
import { RATES, at, caseSentence, cycle, fig, machineText, periodOf, rateText, sig, solved, toRpm, traceOf } from './view';
import type { LabCase, Rate } from './view';

/** The limit of a force trace and the step of its ticks: the smallest that holds the case. */
const forceAxis = (largest: number) => ([[125, 50], [250, 100], [600, 200], [1250, 500]] as const).find(([limit]) => largest <= 0.9 * limit) ?? ([2500, 1000] as const);

export function CaseRun({ lab }: { lab: LabCase }) {
  const [picks, setPicks] = useState<readonly number[]>(() => lab.groups.map(() => 0)), [time, setTime] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]), [watched, setWatched] = useState(false);
  const clock = useRef({ from: 0, screen: 0 });
  const stage = useStageScale(RIG_W);
  const p = useMemo(() => lab.at(picks), [lab, picks]), samples = useMemo(() => cycle(p), [p]), out = solved(p);
  const period = periodOf(p), t = time ?? period / 4, now = at(p, t % period);
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    setTime((clock.current.from + clock.current.screen / rate) % period);
  });
  const hold = () => { setPlaying(false); setTime(null); setWatched(false); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    clock.current = { from: t, screen: 0 };
    setWatched(true); setPlaying(true);
  };
  const scrub = (value: number) => { setPlaying(false); setWatched(true); setTime(value); };
  const moving = p.variant === 'base', mm = 1000 * now.displacement!;
  const largest = moving ? 0 : Math.max(...samples.map((q) => Math.max(Math.abs(q.force!), Math.abs(q.floorForce!))));
  const [limit, step] = forceAxis(largest), x = { name: 'Time', unit: 's', min: 0, max: period };
  const described = moving ? `The instrument at ${sig(p.speedRadPerS)} rad/s: ${sig(Math.abs(mm))} mm ${mm >= 0 ? 'above' : 'below'} its rest position.` : machineText(p, t % period);
  const seen = watched ? caseSentence(p) : '';
  return <section className="try-velocity" data-testid="v04-case-run" aria-label="The machine of a worked example" data-time={t.toFixed(4)}>
    <p className="vel-instruction">Press Play to watch it in steady running.</p>
    <p className="vel-note" data-testid="v04-case">On the stage: the {moving ? 'instrument' : 'machine'} of {lab.of}. <Link className="gear-link" to="/lab/V04/experiment" data-testid="v04-case-back">Back to the machine of the lesson</Link></p>
    {lab.note ? <p className="vel-note" data-testid="v04-case-note">{lab.note}</p> : null}
    <div className="v04-stage v04-two">
      <div>
        <LinePlot testId="v04-case-trace" height={240} x={x}
          y={moving ? { name: 'Displacement', unit: 'mm', min: -4, max: 4, step: 2 } : { name: 'Force', unit: 'N', min: -limit, max: limit, step }}
          series={moving ? [{ name: 'Instrument x', points: traceOf(samples, 'displacement') }, { name: 'Bench y', points: traceOf(samples, 'baseDisplacement') }, { name: 'Stretch z', points: traceOf(samples, 'stretch') }]
            : [{ name: 'Force on the floor', points: traceOf(samples, 'floorForce') }, { name: 'Shaking force', points: traceOf(samples, 'force') }]}
          {...(watched ? { cursor: { x: t, ys: moving ? [mm, 1000 * now.baseDisplacement!, 1000 * now.stretch!] : [now.floorForce!, now.force!] } } : {})}
          summary={'One cycle of the steady running. ' + described} />
      </div>
      <div className="v04-rigside">
        <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={described} data-testid="v04-case-rig" data-x={mm.toFixed(3)}>
          <Rig u={stage.u} mass={`${p.massKg} kg`} spring={p.stiffnessNPerM >= 10_000 ? `${sig(p.stiffnessNPerM / 1000)} kN/m` : `${p.stiffnessNPerM} N/m`} yMm={mm}
            benchMm={moving ? 1000 * now.baseDisplacement! : undefined} sinkMm={lab.showSink ? 1000 * out.staticDeflectionM : 0}
            forceN={moving ? undefined : now.force} floorN={moving ? undefined : now.floorForce} scaleN={limit} markN={step} />
        </svg>
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="v04-case-says">{seen}</p>
    <div className="vel-controls">
      <Button tone="primary" onClick={play} data-testid="v04-case-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={hold} data-testid="v04-case-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge">{rateText(rate)}</span>
      <Link className="gear-link vel-next" to="/lab/V04/solve">Back to the solved problems</Link>
    </div>
    <div className="gear-controls">{lab.groups.map((group, g) => <fieldset key={group.legend} className="gear-options"><legend>{group.legend}</legend>{group.options.map((name, i) =>
      <label key={name} className={picks[g] === i ? 'gear-option picked' : 'gear-option'}><input type="radio" name={`v04-case-${g}`} checked={picks[g] === i} onChange={() => { setPicks(picks.map((v, k) => (k === g ? i : v))); hold(); }} /><span className="gear-dot" aria-hidden="true" />{name}</label>)}</fieldset>)}</div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <label className="gear-select">Playback speed<select value={rate} data-testid="v04-case-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: t, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      <label className="gear-select">Time within the cycle, s<input type="range" min={0} max={period} step={period / 200} value={t} aria-valuetext={`${fig(t, 4)} s`} onChange={(e) => scrub(Number(e.target.value))} data-testid="v04-case-time" /></label>
      <dl className="vel-numbers" aria-label="The case on the stage">
        <div><dt>Mass m</dt><dd>{p.massKg} kg</dd></div>
        <div><dt>Total mount stiffness k</dt><dd>{sig(p.stiffnessNPerM / 1000)} kN/m</dd></div>
        <div><dt>Total damping c</dt><dd>{sig(p.dampingNsPerM)} N·s/m</dd></div>
        {p.variant === 'base' ? <div><dt>Bench motion Y</dt><dd>{sig(1000 * p.baseAmplitudeM)} mm</dd></div> : <div><dt>Shaking force F₀</dt><dd>{sig(p.forceAmplitudeN)} N</dd></div>}
        <div><dt>Speed</dt><dd>{fig(toRpm(p.speedRadPerS), 0)} rev/min ({sig(p.speedRadPerS)} rad/s)</dd></div>
      </dl>
    </div></details>
  </section>;
}
