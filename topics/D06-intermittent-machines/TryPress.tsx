// D06 Experiment: the torque on the flywheel shaft with its stored energy, the speed against time, the press, the three energy bars, three
// activities and Explore (topic SSOT 3.3 and 4). Every energy, speed, angle and time comes from model.ts through view.ts; this file holds the
// inputs, moves the time cursor and shows the sentences. A case with no steady cycle to draw leaves the last one on screen and says so.
// On a screen narrower than the two columns each control stands next to what it changes (topic SSOT 5.5-F41).
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { parseNumber } from '../../src/shared/learning/grade';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { ACTIVITIES } from './lesson';
import { AlignedPlots, EnergyChart, MotorNote, SlowdownChart, SpeedChart, SpeedNote, TorqueChart, energyWords, motorFollows, slowdownWords, speedWords, torqueWords } from './Plots';
import { EnergyBars, PressDrawing } from './Rig';
import {
  CONTROLS, EXPLORE_KEYS, INERTIA_STEPS_KGM2, PLAY_BADGE, PRESETS, SECONDS_PER_CYCLE, STALL_SPEED_REV_MIN, TABLE_HEAD, THICKNESS_STEPS_MM, anglePlot, axesOf, changedInputs, compareRows, cursorMaxS, cursorRows, drawable,
  energyBars, fig, holesWords, moreObservation, moreReadouts, observation, paramsOf, playRate, read, reading, readouts, slowdownPlot, speedPlot, stallParams, stateSentence, tableRows, textsOf,
} from './view';
import type { Activity, Readout, SettingKey, Settings } from './view';

/** The width from which lab.css puts the plots beside the bars, the readouts and the press. */
const WIDE = '(min-width: 800px)';
function useNarrow(): boolean {
  return useSyncExternalStore(
    (changed) => { const q = window.matchMedia?.(WIDE); q?.addEventListener('change', changed); return () => q?.removeEventListener('change', changed); },
    () => typeof window.matchMedia === 'function' && !window.matchMedia(WIDE).matches,
  );
}

type Mode = Activity | 'explore';
const MODES: readonly Mode[] = [1, 2, 3, 'explore'];
const nameOf = (m: Mode) => (m === 'explore' ? 'Explore' : `${m}. ${ACTIVITIES[m].title}`);
/** The unmarked guesses. */
const GUESSES: Readonly<Record<Activity, readonly string[]>> = {
  1: ['Nearly all', 'About half', 'Very little'],
  2: ['About the same', 'Twice as much', 'More than twice as much'],
  3: ['About 8 kg·m²', 'About 2 kg·m²', 'Less than 1 kg·m²'],
};
/** The numbers under the plots in each activity. */
const SHOWN: Readonly<Record<Mode, readonly string[]>> = {
  1: ['energy', 'power', 'share', 'before', 'after', 'punchTime'],
  2: ['energy', 'power', 'share', 'before', 'after', 'force', 'coefficient'],
  3: ['energy', 'power', 'share', 'before', 'after', 'highest', 'lowest', 'coefficient'],
  explore: ['energy', 'power', 'share', 'before', 'after', 'coefficient'],
};
const HELD = 'The entry cannot be used. The plots and numbers still show the previous values.';
const STALE = 'The plots, the bars, the drawing and the values at the cursor show the previous case, the last one with a steady cycle to draw.';
const HIDDEN = 'hidden until you guess or try it';
/**
 * The guess is optional. What would answer it waits until the learner has guessed or has done what the guess is about: run the punch; tried
 * plates from 8 to 20 mm; taken the flywheel down through the lighter ones to 1 kg·m². `tried` holds the times, thicknesses or inertias set.
 */
const TRY: Readonly<Record<Activity, string>> = { 1: 'run the punch', 2: 'try plates of 8 and 20 mm', 3: 'take the flywheel down step by step to 1 kg·m²' };
const done = (mode: Activity, tried: readonly number[], punchEndS: number): boolean => (mode === 1 ? tried.some((t) => t >= punchEndS - 1e-6)
  : mode === 2 ? tried.some((t) => t <= 8) && tried.some((t) => t >= 20)
  : tried.some((i) => i <= 1) && tried.some((i) => i > 1 && i <= 8));
/** What would answer a guided activity's guess. The plots show what the learner has tried. */
const ANSWERS: Readonly<Record<Activity, { readonly rows: readonly string[]; readonly bars: readonly string[]; readonly stored: boolean }>> = {
  1: { rows: ['share'], bars: ['motor', 'flywheel'], stored: true },
  2: { rows: ['energy', 'power', 'share', 'coefficient'], bars: ['hole', 'motor', 'flywheel'], stored: true },
  3: { rows: [], bars: [], stored: false },
};

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly string[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map((v) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{v}</label>)}</fieldset>;
}
const written = (r: Readout) => (r.unit && r.value !== '—' ? `${r.value} ${r.unit}` : r.value);
function Readouts({ label, rows, testId, live }: { label: string; rows: readonly Readout[]; testId: string; live?: 'polite' | 'off' }) {
  return <dl className="d06-readouts" aria-label={label} data-testid={testId} {...(live ? { 'aria-live': live } : {})}>
    {rows.map((r) => <div key={r.id} data-row={r.id}><dt>{r.label}</dt><dd>{written(r)}{r.also ? <>{' '}<span className="d06-also">{r.also}</span></> : null}</dd></div>)}
  </dl>;
}
/** A row of buttons that set one value to a step of the activity. */
function Steps({ label, values, now, onPick, testId }: { label: string; values: readonly number[]; now: number; onPick: (v: number) => void; testId: string }) {
  return <div className="d06-row" role="group" aria-label={label} data-testid={testId}><span>{label}:</span>
    {values.map((v) => <Button key={v} tone={v === now ? 'primary' : 'secondary'} aria-pressed={v === now} onClick={() => onPick(v)}>{v}</Button>)}</div>;
}

interface State { readonly texts: Record<SettingKey, string>; readonly good: Settings; readonly drawn: Settings; readonly errors: Partial<Record<SettingKey, string>> }
const start = (mode: Mode): State => { const preset = PRESETS[mode === 'explore' ? 1 : mode]; return { texts: textsOf(preset), good: preset, drawn: preset, errors: {} }; };
/** The time cursor: the time, and the text of its box while the learner types in it. */
interface Cursor { readonly t: number; readonly text: string; readonly error?: string }
const AT_START: Cursor = { t: 0, text: '0' };
const atTime = (t: number): Cursor => ({ t, text: String(Number(t.toFixed(2))) });

export function TryPress() {
  const [mode, setMode] = useState<Mode>(1), [state, setState] = useState<State>(() => start(1)), [cursor, setCursor] = useState<Cursor>(AT_START);
  const [playing, setPlaying] = useState(false), [acted, setActed] = useState(false), [guess, setGuess] = useState<string | null>(null);
  const [kept, setKept] = useState<Settings | null>(null), [more, setMore] = useState(false), [tried, setTried] = useState<readonly number[]>([]);
  const run = useRef(0), narrow = useNarrow();
  const { texts, good, drawn, errors } = state, words = mode === 'explore' ? null : ACTIVITIES[mode];

  const p = useMemo(() => paramsOf(drawn), [drawn]), asked = useMemo(() => paramsOf(good), [good]);
  const angle = useMemo(() => anglePlot(p)!, [p]), speed = useMemo(() => speedPlot(p)!, [p]), bars = useMemo(() => energyBars(p)!, [p]);
  const before = useMemo(() => (kept ? { params: paramsOf(kept), angle: anglePlot(paramsOf(kept))!, speed: speedPlot(paramsOf(kept))! } : null), [kept]);
  const axes = useMemo(() => (mode === 'explore' ? null : axesOf(mode)), [mode]);
  const all = useMemo(() => [...readouts(asked), ...moreReadouts(asked)], [asked]);
  const further = useMemo(() => moreReadouts(asked), [asked]), sentence = useMemo(() => stateSentence(asked), [asked]);
  const stale = !drawable(asked);
  const compared = useMemo(() => (before ? compareRows(before.params, asked) : null), [before, asked]);
  /** Explore asks for no guess; an activity is answered by its guess or by doing what the guess is about, whichever comes first. */
  const answered = mode === 'explore' || guess !== null || done(mode, tried, speed.punchS[1]);
  const says = useMemo(() => (mode === 'explore' || !acted ? '' : answered ? observation(mode) : `Guess, or ${TRY[mode]}, to see what you should see.`), [mode, acted, answered]);
  const note = (value: number) => setTried((list) => (list.includes(value) ? list : [...list, value]));

  const max = cursorMaxS(p), t = Math.min(cursor.t, max), at = reading(p, t)!;
  /** Until then what would answer the guess is hidden, and so are the explanations and the tables. */
  const hides = mode === 'explore' || answered ? null : ANSWERS[mode];
  const rows = SHOWN[mode].map((id) => all.find((r) => r.id === id)!).map((r) => (hides?.rows.includes(r.id) ? { id: r.id, label: r.label, value: HIDDEN, unit: '' } : r));
  const here = cursorRows(p, t).filter((r) => !hides?.stored || r.id !== 'energy');
  const changed = kept !== null && changedInputs(kept, good) !== 'No input has changed.';

  /** In the first activity, a time at or past the end of the punch: the punch has been run. */
  const ran = (timeS: number) => { if (mode === 1 && timeS >= speed.punchS[1] - 1e-6) note(speed.punchS[1]); };
  const apply = (change: Partial<Record<SettingKey, string>>) => {
    setActed(true);
    setPlaying(false);
    const next = { ...texts, ...change }, r = read(next, good);
    const accepted = r.settings ?? good;
    const shown = r.settings && drawable(paramsOf(accepted)) ? accepted : drawn;
    setState({ texts: next, good: accepted, drawn: shown, errors: r.errors });
    if (r.settings && (mode === 2 || mode === 3)) note(mode === 2 ? accepted.thicknessMm : accepted.inertiaKgM2);
    // The cycle may now be shorter than the time the cursor stands at.
    const end = cursorMaxS(paramsOf(shown));
    if (cursor.t > end) setCursor(atTime(end));
  };
  const set = (key: SettingKey) => (text: string) => apply({ [key]: text });
  const restart = (m: Mode = mode) => { setPlaying(false); setState(start(m)); setCursor(AT_START); setActed(false); setGuess(null); setKept(null); setTried([]); };
  // Each activity starts with More closed: what stands in it belongs to that activity.
  const go = (m: Mode) => { if (m === mode) return; setMode(m); setMore(false); restart(m); };
  const typeTime = (text: string) => {
    setActed(true);
    setPlaying(false);
    const x = parseNumber(text), end = Number(max.toFixed(2));
    if (x === null) setCursor({ t, text, error: 'Enter a number.' });
    else if (x < 0 || x > end + 1e-9) setCursor({ t, text, error: `Enter a value from 0 to ${end}.` });
    else { setCursor({ t: Math.min(x, max), text }); ran(x); }
  };
  const moveTo = (value: number) => { setActed(true); setPlaying(false); setCursor(atTime(value)); ran(value); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    run.current = t >= max - 1e-9 ? 0 : t;
    setCursor(atTime(run.current));
    setActed(true);
    setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    run.current = Math.min(max, run.current + seconds * playRate(drawn));
    setCursor(run.current >= max ? { t: max, text: String(Number(max.toFixed(2))) } : atTime(run.current));
    ran(run.current);
    if (run.current >= max) setPlaying(false);
  });

  const number = (key: SettingKey) => {
    const c = CONTROLS[key];
    return <NumberControl key={key} label={c.label} unit={c.unit} text={texts[key]} onText={set(key)} min={c.min} max={c.max} step={c.step} error={errors[key]} testId={`d06-${key}`} />;
  };
  const timeControl = <NumberControl label={CONTROLS.timeS.label} unit="s" text={cursor.text} onText={typeTime} min={0} max={Number(max.toFixed(2))} step={CONTROLS.timeS.step} error={cursor.error} testId="d06-timeS" />;
  const timeSteps = <div className="d06-row">
    <Button onClick={() => moveTo(0)} data-testid="d06-to-start">Start of the punch</Button>
    <Button onClick={() => moveTo(speed.punchS[1])} data-testid="d06-to-end">End of the punch</Button>
  </div>;

  // Beside a stale case there is no "now" to compare with, so the kept curve is left off the plots.
  const keptAngle = before && changed && !stale ? before.angle : null, keptSpeed = before && changed && !stale ? before.speed : null;
  const deg = at.flywheelDeg, ram = at.pose.ramBelowPlateMm;
  const cursorSays = `At the cursor, ${fig(t, 2)} s, the flywheel is at ${fig(deg, 1)}°`;
  const speedAxis = axes?.speed && speed.bandRevMin.min >= axes.speed.min - 1e-6 && speed.bandRevMin.max <= axes.speed.max + 1e-6 ? axes.speed : undefined;
  const torque = <TorqueChart testId="d06-torque" plot={angle} {...(axes?.torque ? { y: axes.torque } : {})} cursor={{ deg, value: at.torqueNm }} summary={`${torqueWords(angle)} ${cursorSays}.`} />;
  const energy = <EnergyChart testId="d06-energy" plot={angle} kept={keptAngle} {...(axes?.energy ? { y: axes.energy } : {})} cursor={{ deg, value: at.storedEnergyJ }} summary={`${energyWords(angle)} ${cursorSays}.`} />;
  const slow = useMemo(() => (more ? slowdownPlot(asked) : null), [more, asked]);
  const stall = useMemo(() => (more && mode === 3 ? speedPlot(stallParams()) : null), [more, mode]);
  const table = useMemo(() => (more ? tableRows(p) : []), [more, p]);
  const stallTable = useMemo(() => (stall ? tableRows(stallParams()) : []), [stall]);

  // The same pieces on every screen; the width decides where each stands.
  const thickness = mode === 'explore' ? number('thicknessMm') : null;
  const explored = mode === 'explore' ? <>
    <div className="gear-controls">{thickness}{(EXPLORE_KEYS as SettingKey[]).map((k) => number(k))}</div>
    <div className="d06-row"><Button onClick={() => apply({ motorW: '' })} data-testid="d06-motor-balanced">Use the motor just big enough</Button></div>
  </> : null;
  const alerts = <>
    {Object.keys(errors).length ? <p className="d06-invalid" role="alert" data-testid="d06-invalid">{HELD}</p> : null}
    {stale ? <p className="d06-invalid" role="status" data-testid="d06-stale">{STALE}</p> : null}
  </>;
  const barList = <EnergyBars bars={bars.bars} maxJ={bars.maxJ} {...(hides ? { hidden: hides.bars } : {})} testId="d06-bars" />;
  const cycleList = <Readouts label="Values for one cycle" rows={rows} testId="d06-readouts" live="polite" />;
  const cursorList = <Readouts label={`Values at the cursor, ${fig(t, 2)} s`} rows={here} testId="d06-cursor" live={playing ? 'off' : 'polite'} />;
  const comparison = before && kept && compared ? <div data-testid="d06-compare">
    <p className="vel-note">{changedInputs(kept, good)}</p>
    {answered ? <PlotTable caption="The kept run beside this one" columns={['Quantity', 'Kept', 'Now']} rows={compared} />
      : <p className="vel-note">The table of the two runs appears once you guess or {TRY[mode as Activity]}.</p>}
  </div> : null;
  const pressBox = <div className="d06-press-box">
    <PressDrawing testId="d06-press" pose={at.pose}
      label={`A press: a motor turns a flywheel, which turns nine times while the crank turns once and the ram goes down and up once. Flywheel angle ${fig(deg, 1)}°, crank angle ${fig(at.pose.crankDeg, 1)}°; the punch is ${fig(Math.abs(ram), 1)} mm ${ram < 0 ? 'above' : 'below'} the top of the ${fig(at.pose.thicknessMm, 0)} mm plate.`} />
    <p className="vel-note">The drawing shows angles only. The ram is moved at a steady speed, not by the shape of a real crank.</p>
  </div>;
  const said = <div className="d06-said">
    <p className="vel-state" role="status" data-testid="d06-state">{sentence}</p>
    <p className="vel-observation" role="status" data-testid="d06-says">{says}</p>
  </div>;
  const buttons = <>
    <Button tone="primary" onClick={play} data-testid="d06-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
    <Button onClick={() => restart()} data-testid="d06-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    {mode !== 1 ? <Button onClick={() => { setKept(drawn); setActed(true); }} data-testid="d06-keep">Compare: keep this run</Button> : null}
    {kept ? <Button onClick={() => setKept(null)} data-testid="d06-unkeep">Stop comparing</Button> : null}
    <span className="vel-badge" data-testid="d06-badge">{PLAY_BADGE}: one cycle in {SECONDS_PER_CYCLE} s</span>
  </>;
  /** The controls of the time move the drawing, so on a narrow screen it stands directly under them and Play. */
  const timed = mode === 1 || mode === 'explore';

  return <section className="try-velocity d06-try" data-testid="d06-experiment" aria-label="Press, motor and flywheel" data-activity={mode} data-time={Number(t.toFixed(4))}>
    <nav className="d06-steps" aria-label="Activities">{MODES.map((m) => <Button key={m} tone={m === mode ? 'primary' : 'secondary'} aria-current={m === mode ? 'step' : undefined} onClick={() => go(m)}>{nameOf(m)}</Button>)}</nav>

    <div className="d06-task">
      {words && mode !== 'explore' ? <>
        <p className="vel-step">{words.mode}. {words.start}</p>
        <p className="vel-instruction" data-testid="d06-instruction">{words.act}</p>
        <Choice name={`d06-guess-${mode}`} legend={`My guess (not marked): ${words.predict}`} options={GUESSES[mode]} value={guess} onPick={setGuess} />
        <p className="vel-note">Look for: {words.lookFor.charAt(0).toLowerCase() + words.lookFor.slice(1)}</p>
      </> : <>
        <p className="vel-step">Explore. All the controls.</p>
        <p className="vel-instruction" data-testid="d06-instruction">Change the punch, the plate, the flywheel and the motor, and watch the plots.</p>
      </>}
    </div>

    <div className="d06-plots">
      <AlignedPlots plots={[
        { key: 'torque', y: axes?.torque ?? angle.torqueRange, height: 190, node: <div className={motorFollows(angle) ? 'd06-follows' : undefined}>{torque}<MotorNote plot={angle} /></div> },
        { key: 'energy', y: axes?.energy ?? angle.energyRange, height: 180, node: !hides?.stored ? energy : <p className="d06-hidden" data-testid="d06-hidden">The stored-energy plot appears once you answer “My guess” or {TRY[mode as Activity]}.</p> },
      ]} />
      <SpeedChart testId="d06-speed" plot={speed} kept={keptSpeed} {...(speedAxis ? { y: speedAxis } : {})} cursor={{ s: t, value: at.speedRevMin }} summary={`${speedWords(speed)} ${cursorSays} and turns at ${fig(at.speedRevMin, 1)} rev/min.`} />
      <SpeedNote plot={speed} />

      <div className="d06-handle">
        {mode === 1 ? <>{timeControl}{timeSteps}</> : null}
        {mode === 2 ? <>
          <Steps label="Plate thickness, mm" values={THICKNESS_STEPS_MM} now={good.thicknessMm} onPick={(v) => apply({ thicknessMm: String(v) })} testId="d06-thickness-steps" />
          {number('thicknessMm')}
        </> : null}
        {mode === 3 ? <>
          <Steps label="Flywheel, kg·m²" values={INERTIA_STEPS_KGM2} now={good.inertiaKgM2} onPick={(v) => apply({ inertiaKgM2: String(v) })} testId="d06-inertia-steps" />
          {number('inertiaKgM2')}
        </> : null}
        {/* The inertia changes the speed plot, which is just above it; the time moves the drawing, which on a narrow screen is just below. */}
        {mode === 'explore' ? <>{number('inertiaKgM2')}{timeControl}{timeSteps}{narrow ? null : explored}</> : null}
      </div>

      {narrow ? <>
        {timed ? null : alerts}
        <div className="vel-controls d06-run">{buttons}</div>
        {timed ? pressBox : null}
        {mode === 'explore' ? <div className="d06-handle">{explored}{alerts}</div> : null}
      </> : null}
    </div>

    <div className="d06-side">
      {!narrow ? <>{alerts}{barList}{cycleList}{cursorList}{comparison}</>
        : mode === 1 ? <>{said}{barList}{cursorList}{cycleList}</>
        : mode === 'explore' ? <>{said}{barList}{cycleList}{comparison}{cursorList}</>
        : <>{barList}{cycleList}{comparison}{said}{pressBox}{cursorList}</>}
    </div>

    {narrow ? null : <>{pressBox}{said}</>}

    <div className="vel-controls d06-buttons">
      {narrow ? null : buttons}
      {mode === 'explore' ? <Link className="gear-link vel-next" to="/lab/D06/solve" data-testid="d06-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(mode === 1 ? 2 : mode === 2 ? 3 : 'explore')} data-testid="d06-next">{mode === 3 ? 'Next: Explore' : `Next: activity ${mode + 1}`}</Button>}
    </div>

    <details key={mode} className="vel-more d06-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {words && mode !== 'explore' && answered ? <>
        <p data-testid="d06-further">{moreObservation(mode)}</p>
        <details className="d06-sub"><summary>Why?</summary><p>{words.why}</p></details>
      </> : null}
      {slow ? <div data-testid="d06-slowdown">
        <p className="d06-note">This motor gives less energy than a hole takes, so each hole starts slower than the one before. The press {holesWords(slow.holes)}.</p>
        <SlowdownChart plot={slow} summary={slowdownWords(slow)} />
        <PlotTable caption="The speed at the start of each hole" columns={['Hole', 'Speed (rev/min)']} rows={slow.starts.map(([hole, v]) => [String(hole), fig(v, 1)])} />
      </div> : null}
      {stall && answered ? <div data-testid="d06-stall">
        <p className="d06-note">The speed just before the punch fixed at {STALL_SPEED_REV_MIN} rev/min, with a flywheel too light:</p>
        <SpeedChart plot={stall} table={{ caption: 'The flywheel too light, in numbers', columns: TABLE_HEAD, rows: stallTable }} />
        <SpeedNote plot={stall} />
      </div> : null}
      {answered ? <>
        {stale ? <p className="d06-note" data-testid="d06-further-of">The further values are for the case you have entered.</p> : null}
        <Readouts label="Further values" rows={further} testId="d06-further-values" />
        {stale ? <p className="d06-note" data-testid="d06-no-table">The table is left out: this case has no steady cycle to draw.</p>
          : <PlotTable caption="At the start of each flywheel turn and at the end of the punch" columns={TABLE_HEAD} rows={table} testId="d06-table" />}
      </> : <p className="d06-note" data-testid="d06-wait">The explanation, the further values and the table appear once you guess or {TRY[mode as Activity]}.</p>}
      <p className="vel-note">The flywheel shaft is stiff, turns one way and has no friction but the punch. The motor gives a steady torque. The punch load is drawn as a flat pulse. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}
