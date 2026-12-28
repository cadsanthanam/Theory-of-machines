// D12 Experiment: the wheel on its stand, the ship in a turn and the ship with its spin reversed (topic SSOT 3.3 and 4). Every direction,
// couple, force and time comes from model.ts through view.ts; this file holds the learner's choices and turns the clock of the released wheel.
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { ACTIVITIES } from './lesson';
import type { Activity } from './lesson';
import { MAX_TIME_S, solveWheel } from './model';
import type { SpinSense, VehicleRun } from './model';
import { ShipView, StandView } from './Rig';
import {
  EITHER_REVERSES, MANOEUVRES, MANOEUVRE_NAMES, NOD_NOTE, NO_SPIN, REVERSED_WHEEL, SPINS_RPM, axisName, bearingSentence, componentRows, coupleSentence, description, eitherSeen, formulaNumbers, released, releaseSentence, reversalSentence, shipRun, shipSentence, sig3, twoReleasesSentence, wheel, wheelAt, wheelRunOf,
} from './view';
import type { Manoeuvre, SpinRpm } from './view';

const ACTIVITY_LIST: readonly Activity[] = [1, 2, 3];
const TURNS: readonly Manoeuvre[] = ['port', 'starboard'];
const OTHER_MOTIONS = MANOEUVRES.filter((m) => !TURNS.includes(m));
const SENSE_WORDS: Readonly<Record<string, string>> = { '1': 'Clockwise from the stern (as built)', '-1': 'Anticlockwise from the stern' };

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [string, string])[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, label]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{label}</label>)}</fieldset>;
}
const same = (options: readonly string[]): (readonly [string, string])[] => options.map((o) => [o, o]);
const manoeuvreOptions = (list: readonly Manoeuvre[]) => list.map((m) => [m, MANOEUVRE_NAMES[m]] as const);
/** The text alternative of the two views of a ship, from the run. */
export function shipWords(run: VehicleRun, manoeuvre: Manoeuvre, spinSense: SpinSense): string {
  const couple = run.activeCoupleAxis.value;
  const turn = run.precession.size > 0 ? `The axis is turned at ${sig3(run.precession.size)} rad/s.` : 'The axis is not turned.';
  return `Spin arrow ${spinSense > 0 ? 'forward' : 'backward'}, ${sig3(run.angularMomentum.size)} N·m·s. ${turn}${couple ? ` Couple on the rotor ${sig3(run.activeCouple.size)} N·m about ${axisName(couple)}.` : ''} ${description(manoeuvre, spinSense)}`;
}

function Components({ run }: { run: VehicleRun }) {
  return <PlotTable testId="d12-components" caption="Components: x forward, y to port, z up" columns={['Quantity', 'Unit', 'x', 'y', 'z', 'Size', 'About']}
    rows={componentRows(run).map((r) => [r.name, r.unit, r.x, r.y, r.z, r.size, r.about])} />;
}

export function TryGyro() {
  const [activity, setActivity] = useState<Activity>(1), [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false);
  // The wheel
  const [spin, setSpin] = useState<SpinRpm>(3000), [sense, setSense] = useState<SpinSense>(1), [stopped, setStopped] = useState(false);
  const [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [releases, setReleases] = useState<readonly number[]>([]), [noSpin, setNoSpin] = useState(false);
  const clock = useRef(0);
  // The ship
  const [manoeuvre, setManoeuvre] = useState<Manoeuvre>('straight'), [shipSense, setShipSense] = useState<SpinSense>(1), [acted, setActed] = useState(false);
  const [tried, setTried] = useState<readonly (readonly [Manoeuvre, SpinSense])[]>([]);
  const words = ACTIVITIES[activity];

  const still = () => { setPlaying(false); setTime(0); clock.current = 0; setStopped(false); };
  const restart = (a: Activity) => {
    still(); setGuess(null); setSpin(3000); setSense(1); setReleases([]); setNoSpin(false); setActed(false);
    setManoeuvre(a === 3 ? 'port' : 'straight'); setShipSense(1); setTried([]);
  };
  const go = (a: Activity) => { if (a === activity) return; setActivity(a); const keep = tried; restart(a); setTried(keep); };
  const release = () => {
    if (playing) { setPlaying(false); return; }
    setNoSpin(false);
    if (time >= MAX_TIME_S) { clock.current = 0; setTime(0); }
    setStopped(false); setPlaying(true);
    setReleases((r) => (r.at(-1) === spin ? r : [...r, spin]));
  };
  usePlayClock(playing, (seconds) => {
    clock.current = Math.min(MAX_TIME_S, clock.current + seconds);
    setTime(clock.current);
    if (clock.current >= MAX_TIME_S) { setPlaying(false); setStopped(true); }
  });
  const chooseSpin = (rpm: SpinRpm) => { setSpin(rpm); still(); setNoSpin(false); };
  const commit = (m: Manoeuvre, s: SpinSense) => { setManoeuvre(m); setShipSense(s); setActed(true); setTried((t) => (t.some(([a, b]) => a === m && b === s) ? t : [...t, [m, s] as const])); };

  // The wheel on the screen
  const wheelRun = noSpin ? null : wheelRunOf(spin, sense), point = noSpin ? null : wheelAt(spin, time, sense);
  const noSpinWords = solveWheel(wheel(0)).diagnostics[0]!.message;
  const turnsInAll = Math.floor(Math.abs(wheelAt(spin, MAX_TIME_S, sense).azimuthRad) / (2 * Math.PI));
  const distinct = [...new Set(releases)];
  const wheelSays: string[] = [];
  if (noSpin) wheelSays.push(noSpinWords);
  else if (releases.length) {
    wheelSays.push(releaseSentence(spin, sense));
    if (released(releases)) wheelSays.push(twoReleasesSentence(distinct.at(-2)!, distinct.at(-1)!));
    if (stopped) wheelSays.push(`The wheel has been round the stand ${turnsInAll} times in a minute. Press Reset this to start again.`);
  }
  const wheelText = noSpin ? NO_SPIN : `A wheel spinning at ${spin} rev/min on a stand, arrow ${sense > 0 ? 'away from' : 'toward'} the pivot, ${time > 0 ? `${sig3((Math.abs(point!.azimuthRad) * 180) / Math.PI % 360)}° round the stand` : 'held level and not yet let go'}.`;

  // The ship on the screen
  const run = shipRun(manoeuvre, shipSense), text = shipWords(run, manoeuvre, shipSense);
  const shipSays: string[] = [];
  if (activity === 2) shipSays.push(shipSentence(manoeuvre, shipSense));
  if (activity === 3) {
    if (!acted) shipSays.push(shipSentence('port'));
    else if (manoeuvre === 'port' || manoeuvre === 'starboard') shipSays.push(reversalSentence(manoeuvre, shipSense));
    else shipSays.push(shipSentence(manoeuvre, shipSense));
    if (acted && eitherSeen(tried)) shipSays.push(EITHER_REVERSES);
  }
  const says = activity === 1 ? wheelSays : shipSays;

  return <section className="try-velocity d12-try" data-testid="d12-experiment" aria-label="Gyroscopic effects" data-activity={activity} data-manoeuvre={manoeuvre} data-time={time.toFixed(2)}>
    <nav className="d12-steps" aria-label="Activities">{ACTIVITY_LIST.map((a) => <Button key={a} tone={a === activity ? 'primary' : 'secondary'} aria-current={a === activity ? 'step' : undefined} onClick={() => go(a)}>{a}. {ACTIVITIES[a].title}</Button>)}</nav>

    <div className="d12-task">
      <p className="vel-step">{words.start}</p>
      <p className="vel-instruction" data-testid="d12-instruction">{words.act}</p>
      <Choice name={`d12-guess-${activity}`} legend={`My guess (not marked): ${words.predict}`} options={same(words.options)} value={guess} onPick={setGuess} />
      <p className="vel-note">Look for {words.lookFor}</p>
    </div>

    <div className="d12-handle">
      {activity === 1 ? <Choice name="d12-spin" legend="Spin speed" options={SPINS_RPM.map((r) => [String(r), `${r} rev/min`] as const)} value={String(spin)} onPick={(v) => chooseSpin(Number(v) as SpinRpm)} />
        : activity === 2 ? <Choice name="d12-turn" legend="The ship" options={manoeuvreOptions(TURNS)} value={manoeuvre} onPick={(v) => commit(v as Manoeuvre, shipSense)} />
          : <Choice name="d12-sense" legend="The rotor spins" options={(['1', '-1'] as const).map((s) => [s, SENSE_WORDS[s]!] as const)} value={String(shipSense)} onPick={(v) => commit(manoeuvre === 'straight' ? 'port' : manoeuvre, Number(v) as SpinSense)} />}
    </div>

    <div className="d12-views">
      {activity === 1 ? <>
        <StandView view="above" run={wheelRun} point={point} spinSense={sense} text={wheelText} turning={releases.length > 0} />
        <StandView view="side" run={wheelRun} point={point} spinSense={sense} text={wheelText} turning={releases.length > 0} />
      </> : <>
        <ShipView view="above" run={run} text={text} />
        <ShipView view="side" run={run} text={text} />
      </>}
    </div>
    <p className="d12-key">H: spin arrow (solid). Ω: the turn (dashed). M: couple on the rotor (dash and dot). Arrows show direction only.</p>

    <div className="d12-said" role="status" data-testid="d12-says">{says.map((x) => <p className="vel-observation" key={x}>{x}</p>)}</div>

    <div className="vel-controls d12-controls">
      {activity === 1 ? <Button tone="primary" onClick={release} data-testid="d12-release">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Release'}</Button> : null}
      <Button onClick={() => restart(activity)} data-testid="d12-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {activity === 1 ? <span className="vel-badge">Real speed</span> : null}
      {activity === 3 ? <Link className="gear-link vel-next" to="/lab/D12/solve" data-testid="d12-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(activity === 1 ? 2 : 3)} data-testid="d12-next">Next: activity {activity + 1}</Button>}
    </div>

    <details className="vel-more d12-more" onToggle={(ev) => setMore(ev.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {activity === 1 ? <>
        <label className="d12-scrub">Where the wheel is, in degrees round the stand
          <input type="range" min={0} max={355} step={5} disabled={playing || noSpin} value={Math.round(((point?.azimuthRad ?? 0) * sense * 180) / Math.PI / 5) * 5 % 360}
            onChange={(ev) => { const t = ((Number(ev.target.value) * Math.PI) / 180) / Math.abs(wheelRunOf(spin, sense).precessionRateRadPerS); clock.current = t; setTime(t); setStopped(false); }} data-testid="d12-scrub" />
        </label>
        <p data-testid="d12-formula">{formulaNumbers(spin)}</p>
        <div className="d12-cards">
          <Button aria-pressed={sense === -1} onClick={() => { setSense((s) => (s === 1 ? -1 : 1)); still(); setNoSpin(false); }} data-testid="d12-other-way">Spin it the other way</Button>
          <Button aria-pressed={noSpin} onClick={() => { setNoSpin((v) => !v); still(); }} data-testid="d12-no-spin">No spin</Button>
        </div>
        {sense === -1 && !noSpin ? <p>{REVERSED_WHEEL}</p> : null}
        <PlotTable testId="d12-wheel-table" caption="The three arrows: x from the pivot along the axle at the start, z up" columns={['Quantity', 'Unit', 'x', 'y', 'z', 'Size']}
          rows={point && wheelRun ? [
            ['Angular momentum H', 'N·m·s', ...point.angularMomentum.map(sig3), sig3(wheelRun.angularMomentumSize)], ['Weight couple', 'N·m', ...point.weightCouple.map(sig3), sig3(wheelRun.weightCoupleNm)],
            ...(releases.length ? [['Turn Ω', 'rad/s', '0', '0', sig3(wheelRun.precessionRateRadPerS), sig3(Math.abs(wheelRun.precessionRateRadPerS))]] : [])] : [['No spin: nothing to show', '—', '—', '—', '—', '—']]} />
        <p>{NOD_NOTE}</p>
      </> : null}
      {activity === 2 ? <>
        <Choice name="d12-motion" legend="Other motions" options={manoeuvreOptions(OTHER_MOTIONS)} value={manoeuvre} onPick={(v) => commit(v as Manoeuvre, shipSense)} />
        <p data-testid="d12-couple">{coupleSentence(manoeuvre, shipSense)}</p>
        <p data-testid="d12-bearings">Going straight, each bearing carries {sig3(run.weightSharePerBearingN!)} N. {manoeuvre === 'straight' || manoeuvre === 'rolling' ? '' : bearingSentence(manoeuvre, shipSense)}</p>
        <Components run={run} />
      </> : null}
      {activity === 3 ? <>
        <Choice name="d12-turn-3" legend="The ship turns" options={manoeuvreOptions(TURNS)} value={manoeuvre} onPick={(v) => commit(v as Manoeuvre, shipSense)} />
        <p>The couple on the rotor is M = Ω × H: watch the signs of H and Ω.</p>
        <Components run={run} />
        <FourCases tried={tried} />
      </> : null}
      <p className="vel-note">The turn is steady and the rotor is rigid. The drawing is not to scale. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}

/** Spin and turn, four cases, filled in as they are tried. */
function FourCases({ tried }: { tried: readonly (readonly [Manoeuvre, SpinSense])[] }) {
  const rows = TURNS.flatMap((m) => ([1, -1] as const).map((s) => {
    const seen = (m === 'port' && s === 1) || tried.some(([a, b]) => a === m && b === s), r = shipRun(m, s);
    return [s === 1 ? 'as built' : 'reversed', m, seen ? axisName(r.activeCoupleAxis.value!) : 'not tried', seen ? (r.tendency === 'pitch-up' ? 'bow up' : 'bow down') : 'not tried'];
  }));
  return <PlotTable testId="d12-cases" caption="The four cases you have tried" columns={['Spin', 'Turn to', 'Couple on the rotor about', 'The bow']} rows={rows} />;
}
