// F04 Experiment: count the pairs of a clutch pack, tilt one pair into a cone, and let a clutch slip (topic SSOT 3.3 and 4). Every
// number, state sentence and position comes from model.ts through view.ts; this file holds the learner's choices and turns the clock of
// the slip run, which plays in 3 s of screen time.
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import type { Driving } from './model';
import { ClutchView, ConeView, EnergyBar, SpeedPlot, SpeedTable } from './Rig';
import {
  ACTIVITIES, CONE_HEADERS, DEG, ENTRY_TEXT, HALF_ANGLES_DEG, PACKS, PACK_HEADERS, PACK_START, PLAY_SCREEN_S, TORQUE_DIRECTIONS,
  addedPlateSentence, clutchScene, coneInput, coneRows, coneScene, energy, explored, flatSentence, force, metrics, moreLines, observation, observeLines, packInput, packRows, rigLines, sampleOf, slipInput, slipSentences, slipSeries, speed, stageText, stateSentences, time,
} from './view';
import type { ActivityId, Tried } from './view';

const ORDER: readonly ActivityId[] = ['A001', 'A002', 'A003'];
const SCRUB_STEPS = 100;

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly string[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map((o) =>
    <label key={o} className={value === o ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={o} checked={value === o} onChange={() => onPick(o)} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}</fieldset>;
}
const Reset = ({ onClick }: { onClick: () => void }) => <Button onClick={onClick} data-testid="f04-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>;
const Metrics = ({ rows }: { rows: readonly (readonly [string, string])[] }) =>
  <dl className="f04-metrics" data-testid="f04-metrics">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;

export function TryClutch() {
  const asked = (useLocation().state as { activity?: ActivityId } | null)?.activity;
  const [activity, setActivity] = useState<ActivityId>(asked && ORDER.includes(asked) ? asked : 'A001');
  const [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false), [acted, setActed] = useState(false);
  /** The action the guess is about has been carried out: a plate added or removed, the faces tilted, the run played or moved through. */
  const [done, setDone] = useState(false);
  const revealed = done || guess !== null;
  const [tried, setTried] = useState<readonly Tried[]>([]);
  const keep = (t: Tried) => setTried((all) => [...all, t]);
  // The pack
  const [pack, setPack] = useState(PACK_START), [engaged, setEngaged] = useState(true), [added, setAdded] = useState(false);
  // The cone
  const [step, setStep] = useState(0);
  // The slip
  const [driving, setDriving] = useState<Driving>('free'), [timeS, setTime] = useState(0), [playing, setPlaying] = useState(false);
  const clock = useRef(0);
  const run = slipSeries(driving, 1);
  const words = ACTIVITIES[activity];

  const still = () => { setPlaying(false); setTime(0); clock.current = 0; };
  const restart = () => { still(); setGuess(null); setActed(false); setDone(false); setPack(PACK_START); setEngaged(true); setAdded(false); setStep(0); setDriving('free'); };
  // Changing the activity keeps what was found; Reset this forgets it too.
  const go = (a: ActivityId) => { if (a === activity) return; setActivity(a); restart(); };
  const reset = () => { restart(); setTried((all) => all.filter((t) => (activity === 'A001' ? t.pack : activity === 'A002' ? t.halfAngleDeg : t.met) === undefined)); };

  // The first action on the pack also counts the clutch that was there before it.
  const showPack = (i: number, wasAdded: boolean) => { setActed(true); setDone(true); setPack(i); setAdded(wasAdded); if (!acted) keep({ pack }); if (engaged) keep({ pack: i }); };
  const pedal = () => { setActed(true); setAdded(false); setEngaged(!engaged); if (!acted || !engaged) keep({ pack }); };
  const tilt = (i: number) => { setActed(true); setDone(true); setStep(i); keep({ halfAngleDeg: HALF_ANGLES_DEG[i]! }); };

  const setClock = (t: number) => { clock.current = t; setTime(t); if (t >= run.meetS - 1e-9) setTried((all) => (all.some((x) => x.met) ? all : [...all, { met: true }])); };
  const play = () => {
    if (playing) { setPlaying(false); return; }
    setActed(true); setDone(true);
    const from = clock.current >= run.endS - 1e-9 ? 0 : clock.current;
    // Reduced motion: no movement; the run jumps to the meeting point and, at the next press, to the end.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setClock(from < run.meetS - 1e-9 ? run.meetS : run.endS); return; }
    setClock(from); setPlaying(true);
  };
  usePlayClock(playing, (seconds) => {
    const next = Math.min(run.endS, clock.current + (seconds * run.endS) / PLAY_SCREEN_S);
    setClock(next);
    if (next >= run.endS) setPlaying(false);
  });
  const hold = (d: Driving) => { still(); setDriving(d); setActed(false); };

  const halfAngle = HALF_ANGLES_DEG[step]!;
  const packed = packInput(pack, { engaged }), coned = coneInput(halfAngle * DEG), slipping = slipInput(driving);

  // What the page says about the case on the stage
  const says: string[] = [];
  if (acted) {
    if (activity === 'A001') says.push(...(added && engaged && pack === PACK_START + 1 ? [addedPlateSentence()] : stateSentences(packed)));
    if (activity === 'A002') says.push(...(halfAngle === 90 ? [flatSentence(coned)] : stateSentences(coned)));
    if (activity === 'A003') says.push(...slipSentences(slipping, timeS));
  }
  const found = observation(activity, tried);

  let stage: ReactNode, strip: ReactNode = null, controls: ReactNode;
  if (activity === 'A001') {
    stage = <ClutchView scene={clutchScene(packed)} text={acted ? stageText(packed) : ENTRY_TEXT} forces={acted ? 'all' : 'spring'}
      springWords={acted ? `W = ${force(packed.springForceN)} N` : 'spring force'} scale={acted} torques={acted} numbered={acted} />;
    if (acted) strip = <><Metrics rows={metrics(packed)} />{engaged ? <p className="f04-torque-words">Friction torque: {TORQUE_DIRECTIONS.engine} on the engine side, {TORQUE_DIRECTIONS.gearbox} on the gearbox side.</p> : null}</>;
    controls = <>
      <Button tone="primary" disabled={pack === PACKS.length - 1} onClick={() => showPack(pack + 1, true)} data-testid="f04-add">Add plate</Button>
      <Button disabled={pack === 0} onClick={() => showPack(pack - 1, false)} data-testid="f04-remove">Remove plate</Button>
      <Button aria-pressed={!engaged} onClick={pedal} data-testid="f04-pedal">{engaged ? 'Pedal down' : 'Let the pedal up'}</Button>
      <Reset onClick={reset} />
    </>;
  } else if (activity === 'A002') {
    stage = <ConeView halfAngleDeg={halfAngle} scene={coneScene(halfAngle * DEG, halfAngle === 90 ? { clutch: 'cone' } : {})} values={acted}
      text={acted ? stageText(coned) : 'A section through one pair of rubbing faces, flat, at right angles to the shaft, with the push W along the shaft.'} />;
    if (acted) strip = <Metrics rows={metrics(coned)} />;
    controls = <>
      <Button tone="primary" disabled={step === HALF_ANGLES_DEG.length - 1} onClick={() => tilt(step + 1)} data-testid="f04-smaller">Smaller β</Button>
      <Button disabled={step === 0} onClick={() => tilt(step - 1)} data-testid="f04-larger">Larger β</Button>
      <Reset onClick={reset} />
      <span className="vel-badge" data-testid="f04-beta">β = {halfAngle}°{halfAngle === 90 ? ' (flat)' : ''}</span>
    </>;
  } else {
    stage = <div className="f04-slip">
      <ClutchView scene={clutchScene(slipping)} forces="none" torques={timeS > 0} numbered={false}
        text={`The clutch of the run, pressed with ${force(slipping.springForceN)} N. ${timeS === 0 ? 'The engine side turns and the gearbox side is at rest.' : timeS < run.meetS - 1e-9 ? 'The faces are slipping.' : 'The two sides turn together.'}`} />
      <div><SpeedPlot driving={driving} timeS={timeS} upTo /><EnergyBar driving={driving} timeS={timeS} /></div>
    </div>;
    controls = <>
      <Button tone="primary" onClick={play} data-testid="f04-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Reset onClick={reset} />
      <span className="vel-badge" data-testid="f04-clock">t = {time(timeS)} s, {run.endS < PLAY_SCREEN_S ? 'Slowed down' : 'Speeded up'}</span>
    </>;
  }

  const next = ORDER[ORDER.indexOf(activity) + 1];
  return <section className="try-velocity f04-try" data-testid="f04-experiment" data-activity={activity}>
    <nav className="f04-steps" aria-label="Activities">
      {ORDER.map((a, i) => <Button key={a} tone={activity === a ? 'primary' : 'secondary'} aria-current={activity === a ? 'true' : undefined} onClick={() => go(a)} data-done={explored(a, tried) || undefined}>{i + 1}. {ACTIVITIES[a].title}{explored(a, tried) ? <><span aria-hidden="true"> ✓</span><span className="f04-unseen"> (done)</span></> : null}</Button>)}
      {next ? <Button className="vel-next" onClick={() => go(next)} data-testid="f04-next">Next: {ACTIVITIES[next].title}</Button>
        : <Link className="ui-button ui-button--secondary vel-next" data-testid="f04-next" to="/lab/F04/solve">Next: solved problems</Link>}
    </nav>
    <div className="f04-task">
      <p className="vel-step">{words.goal}</p>
      <p className="vel-instruction" data-testid="f04-instruction">{words.instruction}</p>
      <Choice name={`f04-guess-${activity}`} legend={`My guess (not marked): ${words.guess.question}`} options={words.guess.options} value={guess} onPick={setGuess} />
    </div>
    <div className="f04-stage">{stage}</div>
    <div className="f04-said" role="status" data-testid="f04-says">
      {says.map((line) => <p key={line}>{line}</p>)}
      {found ? <p className="vel-observation"><strong>What you found.</strong> {found}</p> : null}
    </div>
    {strip ? <div className="f04-strip">{strip}</div> : null}
    <div className="vel-controls f04-controls">{controls}</div>
    <details className="vel-more f04-more" onToggle={(e) => setMore(e.currentTarget.open)}>
      <summary>More</summary>
      {more ? <More activity={activity} revealed={revealed} driving={driving} timeS={timeS} endS={run.endS} onHold={hold} onScrub={(t) => { setPlaying(false); setActed(true); setDone(true); setClock(t); }} /> : null}
    </details>
  </section>;
}

interface MoreProps { readonly activity: ActivityId; readonly revealed: boolean; readonly driving: Driving; readonly timeS: number; readonly endS: number; readonly onHold: (d: Driving) => void; readonly onScrub: (t: number) => void }
function More({ activity, revealed, driving, timeS, endS, onHold, onScrub }: MoreProps) {
  const sample = activity === 'A003' ? sampleOf(slipInput(driving), timeS) : null;
  return <>
    <p><strong>Steps.</strong></p><ol>{ACTIVITIES[activity].steps.map((s) => <li key={s}>{s}</li>)}</ol>
    {activity === 'A003' ? <>
      <Button aria-pressed={driving === 'held'} onClick={() => onHold(driving === 'held' ? 'free' : 'held')} data-testid="f04-hold">{driving === 'held' ? 'Let the engine slow down again' : 'Let the engine hold its speed'}</Button>
      <label className="f04-scrub">Time after the clutch is let in
        <input type="range" min={0} max={SCRUB_STEPS} step={1} value={Math.round((timeS / endS) * SCRUB_STEPS)} aria-valuetext={`${time(timeS)} s`}
          onChange={(e) => onScrub((Number(e.target.value) * endS) / SCRUB_STEPS)} data-testid="f04-scrub" />
      </label>
      {sample ? <p data-testid="f04-cursor">At {time(sample.timeS)} s: engine side {speed(sample.speedDrivingRadPerS)} rad/s, gearbox side {speed(sample.speedDrivenRadPerS)} rad/s, heat so far {energy(sample.heatSoFarJ)} J.</p> : null}
      {revealed ? <SpeedTable driving={driving} /> : null}
    </> : null}
    {revealed ? <>
      <ul>{moreLines(activity).map((l) => <li key={l}>{l}</li>)}</ul>
      {activity === 'A001' ? <PlotTable testId="f04-packs" caption="Packs from one pair to six" columns={[...PACK_HEADERS]} rows={packRows().map((r) => [...r])} /> : null}
      {activity === 'A002' ? <PlotTable testId="f04-cones" caption="One pair at each half-angle" columns={[...CONE_HEADERS]} rows={coneRows().map((r) => [...r])} /> : null}
      <p><strong>What to observe.</strong></p><ul>{observeLines(activity).map((l) => <li key={l}>{l}</li>)}</ul>
    </> : <p data-testid="f04-wait">The formulas, tables and observations appear here after you make a guess or try the activity.</p>}
    <p><strong>Values kept fixed.</strong></p><ul>{rigLines(activity).map((l) => <li key={l}>{l}</li>)}</ul>
    <p className="vel-note">Draft content, faculty review pending.</p>
  </>;
}
