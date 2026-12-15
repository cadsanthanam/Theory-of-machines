// Test-only fixture for the shared Plant visit shell. Not part of the application build and
// not a machine: a plain box stands in for a station scene, labelled as a fixture on screen.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import '../../src/shared/design.css';
const loadScene = () => import('./FixtureScene');
function Harness() {
  const [taps, setTaps] = useState(0);
  return <main><p>Test fixture, not a machine.</p>
    <button type="button" onClick={() => setTaps(n => n + 1)}>Tap {taps}</button>
    <PlantVisitShell title="Fixture station" playing={false} loadScene={loadScene} poster={<p>Still-image alternative (fixture)</p>} /></main>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><Harness /></StrictMode>);
