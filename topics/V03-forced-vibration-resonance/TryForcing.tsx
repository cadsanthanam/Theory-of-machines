// V03 Experiment: one rig and three activities (topic SSOT 3.3 and 4). Every number, position and force comes from model.ts through
// view.ts; this file holds the inputs, runs the clock and shows the sentences. It solves nothing.
// 1. The learner raises the forcing speed; the block shows the steady swing and each visited speed adds one point to the curve.
// 2. Three speeds, each played over the same time axis, to compare the force with the motion.
// 3. The force is switched on with the block at rest, with the damper and without it.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotSeries } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { RIG_H, RIG_W, Rig } from './Rig';
import { CaseRun } from './CaseRun';
import { CASES } from './content';
import {
  AXIS_END, MORE_WAITS, GUESS_SPEED, HEAVIER_C, LAG_AXIS_S, LAG_SPEEDS, RATES, RIG, SCALE_MM, FORCE_SCALE_N, SPEED_MAX, START_AXIS_S, SWEPT_PAST, TABLE_SPEEDS, ZERO_SPEED,
  at, beatSentence, diedSentence, fig, fullCurve, heavierSentence, instantText, lagSamples, lagSentence, lagTimesSentence, largestFactor, largestVisited, leftSentence, lineOf,
  noDamperSentence, offSentence, peakSentence, pointColumns, pointRow, rateText, response, settleSentence, sig, solved, startEnd, startSamples, steadyAt, sweepSentence, sweepText,
  lagColumns, lagRows, startColumns, startRows, tableColumns, tableRows, twiceForceSentence, undampedSentence, visitedCurve, withCase,
} from './view';
import type { LabCase, Rate } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Sweep the forcing speed'], [2, '2. Watch the lag'], [3, '3. Start from rest']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Raise the forcing speed step by step and watch how far the mass swings.',
  2: 'Choose a slow forcing speed, the matching speed (20 rad/s, the rig’s own natural frequency) and a fast one, and compare the force arrow with the mass.',
  3: 'Switch the force on at 20 rad/s and watch the swing grow.',
};
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: where will the swing be largest?', [`Below ${GUESS_SPEED} rad/s`, `At ${GUESS_SPEED} rad/s`, `Above ${GUESS_SPEED} rad/s`]],
  2: [`My guess: at ${GUESS_SPEED} rad/s, how will the mass move against the force?`, ['In step', 'A quarter cycle behind', 'Opposite']],
  3: ['My guess: how will the swing begin?', ['It grows and settles', 'It grows for ever', 'It starts at full size']],
};
const STEP_S = 0.01;
const TIME_X = (max: number, step: number) => ({ name: 'Time', unit: 's', min: 0, max, step });
const X_AXIS = { name: 'Displacement', unit: 'mm', min: -SCALE_MM, max: SCALE_MM, step: 50 } as const;
const F_AXIS = { name: 'Force', unit: 'N', min: -FORCE_SCALE_N, max: FORCE_SCALE_N, step: 10 } as const;
const SPEED_X = { name: 'Forcing speed ω', unit: 'rad/s', min: 0, max: SPEED_MAX, step: 10 } as const;
const FACTOR_Y = { name: 'MF, times the slow push', min: 0, max: 6, step: 1 } as const;
const LAG_Y = { name: 'Lag', unit: '°', min: 0, max: 180, step: 45 } as const;

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
interface Inputs { readonly speed: number; readonly lagW: number; readonly noDamper: boolean }
const START: Inputs = { speed: 0, lagW: LAG_SPEEDS[0], noDamper: false };

/** The time typed into the box, or null when it is not a time from 0 to the end of the axis. */
const timeIn = (text: string, end: number): number | null => {
  const t = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(t) && t >= 0 && t <= end + 5e-4 ? Math.min(end, t) : null;
};

/** The blocks a worked example may put on the rig (?case=P001 to P005, SSOT 3.4). */
function labCase(id: string | null): LabCase | null {
  switch (id) {
    case 'P001': return { of: 'worked example 1', kind: 'steady', parts: [['15 rad/s', CASES.P001]] };
    case 'P002': {
      const peak = solved(CASES.P002).peakFrequencyRadPerS!;
      return { of: 'worked example 2', kind: 'steady', parts: [['At the natural frequency, 20 rad/s', CASES.P002], [`At the peak, ${sig(peak)} rad/s`, { ...CASES.P002, forcingRadPerS: peak }]] };
    }
    case 'P003': return { of: 'worked example 3', kind: 'steady', parts: [['30 rad/s', CASES.P003]] };
    case 'P004': return { of: 'worked example 4', kind: 'start', parts: [['20 rad/s', CASES.P004]] };
    case 'P005': return { of: 'worked example 5', kind: 'start', parts: [['20 rad/s, the natural frequency', CASES.P005], ['18 rad/s', CASES.P005off]] };
    default: return null;
  }
}

export function TryForcing() {
  const [search] = useSearchParams(), asked = search.get('case'), lab = useMemo(() => labCase(asked), [asked]);
  return lab ? <CaseRun key={asked} lab={lab} /> : <Activities />;
}

function Activities() {
  const [step, setStep] = useState<Step>(1), [inputs, setInputs] = useState<Inputs>(START), [past, setPast] = useState<readonly Inputs[]>([]);
  const [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]);
  const [visited, setVisited] = useState<ReadonlySet<number>>(new Set()), [on, setOn] = useState(false), [seen, setSeen] = useState(false), [acted, setActed] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [typed, setTyped] = useState<string | null>(null), [more, setMore] = useState(false);
  const [parts, setParts] = useState(false), [whole, setWhole] = useState(false);
  const [watchedLags, setWatchedLags] = useState<readonly number[]>([]), [explored, setExplored] = useState<readonly Step[]>([]);
  const clock = useRef({ from: 0, screen: 0 });
  const stage = useStageScale(RIG_W);
  const { speed, lagW, noDamper } = inputs;

  const lagCase = useMemo(() => withCase({ forcingRadPerS: lagW }), [lagW]);
  const startCase = useMemo(() => withCase({ dampingNsPerM: noDamper ? 0 : RIG.dampingNsPerM }), [noDamper]);
  const lagAll = useMemo(() => lagSamples(lagCase), [lagCase]);
  const startAll = useMemo(() => startSamples(startCase), [startCase]);
  const curve = useMemo(() => visitedCurve(visited, 'factor'), [visited]);
  // Built only when its samples change: rebuilt on every frame of the motion, 2001 rows hold the clock back in Firefox.
  const values = useMemo(() => (!more || step === 1 ? null
    : step === 2 ? <PlotTable caption="The motion at equal steps of time" columns={tableColumns} rows={tableRows(lagAll)} testId="v03-table" />
      : <PlotTable caption="The motion at equal steps of time" columns={startColumns} rows={startRows(startAll)} testId="v03-table" />), [more, step, lagAll, startAll]);
  const end = step === 2 ? LAG_AXIS_S : step === 3 ? startEnd(startCase) : Infinity;
  /** When a run has been watched far enough to speak about it: one period, or the settling, or the edge of the scale. */
  const ready = step === 2 ? (2 * Math.PI) / lagW : step === 3 ? (noDamper ? end : solved(RIG).startDiedAwayTimeS!.valueSI!) : 0;

  const moveTo = (t: number) => {
    setTime(t);
    if (seen || t < ready - 1e-9) return;
    setSeen(true);
    if (step !== 3 || on) setActed(true);
    if (step === 2 && !watchedLags.includes(lagW)) setWatchedLags([...watchedLags, lagW]);
  };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const t = Math.min(end, clock.current.from + clock.current.screen / rate);
    moveTo(t);
    if (t >= end) setPlaying(false);
  });

  const stop = () => { setPlaying(false); setTyped(null); };
  const hold = () => { stop(); setTime(0); setSeen(false); setOn(false); };
  const commit = (patch: Partial<Inputs>) => { setPast([...past, inputs]); setInputs({ ...inputs, ...patch }); };
  /** A new speed in the first activity keeps the block running: it shows the steady swing at once. */
  const pickSpeed = (w: number) => {
    const next = Math.max(0, Math.min(SPEED_MAX, Math.round(w)));
    if (next === speed) return;
    commit({ speed: next });
    if (next > 0) setVisited(new Set([...visited, next]));
    else setPlaying(false);
  };
  const reset = () => { hold(); setInputs(START); setPast([]); setGuess(null); setVisited(new Set()); setParts(false); setWhole(false); setActed(false); setWatchedLags([]); };
  const go = (s: Step) => { if (s === step) return; setStep(s); reset(); };
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setPast(past.slice(0, -1)); setInputs(last); if (step !== 1) hold(); else if (last.speed === 0) setPlaying(false); };
  const blocked = (step === 1 && speed === 0) || (step === 3 && !on) || time >= end;
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (blocked) return;
    clock.current = { from: time, screen: 0 };
    setTyped(null); setPlaying(true);
  };
  const jump = (t: number) => { setPlaying(false); setTyped(null); moveTo(Math.max(0, Math.min(end, t))); };
  const scrub = (text: string) => {
    // In the second activity the axis ends at 0.6283 s and the control shows three decimals, so 0.628 means the end.
    const typedS = timeIn(text, end), t = step === 2 && typedS !== null && typedS > end - 5e-4 ? end : typedS;
    setPlaying(false); setTyped(text);
    if (t !== null) moveTo(t);
  };
  const timeError = typed === null || timeIn(typed, end) !== null ? undefined : `Type a time from 0 to ${end.toFixed(3)} s. The drawing still shows ${time.toFixed(3)} s.`;
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); play(); } };

  // What the rig shows.
  const sweepCase = speed > 0 ? withCase({ forcingRadPerS: speed }) : null, swing = sweepCase ? response(sweepCase) : null;
  const now = step === 1 ? (sweepCase ? steadyAt(sweepCase, time) : null) : step === 2 ? steadyAt(lagCase, time) : on ? at(startCase, time) : null;
  const xMm = now ? 1000 * now.displacement : 0, shownCase = step === 2 ? lagCase : startCase;
  const described = step === 1 ? sweepText(speed) : now ? instantText(shownCase, now) : 'The block at rest, the force not yet switched on.';

  const largest = largestVisited(visited), passed = [...visited].some((w) => w > GUESS_SPEED), swept = [...visited].some((w) => w > SWEPT_PAST);
  // What answers the guess appears once the learner has guessed or has done what the guess is about. The guess stays optional.
  const open = guess !== null || (step === 1 ? swept : acted);
  const seenSays = step === 1 ? (passed ? sweepSentence(visited) : '') : step === 2 ? (seen ? lagSentence(lagW) : '') : on && seen ? (noDamper ? noDamperSentence() : settleSentence()) : '';
  const says = step === 1 && speed === 0 ? ZERO_SPEED : seenSays;
  const atEnd = time >= end;
  // An activity is explored once its action has been done (SSOT 3.3). It stays explored for the visit.
  const allThree = LAG_SPEEDS.every((w) => watchedLags.includes(w));
  const done = step === 1 ? swept : step === 2 ? allThree : on && !noDamper && time >= START_AXIS_S - 1e-9;
  if (done && !explored.includes(step)) setExplored([...explored, step]);

  const upTo = <T extends { timeS: number }>(all: readonly T[], here: T): T[] => (time > 0 ? [...all.filter((q) => q.timeS < time), here] : []);
  let plots;
  if (step === 1) {
    const factor = speed > 0 ? response(sweepCase!).factor : null;
    plots = <LinePlot testId="v03-curve" height={300} x={SPEED_X} y={FACTOR_Y}
      series={[{ name: 'Your points', points: curve, dots: curve.filter((p) => p !== null) }]}
      lines={[{ axis: 'x', at: solved(RIG).naturalFrequencyRadPerS, label: 'natural frequency' }, ...(largest > 0 && open ? [{ axis: 'y' as const, at: largestFactor(visited), label: `largest so far ${sig(largest)} mm` }] : [])]}
      {...(factor !== null ? { cursor: { x: speed, ys: [factor] } } : {})}
      summary={largest > 0 ? `The swing at each speed you have tried, as a multiple of the slow push.${open ? ` The largest so far is ${sig(largest)} mm.` : ''}` : 'An empty graph of the swing against the forcing speed. Each speed you try adds one point.'} />;
  } else {
    const all = step === 2 ? lagAll : startAll, here = step === 2 ? steadyAt(lagCase, time) : on ? at(startCase, time) : null;
    const shown = here ? upTo<{ timeS: number; displacement: number; force: number; steadyPart?: number; startPart?: number }>(all, here) : [];
    const series: PlotSeries[] = [{ name: step === 3 && parts && !noDamper ? 'Whole motion' : 'Displacement', points: lineOf(shown) }];
    if (step === 3 && parts && !noDamper && shown.length) series.push({ name: 'Steady part', points: lineOf(shown, 'steadyPart') }, { name: 'Start part', points: lineOf(shown, 'startPart') });
    const axis = step === 2 ? TIME_X(LAG_AXIS_S, 0.1) : TIME_X(START_AXIS_S, 0.5), summary = here ? instantText(shownCase, here) : 'Empty time axes. Nothing has moved yet.';
    plots = <>
      <LinePlot testId="v03-trace" height={230} x={axis} y={X_AXIS} series={series} {...(time > 0 && here ? { cursor: { x: time, ys: [1000 * here.displacement] } } : {})} summary={'Displacement against time. ' + summary} />
      <LinePlot testId="v03-force" height={150} x={axis} y={F_AXIS} series={[{ name: 'Force', points: lineOf(shown, 'force') }]} {...(time > 0 && here ? { cursor: { x: time, ys: [here.force] } } : {})} summary={'Force against time. ' + summary} />
    </>;
  }
  const table = open ? values : null;
  const three = more && step === 2 && allThree ? LAG_SPEEDS.map((w) => ({ name: `${w} rad/s`, points: lineOf(lagSamples(withCase({ forcingRadPerS: w }))) })) : null;
  const full = more && open && step === 1 && whole ? [fullCurve(RIG.dampingNsPerM), fullCurve(HEAVIER_C)] : null;
  const phase = more && open && step === 2 ? fullCurve(RIG.dampingNsPerM).lag : null;

  return <section className="try-velocity" data-testid="v03-experiment" aria-label="A mass pushed by a force that repeats" data-step={step} data-time={time.toFixed(4)} data-swept={swept} onKeyDown={space}>
    <nav className="v03-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}{explored.includes(s) ? <> <span className="v03-explored">Explored</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="v03-instruction">{INSTRUCTION[step]}</p>
    <div className="gear-controls"><Choice name="v03-guess" legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>

    <div className="v03-stage">
      <div>{plots}</div>
      <div className="v03-rigside">
        <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={described} data-testid="v03-rig" data-x={xMm.toFixed(3)}>
          <Rig xMm={xMm} mass="2.50 kg" spring="1000 N/m" u={stage.u} damper={!(step === 3 && noDamper)} forceN={now?.force} forceLabel={now ? 'F' : undefined} scale swingMm={step === 1 ? swing?.mm : undefined} />
        </svg>
        {step === 1 ? <>
          <p className="vel-note" data-testid="v03-swing">{swing ? `Steady swing ${sig(swing.mm)} mm each side of rest.` : 'No swing yet.'}</p>
          <div className="vel-handle">
            <label htmlFor="v03-speed">Forcing speed: <span data-testid="v03-speed-text">{speed} rad/s</span></label>
            <div className="v03-speed">
              <Button aria-label="One step slower" onClick={() => pickSpeed(speed - 1)} data-testid="v03-slower"><Minus size={16} aria-hidden="true" /></Button>
              <input id="v03-speed" type="range" min={0} max={SPEED_MAX} step={1} value={speed} aria-valuetext={`${speed} radians per second`} onChange={(e) => pickSpeed(Number(e.target.value))} />
              <Button aria-label="One step faster" onClick={() => pickSpeed(speed + 1)} data-testid="v03-faster"><Plus size={16} aria-hidden="true" /></Button>
            </div>
          </div>
        </> : null}
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="v03-says">{says}</p>
    {step === 3 && noDamper && on && atEnd && open ? <p className="vel-note" role="status" data-testid="v03-off">{offSentence(startCase)}</p>
      : atEnd ? <p className="vel-note" role="status" data-testid="v03-end">{AXIS_END}</p> : null}

    <div className="vel-controls">
      {step === 3 ? <Button onClick={() => { hold(); setOn(true); }} data-testid="v03-switch">Switch on</Button> : null}
      <Button tone="primary" aria-disabled={blocked || undefined} onClick={play} data-testid="v03-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="v03-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="v03-rate-badge">{rateText(rate)}</span>
      {step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="v03-next">Next: watch the lag</Button>
        : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="v03-next">Next: start from rest</Button>
          : <Link className="gear-link vel-next" to="/lab/V03/solve" data-testid="v03-next">Next: solved problems</Link>}
    </div>

    <div className="gear-controls">
      {step === 2 ? <Choice name="v03-lag" legend="Forcing speed" options={LAG_SPEEDS.map((w) => [w, `${w} rad/s`] as const)} value={lagW} onPick={(w) => { if (w !== lagW) { commit({ lagW: w }); hold(); } }} /> : null}
      {step === 3 ? <label className={noDamper ? 'gear-option picked v03-check' : 'gear-option v03-check'}><input type="checkbox" checked={noDamper} onChange={(e) => { commit({ noDamper: e.target.checked }); hold(); }} data-testid="v03-no-damper" /><span className="gear-dot" aria-hidden="true" />Remove the damper</label> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {!open ? <p data-testid="v03-more-waits">{MORE_WAITS}</p> : null}
      {step === 1 && open ? <>
        <p data-testid="v03-peak">{peakSentence()}</p>
        <p data-testid="v03-heavier">{heavierSentence()}</p>
        <p data-testid="v03-twice">{twiceForceSentence()}</p>
        <label className={whole ? 'gear-option picked v03-check' : 'gear-option v03-check'}><input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} data-testid="v03-whole" /><span className="gear-dot" aria-hidden="true" />Show the whole curve</label>
        {full ? <>
          <LinePlot testId="v03-full" height={260} x={SPEED_X} y={FACTOR_Y} series={[{ name: 'ζ = 0.1', points: full[0]!.factor }, { name: 'ζ = 0.2', points: full[1]!.factor }]}
            lines={[{ axis: 'x', at: solved(RIG).naturalFrequencyRadPerS, label: 'natural frequency' }]} summary="The whole response curve for the rig’s damper and for one twice as strong. The stronger damper gives a lower top, a little further to the left." />
          <LinePlot testId="v03-phase" height={200} x={SPEED_X} y={LAG_Y} series={[{ name: 'ζ = 0.1', points: full[0]!.lag }, { name: 'ζ = 0.2', points: full[1]!.lag }]}
            lines={[{ axis: 'y', at: 90, label: '90°' }]} summary="The lag against the forcing speed, from near 0 through 90° at the natural frequency to near 180°." />
        </> : null}
        {more ? <PlotTable caption="The rig at twelve forcing speeds" columns={pointColumns} rows={TABLE_SPEEDS.map(pointRow)} testId="v03-speeds" /> : null}
        {more && visited.size ? <PlotTable caption="Your points" columns={pointColumns} rows={[...visited].sort((a, b) => a - b).map(pointRow)} testId="v03-points" /> : null}
      </> : null}
      {step === 2 && open ? <>
        <p data-testid="v03-lag-times">{lagTimesSentence()}</p>
        {three ? <>
          <LinePlot testId="v03-three" height={220} x={TIME_X(LAG_AXIS_S, 0.1)} y={X_AXIS} series={three} summary="The steady motion at the three speeds on one time axis: a small swing at 10 rad/s, a large one at 20 rad/s and a very small one at 40 rad/s." />
          <PlotTable caption="The three speeds side by side" columns={lagColumns} rows={lagRows()} testId="v03-three-table" />
        </> : <p data-testid="v03-three-waits">Watch all three speeds to compare the runs here.</p>}
        {phase ? <LinePlot testId="v03-phase" height={200} x={SPEED_X} y={LAG_Y} series={[{ name: 'Lag', points: phase, dots: LAG_SPEEDS.map((w) => [w, response(withCase({ forcingRadPerS: w })).lagDeg] as const) }]}
          lines={[{ axis: 'y', at: 90, label: '90°' }]} summary={`The phase curve of the rig with the three speeds marked: ${LAG_SPEEDS.map((w) => `${fig(response(withCase({ forcingRadPerS: w })).lagDeg, 1)}° at ${w} rad/s`).join(', ')}.`} /> : null}
      </> : null}
      {step === 3 ? <>
        <label className={parts ? 'gear-option picked v03-check' : 'gear-option v03-check'}><input type="checkbox" checked={parts} disabled={noDamper} onChange={(e) => setParts(e.target.checked)} data-testid="v03-parts" /><span className="gear-dot" aria-hidden="true" />Show the steady part and the start part</label>
        {open ? <>
          <p className="vel-note" data-testid="v03-with-damper">With the damper fitted:</p>
          <p data-testid="v03-died">{diedSentence()}</p>
          <p>{leftSentence()}</p>
          <p data-testid="v03-undamped">{undampedSentence()}</p>
          <p>{beatSentence()}</p>
        </> : null}
      </> : null}

      <label className="gear-select">Playback speed<select value={rate} data-testid="v03-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: time, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      {step !== 1 ? <NumberControl label="Time along the axis" unit="s" text={typed ?? time.toFixed(3)} onText={scrub} min={0} max={Number(end.toFixed(3))} step={0.001} error={timeError} testId="v03-time" /> : null}
      <div className="vel-controls">
        {step !== 1 ? <>
          <Button onClick={() => jump(time - STEP_S)} data-testid="v03-back">Back {STEP_S} s</Button>
          <Button onClick={() => jump(time + STEP_S)} data-testid="v03-forward">Forward {STEP_S} s</Button>
        </> : null}
        <Button disabled={!past.length} onClick={undo} data-testid="v03-undo">Undo</Button>
      </div>
      <dl className="vel-numbers" aria-label="The case on the rig">
        <div><dt>Mass m</dt><dd>2.50 kg</dd></div>
        <div><dt>Spring stiffness k</dt><dd>1000 N/m</dd></div>
        <div><dt>Damping coefficient c</dt><dd>{step === 3 && noDamper ? 0 : RIG.dampingNsPerM} N·s/m</dd></div>
        <div><dt>Force F₀</dt><dd>{RIG.forceAmplitudeN} N</dd></div>
        <div><dt>Forcing speed ω</dt><dd>{step === 1 ? speed : step === 2 ? lagW : RIG.forcingRadPerS} rad/s</dd></div>
        <div><dt>Start x0, v0</dt><dd>{step === 3 ? '0 mm, 0 m/s' : 'not used: steady motion'}</dd></div>
      </dl>
      {table}
      <p>A force of fixed size at every speed, an ideal damper and no dry friction. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
