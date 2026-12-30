// D05 Experiment: the torque over two turns with the stroke bars and the stored energy, four readouts and three activities (topic SSOT 3.3 and 4).
// Every torque, energy, power and flywheel comes from model.ts through view.ts; this file holds the learner's choices, turns the cursor and shows
// the sentences. The given stroke works change only in the third activity.
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { ACTIVITIES } from './lesson';
import type { Activity } from './lesson';
import { EnergyPlot, StrokeBars, StrokeStrip, TorquePlot } from './Plots';
import {
  CONTROLS, CRANK_SHAPE, LAB_CASES, PRESET_RPM, PRESET_WORKS, changedSentence, coefficientText, curve, cursorSentence, description, energySentence, extremes, fig4, flywheelOf, flywheelSentence, labCaseOf, params, powerSentence, runOf, shapeSentence, stateSentence, strokeLabel, strokeRows, strokeSentence, whole, withStroke,
} from './view';
import type { LabCaseId } from './view';
import type { StrokeShape } from './model';

const ACTIVITY_LIST: readonly Activity[] = [1, 2, 3];
/** One cycle, two turns, on the screen. */
export const SECONDS_PER_CYCLE = 8;
const HELD = 'The entry cannot be used. The plots and the numbers still show the previous values.';
const NO_RPM = 'Choose a speed above zero.';
const SHAPES: readonly (readonly [string, StrokeShape])[] = [['A triangle', { kind: 'triangle' }], ['A steady gas load through a real crank (40 mm, rod 140 mm)', CRANK_SHAPE]];
/** Which sliders there are beyond the two of Activity 3. */
const EXPLORE = [{ k: 0, label: 'Suction work', ...CONTROLS.suctionJ }, { k: 3, label: 'Exhaust work', ...CONTROLS.exhaustJ }] as const;

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly string[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map((v) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{v}</label>)}</fieldset>;
}
const read = (text: string) => Number(text.trim().replace(/−/g, '-').replace(',', '.'));


const TRIANGLE: StrokeShape = { kind: 'triangle' };

/** A worked example may open its own engine here (?case=P007). */
export function TryCycle() {
  const [search] = useSearchParams(), asked = labCaseOf(search.get('case'));
  return <Experiment key={asked ?? 'own'} labCase={asked} />;
}

function Experiment({ labCase }: { labCase: LabCaseId | null }) {
  const opened = labCase ? LAB_CASES[labCase] : null;
  const [fromCase, setFromCase] = useState(opened !== null), [done, setDone] = useState<readonly Activity[]>([]);
  const [activity, setActivity] = useState<Activity>(opened?.activity ?? 1), [angle, setAngle] = useState(0), [playing, setPlaying] = useState(false), [acted, setActed] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [own, setOwn] = useState('');
  const [rpm, setRpm] = useState<number>(opened?.rpm ?? PRESET_RPM), [works, setWorks] = useState<readonly number[]>(opened?.works ?? PRESET_WORKS), [shown, setShown] = useState(opened?.shown ?? false), [changed, setChanged] = useState<1 | 2 | null>(null);
  const [shape, setShape] = useState<StrokeShape>(opened?.shape ?? TRIANGLE);
  const [error, setError] = useState<{ key: string; text: string; message: string } | null>(null), [more, setMore] = useState(false);
  const turned = useRef(0);
  const words = ACTIVITIES[activity];
  const run = useMemo(() => runOf(params(works, rpm, shape)), [works, rpm, shape]);
  const changedWorks = works.some((w, k) => w !== PRESET_WORKS[k]), crank = shape.kind !== 'triangle';
  // One thing differs between the two runs on the plots: the works, or else the shape of the strokes.
  const reference = useMemo(() => (changedWorks ? runOf(params(PRESET_WORKS, rpm, shape)) : runOf(params(PRESET_WORKS, rpm))), [changedWorks, rpm, shape]);

  // An activity is done once its own action has brought its sentence.
  const finished = activity === 3 ? shown && changed !== null : acted;
  const isDone = (a: Activity) => done.includes(a) || (a === activity && finished);
  const restart = (start: typeof opened) => {
    if (finished) setDone((d) => (d.includes(activity) ? d : [...d, activity]));
    setAngle(0); setPlaying(false); setActed(false); setGuess(null); setOwn(''); setRpm(start?.rpm ?? PRESET_RPM); setWorks(start?.works ?? PRESET_WORKS); setShown(start?.shown ?? false); setShape(start?.shape ?? TRIANGLE); setChanged(null); setError(null);
  };
  const reset = () => restart(fromCase ? opened : null);
  const go = (a: Activity) => { if (a === activity) return; setActivity(a); setFromCase(false); restart(null); };
  // In activity 2 the action the guess is about is a change of speed, not a move along the angle.
  const move = (deg: number) => { setPlaying(false); setAngle(Math.min(720, Math.max(0, deg))); if (activity !== 2) setActed(true); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    turned.current = angle >= 720 ? 0 : angle;
    setAngle(turned.current); if (activity !== 2) setActed(true); setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    turned.current = Math.min(720, turned.current + (720 * seconds) / SECONDS_PER_CYCLE);
    setAngle(Math.round(turned.current));
    if (turned.current >= 720) setPlaying(false);
  });
  /** A typed speed or work: the last usable engine stays on screen when the model cannot take it. */
  const entry = (key: string, text: string, min: number, max: number, apply: (v: number) => void) => {
    const v = read(text);
    if (!text.trim() || !Number.isFinite(v)) { setError({ key, text, message: 'Enter a number.' }); return; }
    if (v < min || v > max) { setError({ key, text, message: key === 'rpm' && v <= 0 ? NO_RPM : `Use from ${whole(min)} to ${whole(max)}.` }); return; }
    setError(null); apply(v);
  };
  const workControl = (k: number, label: string, min: number, max: number, step: number) => <NumberControl key={k} label={label} unit="J" min={min} max={max} step={step} testId={`d05-work-${k}`}
    text={error?.key === 'work' + k ? error.text : String(works[k])} error={error?.key === 'work' + k ? error.message : undefined}
    onText={(t) => entry('work' + k, t, min, max, (v) => { setWorks((w) => withStroke(w, k, v)); setActed(true); if (k === 1 || k === 2) setChanged(k); })} />;

  const e = extremes(run);
  // What answers an open guess waits for a guess or for the action the guess is about.
  const showPower = activity !== 2 || acted || guess !== null || own.trim() !== '';
  const showMean = activity !== 1 || acted || guess !== null;
  const readouts: readonly (readonly [string, string])[] = [
    ['Net work per cycle', `${whole(run.netWorkPerCycleJ)} J`], ['Mean torque', showMean ? `${fig4(run.meanTorqueNm)} N·m` : 'Guess or move the cursor'],
    ['Power', showPower ? `${whole(run.powerW)} W (${fig4(run.powerW / 1000)} kW)` : 'Guess or change the speed'],
    ['Fluctuation of energy', activity === 3 && !shown ? 'Show the curve' : `${e ? fig4(e.swingJ) : '0'} J`],
  ];
  const observation: string[] = [];
  if (activity === 1 && acted) observation.push(strokeSentence(run));
  if (activity === 2 && acted) observation.push(powerSentence(rpm));
  if (activity === 3 && shown) {
    observation.push(energySentence(run));
    if (changed !== null && works[changed] !== PRESET_WORKS[changed]) observation.push(changedSentence(changed, works[changed]!, shape));
    if (run.cycleState === 'driving') observation.push(flywheelSentence(run));
  }
  if (activity === 3 && crank) observation.push(shapeSentence(works, rpm, shown));
  const state = stateSentence(run);
  const compare = changedWorks || crank;
  const names = changedWorks ? ['Changed', 'Starting engine'] as const : ['Real crank', 'Triangles'] as const;
  const traces = (plain: string) => (compare ? [{ name: names[0], run }, { name: names[1], run: reference }] : [{ name: plain, run }]);

  return <section className="try-velocity d05-try" data-testid="d05-experiment" aria-label="A four-stroke engine over two turns" data-activity={activity} data-angle={angle}>
    <nav className="d05-steps" aria-label="Activities">{ACTIVITY_LIST.map((a) => <Button key={a} tone={a === activity ? 'primary' : 'secondary'} aria-current={a === activity ? 'step' : undefined} onClick={() => go(a)} data-done={isDone(a) || undefined}>{a}. {ACTIVITIES[a].title}{isDone(a) ? <><span aria-hidden="true"> ✓</span><span className="d05-unseen"> (done)</span></> : null}</Button>)}</nav>
    {fromCase && opened ? <div className="d05-case" data-testid="d05-case"><p className="vel-note">{opened.note} Choosing another activity returns to the starting engine.</p><Link className="gear-link" to="/lab/D05/solve">Back to the solved problems</Link></div> : null}

    <div className="d05-task">
      {fromCase ? null : <p className="vel-step">{words.start}</p>}
      <p className="vel-instruction" data-testid="d05-instruction">{fromCase && shown ? words.actShown ?? words.act : words.act}</p>
      <Choice name={`d05-guess-${activity}`} legend={`My guess (not marked): ${words.predict}`} options={words.options} value={guess} onPick={setGuess} />
      {activity === 2 ? <label className="d05-own">My own value (W)<input type="text" inputMode="decimal" autoComplete="off" value={own} onChange={(ev) => setOwn(ev.target.value)} data-testid="d05-own" /></label> : null}
      <p className="vel-note">Look for {words.lookFor}</p>
    </div>

    <div className="d05-plots">
      <TorquePlot testId="d05-torque" traces={traces('Torque')} cursorDeg={angle} onMove={move} peaks={activity === 1} mean={showMean} summary={description(run, showMean)} />
      <StrokeStrip />
      {activity === 3 && shown ? <EnergyPlot testId="d05-energy" traces={traces('Stored energy')} cursorDeg={angle} /> : null}
    </div>

    <div className="d05-side">
      <dl className="d05-readouts" aria-label="The engine now" data-testid="d05-readouts">{readouts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      <StrokeBars run={run} testId="d05-bars" />
    </div>

    <div className="d05-said">
      <p className="vel-state" role="status" data-testid="d05-state">{state ? `${state} ${cursorSentence(run, angle, activity === 3 && shown)}` : cursorSentence(run, angle, activity === 3 && shown)}</p>
      <div role="status" data-testid="d05-says">{observation.filter((x) => x !== state).map((x) => <p className="vel-observation" key={x}>{x}</p>)}</div>
    </div>

    <div className="vel-controls d05-controls">
      <Button tone="primary" onClick={play} data-testid="d05-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="d05-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="d05-badge">Slowed: one cycle in {SECONDS_PER_CYCLE} s</span>
      {activity === 3 ? <Link className="gear-link vel-next" to="/lab/D05/solve" data-testid="d05-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(activity === 1 ? 2 : 3)} data-testid="d05-next">Next: activity {activity + 1}</Button>}
    </div>

    {activity === 2 ? <div className="d05-handle">
      <NumberControl label="Crank speed" unit="rev/min" min={CONTROLS.rpm.min} max={CONTROLS.rpm.max} step={CONTROLS.rpm.step} testId="d05-rpm"
        text={error?.key === 'rpm' ? error.text : String(rpm)} error={error?.key === 'rpm' ? error.message : undefined}
        onText={(t) => entry('rpm', t, CONTROLS.rpm.min, CONTROLS.rpm.max, (v) => { setRpm(v); setActed(true); })} />
      <p className="vel-note" data-testid="d05-rads">{rpm} rev/min = {fig4(run.params.crankSpeedRadS)} rad/s</p>
    </div> : null}
    {activity === 3 ? <div className="d05-handle">
      <Button aria-expanded={shown} onClick={() => setShown((v) => !v)} data-testid="d05-show">{shown ? 'Hide the stored-energy curve' : 'Show the stored-energy curve'}</Button>
      {workControl(1, 'Compression work', CONTROLS.compressionJ.min, CONTROLS.compressionJ.max, CONTROLS.compressionJ.step)}
      {workControl(2, 'Expansion work', CONTROLS.expansionJ.min, CONTROLS.expansionJ.max, CONTROLS.expansionJ.step)}
    </div> : null}
    {error ? <p className="d05-invalid" role="alert" data-testid="d05-invalid">{error.message} {HELD}</p> : null}

    <details className="vel-more d05-more" onToggle={(ev) => setMore(ev.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {activity === 1 ? <PlotTable caption="The strokes of this engine" columns={['Stroke', 'Angles', 'Work (J)', 'Peak torque (N·m)']} testId="d05-strokes"
        rows={strokeRows(run).map((r) => [r.label, `${r.fromDeg.toFixed(0)}° to ${r.toDeg.toFixed(0)}°`, whole(r.workJ), fig4(r.peakNm)])} /> : null}
      {activity === 2 ? showPower ? <SpeedMore rpm={rpm} /> : <p data-testid="d05-wait">What the speed does to the power appears here after you make a guess or change the speed.</p> : null}
      {activity === 3 ? <>
        <p data-testid="d05-coefficient">Coefficient of fluctuation of energy (swing ÷ work per cycle): {coefficientText(run).replace(/\.$/, '')}.</p>
        <fieldset className="d05-explore"><legend>The other two strokes</legend><div className="gear-controls">{EXPLORE.map((x) => workControl(x.k, x.label, x.min, x.max, x.step))}</div></fieldset>
        <fieldset className="gear-options" data-testid="d05-shape"><legend>Shape of each stroke</legend>{SHAPES.map(([text, value]) => <label key={text} className={shape.kind === value.kind ? 'gear-option picked' : 'gear-option'}><input type="radio" name="d05-shape" checked={shape.kind === value.kind} onChange={() => { setShape(value); setActed(true); }} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>
      </> : null}
      {showMean ? <PlotTable testId="d05-table" caption="The values every 15° of the cycle" columns={['Angle (degrees)', 'Stroke', 'Torque (N·m)', 'Mean (N·m)', 'Stored energy (J)']}
        rows={curve(run, 15).map((p) => [String(p.deg), strokeLabel(p.stroke), fig4(p.torqueNm), fig4(run.meanTorqueNm), fig4(p.energyJ)])} />
        : <p data-testid="d05-wait">The table of values appears here after you make a guess or move the cursor.</p>}
      <p className="vel-note">The torque shape is a simple idealisation, not a measurement. The stroke works are given numbers and there is no friction. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}

function SpeedMore({ rpm }: { rpm: number }) {
  const run = runOf(params(PRESET_WORKS, rpm)), slow = runOf(params(PRESET_WORKS, 600)), fast = runOf(params(PRESET_WORKS, 3000));
  return <>
    <p>At {rpm} rev/min the engine completes {Number(fig4(run.cyclesPerSecond))} cycles a second.</p>
    <p>At {600} rev/min the power is {whole(slow.powerW)} W.</p>
    <p>At 3000 rev/min the flywheel for the same 4 % needs only a quarter of the inertia: {fig4(flywheelOf(fast).inertiaKgM2)} kg·m².</p>
    <p>The speed slider changes only how often the cycle happens. In a real engine the torque curve also changes with speed.</p>
    <p>One pulse of 1050 J in every turn, instead of one in two turns, would double the power.</p>
  </>;
}
