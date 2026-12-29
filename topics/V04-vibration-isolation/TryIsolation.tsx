// V04 Experiment: a machine on its mounts and three activities (topic SSOT 3.3 and 4). Every number, position and force comes from
// model.ts through view.ts; this file holds the inputs, runs the clock and shows the sentences. It solves nothing.
// 1. The learner raises the running speed; each visited speed adds one point to the curve of the share that reaches the floor.
// 2. A light and a heavy damper, each at resonance and at the running speed, in slowed steady motion.
// 3. Stiff, medium and soft mounts at the running speed.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { CaseRun } from './CaseRun';
import { CASES } from './content';
import { RigPicture } from './Figures';
import { CROSSOVER_RATIO, evaluate, transmissibilityCurve } from './model';
import { RIG_H, RIG_W, Rig } from './Rig';
import {
  BENCH_SPEEDS, DAMPERS, HEAVY_C, LIGHT_C, MOUNTS, NOT_RUNNING, RATES, RIG, RUN_SPEEDS, SPEED_MAX_RPM, SPEED_STEP_RPM, SWEPT_PAST_RPM, TABLE_RPM,
  MORE_WAITS, instrument, ok, mountPoints, sinkCurve, at, atRpm, beginSentence, benchColumns, benchRow, benchSentence, compareSentence, curvePoints, cycle, damperSentence, fig, floorSentence, isolationArea,
  largestVisited, machine, machineText, mountColumns, mountRow, mountSentence, naturalRpm, newtons, partsSentence, peakSentence, periodOf, quickRuleSentence, rateText, ratioLine,
  restText, sig, solved, speedColumns, speedRow, traceOf, visitedCurve,
} from './view';
import type { LabCase, Rate } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Run the machine up'], [2, '2. Add damping'], [3, '3. Choose the mounts']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Raise the machine’s speed and watch the force on the floor.',
  2: 'Fit the heavier damper and compare the two speeds.',
  3: 'Pick the mounts that keep the floor force under 20 N at 600 rev/min.',
};
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: when will the floor feel less than 200 N?', ['At every speed', 'Only above some speed', 'At no speed']],
  2: ['My guess: where will the heavier damper pass less force?', ['At both speeds', 'At one speed', 'At neither']],
  3: ['My guess: which mounts will keep it under 20 N?', ['Stiff', 'Medium', 'Soft']],
};
/** The curve of the first activity: the frequency ratio, with the running speed of the rig on a second row (SSOT 4). */
const SECOND_ROW = { name: 'Running speed', unit: 'rev/min', of: (r: number) => r * naturalRpm, decimals: 0 } as const;
const CURVE_X = { name: 'Frequency ratio r', min: 0, max: 4, step: 1, below: SECOND_ROW } as const;
/** The logarithmic view (More): r from 0.1 to 10 and the share from 0.01 to 10. */
const LOG_X = { name: 'Frequency ratio r', min: 0.1, max: 10, scale: 'log', below: SECOND_ROW } as const;
const LOG_Y = { name: 'Share of the force TR', min: 0.01, max: 10, scale: 'log' } as const;
const LOG_AREA = { points: [[CROSSOVER_RATIO, 0.01], [10, 0.01]] as PlotPoint[], level: 1, below: 'Isolation: less than the shaking force' };
const logLine = (c: number) => ratioLine(ok(transmissibilityCurve({ massKg: RIG.massKg, stiffnessNPerM: RIG.stiffnessNPerM, dampingNsPerM: c }, 'logarithmic')).points);
const R_X = { name: 'Frequency ratio r', min: 0, max: 4, step: 1 } as const;
const TR_Y = { name: 'Share of the force TR', min: 0, max: 6, step: 1 } as const;
const AREA = isolationArea(CROSSOVER_RATIO, 4);
const LINES = [{ axis: 'y' as const, at: 1, label: 'TR = 1' }, { axis: 'x' as const, at: CROSSOVER_RATIO, label: 'r = √2' }];
/** The arrows' scale of each activity and the force of its scale mark. */
const SCALE: Record<Step, readonly [scaleN: number, markN: number]> = { 1: [1250, 500], 2: [1250, 500], 3: [250, 100] };

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
type Damper = (typeof DAMPERS)[number]['id'];
type SpeedId = (typeof RUN_SPEEDS)[number]['id'];
type Mount = (typeof MOUNTS)[number]['id'];
interface Inputs { readonly rpm: number; readonly damper: Damper; readonly speed: SpeedId; readonly mount: Mount }
const START: Inputs = { rpm: 0, damper: 'light', speed: 'resonance', mount: 'medium' };
const caseOf = (step: Step, i: Inputs) => step === 1 ? atRpm(i.rpm)
  : step === 2 ? machine({ dampingNsPerM: i.damper === 'light' ? LIGHT_C : HEAVY_C, speedRadPerS: RUN_SPEEDS.find((s) => s.id === i.speed)!.speedRadPerS })
    : machine({ stiffnessNPerM: MOUNTS.find((m) => m.id === i.mount)!.k });

/** The time typed into the box, or null when it is not a time from 0 to the end of the axis. */
const timeIn = (text: string, end: number): number | null => {
  const t = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(t) && t >= 0 && t <= end + 5e-4 ? Math.min(end, t) : null;
};

/** The cases a worked example may put on the stage (?case=P001 to P004, SSOT 3.4). */
function labCase(id: string | null): LabCase | null {
  switch (id) {
    case 'P001': return { of: 'worked example 1', groups: [], at: () => CASES.P001 };
    case 'P002': return {
      of: 'worked example 2', at: (picks) => CASES.P002[picks[0]!]![picks[1]!]!,
      groups: [{ legend: 'Speed', options: ['150 rev/min', '1.41 times the natural speed', '600 rev/min'] }, { legend: 'Damper', options: DAMPERS.map((d) => d.label) }],
    };
    case 'P003': {
      const design = ok(evaluate(CASES.P003)), still = { massKg: CASES.P003.massKg, stiffnessNPerM: design.stiffnessNPerM, forceAmplitudeN: 100, speedRadPerS: CASES.P003.speedRadPerS };
      const critical = solved({ variant: 'force', ...still, dampingNsPerM: 0 }).criticalDampingNsPerM;
      return {
        of: 'worked example 3', showSink: true, note: 'The problem gives no shaking force. The drawing takes 100 N; the share TR does not depend on its size.',
        groups: [{ legend: 'Damping', options: ['Neglected', 'ζ = 0.05'] }], at: (picks) => ({ variant: 'force', ...still, dampingNsPerM: picks[0] ? 0.05 * critical : 0 }),
      };
    }
    case 'P004': return { of: 'worked example 4', groups: [], at: () => CASES.P004 };
    default: return null;
  }
}

export function TryIsolation() {
  const [search] = useSearchParams(), asked = search.get('case'), lab = useMemo(() => labCase(asked), [asked]);
  return lab ? <CaseRun key={asked} lab={lab} /> : <Activities />;
}

function Activities() {
  const [step, setStep] = useState<Step>(1), [inputs, setInputs] = useState<Inputs>(START), [past, setPast] = useState<readonly Inputs[]>([]);
  const [time, setTime] = useState<number | null>(null), [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]);
  const [visited, setVisited] = useState<ReadonlySet<number>>(new Set()), [played, setPlayed] = useState<ReadonlySet<string>>(new Set()), [watched, setWatched] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [typed, setTyped] = useState<string | null>(null), [more, setMore] = useState(false);
  const [kept, setKept] = useState<readonly Step[]>([]), [logs, setLogs] = useState(false);
  const [whole, setWhole] = useState(false), [heavier, setHeavier] = useState(false), [bench, setBench] = useState<(typeof BENCH_SPEEDS)[number]>(BENCH_SPEEDS[2]);
  const clock = useRef({ from: 0, screen: 0 });
  const stage = useStageScale(RIG_W);
  const { rpm, damper, speed, mount } = inputs;

  const running = step !== 1 || rpm > 0;
  const p = running ? caseOf(step, inputs) : null;
  const period = p ? periodOf(p) : 0;
  // A case that has not been played is held where the shaking force is largest upward, a quarter of a cycle in (topic SSOT 4).
  const t = time ?? period / 4;
  const out = p ? solved(p) : null, now = p ? at(p, t % period) : null;
  const samples = useMemo(() => (more && step !== 1 ? cycle(caseOf(step, inputs)) : []), [more, step, inputs]);
  const curve = useMemo(() => visitedCurve(visited), [visited]);

  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    setTime((clock.current.from + clock.current.screen / rate) % period);
  });

  const stop = () => { setPlaying(false); setTyped(null); };
  const hold = () => { stop(); setTime(null); setWatched(false); };
  const commit = (patch: Partial<Inputs>) => { setPast([...past, inputs]); setInputs({ ...inputs, ...patch }); };
  /** A new speed in the first activity keeps the machine running: it shows the steady running at once. */
  const pickRpm = (value: number) => {
    const next = Math.max(0, Math.min(SPEED_MAX_RPM, SPEED_STEP_RPM * Math.round(value / SPEED_STEP_RPM)));
    if (next === rpm) return;
    commit({ rpm: next });
    setTime(null); setTyped(null);
    if (next > 0) setVisited(new Set([...visited, next]));
    else setPlaying(false);
  };
  const reset = () => { hold(); setInputs(START); setPast([]); setGuess(null); setVisited(new Set()); setPlayed(new Set()); setWhole(false); setHeavier(false); setLogs(false); };
  const go = (s: Step) => { if (s === step) return; setStep(s); reset(); };
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setPast(past.slice(0, -1)); setInputs(last); hold(); };
  const seen = () => { setWatched(true); if (step === 2) setPlayed(new Set([...played, `${damper}:${speed}`])); else if (step === 3) setPlayed(new Set([...played, mount])); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (!running) return;
    clock.current = { from: t, screen: 0 };
    setTyped(null); seen(); setPlaying(true);
  };
  const jump = (to: number) => { if (!running) return; setPlaying(false); setTyped(null); seen(); setTime(Math.max(0, Math.min(period, to))); };
  const scrub = (text: string) => {
    const value = timeIn(text, period);
    setPlaying(false); setTyped(text);
    if (running && value !== null) { seen(); setTime(value); }
  };
  const timeError = typed === null || timeIn(typed, period) !== null ? undefined : `Type a time from 0 to ${period.toFixed(3)} s. The drawing still shows ${t.toFixed(3)} s.`;
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); play(); } };

  const largest = largestVisited(visited);
  const explored = step === 1 ? [...visited].some((v) => v > SWEPT_PAST_RPM) : step === 2 ? played.size === 4 : played.size === MOUNTS.length;
  // An activity stays marked explored for the visit (SSOT 3.3).
  if (explored && !kept.includes(step)) setKept([...kept, step]);
  // What answers the guess appears once the learner has guessed or has done what the guess is about. The guess stays optional.
  const open = guess !== null || explored;
  // The floor force of the case on the stage can also be read once that case has been played.
  const forceShown = open || watched;
  const seenSays = step === 1 ? (rpm === 0 ? '' : floorSentence(atRpm(rpm))) : !watched ? '' : step === 2 ? damperSentence(caseOf(2, inputs)) : mountSentence(MOUNTS.find((m) => m.id === mount)!.k);
  const says = step === 1 && rpm === 0 ? NOT_RUNNING : seenSays;
  const stageCase = p ?? RIG, mm = now ? 1000 * now.displacement! : 0;
  const described = p ? machineText(p, t % period) : restText;
  const [scaleN, markN] = SCALE[step];

  const rig = <div className="v04-rigside">
    <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={described} data-testid="v04-rig" data-x={mm.toFixed(3)}>
      <Rig u={stage.u} mass="100 kg" spring={step === 3 ? `${stageCase.stiffnessNPerM / 1000} kN/m` : '40 kN/m'} yMm={mm} sinkMm={step === 3 ? 1000 * solved(stageCase).staticDeflectionM : 0}
        forceN={now?.force} floorN={now?.floorForce} scaleN={scaleN} markN={markN} />
    </svg>
    <p className="vel-note" data-testid="v04-values">{out ? `Shaking force 200 N. ${step === 1 || forceShown ? `Force on the floor up to ${newtons(out.floorForceAmplitudeN!)}. ` : ''}Machine swing ${sig(1000 * out.machineSwingM!)} mm.` : 'No force yet.'}
      {step === 3 && out ? ` The weight squeezes the mounts ${sig(1000 * out.staticDeflectionM)} mm.` : ''}</p>
    {step === 1 ? <div className="vel-handle">
      <label htmlFor="v04-speed">Running speed: <span data-testid="v04-speed-text">{rpm} rev/min</span></label>
      <div className="v04-speed">
        <Button aria-label="One step slower" onClick={() => pickRpm(rpm - SPEED_STEP_RPM)} data-testid="v04-slower"><Minus size={16} aria-hidden="true" /></Button>
        <input id="v04-speed" type="range" min={0} max={SPEED_MAX_RPM} step={SPEED_STEP_RPM} value={rpm} aria-valuetext={`${rpm} revolutions per minute`} onChange={(e) => pickRpm(Number(e.target.value))} />
        <Button aria-label="One step faster" onClick={() => pickRpm(rpm + SPEED_STEP_RPM)} data-testid="v04-faster"><Plus size={16} aria-hidden="true" /></Button>
      </div>
    </div> : null}
  </div>;

  // The first activity plots as it goes; the other two are the machine alone.
  const current = step === 1 && rpm > 0 ? solved(atRpm(rpm)).transmissibility! : null;
  const mine = curve.map((q): PlotPoint | null => (q === null ? null : [q[0] / naturalRpm, q[1]]));
  const plot = step === 1 ? <LinePlot testId="v04-curve" height={300} x={CURVE_X} y={TR_Y} areas={[AREA]}
    series={[{ name: 'Your points', points: mine, dots: mine.filter((q): q is PlotPoint => q !== null) }]}
    lines={[...LINES, ...(largest && open ? [{ axis: 'y' as const, at: largest.share, label: `largest so far: ${newtons(largest.forceN)}` }] : [])]}
    {...(current !== null ? { cursor: { x: rpm / naturalRpm, ys: [current] } } : {})}
    summary={largest ? `The share of the force that reaches the floor at each speed you have tried.${open ? ` The largest floor force so far is ${newtons(largest.forceN)}.` : ''}` : 'An empty graph of the share of the force against the running speed. Each speed you try adds one point.'} /> : null;

  const full = more && open && step === 1 && whole ? curvePoints(RIG) : null;
  const upTo4 = (c: number) => ratioLine(curvePoints(machine({ dampingNsPerM: c })));
  const floorCase = instrument({ speedRadPerS: bench });
  const floorNow = more && open && step === 1 ? cycle(floorCase) : [], floorStill = more && open && step === 1 ? at(floorCase, periodOf(floorCase) / 4) : null;
  const floorCurve = more && open && step === 1 ? curvePoints(floorCase) : [];

  return <section className="try-velocity" data-testid="v04-experiment" aria-label="A machine on spring and damper mounts" data-step={step} data-time={(running ? t : 0).toFixed(4)} data-explored={explored} onKeyDown={space}>
    <nav className="v04-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}{kept.includes(s) ? <> <span className="v04-explored">Explored</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="v04-instruction">{INSTRUCTION[step]}</p>
    <div className="gear-controls"><Choice name="v04-guess" legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>

    <div className={step === 1 ? 'v04-stage v04-two' : 'v04-stage'}>{plot ? <div>{plot}</div> : null}{rig}</div>
    <p className="vel-observation" role="status" data-testid="v04-says">{says}</p>
    {step === 2 && played.size === 4 ? <p className="vel-observation" role="status" data-testid="v04-compare">{compareSentence()}</p> : null}

    <div className="vel-controls">
      <Button tone="primary" aria-disabled={!running || undefined} onClick={play} data-testid="v04-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="v04-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="v04-rate-badge">{rateText(rate)}</span>
      {step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="v04-next">Next: add damping</Button>
        : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="v04-next">Next: choose the mounts</Button>
          : <Link className="gear-link vel-next" to="/lab/V04/solve" data-testid="v04-next">Next: solved problems</Link>}
    </div>

    <div className="gear-controls">
      {step === 2 ? <>
        <Choice name="v04-damper" legend="Damper" options={DAMPERS.map((d) => [d.id, d.label] as const)} value={damper} onPick={(d) => { if (d !== damper) { commit({ damper: d }); hold(); } }} />
        <Choice name="v04-run-speed" legend="Speed" options={RUN_SPEEDS.map((s) => [s.id, s.label] as const)} value={speed} onPick={(s) => { if (s !== speed) { commit({ speed: s }); hold(); } }} />
      </> : null}
      {step === 3 ? <Choice name="v04-mount" legend="Mounts" options={MOUNTS.map((m) => [m.id, m.label] as const)} value={mount} onPick={(m) => { if (m !== mount) { commit({ mount: m }); hold(); } }} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {!open ? <p data-testid="v04-more-waits">{MORE_WAITS}</p> : null}
      {step === 1 && open ? <>
        <p data-testid="v04-begin">{beginSentence()}</p>
        <p data-testid="v04-peak">{peakSentence()}</p>
        <label className={whole ? 'gear-option picked v04-check' : 'gear-option v04-check'}><input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} data-testid="v04-whole" /><span className="gear-dot" aria-hidden="true" />Show the whole curve</label>
        <label className={logs ? 'gear-option picked v04-check' : 'gear-option v04-check'}><input type="checkbox" checked={logs} onChange={(e) => setLogs(e.target.checked)} data-testid="v04-logs" /><span className="gear-dot" aria-hidden="true" />Logarithmic view</label>
        {full || logs ? <label className={heavier ? 'gear-option picked v04-check' : 'gear-option v04-check'}><input type="checkbox" checked={heavier} onChange={(e) => setHeavier(e.target.checked)} data-testid="v04-heavier" /><span className="gear-dot" aria-hidden="true" />Add the heavy damper</label> : null}
        {full ? <LinePlot testId="v04-full" height={260} x={CURVE_X} y={TR_Y} lines={LINES} areas={[AREA]}
          series={[{ name: 'Light damper', points: upTo4(LIGHT_C) }, ...(heavier ? [{ name: 'Heavy damper', points: upTo4(HEAVY_C) }] : [])]}
          summary="The whole curve: near 1 for slow running, a high top near the natural speed, 1 at 1.41 times it and small beyond. Only steady values are shown." /> : null}
        {logs ? <LinePlot testId="v04-log" height={300} x={LOG_X} y={LOG_Y} lines={LINES} areas={[LOG_AREA]}
          series={[{ name: 'Light damper', points: logLine(LIGHT_C), dots: mine.filter((q): q is PlotPoint => q !== null && q[0] >= 0.1) }, ...(heavier ? [{ name: 'Heavy damper', points: logLine(HEAVY_C) }] : [])]}
          summary="The same curve on logarithmic axes, from a tenth of the natural frequency to ten times it: level near 1 when slow, a top at the natural frequency, then falling steadily." /> : null}
        {more ? <PlotTable caption="The machine at chosen speeds, steady running" columns={speedColumns} rows={TABLE_RPM.map(speedRow)} testId="v04-speeds" /> : null}
        {more && visited.size ? <PlotTable caption="Your points" columns={speedColumns} rows={[...visited].sort((a, b) => a - b).map(speedRow)} testId="v04-points" /> : null}
        {floorStill ? <section aria-label="A moving floor" data-testid="v04-floor">
          <h2 className="section-title">A moving floor</h2>
          <p>An instrument of 2 kg on mounts of 800 N/m and 16 N·s/m stands on a bench that moves 2 mm up and down.</p>
          <Choice name="v04-bench" legend="Bench speed" options={BENCH_SPEEDS.map((w) => [w, `${w} rad/s`] as const)} value={bench} onPick={setBench} />
          <p data-testid="v04-bench-says">{benchSentence(bench)}</p>
          <div className="v04-rigside"><RigPicture label={`The instrument at the instant the bench is highest. ${benchSentence(bench)}`} mass="2 kg" spring="800 N/m" yMm={1000 * floorStill.displacement!} benchMm={1000 * floorStill.baseDisplacement!} /></div>
          <LinePlot testId="v04-bench-trace" height={230} x={{ name: 'Time', unit: 's', min: 0, max: periodOf(floorCase) }} y={{ name: 'Displacement', unit: 'mm', min: -6, max: 6, step: 2 }}
            series={[{ name: 'Instrument x', points: traceOf(floorNow, 'displacement') }, { name: 'Bench y', points: traceOf(floorNow, 'baseDisplacement') }, { name: 'Stretch z', points: traceOf(floorNow, 'stretch') }]}
            summary={`One cycle of the bench, the instrument and the stretch of the mounts. ${benchSentence(bench)}`} />
          <LinePlot testId="v04-bench-curve" height={230} x={R_X} y={{ name: 'Times the bench motion', min: 0, max: 3, step: 1 }} lines={[{ axis: 'x', at: CROSSOVER_RATIO, label: 'r = √2' }]}
            series={[{ name: 'X/Y, instrument', points: ratioLine(floorCurve), dots: [[solved(floorCase).frequencyRatio, solved(floorCase).absoluteMotionRatio!]] }, { name: 'Z/Y, stretch', points: ratioLine(floorCurve, 'stretchRatio'), dots: [[solved(floorCase).frequencyRatio, solved(floorCase).stretchRatio!]] }]}
            summary="The instrument’s motion and the mount’s stretch, each as a multiple of the bench motion, against the frequency ratio." />
          <PlotTable caption="The instrument at three bench speeds" columns={benchColumns} rows={BENCH_SPEEDS.map(benchRow)} testId="v04-bench-table" />
        </section> : null}
      </> : null}
      {step === 2 && more ? <>
        {open ? <p data-testid="v04-parts">{partsSentence()}</p> : null}
        {open ? <LinePlot testId="v04-both" height={260} x={R_X} y={TR_Y} lines={[{ axis: 'y', at: 1, label: 'TR = 1' }, { axis: 'x', at: CROSSOVER_RATIO, label: 'r = √2' }]}
          series={[{ name: 'Light damper', points: ratioLine(curvePoints(machine({ dampingNsPerM: LIGHT_C }))) }, { name: 'Heavy damper', points: ratioLine(curvePoints(machine({ dampingNsPerM: HEAVY_C }))) }]}
          summary="Both curves cross at 1.41 times the natural frequency." /> : null}
        {forceShown ? <LinePlot testId="v04-trace" height={240} x={{ name: 'Time', unit: 's', min: 0, max: period }} y={{ name: 'Force', unit: 'N', min: -1250, max: 1250, step: 500 }}
          series={[{ name: 'Force on the floor', points: traceOf(samples, 'floorForce') }, { name: 'Shaking force', points: traceOf(samples, 'force') }, { name: 'Spring part', points: traceOf(samples, 'springForce') }, { name: 'Damper part', points: traceOf(samples, 'damperForce') }]}
          {...(watched && now ? { cursor: { x: t, ys: [now.floorForce!] } } : {})} summary={'One cycle of the forces. ' + described} /> : null}
      </> : null}
      {step === 3 && more && open ? <>
        <PlotTable caption="The three mounts at 600 rev/min" columns={mountColumns} rows={MOUNTS.map(mountRow)} testId="v04-mounts" />
        <LinePlot testId="v04-sink" height={220} x={{ name: 'Isolation', unit: '%', min: 0, max: 100, step: 20 }} y={{ name: 'Squeeze δst', unit: 'mm', min: 0, max: 50, step: 10 }}
          series={[{ name: 'Mounts with the rig’s damper', points: sinkCurve(), dots: mountPoints() }]}
          cursor={{ x: solved(caseOf(3, inputs)).isolationPercent!, ys: [1000 * solved(caseOf(3, inputs)).staticDeflectionM] }}
          summary="The curve rises ever more steeply: softer mounts sink further and isolate more. The three mounts are marked on it, and the line cursor is at the mounts on the stage." />
        <p data-testid="v04-rule">{quickRuleSentence()}</p>
      </> : null}

      <label className="gear-select">Playback speed<select value={rate} data-testid="v04-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: t, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      {running ? <NumberControl label="Time within the cycle" unit="s" text={typed ?? t.toFixed(3)} onText={scrub} min={0} max={Number(period.toFixed(3))} step={0.001} error={timeError} testId="v04-time" /> : null}
      <div className="vel-controls">
        {running ? <>
          <Button onClick={() => jump(t - period / 20)} data-testid="v04-back">Back one twentieth</Button>
          <Button onClick={() => jump(t + period / 20)} data-testid="v04-forward">Forward one twentieth</Button>
        </> : null}
        <Button disabled={!past.length} onClick={undo} data-testid="v04-undo">Undo</Button>
      </div>
      <dl className="vel-numbers" aria-label="The case on the stage">
        <div><dt>Mass m</dt><dd>100 kg</dd></div>
        <div><dt>Total mount stiffness k</dt><dd>{fig(stageCase.stiffnessNPerM / 1000, 0)} kN/m</dd></div>
        <div><dt>Total damping c</dt><dd>{stageCase.dampingNsPerM} N·s/m</dd></div>
        <div><dt>Shaking force F₀</dt><dd>200 N</dd></div>
        <div><dt>Running speed</dt><dd>{p ? `${fig((p.speedRadPerS * 60) / (2 * Math.PI), 0)} rev/min (${sig(p.speedRadPerS)} rad/s)` : '0 rev/min'}</dd></div>
      </dl>
      {more && step !== 1 && forceShown ? <PlotTable caption="One cycle of the case on the stage" columns={['t (s)', 'Shaking force (N)', 'x (mm)', 'Spring part (N)', 'Damper part (N)', 'Floor force (N)']}
        rows={samples.map((q) => [fig(q.timeS, 4), fig(q.force!, 1), fig(1000 * q.displacement!, 3), fig(q.springForce!, 1), fig(q.damperForce!, 1), fig(q.floorForce!, 1)])} testId="v04-table" /> : null}
      <p>Steady running only: the run-up is not computed. A shaking force of fixed size, ideal mounts and a rigid floor. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
