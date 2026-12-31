// D11 Experiment: the governor seen from the front, its speed-against-radius graph and three activities (topic SSOT 3.3 and 4). Every speed,
// radius, lift and force comes from model.ts through view.ts; this file holds the learner's choices and shows the drawing and the sentences.
// There is no Play button: a load or a speed is a settled state, and only the run through the travel of the third activity draws over time.
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { BallForces, BandPlot, ControllingPlot } from './Figures';
import { ACTIVITIES } from './lesson';
import type { Activity } from './lesson';
import { HartnellDrawing, PorterDrawing } from './Rig';
import {
  AXES, CURSOR_PLACES, FRICTION_N, HARTNELL, HUNTS, LOADS, PORTER, SPEED_RANGE, STATE_WORDS, WATT_SAME_ARMS, WEIGHT_NOTE,
  ballForces, bandFigures, bandSentence, curve, description, fig, loadExplored, loadFigures, loadSentence, loadState, pointOf, readAt, readSentence, rpmOf, settingName, speedText, spring, springExplored, springFigures, springRow, springSentence, springSettings, squares, stateSentence, sticky, stickyExplored, stickyStart, stickyStep, tryASpeed,
} from './view';
import type { Load, StickyState } from './view';

const ACTIVITY_LIST: readonly Activity[] = [1, 2, 3];
/** The run through the travel takes this long on the screen. */
export const RUN_SECONDS = 2;
const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Readouts = ({ rows, label }: { rows: readonly (readonly [string, string])[]; label: string }) =>
  <dl className="d11-readouts" aria-label={label} data-testid="d11-readouts">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;

const mmOf = (m: number) => m * 1000;
const PORTER_X = { name: 'Ball radius', unit: 'mm', min: AXES.porter.radiusMm[0], max: AXES.porter.radiusMm[1], step: 10 } as const;
const PORTER_Y = { name: 'Speed', unit: 'rev/min', min: AXES.porter.rpm[0], max: AXES.porter.rpm[1] } as const;
const STOPS = [{ axis: 'x', at: 150, label: 'inner stop' }, { axis: 'x', at: 200, label: 'outer stop' }] as const;

export function TryGovernor() {
  // A solved problem may lead straight to one activity.
  const [query] = useSearchParams();
  const asked = ACTIVITY_LIST.find((a) => String(a) === query.get('activity'));
  return <Experiment key={asked ?? 'own'} first={asked ?? 1} linked={asked !== undefined} />;
}

function Experiment({ first, linked }: { first: Activity; linked: boolean }) {
  const [place, setPlace] = useState(0), [activity, setActivity] = useState<Activity>(first), [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false);
  const [load, setLoad] = useState<Load>(100), [chosen, setChosen] = useState<readonly Load[]>([100]), [acted, setActed] = useState(false);
  const [path, setPath] = useState<readonly StickyState[]>(() => [stickyStart()]);
  const settings = springSettings();
  const [force, setForce] = useState<number>(settings[0]!), [ran, setRan] = useState<readonly number[]>([]), [progress, setProgress] = useState<number | null>(null);
  const sleeve = path[path.length - 1]!, words = ACTIVITIES[activity];
  // What answers an open guess waits for a guess or for the action: the load changed, a speed set, the strongest setting run.
  const revealed = guess !== null || (activity === 3 ? ran.includes(settings[2]!) : acted);

  const restart = () => { setGuess(null); setLoad(100); setChosen([100]); setActed(false); setPath([stickyStart()]); setForce(settings[0]!); setRan([]); setProgress(null); setPlace(0); };
  const go = (a: Activity) => { if (a === activity) return; setActivity(a); restart(); };

  const pickLoad = (l: Load) => { setLoad(l); setActed(true); setChosen((c) => (c.includes(l) ? c : [...c, l])); };
  const commit = (next: StickyState) => setPath((p) => [...p, next]);
  const setSpeed = (rpm: number) => { const v = Math.min(SPEED_RANGE.max, Math.max(SPEED_RANGE.min, rpm)); if (v !== sleeve.rpm) { setActed(true); commit(stickyStep(sleeve, v)); } };
  const setFriction = (on: boolean) => commit(stickyStep({ ...sleeve, frictionOn: on }, sleeve.rpm));
  const pageKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
    e.preventDefault();
    setSpeed(sleeve.rpm + (e.key === 'PageUp' ? 10 : -10));
  };
  const pickForce = (f: number) => { setForce(f); setProgress(null); };
  const finish = () => { setProgress(null); setRan((r) => (r.includes(force) ? r : [...r, force])); };
  const run = () => { if (reducedMotion()) finish(); else setProgress(0); };
  usePlayClock(progress !== null, (seconds) => {
    const next = (progress ?? 0) + seconds / RUN_SECONDS;
    if (next >= 1) finish(); else setProgress(next);
  });

  // What the drawing and the readouts show now.
  let drawing, readouts: readonly (readonly [string, string])[], graph, table, says: readonly string[] = [], state = '';
  if (activity === 1) {
    const s = loadState(load);
    const text = `${description(s.radiusM, s.liftM, s.rpm, false)} The throttle sketch is ${load === 100 ? 'wide open' : load === 0 ? 'shut' : 'half open'}.`;
    drawing = <PorterDrawing p={PORTER} radiusM={s.radiusM} throttle={s.throttleOpen} label={text} testId="d11-governor" />;
    readouts = [['Balls from the spindle', `${fig(mmOf(s.radiusM))} mm`], ['Sleeve raised', `${fig(mmOf(s.liftM))} mm`], ['Speed', speedText(s.rpm)]];
    const points = LOADS.filter((l) => chosen.includes(l)).map(loadState);
    graph = <LinePlot testId="d11-graph" x={PORTER_X} y={PORTER_Y} lines={STOPS} series={[{ name: 'Loads chosen', points: [], dots: points.map((q): PlotPoint => [mmOf(q.radiusM), q.rpm]) }]}
      cursor={{ x: mmOf(s.radiusM), ys: [s.rpm] }} summary={`Speed against ball radius. ${points.map((q) => `At ${q.load} % load the balls are ${fig(mmOf(q.radiusM))} mm out at ${fig(q.rpm)} rev/min.`).join(' ')}`} />;
    table = <PlotTable testId="d11-points" caption="The loads you have chosen" columns={['Load', 'Ball radius (mm)', 'Sleeve raised (mm)', 'Speed (rev/min)']}
      rows={points.map((q) => [`${q.load}\u00a0%`, fig(mmOf(q.radiusM), 1), fig(mmOf(q.liftM), 1), fig(q.rpm, 1)])} />;
    if (acted) says = [loadSentence(load), ...(loadExplored(chosen) ? ['You have now tried all three loads.'] : [])];
  } else if (activity === 2) {
    const p = sticky(sleeve.frictionOn), q = pointOf(p, sleeve.radiusM), holding = sleeve.frictionOn && sleeve.response?.state !== 'rose' && sleeve.response?.state !== 'fell';
    drawing = <PorterDrawing p={p} radiusM={sleeve.radiusM} label={description(sleeve.radiusM, q.liftM!, sleeve.rpm, holding && revealed)} testId="d11-governor" />;
    readouts = [['Balls from the spindle', `${fig(mmOf(sleeve.radiusM), 1)} mm`], ['Sleeve raised', `${fig(mmOf(q.liftM!), 1)} mm`], ['Speed you set', speedText(sleeve.rpm)]];
    const dots = path.map((s): PlotPoint => [mmOf(s.radiusM), s.rpm]);
    graph = <LinePlot testId="d11-graph" x={PORTER_X} y={PORTER_Y} lines={STOPS} series={[{ name: 'Speeds set', points: [], dots }]} cursor={{ x: mmOf(sleeve.radiusM), ys: [sleeve.rpm] }}
      summary={`Speed against ball radius, one dot for each speed set. Now ${fig(sleeve.rpm)} rev/min with the balls ${fig(mmOf(sleeve.radiusM), 1)} mm out.`} />;
    table = <PlotTable testId="d11-points" caption="The speeds you have set" columns={['Step', 'Speed (rev/min)', 'Ball radius (mm)', 'What the sleeve did']}
      rows={path.map((s, i) => [String(i), fig(s.rpm), fig(mmOf(s.radiusM), 1), s.response ? STATE_WORDS[s.response.state] : !revealed ? 'start' : s.frictionOn ? 'held by friction' : 'in balance'])} />;
    state = revealed ? stateSentence(sleeve) : '';
    says = [sleeve.rose, sleeve.fell, stickyExplored(sleeve) ? bandSentence() : ''].filter(Boolean);
  } else {
    const p = spring(force), done = ran.includes(force), radius = progress !== null ? p.radiusLowM + progress * (p.radiusHighM - p.radiusLowM) : done ? p.radiusHighM : p.radiusLowM;
    const q = pointOf(p, radius), rpm = rpmOf(q.equilibriumSpeed);
    drawing = <HartnellDrawing p={p} radiusM={radius} label={`${description(radius, q.liftM!, rpm, false)} A spring pushes the sleeve down with ${fig(q.springForceN!)} N.`} testId="d11-governor" />;
    readouts = [['Balls from the spindle', `${fig(mmOf(radius), 1)} mm`], ['Sleeve raised', `${fig(mmOf(q.liftM!), 1)} mm`], ['Spring force', `${fig(q.springForceN!)} N`], ['Speed that holds the balls here', speedText(rpm)]];
    const series = settings.map((f) => ({
      name: settingName(f),
      points: (ran.includes(f) && !(f === force && progress !== null) ? curve(spring(f)) : f === force && progress !== null ? curve(spring(f)).filter((c) => c.radiusMm <= mmOf(radius) + 1e-9) : []).map((c): PlotPoint => [c.radiusMm, c.rpm]),
    }));
    graph = <LinePlot testId="d11-graph" x={{ name: 'Ball radius', unit: 'mm', min: AXES.hartnell.radiusMm[0], max: AXES.hartnell.radiusMm[1], step: 10 }} y={{ name: 'Speed', unit: 'rev/min', min: AXES.hartnell.rpm[0], max: AXES.hartnell.rpm[1] }} series={series}
      {...(progress !== null || done ? { cursor: { x: mmOf(radius), ys: [rpm] } } : {})}
      summary={ran.length ? `Speed against ball radius. ${settings.filter((f) => ran.includes(f)).map((f) => `With ${settingName(f)}: ${springRow(f)[0]} rev/min at the inner stop, ${springRow(f)[2]} rev/min at the outer stop.`).join(' ')}` : 'Speed against ball radius. No setting has been run yet.'} />;
    table = <PlotTable testId="d11-points" caption="The settings you have run, speeds in rev/min" columns={['Spring force at the inner stop', 'At 100 mm', 'At 120 mm', 'At 140 mm']}
      rows={settings.filter((f) => ran.includes(f)).map((f) => [settingName(f), ...springRow(f)])} />;
    if (done && progress === null) says = [springSentence(force), ...(springExplored(ran) ? ['You have now run all three settings.'] : [])];
  }

  return <section className="try-velocity d11-try" data-testid="d11-experiment" aria-label="A centrifugal governor" data-activity={activity}>
    <nav className="d11-steps" aria-label="Activities">{ACTIVITY_LIST.map((a) => <Button key={a} tone={a === activity ? 'primary' : 'secondary'} aria-current={a === activity ? 'step' : undefined} onClick={() => go(a)}>{a}. {ACTIVITIES[a].title}</Button>)}</nav>

    <div className="d11-task">
      <p className="vel-step">{words.start}</p>
      <p className="vel-instruction" data-testid="d11-instruction">{words.act}</p>
      <Choice name={`d11-guess-${activity}`} legend={`My guess (not marked): ${words.predict}`} options={words.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
      <p className="vel-note">Look for {words.lookFor}</p>
    </div>

    <div className="d11-drawing">{drawing}<Readouts rows={readouts} label="Values now" /></div>
    <div className="d11-graph">{graph}{table}</div>

    <div className="d11-said">
      {state ? <p className="vel-state" role="status" data-testid="d11-state">{state}</p> : null}
      <div role="status" data-testid="d11-says">{says.map((x) => <p className="vel-observation" key={x}>{x}</p>)}</div>
    </div>

    <div className="vel-controls d11-controls">
      {activity === 1 ? <Choice name="d11-load" legend="Load on the engine" options={LOADS.map((l) => [l, `${l} %`] as const)} value={load} onPick={pickLoad} /> : null}
      {activity === 2 ? <>
        <div className="d11-speed">
          <Button aria-label="Speed down by 1 rev/min" onClick={() => setSpeed(sleeve.rpm - 1)} data-testid="d11-minus"><Minus size={16} aria-hidden="true" /></Button>
          <label>Speed of the engine: {sleeve.rpm} rev/min<input type="range" min={SPEED_RANGE.min} max={SPEED_RANGE.max} step={SPEED_RANGE.step} value={sleeve.rpm} aria-valuetext={`${sleeve.rpm} rev/min`} onChange={(e) => setSpeed(Number(e.target.value))} onKeyDown={pageKeys} data-testid="d11-speed" /></label>
          <Button aria-label="Speed up by 1 rev/min" onClick={() => setSpeed(sleeve.rpm + 1)} data-testid="d11-plus"><Plus size={16} aria-hidden="true" /></Button>
        </div>
        <label className={sleeve.frictionOn ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={sleeve.frictionOn} onChange={(e) => setFriction(e.target.checked)} data-testid="d11-friction" /><span className="gear-dot" aria-hidden="true" />Friction at the sleeve, {FRICTION_N} N</label>
      </> : null}
      {activity === 3 ? <>
        <Choice name="d11-spring" legend="Spring force with the balls at the inner stop" options={settings.map((f) => [f, settingName(f)] as const)} value={force} onPick={pickForce} />
        <Button tone="primary" onClick={run} data-testid="d11-run">Run through the travel</Button>
      </> : null}
      <Button onClick={restart} data-testid="d11-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {linked ? <Link className="gear-link" to="/lab/D11/solve" data-testid="d11-back">Back to the solved problems</Link> : null}
      {activity === 3 ? <Link className="gear-link vel-next" to="/lab/D11/solve" data-testid="d11-next">Next: solved problems</Link>
        : <Button className="vel-next" onClick={() => go(activity === 1 ? 2 : 3)} data-testid="d11-next">Next: activity {activity + 1}</Button>}
    </div>

    <details className="vel-more d11-more" open={more} onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {!revealed ? <p data-testid="d11-wait">{WAIT[activity]}</p> : <>
        {activity === 1 ? <MoreLoad load={load} /> : null}
        {activity === 2 ? <MoreSticky sleeve={sleeve} canUndo={path.length > 1} onUndo={() => setPath((p) => p.slice(0, -1))} /> : null}
        {activity === 3 ? <MoreSpring force={force} place={place} onPlace={setPlace} /> : null}
      </>}
      <p className="vel-note">The arms have no mass, the engine’s torque is not modelled, and these are settled speeds, not how the engine gets there. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}

const WAIT: Readonly<Record<Activity, string>> = {
  1: 'The curves and figures appear here after you make a guess or change the load.',
  2: 'The dead band and its plot appear here after you make a guess or change the speed.',
  3: 'The controlling force and the rule appear here after you make a guess or run the strongest setting.',
};

function MoreLoad({ load }: { load: Load }) {
  const figures = loadFigures(), here = loadState(load).radiusM;
  const [radiusMm, setRadiusMm] = useState(Math.round(mmOf(here)));
  const q = pointOf(PORTER, radiusMm / 1000), watt = pointOf(WATT_SAME_ARMS, radiusMm / 1000);
  const series = [{ name: 'Porter governor, this one', p: PORTER }, { name: 'Watt governor, same arms', p: WATT_SAME_ARMS }].map(({ name, p }) => ({ name, points: curve(p).map((c): PlotPoint => [c.radiusMm, c.rpm]) }));
  return <>
    <p>{figures.range}</p>
    <LinePlot testId="d11-curves" x={PORTER_X} y={{ name: 'Speed', unit: 'rev/min', min: 40, max: 260 }} series={series}
      cursor={{ x: radiusMm, ys: [rpmOf(q.equilibriumSpeed), rpmOf(watt.equilibriumSpeed)], onMove: (v) => setRadiusMm(Math.round(v)), step: 1, label: 'Read the curves at a ball radius', text: `${radiusMm} mm` }}
      summary={`Speed against ball radius for the Porter governor and for a Watt governor with the same arms. ${figures.watt}`} />
    <p data-testid="d11-read">At {radiusMm} mm: the Porter governor runs at {fig(rpmOf(q.equilibriumSpeed), 1)} rev/min, the Watt governor at {fig(rpmOf(watt.equilibriumSpeed), 1)} rev/min.</p>
    <p>{figures.watt} {figures.wattSays}</p>
    <BallForces lower label="One ball of the Porter governor with the pulls of both arms and its weight, and their sum level, toward the spindle. The arrows are not to scale." />
    <p className="vel-note">The arrows in this drawing are not to scale.</p>
    <dl className="vel-numbers" aria-label="The forces on one ball" data-testid="d11-forces">{ballForces(here).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <p>{figures.throttle}</p>
    <div className="d11-card"><p><strong>A heavier flywheel?</strong></p><p>{figures.flywheel.replace('A heavier flywheel? ', '')}</p></div>
    <p className="vel-note">Balls of {PORTER.ballMassKg} kg each, sleeve of {PORTER.sleeveMassKg} kg, four arms of {fig(mmOf(PORTER.armLengthM))} mm, travel {fig(mmOf(PORTER.radiusLowM))} to {fig(mmOf(PORTER.radiusHighM))} mm.</p>
  </>;
}

function MoreSticky({ sleeve, canUndo, onUndo }: { sleeve: StickyState; canUndo: boolean; onUndo: () => void }) {
  const band = bandFigures();
  return <>
    <p>{band.band}</p>
    <BandPlot testId="d11-band" cursor={{ radiusMm: mmOf(sleeve.radiusM), rpm: sleeve.rpm }} />
    <p data-testid="d11-squares">{squares(sleeve.radiusM)}</p>
    <p>{band.stop} {band.stopSays}</p>
    <div className="vel-controls"><Button onClick={onUndo} disabled={!canUndo} data-testid="d11-undo">Undo the last step</Button></div>
  </>;
}

function MoreSpring({ force, place, onPlace }: { force: number; place: number; onPlace: (i: number) => void }) {
  const info = springFigures(force), tries = tryASpeed(force), iso = force === springSettings()[1], read = readAt(force, place);
  const move = (i: number) => onPlace(Math.min(CURSOR_PLACES - 1, Math.max(0, i)));
  return <>
    <p>{info.rule} {info.lift}</p>
    <ControllingPlot testId="d11-controlling" cursor={{ radiusMm: read.radiusMm, forceN: read.controllingN }} />
    <div className="d11-speed">
      <Button aria-label="Cursor in one step" onClick={() => move(place - 1)} data-testid="d11-cursor-minus"><Minus size={16} aria-hidden="true" /></Button>
      <label>Read the governor at a ball radius: {fig(read.radiusMm, 1)} mm<input type="range" min={0} max={CURSOR_PLACES - 1} step={1} value={place} aria-valuetext={`${fig(read.radiusMm, 1)} mm`} onChange={(e) => move(Number(e.target.value))} data-testid="d11-cursor" /></label>
      <Button aria-label="Cursor out one step" onClick={() => move(place + 1)} data-testid="d11-cursor-plus"><Plus size={16} aria-hidden="true" /></Button>
    </div>
    <p data-testid="d11-cursor-read">{readSentence(force, place)}</p>
    <div className="d11-card"><p><strong>Try a speed, with {settingName(force)}</strong></p>{tries.map((t) => <p key={t.rpm}>{t.says}</p>)}{iso ? <p>{HUNTS}</p> : null}</div>
    <p>{WEIGHT_NOTE}</p>
    <p className="vel-note">Balls of {HARTNELL.ballMassKg} kg each, sleeve of {HARTNELL.sleeveMassKg} kg, ball arm {fig(mmOf(HARTNELL.ballArmM))} mm, sleeve arm {fig(mmOf(HARTNELL.sleeveArmM))} mm, fulcrums {fig(mmOf(HARTNELL.fulcrumRadiusM))} mm from the spindle, spring stiffness {HARTNELL.springStiffnessNPerM} N/m.</p>
  </>;
}
