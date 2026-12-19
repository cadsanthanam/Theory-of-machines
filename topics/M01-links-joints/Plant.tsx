// M01 Plant visit: station 1, the assembly line (chapter SSOT PV1 to PV15, plant grand plan section 2). Preview only, DRAFT.
// The learner picks a joint of the station 4 engine, guesses how its two parts can move relative to each other, turns the crank to watch, and reads the joint type that explains it.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { StationNext } from '../../src/app/StationNext';
import { Pause, PanelTop, Play, RotateCcw, Ruler, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import { LookAroundButton } from '../../src/shared/plant/ViewTools';
import { plantHand } from '../../src/shared/plant/drag';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from '../M04-single-slider-crank-inversions/assets/engine-house.hdr?gz';
import { LIGHT } from '../M04-single-slider-crank-inversions/engineView';
import { runFor, inputOf } from '../M04-single-slider-crank-inversions/station';
import { Stage } from '../M04-single-slider-crank-inversions/TrySliderCrank';
import '../M04-single-slider-crank-inversions/lesson.css';
import { JointOverlay } from './PlantOverlay';
import { jointSession, resetStation } from './plantStore';
import { CRANK_MM, ENGINE_ROD_MM, GUESSES, JOINTS, START_JOINT, arrive, caveat, chooseJoint, equation, foundText, guessLabel, isTested, learned, outcome, pairOf, question, readout, setGuess, toggleRule, turnTo } from './station';
import './lesson.css';

const SPEED = 45; // degrees per second, as at station 4
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered house behind the engine (station 4's assets); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };

const Plant: PlantVisitComponent = () => {
  // The joint, the angle and the guesses live in the shared page session, so a rung change or a return visit keeps them.
  const store = jointSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the engine
  const host = useRef<HTMLDivElement>(null);
  const joint = snap.joint, rec = snap.records[joint], tested = isTested(rec);
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  const turn = (deg: number) => apply(turnTo(store.get(), deg));
  // Constant-speed playback; every step goes through turnTo, so playing counts like dragging.
  // A hand on the knob takes over from Play, as the slider does.
  useEffect(() => plantHand.subscribe(() => { if (plantHand.get().dragging) setPlaying(false); }), []);
  usePlayClock(playing, seconds => store.set(turnTo(store.get(), store.get().deg + SPEED * seconds)));
  const text = outcome(snap), learnedText = learned(snap), pair = pairOf(joint);
  const poster = <div className="p-3"><Stage x={inputOf(CRANK_MM)} run={runFor(CRANK_MM)} deg={snap.deg} /><p className="muted">Still-image view: the live schematic of the same engine.</p></div>;
  const more = <div className="try-more-body">
    <h2>Numbers</h2>
    <dl className="engine-numbers" data-testid="plant-numbers"><div><dt>Crank</dt><dd>{CRANK_MM} mm</dd></div><div><dt>Rod</dt><dd>{ENGINE_ROD_MM} mm</dd></div><div><dt>Chosen joint is a</dt><dd data-testid="plant-pair">{pair.name.toLowerCase()} pair</dd></div><div><dt>Its freedoms and restraints</dt><dd data-testid="plant-freedoms">{pair.freedoms} and {pair.restraints}</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="engine-status-list" data-testid="plant-status-list">
      <li>The motion of each joint is worked out from the M04 slider-crank model (the engine of station 4, crank 40 mm, rod 140 mm, in line). What a revolute or a prismatic pair allows, with its freedoms and restraints, is the M01 joint model&rsquo;s; unit tests compare the two.</li>
      <li>Using this engine as station 1, and the three joints chosen, are proposals (chapter SSOT M01, OI-09, OI-10, OI-11). The chapter had deferred this station; it is built as a draft. The question and sentences are draft wording, faculty review pending.</li>
      <li>The engine is a cutaway teaching model drawn larger than life. The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid parts and frictionless joints. No force, friction or wear is modelled or implied.</li>
      <li>A rigidly bolted joint (two parts acting as one link) is not shown: the M01 joint model has no zero-freedom pair. The cam and spring follower and the windscreen wiper are not built.</li>
    </ul>
    <p>{caveat}</p>
    <Link className="touch-link" to="/lab/M01/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <label className="try-handle"><span className="engine-hand-name">Handle: crank angle</span>
          <input type="range" min={0} max={360} step={1} value={Math.round(snap.deg)} aria-label="Handle: crank angle" aria-valuetext={Math.round(snap.deg) + ' degrees'} onChange={e => { setPlaying(false); turn(+e.target.value); }} /></label>;
  return <section className="try-engine" data-testid="plant-station" aria-label="Assembly line station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title="Engine: crank, rod and piston, and their joints" playing={playing} onPlay={() => setPlaying(p => !p)} drive={<>{driveControl}<span className="inspect-value">{Math.round(snap.deg)}°</span></>} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<JointOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="plant-panel-title" aria-hidden="true">Change the joint</p>
        <div className="engine-cranks joint-picks" role="group" aria-label="Change the joint">
          {JOINTS.map(j => { const done = isTested(snap.records[j.id]); return <Button key={j.id} aria-pressed={joint === j.id} tone={joint === j.id ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); apply(chooseJoint(snap, j.id)); }}>{j.name}{j.id === START_JOINT ? ' (start)' : ''}{done && <span className="sr-only"> (tested)</span>}{done && <span aria-hidden="true"> ✓</span>}</Button>; })}
        </div>
        <p className="engine-question" data-testid="plant-question">{question(joint)}</p>
        <div className="engine-guess" role="group" aria-label="Your guess, optional">
          {GUESSES.map(g => <Button key={g} aria-pressed={rec.guess === g} disabled={tested} tone={rec.guess === g ? 'primary' : 'secondary'} onClick={() => apply(setGuess(snap, g))}>{guessLabel(g)}</Button>)}
        </div>
        {driveControl}
        <p className="engine-question" data-testid="plant-readout">{readout(joint, snap.deg)}</p>
        <div className="engine-test-row"><Button tone="primary" onClick={() => setPlaying(p => !p)}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button><span className="engine-found" data-testid="plant-found" role="status">{foundText(rec)}</span></div>
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    {learnedText && <p className="engine-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    {snap.rule && <div className="engine-count panel" data-testid="rule-panel">
      <h2>Show the joint type</h2>
      <p>The M01 joint model calls this a <strong data-testid="rule-pair">{pair.name.toLowerCase()}</strong> pair. It allows <strong data-testid="rule-motion">{pair.motion}</strong> and nothing else: <strong data-testid="rule-freedoms">{pair.freedoms} freedom</strong> and <strong data-testid="rule-restraints">{pair.restraints} restraints</strong>.</p>
      <details><summary>Show the equation</summary><p data-testid="rule-equation">{equation(joint)}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.rule} onClick={() => apply(toggleRule(snap))}><Ruler size={16} aria-hidden="true" />Show the joint type</Button>
      <Button onClick={() => { setPlaying(false); resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(v => !v)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M01" />
    </div>
  </section>;
};
export default Plant;
