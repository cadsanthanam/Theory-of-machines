// V02 Experiment: one rig, one time axis and three activities (topic SSOT 3.3 and 4). Every number and every position comes from model.ts
// through view.ts; this file holds the inputs, runs the clock and shows the sentences. It solves nothing.
// A chosen pull or damper holds the block at time 0; Play lets it go. A run counts once it has been watched far enough; in the second
// activity the last other damper watched stays as the dashed line. In the third the whole trace is drawn before two tops are marked.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotSeries } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { DragArea, PER_MM, RIG_H, RIG_W, Rig } from './Rig';
import { CASES } from './content';
import {
  AXIS_END, MORE_WAITS, axisOf, limitOf, problemSentence, DAMPERS, DAMPER_CHOICES, DRAG_MM, MEASURE_C, positionTable, PULLS_MM, PULL_STOP, RATES, RIG, ZERO_PULL,
  at, bandColumns, bandRows, compareSentence, damperOf, damperSentence, falls, fig, justUnderSentence, legendName, lineOf, measureSentence, plotSummary, pullText, rateText, sameCase, samples,
  shortFormSentence, sig, solved, stageText, tableColumns, tableRows, topCurve, topDots, topText, topsListSentence, topsSentence, traceUpTo, watchedAfter, withDamper,
} from './view';
import type { Case, Damper, Rate } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Watch it die away'], [2, '2. Try three dampers'], [3, '3. Measure the damping']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Let the mass go and watch the top of each swing.',
  2: 'Fit each damper in turn and let the mass go.',
  3: 'Mark two tops of the trace and work out the damping ratio.',
};
const GUESS: Record<1 | 2, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: how does each top compare with the one before?', ['The same fraction', 'The same millimetres', 'No pattern']],
  2: ['My guess: which damper brings the mass back soonest?', ['Light', 'Critical', 'Heavy']],
};
const startOf = (s: Step): Case => (s === 3 ? withDamper(MEASURE_C) : RIG);
const STEP_S = 0.01;
const DAMPER_KEYS = Object.keys(DAMPERS) as Damper[];
const axesOf = (c: Case) => ({
  x: { name: 'Time', unit: 's', min: 0, max: axisOf(c), step: axisOf(c) > 2 ? 1 : 0.25 },
  y: { name: 'Displacement', unit: 'mm', min: -limitOf(c), max: limitOf(c), step: limitOf(c) > 40 ? 20 : limitOf(c) > 25 ? 10 : 5 },
});
/** The band the settling times are measured against. */
const BAND = { areas: [{ points: [[0, 1], [axisOf(RIG), 1]] as const, level: -1 }], lines: [{ axis: 'y' as const, at: 1, label: 'within 1 mm' }] };
/** The blocks a solved problem may put on the rig (?case=, SSOT 3.4). A problem with several dampers or starts offers each. */
const PROBLEM_CASES: Readonly<Record<string, { readonly name: string; readonly of: string; readonly parts: readonly (readonly [string, Case])[] }>> = {
  P001: { name: 'Worked example 1', of: 'worked example 1', parts: [['40 N·s/m', CASES.P001]] },
  P004: { name: 'Worked example 3', of: 'worked example 3', parts: [['(a) 160 N·s/m', CASES.P004a], ['(b) 400 N·s/m', CASES.P004b], ['(c) 160 N·s/m, thrown', CASES.P004c]] },
  P005: { name: 'Practice 1', of: 'practice problem 1', parts: [['90 N·s/m', CASES.P005]] },
  P007: { name: 'Practice 3', of: 'practice problem 3', parts: [['8 N·s/m', CASES.P007light], ['20 N·s/m', CASES.P007critical], ['52 N·s/m', CASES.P007heavy]] },
};
const problemOf = (c: Case) => Object.values(PROBLEM_CASES).find((x) => x.parts.some(([, part]) => sameCase(part, c))) ?? null;

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

/** The time typed into the box, or null when it is not a time from 0 to the end of the axis. */
const timeIn = (text: string, end: number): number | null => {
  const t = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(t) && t >= 0 && t <= end + 5e-4 ? Math.min(end, t) : null;
};

export function TryDamping() {
  const [search] = useSearchParams(), asked = search.get('case');
  const [explored, setExplored] = useState<readonly Step[]>([]);
  const [step, setStep] = useState<Step>(1), [now, setNow] = useState<Case>(() => (asked ? PROBLEM_CASES[asked]?.parts[0]![1] : undefined) ?? RIG), [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]);
  const [watched, setWatched] = useState<readonly Case[]>([]), [seen, setSeen] = useState(false), [past, setPast] = useState<readonly Case[]>([]);
  const [guess, setGuess] = useState<string | null>(null), [typed, setTyped] = useState<string | null>(null), [more, setMore] = useState(false);
  const [stopped, setStopped] = useState(false), [through, setThrough] = useState(false);
  const [first, setFirst] = useState<number | null>(null), [second, setSecond] = useState<number | null>(null), [compared, setCompared] = useState('');
  const clock = useRef({ from: 0, screen: 0 });
  const rigStage = useStageScale(RIG_W);

  const problem = step === 1 ? problemOf(now) : null, axis = axisOf(now);
  const out = useMemo(() => solved(now), [now]), all = useMemo(() => samples(now), [now]), q = at(now, time);
  const ready = useMemo(() => watchedAfter(now), [now]);
  // In the second activity the last other damper watched stays on the axes.
  const before = step === 2 ? [...watched].reverse().find((c) => !sameCase(c, now)) ?? null : null;
  const beforeLine = useMemo(() => (before ? lineOf(samples(before)) : null), [before]);
  const table = useMemo(() => (more ? <PlotTable caption="The motion at equal steps of time" columns={tableColumns} rows={tableRows(all)} testId="v02-table" /> : null), [more, all]);
  const threeLines = useMemo(() => (more && step === 2 ? DAMPER_CHOICES.map(([d, name]) => ({ name, points: lineOf(samples(withDamper(DAMPERS[d]))) })) : null), [more, step]);

  /** Move to a time on the axis. A run watched far enough is remembered. */
  const moveTo = (t: number) => {
    setTime(t);
    if (seen || t < ready - 1e-9) return;
    setSeen(true);
    // A block that a solved problem put on the rig is not one of the learner's runs of the rig.
    if (now.x0M !== 0 && !problemOf(now)) setWatched((list) => [...list.filter((c) => !sameCase(c, now)), now]);
  };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const t = Math.min(axis, clock.current.from + clock.current.screen / rate);
    moveTo(t);
    if (t >= axis) setPlaying(false);
  });

  const stop = () => { setPlaying(false); setTyped(null); };
  const hold = (next: Case) => { stop(); setNow(next); setTime(0); setSeen(false); };
  const choose = (next: Case) => { if (sameCase(next, now)) { if (time > 0) hold(next); return; } setPast([...past, now]); hold(next); };
  const pull = (mm: number, pastLimit = false) => { setStopped(pastLimit); choose({ ...now, x0M: mm / 1000 }); };
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setPast(past.slice(0, -1)); setStopped(false); hold(last); };
  const clearMarks = () => { setFirst(null); setSecond(null); setCompared(''); };
  const reset = (s: Step = step) => { hold(startOf(s)); setPast([]); setGuess(null); setStopped(false); setThrough(false); clearMarks(); };
  const go = (s: Step) => { if (s === step) return; setStep(s); reset(s); setWatched([]); };
  const atEnd = time >= axis;
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (atEnd) return;
    clock.current = { from: time, screen: 0 };
    setTyped(null); setStopped(false); setPlaying(true);
  };
  const jump = (t: number) => { setPlaying(false); setTyped(null); moveTo(Math.max(0, Math.min(axis, t))); };
  const scrub = (text: string) => {
    const t = timeIn(text, axis);
    setPlaying(false); setTyped(text);
    if (t !== null) moveTo(t);
  };
  const timeError = typed === null || timeIn(typed, axis) !== null ? undefined : `Type a time from 0 to ${axis.toFixed(3)} s. The drawing still shows ${time.toFixed(3)} s.`;
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); play(); } };

  const x0Mm = Math.round(1000 * now.x0M), xMm = 1000 * q.displacement, damper = damperOf(now);
  const massText = now.massKg === RIG.massKg ? '2.50 kg' : `${now.massKg} kg`;
  const allThree = DAMPER_KEYS.every((d) => watched.some((c) => c.dampingNsPerM === DAMPERS[d]));
  // What answers the guess appears once the learner has guessed or has done what the guess is about. The guess stays optional. The third activity has no guess.
  const open = step === 3 || problem !== null || guess !== null || (step === 1 ? watched.length > 0 : allThree);
  const seenSays = step === 2 ? (seen && damper ? damperSentence(damper) : '') : step === 1 && seen ? (problem ? problemSentence(now) : topsSentence()) : '';
  // An activity is explored once its action has been done (SSOT 3.3). It stays explored for the visit.
  const done = step === 1 ? watched.length > 0 : step === 2 ? allThree : compared.startsWith('Tops ');
  if (done && !explored.includes(step)) setExplored([...explored, step]);
  const problemName = (c: Case) => { const x = problemOf(c); return x ? x.name : legendName(c); };
  // A tap on a dot marks a top: the first, then the second; a third tap starts again.
  const pickTop = (i: number) => { setCompared(''); if (first === null || second !== null) { setFirst(i); setSecond(null); } else setSecond(i); };
  const says = step === 3 ? compared
    : x0Mm === 0 ? ZERO_PULL
      : stopped ? PULL_STOP
        : seenSays;

  const curveThrough: PlotSeries = { name: 'Curve through the tops', points: topCurve(all) };
  const series: PlotSeries[] = step === 3 ? [{ name: legendName(now), points: lineOf(all), dots: topDots(now, axis).slice(0, 4) }]
    : [{ name: problemName(now), points: time > 0 ? traceUpTo(now, all, time) : [], dots: step === 1 && time > 0 ? topDots(now, time) : [] },
      ...(before && beforeLine ? [{ name: legendName(before), points: beforeLine }] : [])];
  if (through && step !== 2 && out.regime === 'under-damped') series.push(curveThrough);
  const tops3 = step === 3 ? topDots(now, axis).slice(0, 4) : [];
  const trace = <LinePlot testId="v02-trace" height={250} {...axesOf(now)} series={series}
    {...(step === 2 ? BAND : step === 3 ? { lines: tops3.map(([t], i) => ({ axis: 'x' as const, at: t, label: String(i + 1) })) } : {})}
    {...(step === 3 ? { pick: { series: 0, chosen: [first, second].filter((i): i is number => i !== null), onPick: pickTop } } : {})}
    {...(time > 0 ? { cursor: { x: time, ys: [xMm] } } : {})} summary={plotSummary(now, step === 3 ? axis : time, before)} />;
  const topChoices = step === 3 ? tops3.map((_, i) => [i, topText(now, i)] as const) : [];
  const fall = step === 1 ? falls(now).map(sig) : [];

  return <section className="try-velocity" data-testid="v02-experiment" aria-label="A damped block on a spring" data-step={step} data-time={time.toFixed(4)} onKeyDown={space}>
    <nav className="v02-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}{explored.includes(s) ? <> <span className="v02-explored">Explored</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="v02-instruction">{problem ? 'Press Play to let this block go.' : INSTRUCTION[step]}</p>
    {problem ? <p className="vel-note" data-testid="v02-case">On the rig: the block of {problem.of}{limitOf(now) > 25 ? ', with the pull drawn to a smaller scale' : ''}. Reset this brings back the rig of the lesson.</p> : null}
    {step === 3 || problem ? null : <div className="gear-controls"><Choice name="v02-guess" legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>}

    <div className="v02-stage">
      <div>
        <svg ref={rigStage.svg} className={step === 1 && time === 0 && !problem ? 'vel-stage v02-drag-stage' : 'vel-stage'} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={stageText(now, q)} data-testid="v02-rig" data-x={xMm.toFixed(3)}>
          <Rig xMm={xMm} mass={massText} spring={`${now.stiffnessNPerM} N/m`} u={rigStage.u} perMm={PER_MM * Math.min(1, DRAG_MM / Math.max(1, Math.abs(x0Mm)))} />
          {step === 1 && time === 0 && !problem ? <DragArea xMm={xMm} limitMm={DRAG_MM} onPull={pull} /> : null}
        </svg>
        {step === 1 && !problem ? <div className="vel-handle">
          <label htmlFor="v02-pull">Pull of the block: <span data-testid="v02-pull-text">{pullText(x0Mm)}</span></label>
          <input id="v02-pull" type="range" min={-DRAG_MM} max={DRAG_MM} step={1} value={x0Mm} aria-valuetext={pullText(x0Mm)} onChange={(e) => pull(Number(e.target.value))}
            onKeyDown={(e) => { if (x0Mm === DRAG_MM && ['ArrowRight', 'ArrowUp', 'End'].includes(e.key)) setStopped(true); }} />
        </div> : null}
      </div>
      <div>{trace}</div>
    </div>
    <p className="vel-observation" role="status" data-testid="v02-says">{says}</p>
    {step === 2 && allThree ? <p className="vel-observation" role="status" data-testid="v02-compare">{compareSentence()}</p> : null}
    {atEnd ? <p className="vel-note" role="status" data-testid="v02-end">{AXIS_END}</p> : null}

    <div className="vel-controls">
      {step === 3 ? <Button onClick={() => setCompared(measureSentence(now, first, second))} data-testid="v02-do-compare">Compare</Button> : null}
      <Button tone="primary" aria-disabled={atEnd || undefined} onClick={play} data-testid="v02-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => reset()} data-testid="v02-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="v02-rate-badge">{rateText(rate)}</span>
      {step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="v02-next">Next: try three dampers</Button>
        : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="v02-next">Next: measure the damping</Button>
          : <Link className="gear-link vel-next" to="/lab/V02/solve" data-testid="v02-next">Next: solved problems</Link>}
    </div>

    <div className="gear-controls">
      {problem && problem.parts.length > 1 ? <Choice name="v02-part" legend="Part of the problem" options={problem.parts.map(([text], i) => [i, text] as const)} value={problem.parts.findIndex(([, part]) => sameCase(part, now))} onPick={(i) => choose(problem.parts[i]![1])} /> : null}
      {step === 1 && !problem ? <Choice name="v02-pulls" legend="Pull to the right" options={PULLS_MM.map((mm) => [mm, `${mm} mm`] as const)} value={(PULLS_MM as readonly number[]).includes(x0Mm) ? x0Mm : null} onPick={(mm) => pull(mm)} /> : null}
      {step === 2 ? <Choice name="v02-damper" legend="Damper" options={DAMPER_CHOICES} value={damper} onPick={(d) => choose(withDamper(DAMPERS[d]))} /> : null}
      {step === 3 ? <>
        <Choice name="v02-first" legend="First top" options={topChoices} value={first} onPick={(i) => { setFirst(i); setCompared(''); }} />
        <Choice name="v02-second" legend="Second top" options={topChoices} value={second} onPick={(i) => { setSecond(i); setCompared(''); }} />
      </> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {!open ? <p data-testid="v02-more-waits">{MORE_WAITS}</p> : null}
      {step === 1 ? <>
        {problem ? null : <p data-testid="v02-ratio">The critical damper for this rig is cc = 2√(k m) = {sig(solved(RIG).criticalDampingNsPerM)} N·s/m, so this damper has ζ = {sig(solved(RIG).dampingRatio)}. δ = {sig(solved(RIG).logDecrement!)}.</p>}
        {open && fall.length === 3 ? <>
          <p data-testid="v02-tops">{topsListSentence(now)}</p>
          <details className="v02-why"><summary>Is the fall the same number of millimetres each time?</summary><p data-testid="v02-falls">No: {fall[0]} mm, then {fall[1]} mm, then {fall[2]} mm. The fraction stays the same.</p></details>
        </> : null}
      </> : null}
      {step === 2 ? <>
        <p>Damping ratio ζ = c/cc: {DAMPER_KEYS.map((d) => `${d} ${sig(solved(withDamper(DAMPERS[d])).dampingRatio)}`).join(', ')}.</p>
        {open && threeLines ? <LinePlot testId="v02-three" height={250} {...axesOf(RIG)} {...BAND} series={threeLines} table={positionTable('Positions of the three at chosen times', DAMPER_CHOICES.map(([d, name]) => [name, withDamper(DAMPERS[d])] as const), [0, 0.1, 0.2, 0.3, 0.4, 0.5, 1, 1.5])} summary="The traces of the light, the critical and the heavy damper together, released from 20 mm." /> : null}
        {open ? <div className="v02-card"><p data-testid="v02-under"><strong>Just under critical.</strong> {justUnderSentence()}</p></div> : null}
        {open && more ? <PlotTable caption="When the mass stays within 1 mm of rest, for dampers of different sizes" columns={bandColumns} rows={bandRows()} testId="v02-band-table" /> : null}
      </> : null}
      {step === 3 ? <p data-testid="v02-short">{shortFormSentence()}</p> : null}
      {step !== 2 ? <label className={through ? 'gear-option picked v02-check' : 'gear-option v02-check'}><input type="checkbox" checked={through} onChange={(e) => setThrough(e.target.checked)} data-testid="v02-through" /><span className="gear-dot" aria-hidden="true" />Show the curve through the tops</label> : null}

      <label className="gear-select">Playback speed<select value={rate} data-testid="v02-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: time, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      <NumberControl label="Time along the axis" unit="s" text={typed ?? time.toFixed(3)} onText={scrub} min={0} max={Number(axis.toFixed(3))} step={0.001} error={timeError} testId="v02-time" />
      <div className="vel-controls">
        <Button onClick={() => jump(time - STEP_S)} data-testid="v02-back">Back {STEP_S} s</Button>
        <Button onClick={() => jump(time + STEP_S)} data-testid="v02-forward">Forward {STEP_S} s</Button>
        <Button disabled={!past.length} onClick={undo} data-testid="v02-undo">Undo</Button>
      </div>
      <dl className="vel-numbers" aria-label="The case on the rig">
        <div><dt>Mass m</dt><dd>{massText}</dd></div>
        <div><dt>Spring stiffness k</dt><dd>{now.stiffnessNPerM} N/m</dd></div>
        <div><dt>Damping coefficient c</dt><dd>{now.dampingNsPerM} N·s/m</dd></div>
        <div><dt>Position at release x0</dt><dd>{fig(1000 * now.x0M, 0)} mm</dd></div>
        <div><dt>Velocity at release v0</dt><dd>{now.v0MPerS} m/s</dd></div>
        <div><dt>Settling band</dt><dd>{fig(1000 * now.bandM, Number.isInteger(Math.round(1e6 * now.bandM) / 1000) ? 0 : 1)} mm each side</dd></div>
      </dl>
      {open ? table : null}
      <p>Ideal damper whose force grows with speed, a spring with no mass and no dry friction. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
