// D03 Experiment: the stored energy above the speed of the shaft, a turning flywheel, four readouts, three activities and Explore (topic SSOT
// 3.3 and 4). Every speed, energy and inertia comes from model.ts through view.ts; this file holds the inputs, moves the cursor and shows the
// sentences. A typed entry the model cannot take, or a flywheel too light to run at all, leaves the last speed curve on screen and says so.
// On a screen narrower than the two columns each control stands next to what it changes (topic SSOT 5.5-F44).
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { DEG } from '../../src/shared/learning/authoring';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { ACTIVITIES } from './lesson';
import { AlignedPlots, EnergyChart, GapChart, SpeedChart, SpeedNote } from './Plots';
import { FlywheelDrawing } from './Rig';
import {
  ALLOWED_STEPS, CONTROLS, CURVE_CHOICES, ENGINE_NOTE, INERTIA_STEPS, LIGHT_INERTIA, PLAY_BADGE, PRESETS, SECONDS_PER_CYCLE, SIZED_INERTIA, STATEMENT_CHOICES, TABLE_HEAD, TOO_LIGHT_STEPS,
  axesOf, changedInputs, compareRows, cursorRows, energyPlot, gapSentence, inertiaStep, moreObservation, moreReadouts, observation, plain, read, readingAt, readouts, runOf,
  rpm, sig, signed, sizingOf, speedPlot, stateSentence, tableRows, textsOf, tracedTo,
} from './view';
import type { Activity, CurveChoice, Key, Range, Rows, Settings, SpeedPlot, Statement, Texts } from './view';
import type { D03Run } from './model';

type Mode = Activity | 'explore';
const MODES: readonly Mode[] = [1, 2, 3, 'explore'];
const nameOf = (m: Mode) => (m === 'explore' ? 'Explore' : `${m}. ${ACTIVITIES[m].title}`);
/** The unmarked guesses. */
const GUESSES: Readonly<Record<Activity, readonly string[]>> = {
  1: ['Both halve', 'The swing stays and the change of speed halves', 'The swing halves and the change of speed stays', 'Neither changes'],
  2: ['Where the torque is greatest', 'Where the stored energy is highest'],
  3: ['About 2 kg·m²', 'About 5 kg·m²', 'About 10 kg·m²'],
};
const HELD = 'The entry cannot be used. The plots and numbers still show the previous values.';
const STALE = 'The plots, the drawing, the values at the cursor and the table show the previous case, the last one that can run.';
/** Activity 2 asks where in the turn the shaft is fastest: a cursor taken this far has passed both fastest and both slowest points. */
export const TURN_SEEN_DEG = 270;
/** The width from which lab.css puts the plots beside the readouts and the flywheel. */
const WIDE = '(min-width: 800px)';
function useNarrow(): boolean {
  return useSyncExternalStore(
    (changed) => { const q = window.matchMedia?.(WIDE); q?.addEventListener('change', changed); return () => q?.removeEventListener('change', changed); },
    () => typeof window.matchMedia === 'function' && !window.matchMedia(WIDE).matches,
  );
}
/** What each activity's guess is about, for the words shown while the learner has neither guessed nor done it. */
const UNTIL: Readonly<Record<Activity, string>> = { 1: 'change the flywheel', 2: `move the cursor to ${TURN_SEEN_DEG}°`, 3: 'go on to lighter flywheels' };

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
function Readouts({ label, rows, testId, live }: { label: string; rows: Rows; testId: string; live?: 'polite' | 'off' }) {
  return <dl className="d03-readouts" aria-label={label} data-testid={testId} {...(live ? { 'aria-live': live } : {})}>
    {rows.map(([name, value]) => <div key={name} className={value.length > 14 ? 'd03-wide' : undefined}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}
/** A row of buttons that set one value to a step of the activity. */
function Steps({ label, values, now, text, onPick, testId }: { label: string; values: readonly number[]; now: number; text: (v: number) => string; onPick: (v: number) => void; testId: string }) {
  return <div className="d03-row" role="group" aria-label={label} data-testid={testId}><span>{label}:</span>
    {values.map((v) => <Button key={v} tone={v === now ? 'primary' : 'secondary'} aria-pressed={v === now} onClick={() => onPick(v)}>{text(v)}</Button>)}</div>;
}

/** The speed curve can be drawn: the flywheel runs, or it runs and then stops. */
const drawable = (s: Settings) => { const { status } = runOf(s); return status === 'valid' || status === 'event-limited'; };
/** The speeds of a plot all stand inside the held axis. */
const fits = (plot: SpeedPlot, y: Range) => [...plot.exact, ...plot.estimate].every((piece) => piece.every((p) => p.value >= y.min - 1e-6 && p.value <= y.max + 1e-6));

interface State { readonly texts: Texts; readonly good: Settings; readonly drawn: Settings; readonly errors: Partial<Record<Key, string>> }
const start = (mode: Mode): State => { const preset = PRESETS[mode === 'explore' ? 1 : mode]; return { texts: textsOf(preset), good: preset, drawn: preset, errors: {} }; };

export function TryFlywheel() {
  const [mode, setMode] = useState<Mode>(1), [state, setState] = useState<State>(() => start(1));
  const [playing, setPlaying] = useState(false), [acted, setActed] = useState(false), [guess, setGuess] = useState<string | null>(null);
  const [estimate, setEstimate] = useState(false), [averages, setAverages] = useState(false), [kept, setKept] = useState<Settings | null>(null), [more, setMore] = useState(false);
  const [tried, setTried] = useState(false), [reached, setReached] = useState(0);
  const turned = useRef(0), narrow = useNarrow();
  const { texts, good, drawn, errors } = state, words = mode === 'explore' ? null : ACTIVITIES[mode];

  // The runs change with the flywheel and the given speed, not with the cursor or the allowed change.
  const { curve, statement, inertiaKgM2, speedRevMin, angleDeg } = good;
  const settings = useMemo<Settings>(() => ({ curve, statement, inertiaKgM2, speedRevMin, angleDeg, allowedPct: 2, thetaDeg: 0 }), [curve, statement, inertiaKgM2, speedRevMin, angleDeg]);
  const outcome = useMemo(() => runOf(settings), [settings]);
  const run = runOf(drawn).data as D03Run;
  // A guided activity holds its axes still while its flywheel changes; a value that leaves them, and Explore, fit the axis to the curve.
  const axes = useMemo(() => (mode === 'explore' ? null : axesOf(mode)), [mode]);
  const energy = useMemo(() => energyPlot(run, axes ? { y: axes.energy } : {}), [run, axes]);
  const speed = useMemo(() => {
    const free = speedPlot(run);
    return axes && fits(free, axes.speed) ? { ...free, y: axes.speed } : free;
  }, [run, axes]);
  const before = useMemo(() => (kept ? { outcome: runOf(kept), plot: speedPlot(runOf(kept).data as D03Run) } : null), [kept]);

  if (mode === 2 && good.thetaDeg > reached) setReached(good.thetaDeg);
  const doneNow = mode === 1 ? good.inertiaKgM2 !== PRESETS[1].inertiaKgM2 : mode === 2 ? reached >= TURN_SEEN_DEG : mode === 3 && outcome.status === 'event-limited';
  if (doneNow && !tried) setTried(true);
  /** What answers a guess waits until the learner has guessed or has done what the guess is about. The guess is never required. */
  const answered = mode === 'explore' || guess !== null || tried || doneNow;
  const says = useMemo(() => (mode === 'explore' || !acted ? ''
    : answered ? observation(mode) : `Guess, or ${UNTIL[mode]}, to see ${mode === 1 ? 'the speed plot and ' : ''}what you should see.`), [mode, acted, answered]);

  const spanDeg = Math.round(energy.spanDeg), deg = good.thetaDeg;
  const at = readingAt(run, deg), stale = !drawable(settings);
  // Activity 1 hides the speed plot until then; activity 2 draws the curve only as far as the cursor has been, without the fastest and slowest lines.
  const shown = mode !== 1 || answered, marked = mode !== 2 || answered;
  const drawnSpeed = marked ? speed : tracedTo(speed, reached);
  const changed = before !== null && kept !== null && changedInputs(kept, settings) !== 'No input has changed.';
  const stallDeg = run.stallAngleRad === undefined ? null : run.stallAngleRad / DEG;

  /** Takes new typed values or choices; the plots move only when the model can draw a speed curve for them. */
  const apply = (change: Partial<Texts>, choice: { curve?: CurveChoice; statement?: Statement } = {}) => {
    setActed(true);
    setState((now) => {
      const next = { ...now.texts, ...change }, r = read(next, { ...now.good, ...choice });
      // A choice is kept even while a typed value is refused.
      const accepted = r.settings ?? { ...now.good, ...choice };
      return { texts: next, good: accepted, drawn: drawable(accepted) ? accepted : now.drawn, errors: r.errors };
    });
  };
  const set = (key: Key) => (text: string) => { setPlaying(false); apply({ [key]: text }); };
  /** A step button: the value keeps its full precision, which a typed text would lose. */
  const put = (values: Partial<Pick<Settings, 'inertiaKgM2' | 'allowedPct'>>) => {
    setActed(true);
    setPlaying(false);
    setState((now) => {
      const next = { ...now.good, ...values }, left = { ...now.errors }, shownTexts = textsOf(next);
      const changedTexts: Partial<Record<Key, string>> = {};
      for (const key of Object.keys(values) as ('inertiaKgM2' | 'allowedPct')[]) { delete left[key]; changedTexts[key] = shownTexts[key]; }
      return { texts: { ...now.texts, ...changedTexts }, good: next, drawn: drawable(next) ? next : now.drawn, errors: left };
    });
  };
  const restart = (m: Mode = mode) => { setPlaying(false); setState(start(m)); setActed(false); setGuess(null); setTried(false); setReached(0); setKept(null); setEstimate(false); setAverages(false); };
  const go = (m: Mode) => { if (m === mode) return; setMode(m); restart(m); };
  const turnTo = (value: number) => setState((now) => {
    const left = { ...now.errors };
    delete left.thetaDeg;
    return { ...now, texts: { ...now.texts, thetaDeg: String(value) }, good: { ...now.good, thetaDeg: value }, errors: left };
  });
  /** Play runs one cycle; a machine that stops is turned from the angle of the given speed to the angle of the stall only. */
  const from = stallDeg === null ? 0 : drawn.angleDeg, to = stallDeg ?? spanDeg;
  const cursorAt = (value: number) => { const whole = stallDeg === null ? Math.round(value) : Math.floor(value); return whole > spanDeg ? whole - spanDeg : whole; };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    turned.current = deg < from || deg >= Math.floor(to) ? from : deg;
    turnTo(cursorAt(turned.current));
    setActed(true);
    setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    turned.current = Math.min(to, turned.current + (spanDeg * seconds) / SECONDS_PER_CYCLE);
    turnTo(cursorAt(turned.current));
    if (turned.current >= to) setPlaying(false);
  });

  const number = (key: Key, label = CONTROLS[key].label) => {
    const c = CONTROLS[key];
    // The inertia's slider steps by tenths up to 1 and by ones above it.
    const step = key === 'inertiaKgM2' ? (good.inertiaKgM2 > 1 ? inertiaStep(good.inertiaKgM2) : inertiaStep(c.min)) : c.step;
    return <NumberControl label={label} unit={c.unit} text={texts[key]} onText={set(key)} min={key === 'inertiaKgM2' && step === 1 ? 1 : c.min} max={c.max} step={step} error={errors[key]} testId={`d03-${key}`} />;
  };
  const estimateButton = <Button aria-pressed={estimate} onClick={() => { setEstimate(!estimate); setActed(true); }} data-testid="d03-estimate">{estimate ? 'Hide the estimate' : 'Show the straight-line estimate'}</Button>;

  const angle = plain(deg), sizing = sizingOf(good);
  const cursorValues = at.speedRadS === null ? [] : [rpm(at.speedRadS)];
  const energyChart = <EnergyChart testId="d03-energy" plot={energy} cursor={{ deg, values: [at.energyJ] }} markers={marked}
    summary={`${marked ? energy.alt : 'The stored energy over one turn.'} At the cursor, ${angle}°, it is ${signed(at.energyJ)} J.`} />;
  const speedChart = <SpeedChart testId="d03-speed" plot={drawnSpeed} cursor={{ deg, values: cursorValues }} markers={marked} estimate={estimate} averages={averages} name={before && changed ? 'Now' : 'Exact speed'}
    {...(before && changed ? { other: { name: 'Kept', plot: before.plot } } : {})}
    summary={`${marked ? speed.alt : `The speed, drawn as far as ${sig(reached)}° of the turn.`} At the cursor, ${angle}°, ${at.speedRadS === null ? 'the machine has stopped' : `it is ${sig(cursorValues[0]!)} rev/min`}.`} />;

  // The same pieces on every screen; the width decides where each stands.
  const sizingList = (mode === 1 || mode === 'explore') && sizing.length ? <Readouts label="The flywheel for the allowed change" rows={sizing} testId="d03-sizing" /> : null;
  const wheel = <div className="d03-wheel-box">
    <FlywheelDrawing testId="d03-flywheel" thetaDeg={deg} inertiaText={`I = ${sig(run.params.inertiaKgM2)} kg·m²`}
      label={`A flywheel turning counter-clockwise, its mark at ${angle}°. The drawing is the same size for every inertia; here I is ${sig(run.params.inertiaKgM2)} kg·m².`} />
  </div>;
  const buttons = <>
    <Button tone="primary" onClick={play} data-testid="d03-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
    <Button onClick={() => restart()} data-testid="d03-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    {mode === 1 || mode === 'explore' ? <Button onClick={() => setKept(drawn)} data-testid="d03-keep">Compare: keep this run</Button> : null}
    {kept ? <Button onClick={() => setKept(null)} data-testid="d03-unkeep">Stop comparing</Button> : null}
    <span className="vel-badge" data-testid="d03-badge">{PLAY_BADGE}: one cycle in {SECONDS_PER_CYCLE} s</span>
  </>;
  /** On a narrow screen Play stands with the drawing it turns, directly under the plots and the handle. */
  const runRow = narrow ? <div className="d03-run"><div className="vel-controls">{buttons}</div>{wheel}</div> : null;
  const choices = <>
    <Choice name="d03-curve" legend="Torque curve" options={CURVE_CHOICES} value={curve} onPick={(c) => { setPlaying(false); apply({}, { curve: c }); }} />
    {curve === 'engine' ? <p className="d03-note" data-testid="d03-engine-note">{ENGINE_NOTE}</p> : null}
    <Choice name="d03-statement" legend="Which speed is given" options={STATEMENT_CHOICES} value={statement} onPick={(s) => { setPlaying(false); apply({}, { statement: s }); }} />
  </>;
  const speedNumbers = <>
    <div>{number('speedRevMin', statement === 'midpoint' ? 'Middle speed' : 'Speed at that angle')}</div>
    {statement === 'at-angle' ? <div>{number('angleDeg')}</div> : null}
    <div>{number('allowedPct')}</div>
  </>;

  return <section className="try-velocity d03-try" data-testid="d03-experiment" aria-label="Flywheel and speed of the shaft" data-activity={mode} data-angle={deg}>
    <nav className="d03-steps" aria-label="Activities">{MODES.map((m) => <Button key={m} tone={m === mode ? 'primary' : 'secondary'} aria-current={m === mode ? 'step' : undefined} onClick={() => go(m)}>{nameOf(m)}</Button>)}</nav>

    <div className="d03-task">
      {words && mode !== 'explore' ? <>
        <p className="vel-step">{words.mode}. {words.start}</p>
        <p className="vel-instruction" data-testid="d03-instruction">{words.act}</p>
        <Choice name={`d03-guess-${mode}`} legend={`My guess (not marked): ${words.predict}`} options={GUESSES[mode].map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
        <p className="vel-note">Look for: {words.lookFor.charAt(0).toLowerCase() + words.lookFor.slice(1)}</p>
      </> : <>
        <p className="vel-step">Explore. All the controls.</p>
        <p className="vel-instruction" data-testid="d03-instruction">Choose a torque curve and how the speed is given, change the flywheel, and watch the two plots.</p>
      </>}
    </div>

    <div className="d03-plots">
      <AlignedPlots plots={[
        { key: 'energy', y: energy.y, height: 220, node: energyChart },
        { key: 'speed', y: speed.y, height: 230, node: shown ? speedChart : <p className="d03-hidden" data-testid="d03-hidden">The speed plot appears after your guess, or once you {UNTIL[1]}.</p> },
      ]} />
      {shown && marked && speed.markers.length ? <p className="d03-note">The upright lines join the highest and lowest energy to the fastest and slowest points of the speed.</p> : null}
      {shown ? <SpeedNote plot={speed} /> : null}
      {shown && estimate ? <>
        <GapChart plot={drawnSpeed} testId="d03-gap" />
        <p className="d03-note" data-testid="d03-gap-says">{gapSentence(run)}</p>
      </> : null}

      {mode === 1 ? <div className="d03-handle">
        <Steps label="Flywheel, kg·m²" values={INERTIA_STEPS} now={good.inertiaKgM2} text={String} onPick={(v) => put({ inertiaKgM2: v })} testId="d03-inertia-steps" />
        {number('inertiaKgM2')}
        <Steps label="Allowed change, in total" values={ALLOWED_STEPS} now={good.allowedPct} text={(v) => `${v} %`} onPick={(v) => put({ allowedPct: v })} testId="d03-allowed-steps" />
        {number('allowedPct')}
        {narrow ? sizingList : null}
      </div> : null}
      {mode === 2 ? <div className="d03-handle">
        {number('thetaDeg')}
        <div className="d03-row">
          {estimateButton}
          <Steps label="Flywheel" values={[SIZED_INERTIA, LIGHT_INERTIA]} now={good.inertiaKgM2} text={(v) => (v === SIZED_INERTIA ? 'Sized' : 'Light')} onPick={(v) => put({ inertiaKgM2: v })} testId="d03-flywheels" />
        </div>
      </div> : null}
      {mode === 3 ? <div className="d03-handle">
        <Steps label="Flywheel, kg·m²" values={[PRESETS[3].inertiaKgM2, ...TOO_LIGHT_STEPS]} now={good.inertiaKgM2} text={String} onPick={(v) => put({ inertiaKgM2: v })} testId="d03-inertia-steps" />
        {number('inertiaKgM2')}
      </div> : null}
      {mode !== 'explore' ? runRow : narrow ? <>
        {/* The inertia, the angle and Play change what is just above them, so they come before the set-up choices. */}
        <div className="d03-handle">
          {number('inertiaKgM2')}
          {number('thetaDeg')}
          <div className="d03-row">{estimateButton}</div>
        </div>
        {runRow}
        <div className="d03-handle">
          {choices}
          <div className="gear-controls">{speedNumbers}</div>
          {sizingList}
        </div>
      </> : <div className="d03-handle">
        {choices}
        <div className="gear-controls">
          <div>{number('inertiaKgM2')}</div>
          {speedNumbers}
          <div>{number('thetaDeg')}</div>
        </div>
        <div className="d03-row">{estimateButton}</div>
      </div>}
    </div>

    <div className="d03-side">
      {Object.keys(errors).length ? <p className="d03-invalid" role="alert" data-testid="d03-invalid">{HELD}</p> : null}
      {stale ? <p className="d03-invalid" role="status" data-testid="d03-stale">{STALE}</p> : null}
      <Readouts label="Values for one cycle" rows={readouts(outcome)} testId="d03-readouts" live="polite" />
      <Readouts label={`Values at the cursor, ${angle}°`} rows={cursorRows(run, deg, estimate)} testId="d03-cursor" live={playing ? 'off' : 'polite'} />
      {narrow ? null : sizingList}
      {before && kept ? <div data-testid="d03-compare">
        <p className="vel-note">{changedInputs(kept, settings)}</p>
        <PlotTable caption="The kept run beside this one" columns={['Quantity', 'Kept', 'Now']} rows={compareRows(before.outcome, outcome)} />
      </div> : null}
    </div>

    {narrow ? null : wheel}

    <div className="d03-said">
      <p className="vel-state" role="status" data-testid="d03-state">{stateSentence(outcome)}</p>
      <p className="vel-observation" role="status" data-testid="d03-says">{says}</p>
    </div>

    <div className="vel-controls d03-buttons">
      {narrow ? null : buttons}
      {mode === 'explore' ? <Link className="gear-link vel-next" to="/lab/D03/solve" data-testid="d03-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(mode === 1 ? 2 : mode === 2 ? 3 : 'explore')} data-testid="d03-next">{mode === 3 ? 'Next: Explore' : `Next: activity ${mode + 1}`}</Button>}
    </div>

    <details className="vel-more d03-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {words && mode !== 'explore' && answered ? <>
        <p data-testid="d03-further">{moreObservation(mode)}</p>
        <details className="d03-sub"><summary>Why?</summary><p>{words.why}</p></details>
      </> : null}
      {shown ? <>
        <Readouts label="Further values" rows={moreReadouts(outcome, answered)} testId="d03-further-values" />
        {speed.timeMean !== null ? <div className="d03-row"><Button aria-pressed={averages} onClick={() => setAverages(!averages)} data-testid="d03-averages">{averages ? 'Hide the time-average speed' : 'Draw the time-average speed on the speed plot'}</Button></div> : null}
      </> : null}
      {mode !== 'explore' && !answered ? <p>The table appears after your guess, or once you {UNTIL[mode]}.</p>
        : <PlotTable caption="The values every 10 degrees, and at each highest and lowest point" columns={TABLE_HEAD} rows={tableRows(run)} testId="d03-table" />}
      <p className="vel-note">The shaft is stiff and turns one way. The torque curve is taken as it is at a steady speed, and all the turning inertia is one constant number. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}
