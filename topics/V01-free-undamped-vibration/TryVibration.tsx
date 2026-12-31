// V01 Experiment: one rig, one time axis and three activities (topic SSOT 3.3 and 4). Every number and every position comes from model.ts through
// view.ts; this file holds the inputs, runs the clock and shows the sentences. It solves nothing.
// A chosen pull or change holds the block at time 0; Play lets it go. A release counts once one swing has been watched: it is then the dashed
// line to compare with, and it is what the sentence of the first activity talks about.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { BARS_H, BARS_W, DragArea, EnergyBars, RIG_H, RIG_W, Rig } from './Rig';
import {
  AXIS_END, AXIS_S, DRAG_MM, ENERGY_SCALE_J, PULLS_MM, PULL_STOP, PUSHED, RATES, RIG, WHAT_IFS, ZERO_PULL,
  at, caseName, MORE_WAITS, energySentence, energyText, fig, massText, peaksUpTo, plotSummary, pullText, pushSentence, rateOfRigSentence, rateText, ratiosSentence, releaseSentence, sharesSentence, sameCase, samples, sig, solved, stageText, stiffnessText,
  problemSentence, tableColumns, tableRows, traceUpTo, whatIfCase, whatIfSentence,
} from './view';
import type { Case, Rate, WhatIf } from './view';
import { CASES } from './content';
import type { FreeQuery } from './model';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Pull and let go'], [2, '2. Change the mass or the spring'], [3, '3. Follow the energy']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Pull the mass to one side and let it go.',
  2: 'Choose a heavier mass or a stiffer spring and let it go again.',
  3: 'Press Show energy, let the mass go and watch the two bars.',
};
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: will a bigger pull take longer to come back?', ['Longer', 'Less time', 'The same time']],
  2: ['My guess: with four times the mass, how long will one swing take?', ['Four times as long', 'Twice as long', 'The same time']],
  3: ['My guess: where will the block be fastest?', ['At the ends', 'At the centre', 'Half way']],
};
const STEP_S = 0.01;
/** The blocks a solved problem may put on the rig (?case=P001 or P005, SSOT 3.4). */
const PROBLEM_CASES = { P001: { block: CASES.P001, name: 'Worked example 1', of: 'worked example 1' }, P005: { block: CASES.P005, name: 'Practice 1', of: 'practice problem 1' } } as const;
const asCase = (id: string | null) => (id === 'P001' || id === 'P005' ? PROBLEM_CASES[id] : null);
const whatIfOf = (c: Case): WhatIf => (c.massKg !== RIG.massKg ? 'mass' : c.stiffnessNPerM !== RIG.stiffnessNPerM ? 'stiffness' : 'built');

/** The two bars as their own drawing: it is measured when it appears, so its labels keep their size. */
function Bars({ q, shown }: { q: FreeQuery; shown: boolean }) {
  const { svg, u } = useStageScale(BARS_W);
  return <svg ref={svg} className="vel-stage" viewBox={`0 0 ${BARS_W} ${BARS_H}`} role="img" data-testid="v01-bars" aria-label={shown ? energyText(q) : 'Two empty energy bars, for the spring and for the moving block.'}>
    <EnergyBars energies={shown ? { spring: q.springEnergyJ, motion: q.motionEnergyJ, total: q.totalEnergyJ } : null} scaleJ={ENERGY_SCALE_J} u={u} text={(j) => `${sig(j)} J`} />
  </svg>;
}

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

/** The time typed into the box, or null when it is not a time from 0 to the end of the axis. */
const timeIn = (text: string, end: number): number | null => {
  const t = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(t) && t >= 0 && t <= end + 5e-4 ? Math.min(end, t) : null;
};

export function TryVibration() {
  // ?case=P001 or P005 holds that problem's block; ?case=P004 opens the second activity, which shows the same rule.
  const [search] = useSearchParams(), asked = search.get('case');
  const [step, setStep] = useState<Step>(asked === 'P004' ? 2 : 1), [now, setNow] = useState<Case>(() => asCase(asked)?.block ?? RIG),
    [explored, setExplored] = useState<readonly Step[]>([]), [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [rate, setRate] = useState<Rate>(RATES[0]);
  const [released, setReleased] = useState<readonly Case[]>([]), [heard, setHeard] = useState(false), [past, setPast] = useState<readonly Case[]>([]);
  const [shown, setShown] = useState(false), [guess, setGuess] = useState<string | null>(null), [typed, setTyped] = useState<string | null>(null), [more, setMore] = useState(false);
  // Whether the block was brought to the end of its travel by the drag or the slider, not by one of the offered pulls.
  const [limitHit, setLimitHit] = useState(false);
  const clock = useRef({ from: 0, screen: 0 });
  const rigStage = useStageScale(RIG_W);

  const out = useMemo(() => solved(now), [now]), all = useMemo(() => samples(now), [now]), q = at(now, time);
  // The line to compare with: the last other case that was watched. In the second activity the rig as built is always there to compare.
  const before = [...released].reverse().find((c) => !sameCase(c, now)) ?? (step === 2 && !sameCase(now, RIG) ? RIG : null);
  const beforeLine = useMemo(() => (before ? samples(before).map((s) => [s.timeS, 1000 * s.displacement] as const) : null), [before]);
  const table = useMemo(() => (more ? <PlotTable caption="The motion at equal steps of time" columns={tableColumns} rows={tableRows(all)} testId="v01-table" /> : null), [more, all]);

  /** Move to a time on the axis. Watching one whole swing counts as a release. */
  const moveTo = (t: number) => {
    setTime(t);
    if (heard || t < out.naturalPeriodS - 1e-9) return;
    setHeard(true);
    // A block that a solved problem put on the rig is not one of the learner's releases of the rig.
    if (out.amplitude > 0 && !problem) setReleased((list) => [...list.filter((c) => !sameCase(c, now)), now]);
  };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const t = Math.min(AXIS_S, clock.current.from + clock.current.screen / rate);
    moveTo(t);
    if (t >= AXIS_S) setPlaying(false);
  });

  const stop = () => { setPlaying(false); setTyped(null); };
  const hold = (next: Case) => { stop(); setNow(next); setTime(0); setHeard(false); setLimitHit(false); };
  const choose = (next: Case) => { if (sameCase(next, now)) { if (time > 0) hold(next); return; } setPast([...past, now]); hold(next); };
  const pull = (mm: number) => choose({ ...RIG, x0M: mm / 1000 });
  const pullByHand = (mm: number) => { pull(mm); setLimitHit(Math.abs(mm) === DRAG_MM); };
  const undo = () => { const last = past[past.length - 1]; if (!last) return; setPast(past.slice(0, -1)); hold(last); };
  const reset = () => { hold(RIG); setPast([]); setShown(false); setGuess(null); };
  const go = (s: Step) => { if (s === step) return; setStep(s); reset(); setReleased([]); };
  const atEnd = time >= AXIS_S;
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (atEnd) return;
    clock.current = { from: time, screen: 0 };
    setTyped(null); setPlaying(true);
  };
  const jump = (t: number) => { setPlaying(false); setTyped(null); moveTo(Math.max(0, Math.min(AXIS_S, t))); };
  const scrub = (text: string) => {
    const t = timeIn(text, AXIS_S);
    setPlaying(false); setTyped(text);
    if (t !== null) moveTo(t);
  };
  const timeError = typed === null || timeIn(typed, AXIS_S) !== null ? undefined : `Type a time from 0 to ${AXIS_S.toFixed(3)} s. The drawing still shows ${time.toFixed(3)} s.`;
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); play(); } };

  // Among the changes of mass and spring the unchanged rig is called what its button calls it.
  const problemOf = (c: Case) => Object.values(PROBLEM_CASES).find((x) => sameCase(x.block, c)) ?? null, problem = problemOf(now);
  const nameOf = (c: Case) => (step === 2 && sameCase(c, RIG) ? 'As built' : problemOf(c)?.name ?? caseName(c));
  const x0Mm = Math.round(1000 * now.x0M), xMm = 1000 * q.displacement, limit = step === 1 ? 37.5 : 25;
  const pulls = released.filter((c) => c.v0MPerS === 0 && c.massKg === RIG.massKg && c.stiffnessNPerM === RIG.stiffnessNPerM).map((c) => Math.round(1000 * c.x0M));
  // What answers the guess appears once the learner has guessed or has done what the guess is about. The guess stays optional.
  const open = problem !== null || guess !== null || (step === 1 ? pulls.length >= 2 : step === 2 ? released.some((c) => !sameCase(c, RIG)) : released.length > 0);
  const seen = step === 3 ? (shown && time > 0 ? energySentence() : '')
    : step === 2 ? (heard ? whatIfSentence(whatIfOf(now)) : '')
      : problem ? (heard ? problemSentence(now) : '')
      : now.v0MPerS !== 0 ? (heard ? pushSentence() : '')
        : heard && x0Mm !== 0 ? releaseSentence(pulls) : '';
  // An activity is explored once its action has been done (SSOT 3.3). It stays explored for the visit.
  const done = step === 1 ? new Set(pulls.map(Math.abs)).size > 1 : step === 2 ? released.some((c) => !sameCase(c, RIG)) : shown && released.length > 0;
  if (done && !explored.includes(step)) setExplored([...explored, step]);
  const says = step === 1 && now.v0MPerS === 0 && x0Mm === 0 ? ZERO_PULL
    : step === 1 && limitHit && !heard ? PULL_STOP
      : seen;

  const trace = <LinePlot testId="v01-trace" height={230}
    x={{ name: 'Time', unit: 's', min: 0, max: AXIS_S, step: 0.25 }} y={{ name: 'Displacement', unit: 'mm', min: -limit, max: limit, step: 10 }}
    series={[{ name: nameOf(now), points: time > 0 ? traceUpTo(now, all, time) : [], dots: time > 0 ? peaksUpTo(now, time) : [] }, ...(before && beforeLine ? [{ name: nameOf(before), points: beforeLine }] : [])]}
    {...(time > 0 ? { cursor: { x: time, ys: [xMm] } } : {})} summary={plotSummary(now, time, limit, before, nameOf)} />;

  return <section className="try-velocity" data-testid="v01-experiment" aria-label="A block on a spring" data-step={step} data-time={time.toFixed(4)} onKeyDown={space}>
    <nav className="v01-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}{explored.includes(s) ? <> <span className="v01-explored">Explored</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="v01-instruction">{problem ? 'Press Play to let this block go.' : INSTRUCTION[step]}</p>
    {problem ? <p className="vel-note" data-testid="v01-case">On the rig: the block of {problem.of}. Reset this brings back the rig of the lesson.</p>
      : <div className="gear-controls">
        <Choice name="v01-guess" legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
      </div>}

    <div className="v01-stage">
      <div>
        <svg ref={rigStage.svg} className={step === 1 && time === 0 && !problem ? 'vel-stage v01-drag-stage' : 'vel-stage'} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={stageText(q)} data-testid="v01-rig" data-x={xMm.toFixed(3)}>
          <Rig xMm={xMm} mass={massText(now.massKg)} spring={stiffnessText(now.stiffnessNPerM)} u={rigStage.u} />
          {step === 1 && time === 0 && !problem ? <DragArea xMm={xMm} limitMm={DRAG_MM} onPull={pullByHand} /> : null}
        </svg>
        {step === 1 && !problem ? <div className="vel-handle">
          <label htmlFor="v01-pull">Pull of the block: <span data-testid="v01-pull-text">{pullText(x0Mm)}</span></label>
          <input id="v01-pull" type="range" min={-DRAG_MM} max={DRAG_MM} step={1} value={x0Mm} aria-valuetext={pullText(x0Mm)} onChange={(e) => pullByHand(Number(e.target.value))} />
        </div> : null}
      </div>
      <div>
        {step === 3 ? <Bars q={q} shown={shown} /> : trace}
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="v01-says">{says}</p>
    {atEnd ? <p className="vel-note" role="status" data-testid="v01-end">{AXIS_END}</p> : null}

    <div className="vel-controls">
      {step === 3 ? <Button aria-pressed={shown} onClick={() => setShown(true)} data-testid="v01-show">Show energy</Button> : null}
      <Button tone="primary" aria-disabled={atEnd || undefined} onClick={play} data-testid="v01-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="v01-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="v01-rate-badge">{rateText(rate)}</span>
      {step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="v01-next">Next: change the mass or the spring</Button>
        : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="v01-next">Next: follow the energy</Button>
          : <Link className="gear-link vel-next" to="/lab/V01/solve" data-testid="v01-next">Next: solved problems</Link>}
    </div>

    <div className="gear-controls">
      {step === 1 && !problem ? <Choice name="v01-pulls" legend="Pull to the right" options={PULLS_MM.map((mm) => [mm, `${mm} mm`] as const)} value={now.v0MPerS === 0 && (PULLS_MM as readonly number[]).includes(x0Mm) ? x0Mm : null} onPick={pull} /> : null}
      {step === 2 ? <Choice name="v01-what-if" legend="What if" options={WHAT_IFS} value={whatIfOf(now)} onPick={(w) => choose(whatIfCase(w))} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {!open ? <p data-testid="v01-more-waits">{MORE_WAITS}</p> : null}
      {step === 1 && !problem ? <>
        <p data-testid="v01-rate-of-rig">{rateOfRigSentence()}</p>
        {!open ? null : <details className="v01-why"><summary>Why does the pull not matter?</summary><p>Pull twice as far and the spring pulls twice as hard, so the block moves twice as fast at every stage. But it also has twice as far to go. The two cancel exactly, so one swing takes the same time.</p></details>}
        <div className="v01-card"><p><strong>Pull and push.</strong> Start {fig(1000 * PUSHED.x0M, 0)} mm right of rest and moving right at {PUSHED.v0MPerS} m/s.</p>
          <Button onClick={() => choose(PUSHED)} data-testid="v01-push">Hold the block there</Button></div>
      </> : null}
      {step === 2 && open ? <p data-testid="v01-ratios">{ratiosSentence()}</p> : null}
      {step === 3 ? <>
        {!open ? null : <>
          <p data-testid="v01-shares">{sharesSentence()}</p>
          <details className="v01-why"><summary>Why?</summary><p>The spring holds ½ k x² and the moving block holds ½ m v². With nothing to take energy away, the two always add up to the same total.</p></details>
        </>}
        {trace}
      </> : null}

      <label className="gear-select">Playback speed<select value={rate} data-testid="v01-rate" onChange={(e) => { setRate(Number(e.target.value) as Rate); clock.current = { from: time, screen: 0 }; }}>{RATES.map((r) => <option key={r} value={r}>{rateText(r)}</option>)}</select></label>
      <NumberControl label="Time along the axis" unit="s" text={typed ?? time.toFixed(3)} onText={scrub} min={0} max={Number(AXIS_S.toFixed(3))} step={0.001} error={timeError} testId="v01-time" />
      <div className="vel-controls">
        <Button onClick={() => jump(time - STEP_S)} data-testid="v01-back">Back {STEP_S} s</Button>
        <Button onClick={() => jump(time + STEP_S)} data-testid="v01-forward">Forward {STEP_S} s</Button>
        <Button disabled={!past.length} onClick={undo} data-testid="v01-undo">Undo</Button>
      </div>
      <dl className="vel-numbers" aria-label="The case on the rig">
        <div><dt>Mass m</dt><dd>{massText(now.massKg)}</dd></div>
        <div><dt>Spring stiffness k</dt><dd>{stiffnessText(now.stiffnessNPerM)}</dd></div>
        <div><dt>Position at release x0</dt><dd>{fig(1000 * now.x0M, 0)} mm</dd></div>
        <div><dt>Velocity at release v0</dt><dd>{now.v0MPerS} m/s</dd></div>
      </dl>
      {open ? table : null}
      <p>Ideal spring with no mass, no friction and no air. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
