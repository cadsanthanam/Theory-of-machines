// D10 Experiment: the four-bar with its force arrows, three activities, the free-body diagrams and the torque over one turn (topic SSOT 3.3 and
// 4). Every force, couple and torque comes from model.ts through view.ts; this file holds the inputs, turns the crank and shows the sentences.
// Nothing but the linkage (and, in activity 1, the load) is drawn until the learner has acted. What answers an activity's guess waits until the
// learner has guessed or has done what the guess is about; the guess is never required.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { parseNumber } from '../../src/shared/learning/grade';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { ACTIVITIES } from './lesson';
import { TurnChart } from './Plots';
import { Drawing, FreeBodies, Key, LINKAGE_BARS, SUPPORTS, linkagePose } from './Rig';
import {
  CURSOR_FINE_STEP_DEG, CURSOR_STEP_DEG, LINKS_MM, LOAD_NM, N_PER_SQUARE, PRESETS, RUN_SPEEDS, SECONDS_PER_TURN, STAGES, TABLE_HEAD,
  appliedCouples, cursorObservation, degrees, fig, inertiaArrows, paramsOf, pinArrows, playbackLabel, poseOf, queryOf, scaleNote, sig, slowObservation, speedObservation,
  speedRun, stateSentence, tableRows, torquePlot, turnObservation, turnOf, DEG,
} from './view';
import type { Activity, Settings, Speed } from './view';

const ACTIVITY_LIST: readonly Activity[] = [1, 2, 3];
/** The answer's place before the learner acts, by activity. */
const WAITING: Readonly<Record<Activity, string>> = { 1: 'choose Turn slowly', 2: 'choose a speed or press Play', 3: 'press Play' };
/** What each activity's guess is about: the deed that answers it. */
const UNTIL: Readonly<Record<Activity, string>> = { 1: 'choose Turn slowly', 2: 'run two different speeds', 3: 'watch one full turn' };
type Plane = Settings['plane'];
/** One turn that Play has started: where from, and how far it has gone. */
interface Turning { readonly start: number; readonly turned: number }

const tenth = (deg: number) => Math.round(deg * 10) / 10;
/** A stop angle as the words of More print it. */
const stopName = (deg: number) => fig(deg, Math.abs(deg - Math.round(deg)) < 1e-6 ? 0 : 2);

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
function Check({ label, checked, onChange, testId }: { label: string; checked: boolean; onChange: (v: boolean) => void; testId: string }) {
  return <label className={checked ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} data-testid={testId} /><span className="gear-dot" aria-hidden="true" />{label}</label>;
}

export function TryLinkage() {
  const [activity, setActivity] = useState<Activity>(1), [theta, setTheta] = useState(PRESETS[1].thetaDeg), [text, setText] = useState(String(PRESETS[1].thetaDeg)), [error, setError] = useState('');
  const [playing, setPlaying] = useState(false), [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false);
  // Activity 1: the slow turn has been asked for. Activity 2: the speeds run, the latest last. Activity 3: what Play has drawn.
  const [slow, setSlow] = useState(false), [picked, setPicked] = useState<Speed>(100), [runs, setRuns] = useState<readonly Speed[]>([]), [curve, setCurve] = useState<Turning | null>(null);
  const [load, setLoad] = useState(false), [plane, setPlane] = useState<Plane>('horizontal'), [inertia, setInertia] = useState(false);
  const turning = useRef<Turning | null>(null);
  const words = ACTIVITIES[activity];

  const latest = runs[runs.length - 1], earlier = [...runs].reverse().find((s) => s !== latest);
  const speed: Speed = activity === 1 ? 0 : activity === 2 ? latest ?? picked : 100;
  const settings: Settings = activity === 1 ? { speedRadS: 0, load: true, plane, thetaDeg: theta }
    : activity === 2 ? { speedRadS: speed, load, plane, thetaDeg: theta }
      : { speedRadS: 100, load: false, plane: 'horizontal', thetaDeg: theta };
  const shown = activity === 1 ? slow : activity === 2 ? runs.length > 0 : curve !== null;

  const params = paramsOf(settings), q = queryOf(params, theta * DEG);
  const wholeTurn = useMemo(() => turnOf(paramsOf({ speedRadS: 100, load: false, plane: 'horizontal' })), []);
  const torque = useMemo(() => torquePlot(wholeTurn), [wholeTurn]);
  const n = N_PER_SQUARE[activity];
  const arrows = shown ? [...pinArrows(q, n), ...(activity === 2 && inertia ? inertiaArrows(q, n) : [])] : [];
  const couples = appliedCouples(q, params).filter((c) => shown || c.key === 'M4');
  const full = curve !== null && curve.turned >= 360;
  // A run of each speed is listed once, so two runs are two different speeds.
  const answered = guess !== null || (activity === 1 ? slow : activity === 2 ? runs.length >= 2 : full);

  const put = (deg: number) => { setTheta(deg); setText(String(deg)); setError(''); };
  /** The learner moves the cursor: a turn that was under way is over. */
  const move = (deg: number) => { setPlaying(false); turning.current = null; put(tenth(Math.min(360, Math.max(0, deg)))); };
  /** The crank exactly at an angle where the rocker stops: no step of the cursor lands on every one. */
  const toStop = (deg: number) => { setPlaying(false); turning.current = null; setTheta(deg); setText(stopName(deg)); setError(''); };
  const typed = (value: string) => {
    setPlaying(false); turning.current = null; setText(value);
    const x = parseNumber(value);
    if (x === null) setError('Enter a number.');
    else if (x < 0 || x > 360) setError('Use from 0 to 360.');
    else { setError(''); setTheta(tenth(x)); }
  };
  const restart = () => {
    setPlaying(false); turning.current = null; put(90); setGuess(null); setSlow(false); setPicked(100); setRuns([]); setCurve(null); setLoad(false); setPlane('horizontal'); setInertia(false);
  };
  // Each activity starts from its own starting state, with More closed.
  const go = (a: Activity) => { if (a === activity) return; setActivity(a); setMore(false); restart(); };
  const run = (s: Speed) => { setPicked(s); setRuns((list) => [...list.filter((x) => x !== s), s]); };
  const pickSpeed = (value: string) => { setPlaying(false); turning.current = null; run(Number(value) as Speed); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    // A paused turn goes on; otherwise a new one starts, in activity 2 from 90°, where its values are read.
    if (!turning.current) turning.current = { start: activity === 2 ? 90 : theta, turned: 0 };
    const now = turning.current;
    put(now.turned === 0 ? now.start : theta);
    if (activity === 2) run(picked);
    if (activity === 3) setCurve((c) => (c && c.turned >= 360 ? c : now));
    setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    const now = turning.current;
    if (!now) return;
    const turned = Math.min(360, now.turned + (360 * seconds) / SECONDS_PER_TURN), done = turned >= 360;
    turning.current = done ? null : { start: now.start, turned };
    put(done ? now.start : Math.round((now.start + turned) % 360));
    if (activity === 3) setCurve((c) => (c && c.turned >= 360 ? c : { start: now.start, turned }));
    if (done) setPlaying(false);
  });
  /** On the drawing and on a slider, the arrow keys move by 1°, with Shift by 0.1°; Space plays and pauses. */
  const keys = (e: KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target !== e.currentTarget && (target as HTMLInputElement).type !== 'range') return;
    const way = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (way) { e.preventDefault(); move(theta + way * (e.shiftKey ? CURSOR_FINE_STEP_DEG : CURSOR_STEP_DEG)); }
    else if (e.key === ' ') { e.preventDefault(); play(); }
  };

  const angle = degrees(theta);
  const note = activity === 1 ? `load ${fig(Math.abs(LOAD_NM), 1)} N·m` : settings.load ? `${speed} rad/s, load ${fig(Math.abs(LOAD_NM), 1)} N·m` : `${speed} rad/s`;
  const about = shown ? stateSentence(settings) : `Crank at ${angle}°. The forces are not drawn yet: ${WAITING[activity]}.`;
  const label = `The four-bar linkage: crank ${LINKS_MM.crank} mm, coupler ${LINKS_MM.coupler} mm, rocker ${LINKS_MM.rocker} mm, frame ${LINKS_MM.frame} mm, ${activity === 1 ? 'a clockwise load couple of 1.5 N·m on the rocker' : `${note}`}${settings.plane === 'vertical' ? ', standing upright' : ''}. ${about}`;
  const observation = !shown ? '' : activity === 1 ? slowObservation(settings) : activity === 2 ? speedObservation(settings, latest!, earlier) : full ? turnObservation(wholeTurn) : '';

  return <section className="try-velocity d10-try" data-testid="d10-experiment" aria-label="Forces in the links of a four-bar" data-activity={activity} data-angle={theta}>
    <nav className="d10-steps" aria-label="Activities">{ACTIVITY_LIST.map((a) => <Button key={a} tone={a === activity ? 'primary' : 'secondary'} aria-current={a === activity ? 'step' : undefined} onClick={() => go(a)}>{a}. {ACTIVITIES[a].title}</Button>)}</nav>

    <div className="d10-task">
      <p className="vel-step">{words.start}</p>
      <p className="vel-instruction" data-testid="d10-instruction">{words.act}</p>
      <Choice name={`d10-guess-${activity}`} legend={`My guess (not marked): ${words.predict}`} options={words.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
      <p className="vel-note">Look for: {words.lookFor.charAt(0).toLowerCase() + words.lookFor.slice(1)}</p>
    </div>

    <div className="d10-rig">
      {/* The crank-angle cursor on the drawing itself: the pin is dragged, or the drawing is focused and the arrow keys turn the crank. */}
      <div className="d10-cursor" tabIndex={0} role="group" aria-label="Crank angle cursor. Arrow keys turn the crank by 1°, with Shift by 0.1°. Space plays and pauses." onKeyDown={keys} data-testid="d10-cursor-area">
        <Drawing testId="d10-linkage" className="d10-main" stage={STAGES[activity]} label={label} pose={activity === 2 && inertia && shown ? { ...linkagePose(q), G3: poseOf(q).G3, G4: poseOf(q).G4 } : linkagePose(q)} bars={LINKAGE_BARS} supports={SUPPORTS} crankCircleMm={LINKS_MM.crank}
          arrows={arrows} couples={couples} notes={[note]} gravity={settings.plane === 'vertical'} onAngle={move} />
      </div>
      <p className="vel-note">Drag the crank pin to turn the crank, or select the drawing and use the arrow keys. {shown ? scaleNote(activity) : ''}{activity !== 1 && shown ? ` ${playbackLabel(speed)}` : ''}</p>
      <Key items={[...arrows, ...couples]} testId="d10-key" />
    </div>

    {activity === 3 ? <div className="d10-graph">
      {curve ? <TurnChart testId="d10-torque" plot={torque} drawn={{ startDeg: curve.start, turnedDeg: curve.turned }} cursor={{ deg: theta, value: q.torqueNm }} onMove={move} />
        : <p className="d10-waiting" data-testid="d10-waiting">The torque graph appears when you press Play.</p>}
    </div> : null}

    <div className="d10-said">
      <p className="vel-state" role="status" aria-live={playing ? 'off' : 'polite'} data-testid="d10-state">{about}</p>
      <p className="vel-observation" role="status" data-testid="d10-says">{observation}</p>
      {activity === 3 && shown ? <p className="vel-observation" data-testid="d10-cursor">{cursorObservation(settings)}</p> : null}
    </div>

    <div className="vel-controls d10-buttons">
      <Button tone="primary" onClick={play} data-testid="d10-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={restart} data-testid="d10-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {activity === 1 ? <Button tone={slow ? 'secondary' : 'primary'} aria-pressed={slow} onClick={() => setSlow(true)} data-testid="d10-slow">Turn slowly</Button> : null}
      {activity === 3 ? <Link className="gear-link vel-next" to="/lab/D10/solve" data-testid="d10-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(activity === 1 ? 2 : 3)} data-testid="d10-next">Next: activity {activity + 1}</Button>}
    </div>

    {activity === 2 ? <div className="d10-handle">
      <Choice name="d10-speed" legend="Crank speed" options={RUN_SPEEDS.map((v) => [String(v), `${v} rad/s`] as const)} value={String(picked)} onPick={pickSpeed} />
      {/* The speed already selected gives no change event of its own: pressing it runs it too. */}
      {runs.length === 0 ? <Button onClick={() => run(picked)} data-testid="d10-run">Run at {picked} rad/s</Button> : null}
    </div> : null}

    {activity === 2 && runs.length ? <div className="d10-runs" data-testid="d10-runs">
      {earlier !== undefined ? <p className="d10-note">Only the crank speed changed: {earlier} rad/s before, {latest} rad/s now.</p> : null}
      <PlotTable caption={`The speeds you have run, with the crank at ${angle}°`} columns={['Speed (rad/s)', 'Torque (N·m)', 'Force at A (N)']}
        rows={[...runs].sort((a, b) => a - b).map((s) => { const r = speedRun(settings, s); return [String(s), sig(r.torqueNm), sig(r.pinAN)]; })} />
    </div> : null}

    <details key={activity} className="vel-more d10-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      <div onKeyDown={keys}><NumberControl label="Crank angle θ₂" unit="degrees" text={text} onText={typed} min={0} max={360} step={CURSOR_FINE_STEP_DEG} error={error || undefined} testId="d10-angle" /></div>
      {activity === 1 ? <div className="d10-stops" role="group" aria-label="Crank angles where the rocker stops">
        {wholeTurn.rockerStopsRad.map((a) => <Button key={a} onClick={() => toStop(a / DEG)}>Rocker stop at {stopName(a / DEG)}°</Button>)}
      </div> : null}
      {/* The words of More answer the guess of the activity, so they wait for the guess or the deed. */}
      {answered ? <>
        <p data-testid="d10-further">{words.more}</p>
        <details className="d10-sub"><summary>Why?</summary><p>{words.why}</p></details>
      </> : <p data-testid="d10-until">The explanation{activity === 3 ? ' and the numbers of the turn appear' : ' appears'} after your guess, or once you {UNTIL[activity]}.</p>}
      {activity !== 3 && !shown ? <p>The numbers and free-body diagrams appear once you {WAITING[activity]}.</p> : null}
      {activity !== 3 ? <fieldset className="d10-toggles"><legend>Change the case</legend>
        {activity === 2 ? <>
          <Check label="Show the inertia forces, dashed, on the drawing" checked={inertia} onChange={setInertia} testId="d10-inertia" />
          <Check label={`Load of ${fig(Math.abs(LOAD_NM), 1)} N·m on the rocker`} checked={load} onChange={setLoad} testId="d10-load" />
        </> : null}
        <Check label="Stand the linkage upright, so that the weights act" checked={plane === 'vertical'} onChange={(v) => setPlane(v ? 'vertical' : 'horizontal')} testId="d10-upright" />
      </fieldset> : null}
      {shown && activity === 1 ? <dl className="vel-numbers" aria-label="The torque found two ways" data-testid="d10-two-ways">
        <div><dt>Speed ratio ω₄ / ω₂</dt><dd>{sig(q.omega4OverOmega2)}</dd></div>
        <div><dt>Torque by virtual work{plane === 'horizontal' ? ', T = −M₄ × ω₄ / ω₂' : ', with the weights'}</dt><dd>{sig(q.torqueByPowerNm)} N·m</dd></div>
        <div><dt>Torque from the forces, T = −A × F₃₂</dt><dd>{sig(q.torqueNm)} N·m</dd></div>
      </dl> : null}
      {shown && activity === 2 ? <dl className="vel-numbers" aria-label="The torque found two ways" data-testid="d10-two-ways">
        <div><dt>Crank speed</dt><dd>{speed} rad/s ({sig((speed * 30) / Math.PI)} rev/min)</dd></div>
        <div><dt>Rate of gain of kinetic energy</dt><dd>{sig(q.kineticEnergyRateW)} W</dd></div>
        <div><dt>Torque by the power balance</dt><dd>{sig(q.torqueByPowerNm)} N·m</dd></div>
        <div><dt>Torque from the forces</dt><dd>{sig(q.torqueNm)} N·m</dd></div>
      </dl> : null}
      {answered && activity === 3 ? <TurnNumbers /> : null}
      {shown && activity !== 3 ? <>
        <h3 className="d10-h">The three free-body diagrams at {angle}°</h3>
        <p className="d10-note">{scaleNote(activity)}</p>
        <FreeBodies q={q} params={params} nPerSquare={n} />
      </> : null}
      <p className="vel-note">The links are stiff, the pins have no friction, the crank speed is steady and the load couple never changes. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}

/** Activity 3 in More: the greatest values, the mean with and without the load, and the curve as a table. */
function TurnNumbers() {
  // Each turn solves every tenth of a degree, so both are worked out once, not at every step of the cursor.
  const preset = useMemo(() => paramsOf(PRESETS[3]), []), turn = useMemo(() => turnOf(preset), [preset]);
  const loaded = useMemo(() => turnOf(paramsOf({ ...PRESETS[3], load: true })), []);
  const at = (e: { readonly angleRad: number; readonly torqueNm: number }) => `${sig(e.torqueNm)} N·m at ${fig(e.angleRad / DEG, 1)}°`;
  const mean = (value: number | null) => (value === null ? 'Not defined' : `${fig(value, 3)} N·m`);
  return <>
    <dl className="vel-numbers" aria-label="The torque over one turn" data-testid="d10-turn-numbers">
      <div><dt>Greatest torque</dt><dd>{at(turn.greatest!)}</dd></div>
      <div><dt>Least torque</dt><dd>{at(turn.least!)}</dd></div>
      <div><dt>Mean over a turn</dt><dd>{mean(turn.meanTorqueNm.valueSI)}</dd></div>
      <div><dt>Mean over a turn with the {fig(Math.abs(LOAD_NM), 1)} N·m load</dt><dd>{mean(loaded.meanTorqueNm.valueSI)}</dd></div>
    </dl>
    <PlotTable caption="Torque and pin forces every 30° of the turn" columns={TABLE_HEAD} rows={tableRows(preset)} testId="d10-table" />
  </>;
}
