// D04 Experiment: the torque of each cylinder and their sum over one cycle, the stored energy of the sum, the readouts beside one cylinder doing
// the same work, and three activities (topic SSOT 3.3 and 4). Every torque, energy, delay and state sentence comes from model.ts through
// view.ts; this file holds the learner's choices and turns the cursor.
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { Explore } from './Explore';
import { ACTIVITIES } from './lesson';
import type { Activity } from './lesson';
import { d04Run } from './model';
import type { D04Params, D04Run } from './model';
import { ENERGY_Y, EnergyPlot, TORQUE_Y, TorquePlot, ValuesTable, WAVES_ENERGY_Y, WAVES_TORQUE_Y } from './Plots';
import {
  COUNTS, addSentence, againstOneText, comparedSentence, countSentence, countsTried, degOf, delayed, delaysDeg, description, fig4, keptName, otherCurve, params, ratioText, runOf, sameOrderSentence,
  shaftOf, shaftParams, shaftSentence, spaced, spacingSentence, stateAt, stateSentences, swing, whole,
} from './view';
import type { Shaft } from './view';

const ACTIVITY_LIST: readonly Activity[] = [1, 2, 3];
/** One cycle on the screen. */
export const SECONDS_PER_CYCLE = 8;
const HELD = 'The entry cannot be used. The plots and the numbers still show the previous values.';
const EVEN_DELAY = 360;
/** The number of cylinders each activity starts with. */
const START: Readonly<Record<Activity, number>> = { 1: 1, 2: 2, 3: 2 };

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [string, string])[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, label]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{label}</label>)}</fieldset>;
}
const same = (options: readonly string[]): (readonly [string, string])[] => options.map((o) => [o, o]);
const read = (text: string) => Number(text.trim().replace(/−/g, '-').replace(',', '.'));

export function TryShaft() {
  const [activity, setActivity] = useState<Activity>(1), [angle, setAngle] = useState(0), [playing, setPlaying] = useState(false), [acted, setActed] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [cylinders, setCylinders] = useState(1), [tried, setTried] = useState<readonly number[]>([]);
  const [delay, setDelay] = useState(EVEN_DELAY), [ninety, setNinety] = useState(false), [other, setOther] = useState(false);
  const [error, setError] = useState<{ text: string; message: string } | null>(null), [more, setMore] = useState(false);
  /** Explore: what the learner has set, and the last of it the model accepted. */
  const [explore, setExplore] = useState<{ shaft: Shaft; params: D04Params } | null>(null), [kept, setKept] = useState<D04Run | null>(null);
  const turned = useRef(0);
  const words = ACTIVITIES[activity];

  const chosen: D04Run = useMemo(() => activity === 3 ? (ninety ? runOf(params(4, delayed(0, 90, 180, 270))) : spaced(delay))
    : other ? otherCurve(cylinders) : runOf(params(cylinders)), [activity, cylinders, delay, ninety, other]);
  const explored = useMemo(() => (explore ? runOf(explore.params) : null), [explore?.params]);
  const run = explored ?? chosen;
  /** The run the activity starts from, drawn beside the present one. */
  const start = useMemo(() => (other ? otherCurve(START[activity]) : runOf(params(START[activity]))), [activity, other]);
  const span = Math.round(degOf(run.cycleSpanRad)), cursor = Math.min(angle, span);
  const changed = activity === 3 ? ninety || delay !== EVEN_DELAY : cylinders !== START[activity];

  const restart = (a: Activity) => { setAngle(0); setPlaying(false); setActed(false); setGuess(null); setCylinders(START[a]); setTried([]); setDelay(EVEN_DELAY); setNinety(false); setOther(false); setError(null); };
  const go = (a: Activity) => { if (a === activity && !explore) return; setExplore(null); setKept(null); setActivity(a); restart(a); };
  const set = (shaft: Shaft) => {
    const answer = shaftParams(shaft);
    setExplore((now) => ({ shaft, params: 'params' in answer ? answer.params : now!.params })); setPlaying(false);
  };
  /** Explore starts from the shaft on screen. */
  const startExplore = () => {
    if (explore) return;
    const shaft = shaftOf(other ? 'waves' : 'four', chosen.params.cylinders, chosen.firingSet === 'even' ? 'even' : 'delays', delaysDeg(chosen));
    setExplore({ shaft, params: chosen.params }); setPlaying(false); setError(null);
  };
  const resetExplore = () => { setExplore({ shaft: shaftOf('four', 2), params: params(2) }); setKept(null); setAngle(0); setPlaying(false); };
  const move = (deg: number) => { setPlaying(false); setAngle(Math.min(span, Math.max(0, deg))); };
  const count = (n: number) => { setCylinders(n); setActed(true); setTried((t) => (t.includes(n) ? t : [...t, n])); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    turned.current = cursor >= span ? 0 : cursor;
    setAngle(turned.current); setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    turned.current = Math.min(span, turned.current + (span * seconds) / SECONDS_PER_CYCLE);
    setAngle(Math.round(turned.current));
    if (turned.current >= span) setPlaying(false);
  });
  /** A typed or slid delay of the second cylinder: the model says when it does not fit the cycle. */
  const enterDelay = (text: string) => {
    const v = read(text);
    if (!text.trim() || !Number.isFinite(v)) { setError({ text, message: 'Enter a number.' }); return; }
    const checked = d04Run(params(2, delayed(0, v)));
    if (checked.status !== 'valid') { setError({ text, message: checked.diagnostics[0]!.message }); return; }
    setError(null); setNinety(false); setDelay(v); setActed(true);
  };

  const e = run.energy, n = run.params.cylinders, coefficient = e.coefficientOfFluctuationOfEnergy;
  const readouts: readonly (readonly [string, string])[] = [
    ['Work per cycle', `${whole(e.workPerCycleJ)} J`], ['Mean torque', `${fig4(e.meanTorqueNm)} N·m`],
    ['Fluctuation of energy', `${fig4(swing(run))} J`], ['Coefficient of fluctuation', coefficient.status === 'valid' ? fig4(coefficient.valueSI!) : coefficient.reason!],
    ['One cylinder doing the same work', `${fig4(run.equalBasis.singleFluctuationJ)} J`], ['Its swing ÷ this swing', ratioText(run)],
  ];
  const states = stateSentences(run);
  const observation: string[] = [];
  if (explore) observation.push(shaftSentence(run), ...states, ...(kept ? [comparedSentence(kept, run)] : []));
  else if (activity === 1 && acted && n === 2) observation.push(addSentence());
  else if (activity === 2 && acted) {
    if (other) observation.push(`On this curve, ${n} cylinders swing by ${fig4(swing(run))} J. One cylinder doing the same work: ${fig4(run.equalBasis.singleFluctuationJ)} J. Ratio: ${ratioText(run).replace(/\.$/, '')}.`, ...states);
    else if (countsTried(tried)) observation.push(countSentence());
    else if (n !== START[2]) observation.push(`${n} cylinders swing by ${fig4(swing(run))} J. One cylinder doing the same work would swing by ${fig4(run.equalBasis.singleFluctuationJ)} J, ${ratioText(run)} times as much.`);
  }
  else if (activity === 3 && acted) {
    observation.push(ninety ? `Four cylinders 90° apart swing by ${fig4(swing(run))} J.` : spacingSentence(delay), ...states);
  }
  const state = stateAt(run, cursor);
  const handleOptions = activity === 1 ? [1, 2] : other ? [2, 3] : [2, ...COUNTS];
  const beside = explore ? (kept && kept.cycleSpanRad === run.cycleSpanRad ? kept : null) : changed ? start : null;
  const compareName = explore ? (kept ? keptName(kept) : '') : activity === 3 ? 'Two cylinders, spaced evenly' : `${start.params.cylinders} cylinder${start.params.cylinders === 1 ? '' : 's'} (the start)`;
  const wave = !explore && other;

  return <section className="try-velocity d04-try" data-testid="d04-experiment" aria-label="Several cylinders on one shaft" data-activity={explore ? 'explore' : activity} data-angle={cursor} data-cylinders={n}>
    <nav className="d04-steps" aria-label="Activities">{ACTIVITY_LIST.map((a) => <Button key={a} tone={!explore && a === activity ? 'primary' : 'secondary'} aria-current={!explore && a === activity ? 'step' : undefined} onClick={() => go(a)}>{a}. {ACTIVITIES[a].title}</Button>)}
      <Button tone={explore ? 'primary' : 'secondary'} aria-current={explore ? 'step' : undefined} onClick={startExplore}>Explore</Button></nav>

    {explore ? <div className="d04-task"><p className="vel-instruction" data-testid="d04-instruction">Change one thing at a time and watch the sum and its stored energy. Keep a run to compare the next one with it.</p></div> : <div className="d04-task">
      <p className="vel-step">{words.start}</p>
      <p className="vel-instruction" data-testid="d04-instruction">{words.act}</p>
      <Choice name={`d04-guess-${activity}`} legend={`My guess (not marked): ${words.predict}`} options={same(words.options)} value={guess} onPick={setGuess} />
      <p className="vel-note">Look for {words.lookFor}</p>
    </div>}

    <div className="d04-handle">
      {explore ? <Explore shaft={explore.shaft} onShaft={set} kept={kept !== null} onKeep={() => setKept((k) => (k ? null : run))} />
        : activity === 3
        ? <Choice name="d04-spacing" legend="The second cylinder fires" options={[['360', '360° after the first (even)'], ['180', '180° after the first']]} value={ninety ? null : String(delay)} onPick={(v) => enterDelay(v)} />
        : <Choice name="d04-count" legend="Number of cylinders" options={handleOptions.map((c) => [String(c), String(c)] as const)} value={String(cylinders)} onPick={(v) => count(Number(v))} />}
    </div>

    <div className="d04-plots">
      <ul className="d04-chips" aria-label="Firing delay of each cylinder">{delaysDeg(run).map((d, i) => <li key={i}>Cylinder {i + 1}: {whole(d)}°</li>)}</ul>
      <TorquePlot testId="d04-torque" run={run} {...(explore ? {} : { y: wave ? WAVES_TORQUE_Y : TORQUE_Y })} cursorDeg={cursor} onMove={move} summary={description(run)} />
      <EnergyPlot testId="d04-energy" run={run} {...(beside ? { compare: beside, compareName } : {})} {...(explore ? {} : { y: wave ? WAVES_ENERGY_Y : ENERGY_Y })} cursorDeg={cursor} />
    </div>

    <dl className="d04-readouts" aria-label="The shaft now" data-testid="d04-readouts">{readouts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>

    <div className="d04-said">
      <p className="vel-state" data-testid="d04-state">{state}</p>
      <div role="status" data-testid="d04-says">{observation.map((x) => <p className="vel-observation" key={x}>{x}</p>)}</div>
    </div>

    <div className="vel-controls d04-controls">
      <Button tone="primary" onClick={play} data-testid="d04-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => (explore ? resetExplore() : restart(activity))} data-testid="d04-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge">Slowed: one cycle in {SECONDS_PER_CYCLE} s</span>
      {explore || activity === 3 ? <Link className="gear-link vel-next" to="/lab/D04/solve" data-testid="d04-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(activity === 1 ? 2 : 3)} data-testid="d04-next">Next: activity {activity + 1}</Button>}
    </div>
    {error ? <p className="d04-invalid" role="alert" data-testid="d04-invalid">{error.message} {HELD}</p> : null}

    <details className="vel-more d04-more" onToggle={(ev) => setMore(ev.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {!explore && activity === 2 ? <>
        <p>{sameOrderSentence()}</p>
        <Choice name="d04-curve" legend="Curve of one cylinder" options={[['four', 'Four-stroke cylinder, 720° cycle'], ['other', '1000 + 400 sin 2θ − 150 cos 4θ, 360° cycle']]} value={other ? 'other' : 'four'}
          onPick={(v) => { setOther(v === 'other'); setCylinders(2); setTried([]); setActed(true); setPlaying(false); setAngle(0); }} />
      </> : null}
      {!explore && activity === 3 ? <div className="d04-explore">
        <NumberControl label="Delay of cylinder 2" unit="°" min={0} max={710} step={10} testId="d04-delay" text={error ? error.text : String(delay)} error={error?.message} onText={enterDelay} />
        <Button aria-pressed={ninety} onClick={() => { setNinety((v) => !v); setError(null); setActed(true); }} data-testid="d04-ninety">{ninety ? 'Back to two cylinders' : 'Four cylinders, 90° apart'}</Button>
      </div> : null}
      <PlotTable testId="d04-delays" caption="Firing delays" columns={['Cylinder', 'Delay (degrees)']} rows={delaysDeg(run).map((d, i) => [String(i + 1), whole(d)])} />
      <p>The firing is {run.firingSet}. {run.equalBasis.heldEqual}</p>
      {n > 1 ? <p data-testid="d04-against-one">{againstOneText(run)}</p> : null}
      <ValuesTable testId="d04-table" run={run} stepDeg={30} caption="The values every 30° of the cycle, and where the energy is lowest and highest" />
      <p className="vel-note">All cylinders are alike and the shaft is rigid. Balance is not part of this lesson. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}
