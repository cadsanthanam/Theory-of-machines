// D02 Experiment: the torque against crank angle above the stored energy, four readouts, three activities and Explore (topic SSOT 3.3 and 4).
// Every torque, energy and total comes from model.ts through view.ts; this file holds the inputs, moves the cursor and shows the sentences.
// A typed entry the model cannot take leaves the last usable curve on screen and says so.
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { figures } from './Figures';
import { ACTIVITIES } from './lesson';
import { AlignedPlots, EnergyChart, EnergyNote, LedgerChart, SIDE_FILLS, TorqueChart } from './Plots';
import { EngineDrawing } from './Rig';
import {
  CONTROLS, CROSSING_HEAD, CURVE_CHOICES, LEDGER, LEDGER_HEAD, PLAY_BADGE, PRESET, SECONDS_PER_CYCLE, TABLE_HEAD,
  axesOf, changedInputs, compareRows, crossingRows, cursorRows, energyPlot, isLoadStep, keysOf, ledgerReadouts, ledgerRows, ledgerView, loadObservation, moreObservation,
  observation, plain, read, readingAt, readouts, runOf, sentencesOf, sig, tableRows, textsOf, torquePlot,
} from './view';
import type { Activity, CurveChoice, Key, Rows, Settings, Texts } from './view';

type Mode = Activity | 'explore';
const MODES: readonly Mode[] = [1, 2, 3, 'explore'];
const nameOf = (m: Mode) => (m === 'explore' ? 'Explore' : `${m}. ${ACTIVITIES[m].title}`);
const AREA_COUNT = LEDGER.signedAreasMm2.length;
/** The unmarked guesses. */
const GUESSES: Readonly<Record<Activity, readonly string[]>> = {
  1: ['At 45°', 'At about 81°', 'At 90°'],
  2: ['Neither changes', 'Only the work per turn changes', 'Only the fluctuation changes', 'Both change'],
  3: LEDGER.signedAreasMm2.map((_, i) => `After area ${i + 1}`),
};
const HELD = 'The entry cannot be used. The plots, the numbers and any drawing still show the previous values.';
/** Activity 1 asks about angles up to this one: a cursor taken this far has done what the guess is about. */
const PAST_DEG = 90;
/** The two answers to the guess of the last step of activity 3. */
const THEN_OPTIONS = [['yes', 'Yes, it can'], ['no', 'No, it cannot']] as const;
/** The width from which the plots and the readouts stand side by side (lab.css). */
const WIDE = '(min-width: 800px)';
/** On a narrow screen Play, Reset this and Compare stand under the plots, in the order of the page, so that what they change is in sight. */
function useNarrow(): boolean {
  return useSyncExternalStore(
    (changed) => { const q = window.matchMedia?.(WIDE); q?.addEventListener('change', changed); return () => q?.removeEventListener('change', changed); },
    () => typeof window.matchMedia === 'function' && !window.matchMedia(WIDE).matches,
  );
}

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
function Readouts({ label, rows, testId, live }: { label: string; rows: Rows; testId: string; live?: 'polite' | 'off' }) {
  return <dl className="d02-readouts" aria-label={label} data-testid={testId} {...(live ? { 'aria-live': live } : {})}>
    {rows.map(([name, value]) => <div key={name} className={value.length > 14 ? 'd02-wide' : undefined}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}

interface State { readonly curve: CurveChoice; readonly texts: Texts; readonly good: Settings; readonly errors: Partial<Record<Key, string>> }
const start = (): State => ({ curve: PRESET.curve, texts: textsOf(PRESET), good: PRESET, errors: {} });

export function TryEnergy() {
  const [mode, setMode] = useState<Mode>(1), [state, setState] = useState<State>(start);
  const [playing, setPlaying] = useState(false), [acted, setActed] = useState(false), [guess, setGuess] = useState<string | null>(null);
  const [kept, setKept] = useState<Settings | null>(null), [added, setAdded] = useState(0), [then, setThen] = useState<'yes' | 'no' | null>(null), [more, setMore] = useState(false);
  /** The action a guess is about has been carried out; the last step of activity 3 goes on in Explore. */
  const [tried, setTried] = useState(false), [step, setStep] = useState(false);
  const turned = useRef(0), narrow = useNarrow();
  const { curve, texts, good, errors } = state, words = mode === 'explore' ? null : ACTIVITIES[mode], ledger = mode === 3;

  // The curve without its crank angle: the plots and the table change only with it, not with the cursor.
  const { meanNm, sin2Nm, cos4Nm, loadNm } = good, drawn = good.curve;
  const settings = useMemo<Settings>(() => ({ curve: drawn, meanNm, sin2Nm, cos4Nm, loadNm, thetaDeg: 0 }), [drawn, meanNm, sin2Nm, cos4Nm, loadNm]);
  const run = useMemo(() => runOf(settings), [settings]);
  // A guided activity holds its axes still while its sliders move; Explore fits them to the curve on screen.
  const axes = useMemo(() => (mode === 1 || mode === 2 ? axesOf(mode) : null), [mode]);
  const torque = useMemo(() => torquePlot(run, axes ? { y: axes.torque } : {}), [run, axes]);
  const energy = useMemo(() => energyPlot(run, axes ? { y: axes.energy } : {}), [run, axes]);
  const before = useMemo(() => {
    if (!kept) return null;
    const old = runOf(kept);
    return { run: old, torque: { name: 'Kept', points: torquePlot(old).torque }, energy: { name: 'Kept', points: energyPlot(old).energy } };
  }, [kept]);

  const at = readingAt(run, good.thetaDeg), spanDeg = Math.round(torque.spanDeg);
  const view = ledger ? ledgerView(LEDGER, added) : null, done = added === AREA_COUNT;
  const doneNow = mode === 1 ? good.thetaDeg >= PAST_DEG : mode === 2 ? good.sin2Nm !== PRESET.sin2Nm || good.cos4Nm !== PRESET.cos4Nm : done;
  if (doneNow && !tried) setTried(true);
  /** What answers a guess waits until the learner has guessed or has done what the guess is about. The guess is never required. */
  const answered = mode === 'explore' || guess !== null || tried || doneNow;
  /** Only the first activity asks about the stored energy before anything has been done, so only there is its plot held back. */
  const shown = mode !== 1 || answered;
  const changed = kept !== null && changedInputs(kept, settings) !== 'No input has changed.';

  /** Takes new typed values or another curve; the plots move only when the model accepts them. */
  const apply = (change: Partial<Texts>, nextCurve: CurveChoice = curve) => {
    setActed(true);
    setState((now) => {
      const next = { ...now.texts, ...change }, r = read(next, nextCurve);
      return { curve: nextCurve, texts: next, good: r.settings ?? now.good, errors: r.errors };
    });
  };
  const set = (key: Key) => (text: string) => { setPlaying(false); apply({ [key]: text }); };
  const restart = () => { setPlaying(false); setState(start()); setActed(false); setTried(false); setGuess(null); setKept(null); setAdded(0); setThen(null); };
  const go = (m: Mode) => {
    if (m === mode) return;
    // After the last area, activity 3 has one more step, in Explore: its instruction and its guess go there with the learner.
    const carry = mode === 3 && m === 'explore' && added === AREA_COUNT, guessed = then;
    setMode(m); restart(); setStep(carry);
    if (carry) setThen(guessed);
  };
  const turnTo = (deg: number) => setState((now) => {
    const left = { ...now.errors };
    delete left.thetaDeg;
    return { ...now, texts: { ...now.texts, thetaDeg: String(deg) }, good: { ...now.good, thetaDeg: deg }, errors: left };
  });
  const play = () => {
    if (playing) { setPlaying(false); return; }
    turned.current = good.thetaDeg >= spanDeg ? 0 : good.thetaDeg;
    turnTo(Math.round(turned.current));
    if (mode === 1) setActed(true);
    setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    turned.current = Math.min(spanDeg, turned.current + (spanDeg * seconds) / SECONDS_PER_CYCLE);
    turnTo(Math.round(turned.current));
    if (turned.current >= spanDeg) setPlaying(false);
  });

  const number = (key: Key) => <NumberControl label={CONTROLS[key].label} unit={CONTROLS[key].unit} text={texts[key]} onText={set(key)}
    min={CONTROLS[key].min} max={CONTROLS[key].max} step={CONTROLS[key].step} error={errors[key]} testId={`d02-${key}`} />;

  const says = view ? (done ? observation(3) : added ? view.alt : '')
    : mode === 1 ? (!acted ? '' : !answered ? `Guess, or move the cursor to ${PAST_DEG}° or beyond, to see the stored-energy plot and what you should see.` : observation(1))
      : mode === 2 ? (acted && answered ? observation(2) : '')
        : isLoadStep(good) ? loadObservation() : '';
  const last = ACTIVITIES[3].then!;

  const angle = plain(good.thetaDeg);
  // Lower plots on a narrow screen, so that both of them and the control under them are in sight together.
  const plotHeight = narrow ? 200 : 230;
  const torqueChart = <TorqueChart testId="d02-torque" plot={torque} cursor={{ deg: good.thetaDeg, value: at.torqueNm }} {...(shown ? { crossingsDeg: energy.markers.map((m) => m.deg) } : { fills: SIDE_FILLS })}
    {...(before && changed ? { kept: before.torque, name: 'Now' } : {})} summary={`${torque.alt} At the cursor, ${angle}°, the torque is ${sig(at.torqueNm)} N·m.`} height={plotHeight} />;
  const energyChart = <EnergyChart testId="d02-energy" plot={energy} cursor={{ deg: good.thetaDeg, value: at.energyJ }}
    {...(before && changed ? { kept: before.energy } : {})} summary={`${energy.alt} At the cursor, ${angle}°, it is ${sig(at.energyJ)} J.`} height={plotHeight} />;

  const playRow = <>
    {view ? null : <Button tone="primary" onClick={play} data-testid="d02-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>}
    <Button onClick={restart} data-testid="d02-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    {mode === 2 ? <Button onClick={() => setKept(settings)} data-testid="d02-keep">Compare: keep this run</Button> : null}
    {mode === 2 && kept ? <Button onClick={() => setKept(null)} data-testid="d02-unkeep">Stop comparing</Button> : null}
    {view ? null : <span className="vel-badge" data-testid="d02-badge">{PLAY_BADGE}: one turn in {SECONDS_PER_CYCLE} s</span>}
  </>;
  const underPlots = narrow ? <div className="vel-controls d02-play-row">{playRow}</div> : null;
  const engine = mode === 'explore' && drawn === 'engine' ? <EngineDrawing testId="d02-engine" thetaDeg={good.thetaDeg} label={`The engine rig from the side, with the crank at ${angle}°.`} /> : null;
  const curveChoice = <Choice name="d02-curve" legend="Torque curve" options={CURVE_CHOICES} value={curve} onPick={(c) => { setPlaying(false); apply({}, c); }} />;
  const exploreNumbers = (keys: readonly Key[]) => <div className="gear-controls">{keys.map((key) => <div key={key}>{number(key)}</div>)}</div>;
  const loadRow = <div className="d02-row">
    <Button onClick={() => { setPlaying(false); apply({ loadNm: '' }); }} data-testid="d02-load-mean">Load equal to the mean torque</Button>
    <span role="status">{good.loadNm === null ? 'The load is equal to the mean torque.' : `The load is a steady ${sig(good.loadNm)} N·m.`}</span>
  </div>;

  return <section className="try-velocity d02-try" data-testid="d02-experiment" aria-label="Turning moment and stored energy" data-activity={mode} data-angle={good.thetaDeg}>
    <nav className="d02-steps" aria-label="Activities">{MODES.map((m) => <Button key={m} tone={m === mode ? 'primary' : 'secondary'} aria-current={m === mode ? 'step' : undefined} onClick={() => go(m)}>{nameOf(m)}</Button>)}</nav>

    <div className="d02-task">
      {words && mode !== 'explore' ? <>
        <p className="vel-step">{words.mode}. {words.start}</p>
        <p className="vel-instruction" data-testid="d02-instruction">{words.act}</p>
        <Choice name={`d02-guess-${mode}`} legend={`My guess (not marked): ${words.predict}`} options={GUESSES[mode].map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
        <p className="vel-note">Look for: {words.lookFor.charAt(0).toLowerCase() + words.lookFor.slice(1)}</p>
      </> : step ? <>
        <p className="vel-step">Explore. The last step of activity 3.</p>
        <p className="vel-instruction" data-testid="d02-instruction">{last.act}</p>
        <Choice name="d02-then" legend={`My guess (not marked): ${last.predict}`} options={THEN_OPTIONS} value={then} onPick={setThen} />
      </> : <>
        <p className="vel-step">Explore. All the controls.</p>
        <p className="vel-instruction" data-testid="d02-instruction">Choose a curve, change its terms or the load, and watch the two plots.</p>
      </>}
    </div>

    <div className="d02-plots">
      {view ? <LedgerChart testId="d02-ledger" curve={LEDGER} added={added} summary={`The areas of the diagram as bars, with the running total as a line. ${view.alt}`} />
        : <>
          <AlignedPlots plots={[
            { key: 'torque', y: torque.y, height: plotHeight, node: torqueChart },
            { key: 'energy', y: energy.y, height: plotHeight, node: shown ? energyChart : <p className="d02-hidden" data-testid="d02-hidden">The stored-energy plot appears after your guess, or once the cursor has reached {PAST_DEG}°.</p> },
          ]} />
          {shown ? <EnergyNote plot={energy} /> : null}
        </>}

      {mode === 1 ? <div className="d02-handle">{number('thetaDeg')}</div> : null}
      {mode === 2 ? <div className="d02-handle d02-two">{number('sin2Nm')}{number('cos4Nm')}</div> : null}
      {view ? <div className="d02-handle">
        <div className="d02-row">
          <Button tone="primary" aria-disabled={done || undefined} onClick={() => { if (!done) { setAdded(added + 1); setActed(true); } }} data-testid="d02-add">{done ? 'All areas added' : 'Next: add an area'}</Button>
          <span>{view.scaleText}</span>
        </div>
        <PlotTable caption="Running total" columns={LEDGER_HEAD} rows={ledgerRows(view)} testId="d02-totals" />
      </div> : null}
      {mode !== 'explore' ? underPlots : narrow ? <div className="d02-handle">
        {/* On a narrow screen the crank angle, Play and the engine they turn come first, next to the plots. */}
        {number('thetaDeg')}{underPlots}{engine}{curveChoice}{exploreNumbers(keysOf(curve).filter((k) => k !== 'thetaDeg'))}{loadRow}
      </div> : <div className="d02-handle">{curveChoice}{exploreNumbers(keysOf(curve))}{loadRow}</div>}
    </div>

    <div className="d02-side">
      {Object.keys(errors).length ? <p className="d02-invalid" role="alert" data-testid="d02-invalid">{HELD}</p> : null}
      {view ? <Readouts label="The ledger so far" rows={ledgerReadouts(added)} testId="d02-readouts" live="polite" />
        : <>
          <Readouts label="Values for one turn" rows={readouts(run)} testId="d02-readouts" />
          <Readouts label={`Values at the cursor, ${angle}°`} rows={cursorRows(run, good.thetaDeg, shown)} testId="d02-cursor" live={playing ? 'off' : 'polite'} />
        </>}
      {before && kept ? <div data-testid="d02-compare">
        <p className="vel-note">{changedInputs(kept, settings)}</p>
        <PlotTable caption="The kept run beside this one" columns={['Quantity', 'Kept', 'Now']} rows={compareRows(before.run, run)} />
      </div> : null}
      {narrow ? null : engine}
    </div>

    <div className="d02-said">
      {view ? null : <p className="vel-state" role="status" data-testid="d02-state">{sentencesOf(settings)}</p>}
      <p className="vel-observation" role="status" data-testid="d02-says">{says}</p>
      {view && done ? <div className="d02-then" data-testid="d02-then">
        <Choice name="d02-then" legend={`One more step. My guess (not marked): ${last.predict}`} options={THEN_OPTIONS} value={then} onPick={setThen} />
        <p>{last.go} {last.act}</p>
        <Button tone="primary" onClick={() => go('explore')} data-testid="d02-to-explore">Open Explore</Button>
      </div> : null}
    </div>

    <div className="vel-controls d02-buttons">
      {narrow ? null : playRow}
      {mode === 'explore' ? <Link className="gear-link vel-next" to="/lab/D02/solve" data-testid="d02-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(mode === 1 ? 2 : mode === 2 ? 3 : 'explore')} data-testid="d02-next">{mode === 3 ? 'Next: Explore' : `Next: activity ${mode + 1}`}</Button>}
    </div>

    <details className="vel-more d02-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {words && mode !== 'explore' ? <>
        {answered && mode !== 3 ? <p>{moreObservation(mode)}</p> : null}
        {answered ? <details className="d02-sub"><summary>Why?</summary><p>{words.why}</p></details> : null}
      </> : null}
      {view ? <>
        <p>{last.more}</p>
        {figures.engine}
      </> : shown ? <>
        {run.crossingsRad.length ? <PlotTable caption="Where the curve crosses the load" columns={CROSSING_HEAD} rows={crossingRows(run)} testId="d02-crossings" /> : <p>The torque curve does not cross the load.</p>}
        <PlotTable caption="The values at every degree, and at each crossing" columns={TABLE_HEAD} rows={tableRows(run)} testId="d02-table" />
      </> : <p>The tables appear after your guess, or once the cursor has reached {PAST_DEG}°.</p>}
      <p className="vel-note">The torque is given against crank angle and repeats every cycle; the small change of speed inside a turn does not change it. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}
