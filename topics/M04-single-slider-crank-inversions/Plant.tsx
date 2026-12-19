// M04 Plant visit: station 4, the engine and pump house (chapter SSOT PV1 to PV15, plant grand plan section 2). Preview only.
// The learner guesses how far the piston travels, turns the crank to see both ends, and reads the stroke that explains it.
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
import environmentUrl from './assets/engine-house.hdr?gz';
import { EngineOverlay } from './PlantOverlay';
import { LIGHT, PARTS } from './engineView';
import { engineSession, resetStation } from './plantStore';
import { CRANKS, GUESSES, ROD_MM, START_CRANK, arrive, caveat, chooseCrank, equation, foundText, guessLabel, innerMm, inputOf, isTested, learned, outcome, outerMm, question, runFor, setGuess, sliderMm, stepsLine, strokeMm, toggleStroke, turnTo } from './station';
import { Stage } from './TrySliderCrank';
import './lesson.css';

const SPEED = 45; // degrees per second, the same as the 2D experiment
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered house behind the engine (assets/src/house.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };

const Plant: PlantVisitComponent = () => {
  // The crank, the angle and the guesses live in the shared page session, so a rung change or a return visit keeps them.
  const store = engineSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the engine
  const host = useRef<HTMLDivElement>(null);
  const rec = snap.records[snap.crank], tested = isTested(rec), crank = snap.crank;
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  const turn = (deg: number) => apply(turnTo(store.get(), deg));
  // A hand on the knob takes over from Play, as the slider does.
  useEffect(() => plantHand.subscribe(() => { if (plantHand.get().dragging) setPlaying(false); }), []);
  // Constant-speed playback; every step goes through turnTo, so passing a dead centre while playing counts like dragging past it.
  usePlayClock(playing, seconds => store.set(turnTo(store.get(), store.get().deg + SPEED * seconds)));
  const text = outcome(snap), learnedText = learned(snap), x = inputOf(crank), run = runFor(crank);
  const poster = <div className="p-3"><Stage x={x} run={run} deg={snap.deg} /><p className="muted">Still-image view: the live schematic of the same engine.</p></div>;
  const more = <div className="try-more-body">
    <h2>Numbers</h2>
    <dl className="engine-numbers" data-testid="plant-numbers"><div><dt>Crank</dt><dd>{crank} mm</dd></div><div><dt>Rod</dt><dd>{ROD_MM} mm</dd></div><div><dt>Piston pin, from the crank pivot</dt><dd data-testid="plant-x">{sliderMm(crank, snap.deg).toFixed(1)} mm</dd></div><div><dt>Stroke</dt><dd data-testid="plant-stroke-number">{strokeMm(crank)} mm</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="engine-status-list" data-testid="plant-status-list">
      <li>The positions and the stroke are the M04 model&rsquo;s, checked against an independent 60-digit reference in the project&rsquo;s tests.</li>
      <li>The 50 mm crank is a proposal (chapter SSOT M04, OI-06). The engine house as a setting has no source. The question and sentences are draft wording, faculty review pending.</li>
      <li>The engine is a cutaway teaching model drawn larger than life. The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid parts and frictionless pins. No pressure, speed, load, friction or wear is modelled or implied.</li>
      <li>Fix a different link (hand pump, oscillating cylinder, rotary engine) is not built: its mapping to the chain is still open (OI-02).</li>
    </ul>
    <p>{caveat}</p>
    <PartSelect parts={PARTS} />
    <Link className="touch-link" to="/lab/M04/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <label className="try-handle"><span className="engine-hand-name">Handle: crank angle</span>
          <input type="range" min={0} max={360} step={1} value={Math.round(snap.deg)} aria-label="Handle: crank angle" aria-valuetext={Math.round(snap.deg) + ' degrees'} onChange={e => { setPlaying(false); turn(+e.target.value); }} /></label>;
  return <section className="try-engine" data-testid="plant-station" aria-label="Engine and pump house station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title="Engine: crank, rod and piston" playing={playing} onPlay={() => setPlaying(p => !p)} drive={<>{driveControl}<span className="inspect-value">{Math.round(snap.deg)}°</span></>} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<EngineOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="plant-panel-title" aria-hidden="true">Change the crank</p>
        <div className="engine-cranks" role="group" aria-label="Change the crank">
          {CRANKS.map(c => { const done = isTested(snap.records[c]); return <Button key={c} aria-pressed={crank === c} tone={crank === c ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); apply(chooseCrank(snap, c)); }}>{c} mm{c === START_CRANK ? ' (start)' : ''}{done && <span className="sr-only"> (tested)</span>}{done && <span aria-hidden="true"> ✓</span>}</Button>; })}
        </div>
        <p className="engine-question" data-testid="plant-question">{question(crank)}</p>
        <div className="engine-guess" role="group" aria-label="Your guess, optional">
          {GUESSES.map(g => <Button key={g} aria-pressed={rec.guess === g} disabled={tested} tone={rec.guess === g ? 'primary' : 'secondary'} onClick={() => apply(setGuess(snap, g))}>{guessLabel(crank, g)}</Button>)}
        </div>
        {driveControl}
        <div className="engine-test-row"><Button tone="primary" onClick={() => setPlaying(p => !p)}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button><span className="engine-found" data-testid="plant-found" role="status">{foundText(rec)}</span></div>
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    {learnedText && <p className="engine-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    {snap.stroke && <div className="engine-count panel" data-testid="stroke-panel">
      <h2>Show the stroke</h2>
      <p>The two ends of the travel are marked on the engine. Crank and rod in line, pointing out: <strong data-testid="stroke-out">{outerMm(crank)} mm</strong> from the crank pivot. Folded back: <strong data-testid="stroke-in">{innerMm(crank)} mm</strong>.</p>
      <p>Stroke: <strong data-testid="stroke-mm">{strokeMm(crank)} mm</strong>, which is 2 × {crank} mm.</p>
      <p data-testid="stroke-ghosts">The faint crank, rod and piston stand at the two ends, so you can compare the moving parts with them as you turn. {stepsLine(crank)} <small>Draft wording, faculty review pending.</small></p>
      <details><summary>Show the equation</summary><p data-testid="stroke-equation">{equation(crank)}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.stroke} onClick={() => apply(toggleStroke(snap))}><Ruler size={16} aria-hidden="true" />Show the stroke</Button>
      <Button onClick={() => { setPlaying(false); resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(v => !v)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M04" />
    </div>
  </section>;
};
export default Plant;
