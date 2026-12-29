// D01 Experiment: the engine with its force arrows, four readouts, the torque over one turn and three activities (topic SSOT 3.3 and 4). Every
// force, torque, speed and position comes from model.ts through view.ts; this file holds the inputs, turns the crank and shows the sentences.
// A typed entry the model cannot take leaves the last usable engine on screen and says so.
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { DEG } from '../../src/shared/learning/authoring';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { TurnPlot } from './Figures';
import { ACTIVITIES } from './lesson';
import { d01ShortFormErrorCurve } from './model';
import type { StrokeElevationDeg } from './model';
import { EngineDrawing, ForceKey } from './Rig';
import {
  CONTROLS, CURSOR, GAS_EXPLORE_MIN_N, ORIENTATIONS, PRESETS, SCALE_NOTE, SECONDS_PER_TURN, SPEED_STEPS, TABLE_HEAD,
  arrowsOf, curveOf, engineText, fig, forcePlot, forcesOf, niceLimit, observation, paramsOf, read, readouts, reversalText, rpmOf, sig, stageOf, stateSentence, tableRows, textsOf, torquePlot, torqueSummary, twoWays,
} from './view';
import type { Activity, Entry, Key, Settings, Texts } from './view';

const ACTIVITY_LIST: readonly Activity[] = [1, 2, 3];
const CHANGED = 'You have changed the engine from the engine rig. The readouts, the reversal speed and the plot are those of the engine on the screen. Reset this brings the rig back.';
const HELD = 'The entry cannot be used. The drawing and the numbers still show the previous values.';
const SPEED_CHECKS: readonly (readonly [number, string])[] = [[0.9, '0.9 × reversal speed'], [1, 'At the reversal speed'], [1.1, '1.1 × reversal speed']];
const ENGINE_KEYS = ['crankMm', 'rodMm', 'massKg', 'speedRadS', 'gasN'] as const;
/** The width from which the engine and the plot stand side by side (lab.css). */
const WIDE = '(min-width: 800px)';
/** On a narrow screen the controls that move the drawing stand under it, in the order of the page, so that what they change is in sight. */
function useNarrow(): boolean {
  return useSyncExternalStore(
    (changed) => { const q = window.matchMedia?.(WIDE); q?.addEventListener('change', changed); return () => q?.removeEventListener('change', changed); },
    () => typeof window.matchMedia === 'function' && !window.matchMedia(WIDE).matches,
  );
}

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

interface State {
  readonly texts: Texts; readonly beta: StrokeElevationDeg; readonly good: Settings; readonly entry: Pick<Entry, 'errors' | 'message'>;
  /** The farthest crank angle reached, and whether the action the activity's guess is about has been carried out. */
  readonly reach: number; readonly done: boolean;
}
const startOf = (a: Activity): State => ({ texts: textsOf(PRESETS[a]), beta: PRESETS[a].betaDeg, good: PRESETS[a], entry: { errors: {}, message: '' }, reach: PRESETS[a].thetaDeg, done: false });
/** The action each guess is about: the crank turned to the other end of the stroke; the speed raised from rest; the cylinder put above the shaft. */
const doneBy = (a: Activity, s: Settings): boolean => (a === 1 ? s.thetaDeg >= CURSOR[1].max : a === 2 ? s.speedRadS > 0 : s.betaDeg === 90);
/** What each activity keeps back until the guess is made or the action is done. */
const WAIT: Readonly<Record<Activity, string>> = {
  1: 'The torque arm curve, the table of values and the reason appear here after you make a guess or turn the crank to the other end of the stroke.',
  2: 'The check values and the reason appear here after you make a guess or raise the speed.',
  3: 'The reason appears here after you make a guess or choose “Cylinder above the shaft”.',
};

export function TryEngine() {
  const [activity, setActivity] = useState<Activity>(1), [state, setState] = useState<State>(() => startOf(1));
  const [playing, setPlaying] = useState(false), [acted, setActed] = useState(false), [guess, setGuess] = useState<string | null>(null);
  const [short, setShort] = useState(false), [kept, setKept] = useState<Settings | null>(null), [more, setMore] = useState(false);
  const turned = useRef(0), narrow = useNarrow();
  const { texts, beta, good, entry, reach } = state, words = ACTIVITIES[activity], range = CURSOR[activity];
  // What answers a guess waits for the guess or for the action it is about.
  const revealed = guess !== null || state.done;

  // The engine without its crank angle: the curves and the table change only with it, not with the cursor.
  const { crankMm, rodMm, massKg, speedRadS, gasN, betaDeg } = good;
  const engine = useMemo<Settings>(() => ({ crankMm, rodMm, massKg, speedRadS, gasN, betaDeg, thetaDeg: 0 }), [crankMm, rodMm, massKg, speedRadS, gasN, betaDeg]);
  const rows = useMemo(() => curveOf(engine), [engine]);
  const plot = useMemo(() => torquePlot(engine, rows, activity, activity === 3 && short), [engine, rows, activity, short]);
  const before = useMemo(() => (kept && kept.speedRadS !== engine.speedRadS && kept.speedRadS !== 0 ? curveOf(kept).map((r) => r.torque) : null), [kept, engine]);
  const seen = useMemo(() => observation(activity, PRESETS[activity]), [activity]);
  const d = forcesOf(good), arrows = arrowsOf(good, d);

  /** Takes new typed values or a new orientation; the drawing moves only when the model accepts them and the angle is on the cursor's range. */
  const apply = (change: Partial<Texts>, nextBeta: StrokeElevationDeg = beta) => {
    setActed(true);
    setState((now) => {
      const next = { ...now.texts, ...change }, r = read(next, nextBeta, activity === 3), errors = { ...r.errors };
      const angle = r.settings?.thetaDeg;
      if (angle !== undefined && angle > range.max) errors.thetaDeg = `Enter a value from ${range.min} to ${range.max}.`;
      const usable = r.settings && !errors.thetaDeg ? r.settings : null;
      const shown = usable ?? now.good;
      return { texts: next, beta: nextBeta, good: shown, entry: { errors, message: r.message }, reach: Math.max(now.reach, shown.thetaDeg), done: now.done || doneBy(activity, shown) };
    });
  };
  const set = (key: Key) => (text: string) => { setPlaying(false); apply({ [key]: text }); };
  const restart = (a: Activity) => { setPlaying(false); setState(startOf(a)); setActed(false); setGuess(null); setShort(false); setKept(null); };
  const go = (a: Activity) => { if (a === activity) return; setActivity(a); restart(a); };
  /** A step of the speed keeps the run before it, so that the two can be compared. */
  const stepSpeed = (speed: number) => { if (speed === good.speedRadS) return; setPlaying(false); setKept(engine); apply({ speedRadS: String(Number(speed.toFixed(4))) }); };
  const turnTo = (deg: number) => setState((now) => {
    const shown = { ...now.good, thetaDeg: deg };
    return { ...now, texts: { ...now.texts, thetaDeg: String(deg) }, good: shown, entry: { errors: {}, message: '' }, reach: Math.max(now.reach, deg), done: now.done || doneBy(activity, shown) };
  });
  const play = () => {
    if (playing) { setPlaying(false); return; }
    turned.current = good.thetaDeg >= range.max ? range.min : good.thetaDeg;
    turnTo(Math.round(turned.current));
    setActed(true); setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    turned.current = Math.min(range.max, turned.current + (360 * seconds) / SECONDS_PER_TURN);
    turnTo(Math.round(turned.current));
    if (turned.current >= range.max) setPlaying(false);
  });

  const invalid = Object.keys(entry.errors).length > 0 || entry.message !== '';
  const isRig = ENGINE_KEYS.every((k) => good[k] === PRESETS[activity][k]) || activity === 2;
  const angle = fig(good.thetaDeg, Number.isInteger(good.thetaDeg) ? 0 : 1);
  // While the first guess is open, the torque is drawn only as far as the crank has been turned.
  const partly = activity === 1 && !revealed, drawnTo = Math.round(reach) + 1;
  const curves = plot.series.map((s) => ({ name: activity === 2 && s.key === 'torque' ? `At ${good.speedRadS} rad/s` : s.name, values: partly ? s.values.slice(0, drawnTo) : s.values, ...(s.faint ? { faint: true } : {}) }));
  if (before && kept) curves.push({ name: `At ${kept.speedRadS} rad/s, before`, values: before, faint: true });
  const then = kept && kept.speedRadS !== good.speedRadS ? forcesOf(kept, good.thetaDeg * DEG) : null;
  const number = (key: Key, min: number = CONTROLS[key].min, max: number = CONTROLS[key].max) => <NumberControl label={CONTROLS[key].label} unit={CONTROLS[key].unit} text={texts[key]} onText={set(key)}
    min={min} max={max} step={CONTROLS[key].step} error={entry.errors[key]} testId={`d01-${key}`} />;

  const reversal = forcesOf(engine, 0).reversalSpeedRadS;
  const trace = <TurnPlot testId="d01-torque" curves={curves} yName="Torque" unit="N·m" limit={plot.limit} shade={['driving the crank', 'resisting it']}
    cursorDeg={good.thetaDeg} height={250} stopAt={360}
    summary={partly ? `Crank torque in newton metres against crank angle, drawn as far as you have turned the crank, ${Math.round(reach)}°. At ${angle}° it is ${sig(rows[Math.round(good.thetaDeg)]!.torque)} N·m.` : torqueSummary(rows.map((r) => r.torque), Math.round(good.thetaDeg))} />;

  const speed = <div>{number('speedRadS')}<p className="vel-note" data-testid="d01-rpm">{sig(good.speedRadS)} rad/s is {sig(rpmOf(good.speedRadS))} rev/min.</p></div>;
  const playRow = <>
    <Button tone="primary" onClick={play} data-testid="d01-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
    <Button onClick={() => restart(activity)} data-testid="d01-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    <span className="vel-badge" data-testid="d01-badge">{good.speedRadS === 0 ? 'At rest: turned slowly by hand' : `Slowed: one turn in ${SECONDS_PER_TURN} s`}</span>
  </>;
  const handle = activity === 2 ? <div className="d01-handle">
    <Choice name="d01-speed-step" legend="Crank speed in steps" options={SPEED_STEPS.map((v) => [v, `${v} rad/s`] as const)} value={(SPEED_STEPS as readonly number[]).includes(good.speedRadS) ? (good.speedRadS as (typeof SPEED_STEPS)[number]) : null} onPick={stepSpeed} />
    {speed}
  </div> : activity === 3 ? <div className="d01-handle">
    <Choice name="d01-orientation" legend="How the engine stands" options={ORIENTATIONS} value={beta} onPick={(v) => { setPlaying(false); apply({}, v); }} />
    <label className={short ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={short} onChange={(e) => { setShort(e.target.checked); setActed(true); }} data-testid="d01-short" /><span className="gear-dot" aria-hidden="true" />Show the short-form torque (approximate)</label>
  </div> : null;

  return <section className="try-velocity d01-try" data-testid="d01-experiment" aria-label="Forces and torque in an engine" data-activity={activity} data-angle={good.thetaDeg}>
    <nav className="d01-steps" aria-label="Activities">{ACTIVITY_LIST.map((a) => <Button key={a} tone={a === activity ? 'primary' : 'secondary'} aria-current={a === activity ? 'step' : undefined} onClick={() => go(a)}>{a}. {ACTIVITIES[a].title}</Button>)}</nav>

    <div className="d01-task">
      <p className="vel-step">{words.mode}. {words.start}</p>
      <p className="vel-instruction" data-testid="d01-instruction">{words.act}</p>
      <Choice name={`d01-guess-${activity}`} legend={`My guess (not marked): ${words.predict}`} options={words.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
      <p className="vel-note">Look for: {words.lookFor.charAt(0).toLowerCase() + words.lookFor.slice(1)}</p>
    </div>

    <div className="d01-engine">
      <EngineDrawing testId="d01-engine" crankMm={good.crankMm} rodMm={good.rodMm} betaDeg={good.betaDeg} d={d} arrows={arrows} stage={stageOf(good)} label={engineText(good, d, arrows)} arm />
      {narrow ? handle : null}
      {number('thetaDeg', range.min, range.max)}
      {narrow ? <div className="vel-controls d01-play-row">{playRow}</div> : null}
      <p className="vel-note">{SCALE_NOTE} OM is the torque arm.</p>
      <ForceKey arrows={arrows} testId="d01-key" />
    </div>

    <div className="d01-side">
      {invalid ? <p className="d01-invalid" role="alert" data-testid="d01-invalid">{entry.message} {HELD}</p> : null}
      <dl className="d01-readouts" aria-label={`Values at ${angle}°`} data-testid="d01-readouts">
        {readouts(d).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        {activity === 3 ? <div className="d01-wide"><dt>Reversal speed at this crank angle</dt><dd>{reversalText(good)}</dd></div> : null}
      </dl>
      {trace}
      {/* The value at the cursor, said when it changes; quiet while the crank is turning by itself. */}
      <p className="sr-only" aria-live="polite" data-testid="d01-at-cursor">{playing ? '' : `At ${angle}°, crank torque ${readouts(d)[3]![1]}.`}</p>
      {partly ? <p className="vel-note">The curve is drawn as far as you have turned the crank.</p> : null}
    </div>

    <div className="d01-said">
      <p className="vel-state" role="status" data-testid="d01-state">{stateSentence(good, d)}</p>
      <p className="vel-observation" role="status" data-testid="d01-says">{acted ? (isRig ? (revealed ? seen : '') : CHANGED) : ''}</p>
      {activity === 2 && then && kept ? <p className="vel-observation" data-testid="d01-compare">Only the crank speed changed: {kept.speedRadS} rad/s before, {good.speedRadS} rad/s now. At {angle}° the piston effort was {sig(then.pistonEffortTowardShaftN)} N and is {sig(d.pistonEffortTowardShaftN)} N; the torque was {sig(then.crankTorqueNm)} N·m and is {sig(d.crankTorqueNm)} N·m.</p> : null}
    </div>

    <div className="vel-controls d01-buttons">
      {narrow ? null : playRow}
      {activity === 3 ? <Link className="gear-link vel-next" to="/lab/D01/solve" data-testid="d01-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(activity === 1 ? 2 : 3)} data-testid="d01-next">Next: activity {activity + 1}</Button>}
    </div>

    {narrow ? null : handle}

    <details className="vel-more d01-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {revealed ? <>
        <p>{words.more}</p>
        <details className="d01-sub"><summary>Why?</summary><p>{words.why}</p></details>
      </> : <p data-testid="d01-wait">{WAIT[activity]}</p>}
      <dl className="vel-numbers" aria-label="The torque found two ways" data-testid="d01-two-ways">
        {twoWays(good, d).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        {good.betaDeg === 0 ? <div><dt>Guide force with the piston’s weight</dt><dd>{sig(d.guideForceOnPistonYN)} N</dd></div> : null}
      </dl>
      {activity === 1 && revealed ? <TurnPlot testId="d01-arm" curves={[{ name: 'Torque arm', values: rows.map((r) => r.arm) }]} yName="Torque arm" unit="m" limit={0.05} cursorDeg={good.thetaDeg}
        lines={[{ axis: 'y', at: good.crankMm / 1000, label: 'crank radius' }]} stopAt={360} summary={`Torque arm in metres against crank angle, with the crank radius as a dashed line. At ${angle}° it is ${sig(d.torqueArmM)} m.`} /> : null}
      {activity === 2 && reversal.status === 'valid' ? <div className="vel-controls" role="group" aria-label="Speeds around the reversal speed at the extended end">
        {SPEED_CHECKS.map(([k, text]) => <Button key={k} onClick={() => { turnTo(0); stepSpeed(k * reversal.valueSI); }} data-testid={`d01-check-${k}`}>{text}</Button>)}
      </div> : null}
      {activity === 3 ? <fieldset className="d01-inspector"><legend>All the controls of the engine</legend>
        <div className="gear-controls">{speed}{number('gasN', GAS_EXPLORE_MIN_N)}{number('massKg')}{number('crankMm')}{number('rodMm')}</div>
      </fieldset> : null}
      {activity === 1 ? null : <ForcePlot rows={rows} cursorDeg={good.thetaDeg} angle={angle} />}
      {activity === 3 ? <ErrorPlot engine={engine} cursorDeg={good.thetaDeg} /> : null}
      {partly ? null : <PlotTable caption="The values at every degree of the turn" columns={TABLE_HEAD} rows={tableRows(rows)} testId="d01-table" />}
      <p className="vel-note">The rod has no mass, the pins and the guide have no friction, and the crank speed is steady. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}

function ForcePlot({ rows, cursorDeg, angle }: { rows: ReturnType<typeof curveOf>; cursorDeg: number; angle: string }) {
  const plot = forcePlot(rows), at = rows[Math.round(cursorDeg)]!;
  return <TurnPlot testId="d01-forces" curves={plot.series} yName="Force" unit="N" limit={plot.limit} cursorDeg={cursorDeg} height={270}
    summary={`Piston effort, inertia force, rod force and side thrust in newtons against crank angle. Near ${angle}° the piston effort is ${sig(at.effort)} N, the inertia force ${sig(at.inertia)} N, the rod force ${sig(at.rod)} N and the side thrust ${sig(at.side)} N.`} />;
}
/** The short-form torque less the exact one over the turn. */
function ErrorPlot({ engine, cursorDeg }: { engine: Settings; cursorDeg: number }) {
  const values = useMemo(() => { const r = d01ShortFormErrorCurve(paramsOf(engine)); return r.status === 'valid' ? r.data!.errorNm : null; }, [engine]);
  if (!values) return null;
  return <TurnPlot testId="d01-error" curves={[{ name: 'Short form less exact', values }]} yName="Error of the short form" unit="N·m" limit={niceLimit(values, 0.5)} cursorDeg={cursorDeg} height={200}
    summary={`The short-form torque less the exact torque, in newton metres, against crank angle. At ${Math.round(cursorDeg)}° it is ${sig(values[Math.round(cursorDeg)]!)} N·m.`} />;
}
