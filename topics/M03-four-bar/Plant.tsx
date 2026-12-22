// M03 Plant visit: station 3, the beam engine house (chapter SSOT PV1 to PV15, plant grand plan section 2). Preview only, DRAFT.
// The learner guesses whether a crank turns all the way round, turns it to find out, and reads the rule that explains it.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { StationNext } from '../../src/app/StationNext';
import { Pause, PanelTop, Play, RotateCcw, Ruler, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { PartSelect } from '../../src/shared/plant/PartPick';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import { LookAroundButton } from '../../src/shared/plant/ViewTools';
import { plantHand } from '../../src/shared/plant/drag';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from './assets/beam-house.hdr?gz';
import { BeamOverlay } from './PlantOverlay';
import { LIGHT, PARTS } from './beamView';
import { beamSession, resetStation } from './plantStore';
import { stationExperimentPath } from './experimentCase';
import { BEAM_MM, BORDERLINE_MM, CRANKS, DEG, FRAME_MM, GUESSES, ROD_MM, START_CRANK, arrive, beamRange, caveat, chainName, chooseCrank, classificationOf, crankSwingDeg, endsLine, equation, foundText, guessLabel, inputOf, isTested, learned, limitAt, outcome, question, ruleName, runFor, setGuess, toggleRule, turnTo, turnsAll } from './station';
import { Stage, bounds } from './TryFourBar';
import { queryAt } from './model';
import './lesson.css';

const SPEED = 45; // degrees per second, the same as the 2D experiment
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered house behind the engine (assets/src/house.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };

const Plant: PlantVisitComponent = () => {
  // The crank, the angle and the guesses live in the shared page session, so a rung change or a return visit keeps them.
  const store = beamSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false), [dir, setDir] = useState<1 | -1>(1);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the engine
  const host = useRef<HTMLDivElement>(null);
  const crank = snap.crank, rec = snap.records[crank], tested = isTested(rec, crank);
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  const turn = (deg: number) => apply(turnTo(store.get(), deg));
  // Constant-speed playback; every step goes through turnTo, so reaching a limit while playing counts like dragging to it. At a limit Play stops and the next Play goes the other way.
  // A hand on the knob takes over from Play, as the slider does.
  useEffect(() => plantHand.subscribe(() => { if (plantHand.get().dragging) setPlaying(false); }), []);
  usePlayClock(playing, seconds => {
    const before = store.get();
    store.set(turnTo(before, before.deg + dir * SPEED * seconds));
    const after = store.get();
    // Reached the limit in the direction of travel (read from where the crank stands, not from the test record): stop, and the next Play goes the other way.
    const at = limitAt(after.crank, after.deg);
    if ((at === 'high' && dir === 1) || (at === 'low' && dir === -1)) { setPlaying(false); setDir(d => (d === 1 ? -1 : 1)); }
  });
  // Starting Play while already standing at the limit it would run into: go the other way at once.
  const togglePlay = () => {
    if (!playing) { const at = limitAt(crank, snap.deg); if ((at === 'high' && dir === 1) || (at === 'low' && dir === -1)) setDir(-dir as 1 | -1); }
    setPlaying(p => !p);
  };
  const text = outcome(snap), learnedText = learned(snap), x = inputOf(crank), run = runFor(crank);
  const poster = <div className="p-3"><Stage run={run} q={queryAt(x, snap.deg * DEG)} view={bounds(x, run)} /><p className="muted">Still-image view: the live schematic of the same engine.</p></div>;
  const range = beamRange(crank);
  const more = <div className="try-more-body">
    <h2>Numbers</h2>
    <dl className="beam-numbers" data-testid="plant-numbers"><div><dt>Crank</dt><dd>{crank} mm</dd></div><div><dt>Rod</dt><dd>{ROD_MM} mm</dd></div><div><dt>Beam</dt><dd>{BEAM_MM} mm</dd></div><div><dt>Frame</dt><dd>{FRAME_MM} mm</dd></div><div><dt>Beam swing</dt><dd data-testid="plant-swing">{Math.round(range.swing)}°</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="beam-status-list" data-testid="plant-status-list">
      <li>The positions and the beam swing come from the same calculation as the 2D experiment, checked against an independent calculation in the project&rsquo;s tests.</li>
      <li>Only the 30, 60, 70 and 80 mm lengths are in the chapter plan. The 40 and 60 mm cranks and the order of the links on this engine are proposals. The beam engine as a setting has no source. The question and sentences are draft wording, faculty review pending.</li>
      <li>The engine is a teaching model drawn larger than life, not a particular engine. The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid parts and frictionless pins. No steam, speed, load, friction or wear is modelled or implied.</li>
      <li>The borderline crank, {BORDERLINE_MM} mm ({BORDERLINE_MM} + {FRAME_MM} = {ROD_MM} + {BEAM_MM}), is not shown on this engine: with it all four links can fall into one line. The 2D experiment has another set of lengths of that kind.</li>
      <li>The 2D experiment opens from here with the same link fixed, the {FRAME_MM} mm frame, and the {START_CRANK} mm crank. It does not have this engine with the other cranks, and its diagram is a mirror image of this engine.</li>
    </ul>
    <p>{caveat}</p>
    <PartSelect parts={PARTS} />
    <Link className="touch-link" to={stationExperimentPath()} data-testid="plant-open-experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <label className="try-handle"><span className="beam-hand-name">Handle: crank angle</span>
          <input type="range" min={0} max={360} step={1} value={Math.round(snap.deg)} aria-label="Handle: crank angle" aria-valuetext={Math.round(snap.deg) + ' degrees'} onChange={e => { setPlaying(false); turn(+e.target.value); }} /></label>;
  return <section className="try-beam" data-testid="plant-station" aria-label="Beam engine house station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title="Beam engine: crank, rod and beam" playing={playing} onPlay={togglePlay} drive={<>{driveControl}<span className="inspect-value">{Math.round(snap.deg)}°</span></>} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<BeamOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="plant-panel-title" aria-hidden="true">Change the crank</p>
        <div className="beam-cranks" role="group" aria-label="Change the crank">
          {CRANKS.map(c => { const done = isTested(snap.records[c], c); return <Button key={c} aria-pressed={crank === c} tone={crank === c ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); setDir(1); apply(chooseCrank(snap, c)); }}>{c} mm{c === START_CRANK ? ' (start)' : ''}{done && <span className="sr-only"> (tested)</span>}{done && <span aria-hidden="true"> ✓</span>}</Button>; })}
        </div>
        <p className="beam-question" data-testid="plant-question">{question(crank)}</p>
        <div className="beam-guess" role="group" aria-label="Your guess, optional">
          {GUESSES.map(g => <Button key={g} aria-pressed={rec.guess === g} disabled={tested} tone={rec.guess === g ? 'primary' : 'secondary'} onClick={() => apply(setGuess(snap, g))}>{guessLabel(g)}</Button>)}
        </div>
        {driveControl}
        <div className="beam-test-row"><Button tone="primary" onClick={togglePlay}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button><span className="beam-found" data-testid="plant-found" role="status">{foundText(rec)}</span></div>
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    {learnedText && <p className="beam-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    {snap.rule && <div className="beam-count panel" data-testid="rule-panel">
      <h2>Show the rule</h2>
      <p>The amber ring on the engine is the path of the crank pin about the crank shaft. {turnsAll(crank) ? <>It is a full ring: the {crank} mm crank can reach every angle.</> : <>It is an arc with a stop at each end: the {crank} mm crank can only swing <strong data-testid="rule-swing">{crankSwingDeg(crank)}°</strong>.</>}</p>
      <p>This linkage: <strong data-testid="rule-class">{chainName(classificationOf(crank))}</strong>. Beam swing {Math.round(range.swing)}°.</p>
      <p data-testid="rule-ghosts">{endsLine(crank)} <small>Draft wording, faculty review pending.</small></p>
      <p data-testid="rule-name">{ruleName}</p>
      <details><summary>Show the equation</summary><p data-testid="rule-equation">{equation(crank)}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.rule} onClick={() => apply(toggleRule(snap))}><Ruler size={16} aria-hidden="true" />Show the rule</Button>
      <Button onClick={() => { setPlaying(false); setDir(1); resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(v => !v)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M03" />
    </div>
  </section>;
};
export default Plant;
