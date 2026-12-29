// D12 Experiment: a spinning wheel let go on its stand, then a ship's turbine in a turn (topic SSOT 3.3 and 4). Every direction, couple,
// force and rate comes from model.ts through view.ts; this file holds the choices, runs the clock and shows the sentences. It solves nothing.
// 1. The wheel is released at a chosen spin; it goes round the stand instead of falling.
// 2. The ship is turned to port and to starboard; the rotor pushes the bow up or down.
// 3. The spin is reversed; the push reverses.
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { MAX_TIME_S, TURN_INTERVALS } from './model';
import type { SpinSense } from './model';
import { SHIP_H, SHIP_W, STAND_H, STAND_W, ShipDrawing, StandDrawing } from './Rig';
import type { ViewName } from './Rig';
import {
  COMPONENT_COLUMNS, EITHER_REVERSES, FOUR_COLUMNS, MANOEUVRE_NAMES, NOD_NOTE, NO_SPIN, REVERSED_WHEEL, SPINS_RPM, SPIN_SEEN, altText, bearingSentence,
  coupleSentence, eitherSeen, endSentence, formulaNumbers, fourCases, radPerS, released as enoughReleases, releaseSentence, reversalExplored, reversalSentence, ship,
  senseWords, shipExplored, shipRows, shipRun, shipSentence, sig3, standRows, timeOfDeg, turnSign, turnedDeg, twoReleasesSentence, wheel as wheelCase, wheelAt, wheelRunOf,
} from './view';
import type { BowGuess, Manoeuvre, SpinRpm, Tried } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. The wheel that does not fall'], [2, '2. Turn the ship'], [3, '3. Reverse the spin']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Spin the wheel, hold it out on the stand and let it go. Then let it go again at another spin.',
  2: 'Turn the ship to port, then to starboard, and watch the bow.',
  3: 'Make the rotor spin the other way, then turn to port again.',
};
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: at another spin it will go round', ['faster', 'slower', 'the same']],
  2: ['My guess about the bow', ['bow up', 'bow down', 'bow to port', 'bow to starboard', 'nothing'] satisfies readonly BowGuess[]],
  3: ['My guess with the spin reversed', ['bow up', 'bow down']],
};
const wheel3 = wheelCase(3000);
const NOT_RELEASED = 'The wheel is held level. It has not been let go.';
const TURNS = [['port', 'Turn to port'], ['starboard', 'Turn to starboard']] as const;
const OTHERS: readonly Manoeuvre[] = ['straight', 'bow-rising', 'bow-falling', 'rolling'];
const SENSES: readonly (readonly [string, string])[] = [['1', 'Clockwise'], ['-1', 'Anticlockwise']];

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
function Check({ checked, onChange, testId, children }: { checked: boolean; onChange: (v: boolean) => void; testId: string; children: string }) {
  return <label className={checked ? 'gear-option picked d12-check' : 'gear-option d12-check'}><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} data-testid={testId} /><span className="gear-dot" aria-hidden="true" />{children}</label>;
}

/** One view of the ship, measured on its own. */
function ShipView({ view, title, manoeuvre, sense }: { view: ViewName; title: string; manoeuvre: Manoeuvre; sense: SpinSense }) {
  const stage = useStageScale(SHIP_W);
  return <figure className="d12-view">
    <figcaption>{title}</figcaption>
    <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${SHIP_W} ${SHIP_H}`} role="img" aria-label={`${title}. ${altText(manoeuvre, sense)}`} data-testid={'d12-view-' + view}>
      <ShipDrawing u={stage.u} view={view} manoeuvre={manoeuvre} sense={sense} />
    </svg>
  </figure>;
}
/** One view of the wheel on its stand. */
function StandView({ view, title, label, psi, sense, turn, shown }: { view: 'above' | 'side'; title: string; label: string; psi: number; sense: SpinSense; turn: 1 | -1; shown: boolean }) {
  const stage = useStageScale(STAND_W);
  return <figure className="d12-view">
    <figcaption>{title}</figcaption>
    <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${STAND_W} ${STAND_H}`} role="img" aria-label={label} data-testid={'d12-view-' + view} data-psi={psi.toFixed(4)}>
      <StandDrawing u={stage.u} view={view} psi={psi} sense={sense} momentum={shown} couple={shown} turn={shown ? turn : 0} spin />
    </svg>
  </figure>;
}

interface Wheel { readonly rpm: SpinRpm; readonly sense: SpinSense }
interface Case { readonly manoeuvre: Manoeuvre; readonly sense: SpinSense }
const FIRST_WHEEL: Wheel = { rpm: 3000, sense: 1 };
const AT_PORT: Case = { manoeuvre: 'port', sense: 1 };
const STRAIGHT: Case = { manoeuvre: 'straight', sense: 1 };
type Past = { readonly wheel: Wheel } | { readonly ship: Case };

export function TryGyro() {
  // Worked problem 1 leads straight to its ship turning to port.
  const [query] = useSearchParams();
  const linked = query.get('case') === 'port';
  return <Experiment key={linked ? 'port' : 'own'} linked={linked} />;
}

function Experiment({ linked }: { linked: boolean }) {
  const [step, setStep] = useState<Step>(linked ? 2 : 1), [past, setPast] = useState<readonly Past[]>([]), [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false);
  // Activity 1: the wheel, the time since release (null while it is held) and the spins let go so far.
  const [wheel, setWheel] = useState<Wheel>(FIRST_WHEEL), [time, setTime] = useState<number | null>(null), [playing, setPlaying] = useState(false), [spins, setSpins] = useState<readonly SpinRpm[]>([]);
  const [typed, setTyped] = useState<string | null>(null);
  // Activities 2 and 3: the case on the stage, what has been tried, and whether this activity has been acted on.
  const [shipCase, setCase] = useState<Case>(linked ? AT_PORT : STRAIGHT), [chosen, setChosen] = useState<readonly Manoeuvre[]>(linked ? ['port'] : []), [tried, setTried] = useState<Tried>(linked ? [['port', 1]] : []), [third, setThird] = useState<Tried>([]), [acted, setActed] = useState(linked);
  const clock = useRef(0);
  // What answers an open guess waits for a guess or for the action: a second spin let go (activity 1), a case changed (activity 3).
  const revealed = guess !== null || (step === 1 ? spins.length > 1 : acted);

  const t = time ?? 0, out = time !== null, ended = out && t >= MAX_TIME_S - 1e-9;
  const steady = wheelRunOf(wheel.rpm, wheel.sense), period = steady.turnPeriodS, psi = wheelAt(wheel.rpm, t, wheel.sense).azimuthRad;
  const rotorCase = ship(shipCase.manoeuvre);
  usePlayClock(playing, (seconds) => {
    clock.current += seconds;
    if (clock.current >= MAX_TIME_S) { setPlaying(false); setTime(MAX_TIME_S); } else setTime(clock.current);
  });

  const goTo = (to: number) => { setPlaying(false); setTyped(null); const at = Math.max(0, Math.min(MAX_TIME_S, to)); clock.current = at; setTime(at); record(); };
  const record = () => { if (!spins.includes(wheel.rpm)) setSpins([...spins, wheel.rpm]); };
  const toggle = () => {
    if (playing) { setPlaying(false); return; }
    if (ended) return;
    clock.current = t; setTime(t); setTyped(null); record(); setPlaying(true);
  };
  const hold = () => { setPlaying(false); setTime(null); setTyped(null); clock.current = 0; };
  // A changed spin is a new case: the wheel goes back to where it is held.
  const pickWheel = (next: Wheel) => { if (next.rpm === wheel.rpm && next.sense === wheel.sense) return; setPast([...past, { wheel }]); setWheel(next); hold(); };

  const see = (next: Case) => {
    setCase(next);
    setActed(true);
    if (next.manoeuvre === 'port' || next.manoeuvre === 'starboard') {
      const pair = [next.manoeuvre, next.sense] as const;
      if (!tried.some(([m, s]) => m === pair[0] && s === pair[1])) setTried([...tried, pair]);
      if (step === 3 && !third.some(([m, s]) => m === pair[0] && s === pair[1])) setThird([...third, pair]);
    }
  };
  const pickCase = (next: Case) => { if (next.manoeuvre === shipCase.manoeuvre && next.sense === shipCase.sense) return; setPast([...past, { ship: shipCase }]); see(next); if (step === 2 && !chosen.includes(next.manoeuvre)) setChosen([...chosen, next.manoeuvre]); };

  /** The starting state of an activity. */
  const start = (s: Step) => {
    hold(); setPast([]); setGuess(null); setActed(false);
    if (s === 1) { setWheel(FIRST_WHEEL); setSpins([]); }
    if (s === 2) { setCase(STRAIGHT); setChosen([]); }
    if (s === 3) {
      setCase(AT_PORT); setThird([]);
      if (!tried.some(([m, x]) => m === 'port' && x === 1)) setTried([...tried, ['port', 1]]);
    }
  };
  const go = (s: Step) => { if (s === step) return; setStep(s); start(s); };
  const undo = () => {
    const last = past[past.length - 1];
    if (!last) return;
    setPast(past.slice(0, -1));
    if ('wheel' in last) { setWheel(last.wheel); hold(); } else setCase(last.ship);
  };
  const keys = (e: KeyboardEvent) => {
    if (step !== 1 || (e.target as HTMLElement).dataset['testid'] !== 'd12-stage') return;
    if (e.key === ' ') { e.preventDefault(); toggle(); }
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && out && !playing) { e.preventDefault(); goTo(t + ((e.key === 'ArrowRight' ? 1 : -1) * period) / TURN_INTERVALS); }
  };

  const explored = step === 1 ? enoughReleases(spins) : step === 2 ? shipExplored(chosen) : reversalExplored(third);
  const says = step === 1
    ? (!out ? '' : wheel.sense === -1 ? REVERSED_WHEEL : spins.length > 1 && spins.includes(wheel.rpm) ? twoReleasesSentence(spins.find((r) => r !== wheel.rpm)!, wheel.rpm) : releaseSentence(wheel.rpm, wheel.sense))
    : step === 2 ? shipSentence(shipCase.manoeuvre, shipCase.sense)
      : shipCase.manoeuvre === 'port' || shipCase.manoeuvre === 'starboard' ? reversalSentence(shipCase.manoeuvre, shipCase.sense) : shipSentence(shipCase.manoeuvre, shipCase.sense);
  const spoken = out ? `The wheel has gone ${sig3(turnedDeg(wheel.rpm, t, wheel.sense))} degrees round the post, ${senseWords(steady.precessionSense)} seen from above.` : NOT_RELEASED;
  const table = step === 1
    ? <PlotTable caption="The three arrows of the wheel" columns={COMPONENT_COLUMNS} rows={standRows(wheel.rpm, wheel.sense, t)} testId="d12-table" />
    : <PlotTable caption="The arrows of the ship and the pushes on its bearings" columns={COMPONENT_COLUMNS} rows={shipRows(shipCase.manoeuvre, shipCase.sense)} testId="d12-table" />;

  return <section className="try-velocity" data-testid="d12-experiment" aria-label="A spinning rotor and the turn of its axis" data-step={step} data-time={t.toFixed(3)} data-explored={explored} onKeyDown={keys}>
    <nav className="d12-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>
    <p className="vel-instruction" data-testid="d12-instruction">{INSTRUCTION[step]}</p>

    {step === 1
      ? <div className="d12-stage" role="group" aria-label="Wheel on its stand. Space releases or pauses; arrow keys step it round when paused." tabIndex={0} data-testid="d12-stage">
        <StandView view="above" title="Seen from above" label={'The wheel on its stand seen from above. ' + spoken} psi={psi} sense={wheel.sense} turn={turnSign(steady.precessionSense)} shown={more} />
        <StandView view="side" title="Seen from the side, turning with the axle" label={`The wheel on its stand seen from the side, the axle level, ${wheel.rpm} rev/min.`} psi={psi} sense={wheel.sense} turn={turnSign(steady.precessionSense)} shown={more} />
      </div>
      : <div className="d12-stage">
        <ShipView view="above" title="Seen from above" manoeuvre={shipCase.manoeuvre} sense={shipCase.sense} />
        <ShipView view="starboard" title="Seen from starboard" manoeuvre={shipCase.manoeuvre} sense={shipCase.sense} />
      </div>}
    {step !== 1 && acted ? <><p className="vel-note">The arrows as numbers, x forward, y to port, z up:</p>{table}</> : null}
    <p className="vel-observation" role="status" data-testid="d12-says">{says}</p>
    {step === 3 && revealed && eitherSeen(tried) ? <p className="vel-observation" data-testid="d12-either">{EITHER_REVERSES}</p> : null}
    {step === 1 && !out ? <p className="vel-note" data-testid="d12-held">{NOT_RELEASED}</p> : null}
    {step === 1 && ended ? <p className="vel-note" role="status" data-testid="d12-end">{endSentence(wheel.rpm)}</p> : null}

    <div className="vel-controls">
      {step === 1 ? <Button tone="primary" aria-disabled={ended || undefined} onClick={toggle} data-testid="d12-release">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : out ? 'Play' : 'Release'}</Button> : null}
      <Button onClick={() => start(step)} data-testid="d12-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {linked ? <Link className="gear-link" to="/lab/D12/solve" data-testid="d12-to-solved">Back to the solved problems</Link> : null}
      {step === 1 ? <span className="vel-badge">Real speed</span> : null}
      {step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="d12-next">Next: turn the ship</Button>
        : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="d12-next">Next: reverse the spin</Button>
          : <Link className="gear-link vel-next" to="/lab/D12/solve" data-testid="d12-next">Next: solved problems</Link>}
    </div>

    <div className="gear-controls">
      {step === 1 ? <Choice name="d12-spin" legend="Spin (rev/min)" options={SPINS_RPM.map((r) => [String(r), String(r)] as const)} value={String(wheel.rpm)} onPick={(v) => pickWheel({ ...wheel, rpm: Number(v) as SpinRpm })} /> : null}
      {step === 2 ? <Choice name="d12-turn" legend="The ship" options={TURNS} value={shipCase.manoeuvre === 'port' || shipCase.manoeuvre === 'starboard' ? shipCase.manoeuvre : null} onPick={(m) => pickCase({ ...shipCase, manoeuvre: m })} /> : null}
      {step === 3 ? <Choice name="d12-sense" legend="Rotor spin, seen from the stern" options={SENSES} value={String(shipCase.sense)} onPick={(v) => pickCase({ ...shipCase, sense: Number(v) as SpinSense })} /> : null}
      {step !== 1 || spins.length > 0 ? <Choice name="d12-guess" legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {more && step === 1 ? <>
        {revealed ? <p data-testid="d12-formula">{formulaNumbers(wheel.rpm)}</p> : <p data-testid="d12-wait">The formula appears here after you make a guess or let the wheel go at a second spin.</p>}
        <p>The weight couple points level, at right angles to the axle. It turns H, so the axle swings round instead of dropping.</p>
        <Check checked={wheel.sense === -1} onChange={(v) => pickWheel({ ...wheel, sense: v ? -1 : 1 })} testId="d12-other-way">Spin it the other way</Check>
        <p className="vel-note">The three arrows now:</p>
        {table}
        <NumberControl label="Angle the axle has turned" unit="°" text={typed ?? turnedDeg(wheel.rpm, t, wheel.sense).toFixed(0)} min={0} max={360} step={360 / TURN_INTERVALS} testId="d12-angle"
          onText={(text) => {
            const value = Number(text.trim().replace(',', '.'));
            if (text.trim() !== '' && Number.isFinite(value) && value >= 0 && value <= 360) goTo(timeOfDeg(wheel.rpm, value)); else setPlaying(false);
            setTyped(text);
          }} />
        <div className="vel-controls">
          <Button onClick={() => goTo(t - period / TURN_INTERVALS)} data-testid="d12-back">Back 5°</Button>
          <Button onClick={() => goTo(t + period / TURN_INTERVALS)} data-testid="d12-forward">On 5°</Button>
          <Button disabled={!past.length} onClick={undo} data-testid="d12-undo">Undo</Button>
        </div>
        <p data-testid="d12-no-spin">No spin: {NO_SPIN}</p>
        <p data-testid="d12-nod">{NOD_NOTE}</p>
        <dl className="vel-numbers" aria-label="The case on the stage">
          <div><dt>Mass of the wheel m</dt><dd>{wheel3.wheelMassKg} kg</dd></div>
          <div><dt>Radius of gyration k</dt><dd>{(wheel3.radiusOfGyrationM * 1000).toFixed(1)} mm (a 60 mm disc)</dd></div>
          <div><dt>Pivot to wheel d</dt><dd>{wheel3.pivotDistanceM * 1000} mm</dd></div>
          <div><dt>Spin ω</dt><dd>{wheel.rpm} rev/min ({sig3(radPerS(wheel.rpm))} rad/s)</dd></div>
          <div><dt>Time since release</dt><dd>{t.toFixed(2)} s</dd></div>
        </dl>
      </> : null}
      {more && step === 2 ? <>
        <Choice name="d12-other" legend="Other motions" options={OTHERS.map((m) => [m, MANOEUVRE_NAMES[m]] as const)} value={shipCase.manoeuvre} onPick={(m) => pickCase({ ...shipCase, manoeuvre: m })} />
        <p data-testid="d12-couple">{coupleSentence(shipCase.manoeuvre, shipCase.sense)}</p>
        <p data-testid="d12-bearings">{shipCase.manoeuvre === 'straight' ? bearingSentence('straight') : shipCase.manoeuvre === 'rolling' ? `Rolling, each bearing still carries ${sig3(shipRun('rolling').weightSharePerBearingN!)} N.` : `Going straight, each bearing carries ${sig3(shipRun('straight').weightSharePerBearingN!)} N. ${bearingSentence(shipCase.manoeuvre, shipCase.sense)}`}</p>
        {!acted ? <><p className="vel-note">The arrows as numbers:</p>{table}</> : null}
      </> : null}
      {more && step === 3 ? <>
        {revealed ? <p data-testid="d12-rule">The couple on the rotor is M = Ω × H. Reversing the spin reverses H; turning the other way reverses Ω. Either one reverses M; both together leave it as it was.</p>
          : <p data-testid="d12-wait">The rule appears here after you make a guess or change a case.</p>}
        <Check checked={shipCase.manoeuvre === 'starboard'} onChange={(v) => pickCase({ ...shipCase, manoeuvre: v ? 'starboard' : 'port' })} testId="d12-other-turn">Turn to starboard instead</Check>
        {!acted ? <><p className="vel-note">The arrows as numbers:</p>{table}</> : null}
        <p className="vel-note">The four cases, filled in as you try them:</p>
        <PlotTable caption="The four cases of spin and turn" columns={FOUR_COLUMNS} rows={fourCases(tried)} testId="d12-four" />
      </> : null}
      {more && step !== 1 ? <>
        <div className="vel-controls"><Button disabled={!past.length} onClick={undo} data-testid="d12-undo">Undo</Button></div>
        <dl className="vel-numbers" aria-label="The case on the stage">
          <div><dt>Rotor mass m</dt><dd>{rotorCase.rotorMassKg} kg</dd></div>
          <div><dt>Radius of gyration k</dt><dd>{rotorCase.radiusOfGyrationM} m</dd></div>
          <div><dt>Spin ω</dt><dd>3600 rev/min, {SPIN_SEEN[shipCase.sense]} seen from the stern</dd></div>
          <div><dt>Turn rate Ω</dt><dd>{rotorCase.precessionRateRadPerS} rad/s</dd></div>
          <div><dt>Bearings apart s</dt><dd>{rotorCase.bearingSpanM} m</dd></div>
        </dl>
      </> : null}
      <p>A rigid rotor on rigid bearings, turned steadily. The rotor’s spin is drawn as a fixed arrow, and the arrows show direction only. The values belong to this model, not to a measured machine. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
