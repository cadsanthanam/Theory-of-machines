// M02 Plant visit: station 2, the fixture bay (chapter SSOT PV1 to PV14, plant grand plan section 2). Preview only.
// The learner guesses how many hands a frame needs, tests it by moving the hands, and reads the count that explains it.
// The page owns the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { StationNext } from '../../src/app/StationNext';
import { Calculator, Check, PanelTop, RotateCcw, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { PartSelect } from '../../src/shared/plant/PartPick';
import { namePart, plantPick } from '../../src/shared/plant/pickStore';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import { LookAroundButton } from '../../src/shared/plant/ViewTools';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from './assets/fixture-bay.hdr?gz';
import { FixtureOverlay } from './PlantOverlay';
import { LIGHT, partsFor } from './fixtureView';
import { counted, poseOf } from './mechanisms';
import { fixtureSession, resetStation } from './plantStore';
import { GUESSES, RIGS, arrive, caveat, chooseRig, countName, equation, handsNeeded, isTested, learned, limitText, mechanismOf, moveHand, outcome, planeNote, pushFrame, question, setGuess, testPrompt, toggleCounting } from './station';
import { Stage } from './TryMobility';
import './lesson.css';

const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered bay behind the table (assets/src/bay.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };
const handNames = ['Hand 1', 'Hand 2'];
const handsWord = (n: number) => `${n} ${n === 1 ? 'hand' : 'hands'}`;

const Plant: PlantVisitComponent = () => {
  // The frame, the hand angles and the guesses live in the shared page session, so a rung change or a return visit keeps them.
  const store = fixtureSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the table
  const host = useRef<HTMLDivElement>(null);
  // Another frame has other bars and other fixed pins: a part named before is named again from the new frame's list, or let go of when the new frame has no such bar.
  // It is done here and not in the overlay, because the still-image view has no overlay but keeps the "Name a part" list and its line.
  useEffect(() => { const id = plantPick.get().part?.id; if (id) namePart(partsFor(snap.rig), id); }, [snap.rig]);
  const m = mechanismOf(snap.rig), rec = snap.records[snap.rig], tested = isTested(rec, snap.rig), c = counted(m);
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  const pose = poseOf(snap.rig, snap.values[snap.rig]) ?? poseOf(snap.rig, m.handles.map(h => h.start))!;
  const text = outcome(snap), learnedText = learned(snap);
  const shown = snap.limit ? limitText : text;
  const poster = <div className="p-3"><Stage m={m} pose={pose} showCount={snap.counting} /><p className="muted">Still-image view: the live schematic of the same frame.</p></div>;
  const shared = m.caseRecord.joints.filter(j => j.type === 'R' && j.members.length > 2).length;
  const more = <div className="try-more-body">
    <h2>Numbers</h2>
    <dl className="fixture-numbers" data-testid="plant-numbers"><div><dt>Links, counting the frame</dt><dd>{c.n}</dd></div><div><dt>Joints</dt><dd>{c.j1}</dd></div><div><dt>Hands needed (mobility)</dt><dd data-testid="plant-mobility">{c.mobility}</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="fixture-status-list" data-testid="plant-status-list">
      <li>The counts and the bar poses come from the same model as the Experiment, checked against an independent reference in the project&rsquo;s tests.</li>
      <li>The fixture bay as a setting has no source yet. The question and sentences are draft wording, faculty review pending.</li>
      <li>The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid bars and frictionless pins. No loads, friction or collisions are modelled or implied.</li>
    </ul>
    <p>{caveat}{shared > 0 ? ' A pin that joins three links counts as two joints.' : ''}</p>
    <PartSelect parts={partsFor(snap.rig)} />
    <Link className="touch-link" to="/lab/M02/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <div className="fixture-hands">
          {m.handles.length === 0
            ? <Button className="fixture-push" data-testid="plant-push" onClick={() => apply(pushFrame(snap))}>Push the bars</Button>
            : m.handles.map((h, i) => <label key={h.label} className="try-handle"><span className="fixture-hand-name">{handNames[i]}: {h.label.toLowerCase()}</span>
              <input type="range" min={h.min} max={h.max} step={1} value={snap.values[snap.rig][i] ?? h.start} aria-label={`${handNames[i]}: ${h.label.toLowerCase()}`} aria-valuetext={`${snap.values[snap.rig][i] ?? h.start} degrees`} onChange={e => apply(moveHand(store.get(), i, +e.target.value))} /></label>)}
        </div>;
  return <section className="try-fixture" data-testid="plant-station" aria-label="Fixture bay station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title="Fixture bay: pin-jointed frames" playing={false} drive={driveControl} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<FixtureOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="plant-panel-title" aria-hidden="true">Change the frame</p>
        <div className="fixture-rigs" role="group" aria-label="Change the frame">
          {RIGS.map(r => { const done = isTested(snap.records[r.id], r.id); return <Button key={r.id} aria-pressed={snap.rig === r.id} tone={snap.rig === r.id ? 'primary' : 'secondary'} onClick={() => apply(chooseRig(snap, r.id))}>{r.choice}{done && <><Check size={14} aria-hidden="true" /><span className="sr-only"> (tested)</span></>}</Button>; })}
        </div>
        <p className="fixture-question" data-testid="plant-question">{question(snap.rig)}</p>
        <div className="fixture-guess" role="group" aria-label="Your guess, optional">
          {GUESSES.map(g => <Button key={g} aria-pressed={rec.guess === g} disabled={tested} tone={rec.guess === g ? 'primary' : 'secondary'} onClick={() => apply(setGuess(snap, g))}>{handsWord(g)}</Button>)}
        </div>
        <p className="muted fixture-prompt">{testPrompt(snap.rig)}</p>
        {driveControl}
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{shown}</p>
    {learnedText && <p className="fixture-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    {snap.counting && <div className="fixture-count panel" data-testid="count-panel">
      <h2>Count it</h2>
      <p>Links, counting the frame: <strong data-testid="count-n">{c.n}</strong>. Joints: <strong data-testid="count-j">{c.j1}</strong>{shared > 0 && <> (a pin that joins three links counts as two joints)</>}.</p>
      <p>Mobility: <strong data-testid="count-m">{handsNeeded(snap.rig)}</strong>. {c.mobility === 0 ? 'No hands are needed: the frame is rigid.' : c.mobility === 1 ? 'One hand fixes every bar.' : `${c.mobility} hands are needed to fix every bar.`}</p>
      <details><summary>Show the equation</summary><p data-testid="count-equation">{equation(snap.rig)}</p><p data-testid="count-name">{countName}</p><p data-testid="count-plane-note">{planeNote}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.counting} onClick={() => apply(toggleCounting(snap))}><Calculator size={16} aria-hidden="true" />Count it</Button>
      <Button onClick={() => resetStation(store)}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(x => !x)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M02" />
    </div>
  </section>;
};
export default Plant;
