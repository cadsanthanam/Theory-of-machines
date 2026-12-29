// V05 Experiment: two masses joined by springs, then a machine with a tuned absorber (topic SSOT 3.3 and 4). Every number, position and
// force comes from model.ts through view.ts; this file holds the inputs, runs the clock and shows the sentences. It solves nothing.
// 1. The pair is started together, then opposite; each way of swinging draws its two traces.
// 2. Only the left mass is pulled and released; the swing passes to the other mass, quickly or, with a weak middle spring, slowly.
// 3. The spring of the small mass is stepped until the machine stands still; each setting tried adds a point to the curve.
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
import { PRESET } from './model';
import { RIG_H, RIG_W, Rig } from './Rig';
import type { RigProps } from './Rig';
import {
  AMPLITUDE_RANGE, AXIS_S, BEFORE_PULL, MORE_WAITS, CURVE_SCALE_MM, DISPLACEMENT_SCALE_MM, MACHINE, NINE_SETTINGS, NODE_FRACTION, OPPOSITE, SETTING_COLUMNS, SPRINGS, TOGETHER,
  RESPONSE_COLUMNS, TRACE_COLUMNS, TUNED_SPRING, VALUE_TIMES_S, WEAK_AXIS_S, WEAK_SPRING, absorberExplored, curvePoint, endSentence, equationText, fixed, freeOf, handOverSentence, mm, moreAbsorber, motionAt,
  placeText, productForm, pulled, released, responsePoints, responseRows, settingRow, sharesSentence, sig3, singleMassSentences, speeds, pairOf, springSentence, startSentence,
  steadyAt, stillSentence, trace, traceRows, traceUpTo, valueRows, visitedCurve, designedAbsorber, pulledChain,
} from './view';
import type { Start } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Find the two ways it swings'], [2, '2. Pull one mass only'], [3, '3. Tune the absorber']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Start the two masses together, then start them opposite.',
  2: 'Pull the left mass, hold the right one, and let both go.',
  3: 'Change the small spring until the machine stands still.',
};
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: which way will be faster?', ['Together', 'Opposite', 'The same']],
  2: ['My guess: what will the right mass do?', ['Stays still', 'Starts to swing', 'Takes over the whole swing']],
  3: ['My guess: what will the small spring do?', ['A stiffer spring is always better', 'One setting is best', 'The spring makes no difference']],
};
const STARTS: readonly (readonly [Start, string])[] = [['together', 'Together'], ['opposite', 'Opposite']];
/** How many times slower than real speed. */
const RATES = [4, 2, 1] as const;
type Rate = (typeof RATES)[number];
const rateText = (r: Rate) => (r === 1 ? 'Real speed' : `Slowed ${r} times`);
const WEAK_SPRING_LABEL = `Weak middle spring (${WEAK_SPRING} N/m)`;

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
function Stepper({ id, label, shown, spoken, min, max, step, value, onPick, down, up }: { id: string; label: string; shown: string; spoken: string; min: number; max: number; step: number; value: number; onPick: (v: number) => void; down: string; up: string }) {
  const set = (v: number) => onPick(Math.max(min, Math.min(max, v)));
  return <div className="vel-handle">
    <label htmlFor={id}>{label}: <span data-testid={id + '-text'}>{shown}</span></label>
    <div className="v05-step">
      <Button aria-label={down} onClick={() => set(value - step)} data-testid={id + '-down'}><Minus size={16} aria-hidden="true" /></Button>
      <input id={id} data-testid={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={spoken} onChange={(e) => set(Number(e.target.value))} />
      <Button aria-label={up} onClick={() => set(value + step)} data-testid={id + '-up'}><Plus size={16} aria-hidden="true" /></Button>
    </div>
  </div>;
}

interface Inputs { readonly start: Start; readonly pull: number | null; readonly weak: boolean; readonly spring: number }
const FIRST: Inputs = { start: 'together', pull: null, weak: false, spring: SPRINGS[0]! };
/** The free case of an activity; the pair at rest before anything is pulled. */
const freeCase = (step: Step, i: Inputs) => step === 1 ? (i.start === 'together' ? TOGETHER : OPPOSITE) : pulled(i.pull ?? 0, i.weak);
const axisOf = (step: Step, i: Inputs) => (step === 2 && i.weak ? WEAK_AXIS_S : AXIS_S);

/** The time typed into the box, or null when it is not a time from 0 to the end of the axis. */
const timeIn = (text: string, end: number): number | null => {
  const t = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(t) && t >= 0 && t <= end + 5e-4 ? Math.min(end, t) : null;
};

export function TryTwoDof() {
  const [search] = useSearchParams(), asked = search.get('case');
  const lab = useMemo(() => (asked === 'P002' ? pulledChain() : asked === 'P004' ? designedAbsorber() : null), [asked]);
  return lab ? <CaseRun key={asked} lab={lab} /> : <Activities />;
}

function Activities() {
  const [step, setStep] = useState<Step>(1), [inputs, setInputs] = useState<Inputs>(FIRST), [past, setPast] = useState<readonly Inputs[]>([]);
  // The time reached in the current case, and the furthest reached: a sentence that needs the motion to have happened reads the second.
  const [time, setTime] = useState<number | null>(null), [furthest, setFurthest] = useState(0), [playing, setPlaying] = useState(false), [chosenRate, setRate] = useState<Rate | null>(null);
  const [done, setDone] = useState<readonly Start[]>([]), [out, setOut] = useState(false), [freed, setFreed] = useState(false), [nudge, setNudge] = useState(false);
  const [visited, setVisited] = useState<readonly number[]>([SPRINGS[0]!]), [moved, setMoved] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [typed, setTyped] = useState<string | null>(null), [more, setMore] = useState(false);
  const [kept, setKept] = useState<readonly Step[]>([]);
  const grabbed = useRef(false);
  const clock = useRef({ from: 0, screen: 0 });
  const stage = useStageScale(RIG_W);
  const { start, pull, weak, spring } = inputs;

  const free = step !== 3, axis = axisOf(step, inputs);
  const rate: Rate = chosenRate ?? (step === 2 && weak ? 2 : 4);
  // The steady motion is shown first a quarter of a cycle in, where both masses are at the ends of their swings.
  const t = time ?? (free ? 0 : Math.PI / (2 * MACHINE.forcingRadPerS));
  const ended = free && t >= axis - 1e-9;
  const caseNow = useMemo(() => freeCase(step, inputs), [step, inputs]);
  const samples = useMemo(() => (free ? trace(caseNow, axis) : []), [free, caseNow, axis]);
  const now = free ? motionAt(caseNow, Math.min(t, axis)) : null;
  const other: Start = start === 'together' ? 'opposite' : 'together';
  const before = useMemo(() => (step === 1 && done.includes(other) ? trace(other === 'together' ? TOGETHER : OPPOSITE) : []), [step, done, other]);

  /** Moves the motion to a time of the current case and records what has been seen. */
  const reach = (to: number) => {
    setTime(to);
    const far = Math.max(furthest, to);
    setFurthest(far);
    if (step === 1 && far >= axis - 1e-9 && !done.includes(start)) setDone([...done, start]);
    if (step === 2 && freed && pull !== null && released(far, weak)) setOut(true);
  };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const to = clock.current.from + clock.current.screen / rate;
    if (!free) { setTime(to % AXIS_S); return; }
    if (to >= axis) { setPlaying(false); reach(axis); } else reach(to);
  });

  const stop = () => { setPlaying(false); setTyped(null); };
  const restart = () => { stop(); setTime(null); setFurthest(0); setNudge(false); };
  const commit = (patch: Partial<Inputs>) => { setPast([...past, inputs]); setInputs({ ...inputs, ...patch }); };
  const run = (from: number) => { clock.current = { from, screen: 0 }; setTyped(null); setPlaying(true); };
  const release = () => {
    if (pull === null) { setNudge(true); return; }
    setFreed(true); setFurthest(0); setTime(0); setNudge(false); run(0);
  };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (ended) return;
    if (step === 2 && !freed) { release(); return; }
    if (step === 3) setMoved(true);
    run(t);
  };
  const pickStart = (s: Start) => { if (s === start) return; commit({ start: s }); restart(); };
  const pickPull = (p: number) => { if (p === pull) return; commit({ pull: p }); setFreed(false); restart(); };
  /** Dragging the left mass: one drag is one change that Undo takes back. */
  const drag = (p: number) => {
    if (p === pull) return;
    if (!grabbed.current) { grabbed.current = true; pickPull(p); return; }
    setInputs({ ...inputs, pull: p }); setFreed(false); restart();
  };
  const pickWeak = (w: boolean) => { if (w === weak) return; commit({ weak: w }); setRate(null); setFreed(false); restart(); };
  const pickSpring = (k: number) => {
    if (k === spring) return;
    commit({ spring: k });
    setMoved(true); setTyped(null);
    if (!visited.includes(k)) setVisited([...visited, k]);
  };
  const reset = () => { restart(); setInputs(FIRST); setPast([]); setGuess(null); setRate(null); setDone([]); setOut(false); setFreed(false); setVisited([SPRINGS[0]!]); setMoved(false); };
  const go = (s: Step) => { if (s === step) return; setStep(s); reset(); };
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setPast(past.slice(0, -1)); setInputs(last); setFreed(false); restart(); };
  const jump = (to: number) => {
    stop();
    if (step === 2 && !freed) { if (pull === null) { setNudge(true); return; } setFreed(true); }
    const at = Math.max(0, Math.min(axis, to));
    if (step === 3) { setMoved(true); setTime(at); return; }
    // Called from the button that releases too, so the release is taken as done here.
    setTime(at);
    const far = Math.max(furthest, at);
    setFurthest(far);
    if (step === 1 && far >= axis - 1e-9 && !done.includes(start)) setDone([...done, start]);
    if (step === 2 && released(far, weak)) setOut(true);
  };
  const scrub = (text: string) => {
    const value = timeIn(text, axis);
    if (value !== null) jump(value);
    else stop();
    setTyped(text);
  };
  const timeError = typed === null || timeIn(typed, axis) !== null ? undefined : `Type a time from 0 to ${axis.toFixed(3)} s. The drawing still shows ${t.toFixed(3)} s.`;
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); play(); } };

  const explored = step === 1 ? done.length === 2 : step === 2 ? out : absorberExplored(visited);
  // An activity stays marked explored for the visit (SSOT 3.3).
  if (explored && !kept.includes(step)) setKept([...kept, step]);
  // What answers the guess appears once the learner has guessed or has done what the guess is about. The guess stays optional.
  const open = guess !== null || explored;
  const says = step === 1 ? (done.includes(start) && furthest >= axis - 1e-9 ? startSentence(start) : '')
    : step === 2 ? (freed && pull !== null && released(furthest, weak) ? handOverSentence(pull, weak) : nudge ? BEFORE_PULL : '')
      : moved ? springSentence(spring) : '';

  // ── The rig ───────────────────────────────────────────────────────────────────────────────────────────────────────
  const steady = step === 3 ? steadyAt(spring, t) : null;
  const x1 = steady ? steady.x1Mm : mm(now!.x1), x2 = steady ? steady.x2Mm : mm(now!.x2);
  const described = steady
    ? `The machine ${placeText(x1)} and the small mass ${placeText(x2)}, in the steady swing under the shaking force.`
    : step === 2 && pull === null ? 'Two masses at rest on a guide, joined by a middle spring and each held to a wall by a spring.'
      : `Mass 1 ${placeText(x1)}, mass 2 ${placeText(x2)}, ${fixed(now!.timeS, 2)} s after release.`;
  const rigProps: Omit<RigProps, 'u'> = steady
    ? { x1Mm: x1, x2Mm: x2, masses: [`${sig3(MACHINE.mass1Kg)} kg`, `${sig3(MACHINE.mass2Kg)} kg`], walls: 1, small: true, force: steady.force }
    : { x1Mm: x1, x2Mm: x2, masses: [`${sig3(PRESET.mass1Kg)} kg`, `${sig3(PRESET.mass2Kg)} kg`], springs: { left: `${PRESET.springLeftNPerM} N/m` }, ...(more && open && step === 1 && start === 'opposite' ? { node: NODE_FRACTION } : {}) };
  const rig = <div className="v05-rigside">
    <svg ref={stage.svg} className={step === 2 && !freed ? 'vel-stage v05-drag-stage' : 'vel-stage'} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={described} data-testid="v05-rig" data-x1={x1.toFixed(3)} data-x2={x2.toFixed(3)}>
      <Rig {...rigProps} u={stage.u} {...(step === 2 && !freed ? { onDrag: drag, onGrab: () => { grabbed.current = false; } } : {})} />
    </svg>
    {step === 1 ? <p className="vel-note" data-testid="v05-start">{start === 'together' ? `Both masses start ${fixed(mm(TOGETHER.x10M), 0)} mm to the right.` : `Mass 1 starts ${fixed(mm(OPPOSITE.x10M), 0)} mm to the right and mass 2 ${fixed(mm(Math.abs(OPPOSITE.x20M)), 0)} mm to the left.`}</p> : null}
    {step === 2 ? <>
      <p className="vel-note" data-testid="v05-start">{pull === null ? 'Both masses are at rest.' : `Mass 1 is pulled ${pull} mm and mass 2 is held at rest${freed ? '; both have been let go' : ''}.`}</p>
      <Stepper id="v05-pull" label="Pull on the left mass" shown={pull === null ? 'not pulled' : `${pull} mm`} spoken={pull === null ? 'not pulled' : `${pull} millimetres`} min={1} max={10} step={1} value={pull ?? 10}
        onPick={pickPull} down="Pull 1 mm less" up="Pull 1 mm more" />
    </> : null}
    {step === 3 ? <Stepper id="v05-spring" label="Spring of the small mass" shown={`${spring} N/m`} spoken={`${spring} newtons per metre`} min={SPRINGS[0]!} max={SPRINGS.at(-1)!} step={100} value={spring}
      onPick={pickSpring} down="Softer spring" up="Stiffer spring" /> : null}
  </div>;

  // ── The plot ──────────────────────────────────────────────────────────────────────────────────────────────────────
  const names = (s: Start) => (s === 'together' ? 'together' : 'opposite');
  const traces = (): { name: string; points: (PlotPoint | null)[]; faint?: boolean; dots?: PlotPoint[] }[] => {
    const one = traceUpTo(samples, now!, 'x1'), two = traceUpTo(samples, now!, 'x2');
    // When both move exactly alike the second trace lies on the first: dots at its turning points keep it visible.
    const peaks = step === 1 && start === 'together' ? two.filter(([, v], i) => i > 0 && i < two.length - 1 && Math.abs(v) >= Math.abs(two[i - 1]![1]) && Math.abs(v) > Math.abs(two[i + 1]![1])) : [];
    const series: ReturnType<typeof traces> = [{ name: 'Mass 1', points: one }, { name: 'Mass 2', points: two, ...(peaks.length ? { dots: peaks } : {}) }];
    if (before.length) series.push(
      { name: `Mass 1, ${names(other)}`, points: before.map((q) => [q.timeS, mm(q.x1)] as const), faint: true },
      { name: `Mass 2, ${names(other)}`, points: before.map((q) => [q.timeS, mm(q.x2)] as const), faint: true });
    return series;
  };
  const plot = free
    ? <LinePlot testId="v05-trace" height={260} x={{ name: 'Time', unit: 's', min: 0, max: axis, step: axis > 2 ? 1 : 0.2 }} y={{ name: 'Displacement', unit: 'mm', min: -DISPLACEMENT_SCALE_MM, max: DISPLACEMENT_SCALE_MM, step: 5 }}
      series={traces()} {...(now!.timeS > 0 ? { cursor: { x: now!.timeS, ys: [x1, x2] } } : {})}
      summary={`The displacements of the two masses against time. ${described}`} />
    : <div>
      <LinePlot testId="v05-curve" height={300} x={{ name: 'Absorber spring', unit: 'N/m', min: SPRINGS[0]!, max: SPRINGS.at(-1)!, step: 200 }} y={{ name: 'Machine swing', unit: 'mm', min: 0, max: CURVE_SCALE_MM, step: 5 }}
        series={[{ name: 'Your points', points: visitedCurve(visited), dots: visitedCurve(visited).filter((q): q is PlotPoint => q !== null) }]}
        lines={visited.includes(TUNED_SPRING) ? [{ axis: 'x', at: TUNED_SPRING, label: 'still' }] : []} cursor={{ x: spring, ys: [curvePoint(spring).swingMm] }}
        summary={`The size of the machine’s swing for each absorber spring you have tried.${' ' + springSentence(spring)}`} />
      {visited.includes(TUNED_SPRING) ? <p className="v05-sides" data-testid="v05-sides"><span>← in step with the force</span><span>opposite to the force →</span></p> : null}
    </div>;

  return <section className="try-velocity" data-testid="v05-experiment" aria-label="Two masses joined by springs" data-step={step} data-time={t.toFixed(4)} data-explored={explored} onKeyDown={space}>
    <nav className="v05-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}{kept.includes(s) ? <> <span className="v05-explored">Explored</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="v05-instruction">{INSTRUCTION[step]}</p>
    <div className="gear-controls"><Choice name="v05-guess" legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>

    <div className={free ? 'v05-stage' : 'v05-stage v05-curvefirst'}>{free ? <>{rig}<div>{plot}</div></> : <>{plot}{rig}</>}</div>
    <p className="vel-observation" role="status" data-testid="v05-says">{says}</p>
    {ended ? <p className="vel-note" role="status" data-testid="v05-end">{endSentence}</p> : null}

    <div className="vel-controls">
      <Button tone="primary" aria-disabled={ended || undefined} onClick={play} data-testid="v05-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="v05-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step === 2 ? <Button aria-disabled={pull === null || undefined} onClick={release} data-testid="v05-release">Release</Button> : null}
      <span className="vel-badge" data-testid="v05-rate-badge">{rateText(rate)}{step === 3 ? ', steady swing' : ''}</span>
      {step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="v05-next">Next: pull one mass</Button>
        : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="v05-next">Next: tune the absorber</Button>
          : <Link className="gear-link vel-next" to="/lab/V05/solve" data-testid="v05-next">Next: solved problems</Link>}
    </div>

    <div className="gear-controls">
      {step === 1 ? <Choice name="v05-way" legend="Start" options={STARTS} value={start} onPick={pickStart} /> : null}
      {step === 2 ? <label className={weak ? 'gear-option picked v05-check' : 'gear-option v05-check'}><input type="checkbox" checked={weak} onChange={(e) => pickWeak(e.target.checked)} data-testid="v05-weak" /><span className="gear-dot" aria-hidden="true" />{WEAK_SPRING_LABEL}</label> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {more && !open ? <p data-testid="v05-more-waits">{MORE_WAITS}</p> : null}
      {more && open && step === 1 ? <>
        <p data-testid="v05-equation">The frequency equation: {equationText()}</p>
        <p>The shape X₂/X₁ is +1 when the masses move together and −1 when they move opposite ways.</p>
        <p data-testid="v05-node">In the opposite way the middle of the middle spring stays still: it is the node, marked on the drawing when Opposite is chosen.</p>
        {singleMassSentences().map((s) => <p key={s} data-testid="v05-single">{s}</p>)}
      </> : null}
      {more && open && step === 2 && pull !== null ? <TwoWays pullMm={pull} weak={weak} axis={axis} samples={samples} /> : null}
      {more && step === 2 && pull === null ? <p>{BEFORE_PULL}</p> : null}
      {more && open && step === 3 ? <AbsorberMore spring={spring} visited={visited} /> : null}

      <label className="gear-select">Playback speed<select value={rate} data-testid="v05-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: t, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      <NumberControl label={free ? 'Time after release' : 'Time within the steady swing'} unit="s" text={typed ?? t.toFixed(3)} onText={scrub} min={0} max={Number(axis.toFixed(3))} step={0.001} error={timeError} testId="v05-time" />
      <div className="vel-controls">
        <Button onClick={() => jump(t - axis / 20)} data-testid="v05-back">Back one twentieth</Button>
        <Button onClick={() => jump(t + axis / 20)} data-testid="v05-forward">Forward one twentieth</Button>
        <Button disabled={!past.length} onClick={undo} data-testid="v05-undo">Undo</Button>
      </div>
      <dl className="vel-numbers" aria-label="The case on the stage">
        {free ? <>
          <div><dt>Masses m₁, m₂</dt><dd>{PRESET.mass1Kg} kg, {PRESET.mass2Kg} kg</dd></div>
          <div><dt>End springs kA, kB</dt><dd>{PRESET.springLeftNPerM} N/m, {PRESET.springRightNPerM} N/m</dd></div>
          <div><dt>Middle spring kc</dt><dd>{caseNow.springMiddleNPerM} N/m</dd></div>
          <div><dt>Start x₁, x₂</dt><dd>{fixed(mm(caseNow.x10M), 0)} mm, {fixed(mm(caseNow.x20M), 0)} mm</dd></div>
          <div><dt>Natural frequencies</dt><dd>{speeds(pairOf(caseNow)).map((w) => fixed(w, 1)).join(' and ')} rad/s</dd></div>
        </> : <>
          <div><dt>Machine m₁, mounts kA</dt><dd>{MACHINE.mass1Kg} kg, {MACHINE.springLeftNPerM} N/m</dd></div>
          <div><dt>Small mass m₂, spring</dt><dd>{MACHINE.mass2Kg} kg, {spring} N/m</dd></div>
          <div><dt>Shaking force F₀</dt><dd>{MACHINE.forceAmplitudeN} N</dd></div>
          <div><dt>Forcing speed ω</dt><dd>{MACHINE.forcingRadPerS} rad/s ({sig3((MACHINE.forcingRadPerS * 30) / Math.PI)} rev/min)</dd></div>
        </>}
      </dl>
      {more && open && step === 1 ? <PlotTable caption="The trace at every fiftieth sample" columns={TRACE_COLUMNS} rows={traceRows(samples)} testId="v05-table" /> : null}
      <p>No damping anywhere, massless springs and two masses only: the values belong to this model, not to a measured machine. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}

/** A free motion after a pull, as the sum of the two ways of swinging. */
function TwoWays({ pullMm, weak, axis, samples }: { pullMm: number; weak: boolean; axis: number; samples: ReturnType<typeof trace> }) {
  const [a, b] = freeOf(pulled(pullMm, weak)).modeShares!;
  const part = (i: 0 | 1): PlotPoint[] => samples.map((q) => [q.timeS, mm(q.modeParts![i][0])]);
  const rows = valueRows(pullMm, weak);
  return <>
    <p data-testid="v05-shares">{sharesSentence(pullMm)}</p>
    <p data-testid="v05-product">Added together the two ways give {productForm(pullMm, weak)}.</p>
    <LinePlot testId="v05-parts" height={260} x={{ name: 'Time', unit: 's', min: 0, max: axis, step: axis > 2 ? 1 : 0.2 }} y={{ name: 'Mass 1', unit: 'mm', min: -DISPLACEMENT_SCALE_MM, max: DISPLACEMENT_SCALE_MM, step: 5 }}
      series={[{ name: 'Mass 1', points: samples.map((q) => [q.timeS, mm(q.x1)] as const) }, { name: `Together part, ${fixed(mm(a), 2)} mm`, points: part(0) }, { name: `Opposite part, ${fixed(mm(b), 2)} mm`, points: part(1) }]}
      summary="The motion of mass 1 and the two parts that add up to it, one for each way of swinging." />
    <PlotTable caption={`Both masses at ${VALUE_TIMES_S.map((t) => t.toFixed(2)).join(', ')} s`} columns={['t (s)', 'x₁ (mm)', 'x₂ (mm)']} rows={rows.map((r) => [r.t.toFixed(2), fixed(r.x1Mm, 2), fixed(r.x2Mm, 2)])} testId="v05-values" />
    <PlotTable caption={`The trace at every fiftieth sample, up to ${fixed(axis, 2)} s`} columns={TRACE_COLUMNS} rows={traceRows(samples)} testId="v05-table" />
  </>;
}
/** The nine settings, the learner's own, the two new resonances and what the steady swing leaves out. */
function AbsorberMore({ spring, visited }: { spring: number; visited: readonly number[] }) {
  const points = useMemo(() => responsePoints(), []), [low, high] = pairOf({ ...pulled(0), mass1Kg: MACHINE.mass1Kg, mass2Kg: MACHINE.mass2Kg, springLeftNPerM: MACHINE.springLeftNPerM, springMiddleNPerM: TUNED_SPRING, springRightNPerM: 0 }).modes;
  return <>
    <PlotTable caption="The swing at nine settings" columns={SETTING_COLUMNS} rows={NINE_SETTINGS.map(settingRow)} testId="v05-nine" />
    <PlotTable caption="The settings you have tried" columns={SETTING_COLUMNS} rows={[...visited].sort((x, y) => x - y).map(settingRow)} testId="v05-points" />
    {moreAbsorber().map((s) => <p key={s} data-testid="v05-remark">{s}</p>)}
    {spring === TUNED_SPRING ? <p data-testid="v05-still">{stillSentence}</p> : null}
    <LinePlot testId="v05-response" height={260} x={{ name: 'Forcing speed', unit: 'rad/s', min: AMPLITUDE_RANGE.from, max: AMPLITUDE_RANGE.to, step: 2 }} y={{ name: 'Machine swing', unit: 'mm', min: 0, max: CURVE_SCALE_MM, step: 5 }}
      series={[{ name: `With the ${TUNED_SPRING} N/m spring`, points }]}
      lines={[{ axis: 'x', at: low.naturalFrequencyRadPerS, label: `${fixed(low.naturalFrequencyRadPerS, 1)} rad/s` }, { axis: 'x', at: MACHINE.forcingRadPerS, label: 'running' }, { axis: 'x', at: high.naturalFrequencyRadPerS, label: `${fixed(high.naturalFrequencyRadPerS, 1)} rad/s` }]}
      summary={`With the ${TUNED_SPRING} N/m spring the machine is still at the running speed, and has no steady swing at two new speeds, one below and one above it.`}
      table={{ caption: 'The swing at chosen forcing speeds', columns: RESPONSE_COLUMNS, rows: responseRows(), testId: 'v05-response-table' }} />
  </>;
}
