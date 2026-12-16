// M05 Plant visit: one station, a generic shaper drive (chapter SSOT PV1 to PV14, pilot decisions 0.6 and 0.7). Preview only.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import type { PlantVisitComponent } from '../../src/shared/plant/contract';
import { cslRun } from './model';
import { createPlantStore, plantStore, thetaOf } from './plantStore';
import { Stage } from './TryShaper';
import './lesson.css';

const TURN = 2 * Math.PI, OMEGA = Math.PI; // 30 rpm, the model's constant speed
const choices = [{ r: 80, label: 'Crank 80 mm' }, { r: 100, label: 'Crank 100 mm (start)' }, { r: 120, label: 'Crank 120 mm' }] as const;
const loadScene = () => import('./PlantScene');
const noMarks: ReadonlySet<number> = new Set();
export const arrive = 'Press Play and watch the ram: it moves forward slowly to cut and comes back faster.';
export const outcomeFor = (rMm: number, ratio: number) => `With the ${rMm} mm crank, cutting takes about ${ratio.toFixed(1)} times as long as the return.`;
export const takeAway = 'A longer crank radius makes the return relatively quicker.';

const Plant: PlantVisitComponent = () => {
  const [store] = useState(() => createPlantStore({ r: 100, phi: 0, xray: false }));
  // The scene has no React context; hand it the store for as long as this station is mounted.
  useEffect(() => { plantStore.current = store; return () => { if (plantStore.current === store) plantStore.current = null; }; }, [store]);
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false), [played, setPlayed] = useState(0);
  const run = useMemo(() => cslRun({ d: 0.2, r: snap.r / 1000, L: 0.18, rodLength: 0.27, omega: OMEGA }), [snap.r]);
  // Constant-speed playback, so the elapsed cycle is a real measurement of the model's timing.
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (now: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) {
        const step = OMEGA * Math.min(now - last, 100) / 1000;
        store.set({ phi: (store.get().phi + step) % TURN });
        setPlayed(p => p + step);
      }
      last = now; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', hide);
    return () => { cancelAnimationFrame(id); document.removeEventListener('visibilitychange', hide); };
  }, [playing, store]);
  const reset = () => { setPlaying(false); setPlayed(0); store.set({ phi: 0 }); };
  const choose = (r: number) => { setPlaying(false); setPlayed(0); store.set({ r, phi: 0 }); };
  const toggle = () => setPlaying(x => !x);
  const done = played >= TURN && 'ratio' in run.timing;
  const outcome = done && 'ratio' in run.timing ? outcomeFor(snap.r, run.timing.ratio) : '';
  const poster = <div className="p-3"><Stage run={run} theta={thetaOf(snap.phi)} marks={noMarks} /><p className="muted">Still-image alternative: the live schematic of the same machine. The choices and outcome below work the same way.</p></div>;
  const more = 'ratio' in run.timing ? <div className="try-more-body"><h2>Numbers</h2><dl className="shaper-numbers" data-testid="plant-numbers"><div><dt>Crank radius</dt><dd>{snap.r} mm</dd></div><div><dt>Ram stroke</dt><dd>{(run.stroke * 1000).toFixed(1)} mm</dd></div><div><dt>Cutting time : return time</dt><dd data-testid="plant-ratio">{run.timing.ratio.toFixed(2)}</dd></div></dl><p>A generic shaper drive: ideal rigid links, constant crank speed, no loads, friction or cutting forces. The crank turns clockwise here, so the long stroke is the forward one. Draft content, faculty review pending.</p><Link className="touch-link" to="/lab/M05/experiment">Open the 2D experiment</Link></div> : null;
  return <section className="try-shaper" data-testid="plant-station" aria-label="Shaper station">
    <p className="try-instruction">{arrive}</p>
    <PlantVisitShell title="Shaper: crank and slotted lever drive" playing={playing} loadScene={loadScene} poster={poster} more={more} />
    <p className="try-observation" role="status" data-testid="plant-outcome">{outcome}{done ? ' ' + takeAway : ''}</p>
    <div className="try-controls" role="group" aria-label="Change the crank radius">
      {choices.map(c => <Button key={c.r} aria-pressed={snap.r === c.r} tone={snap.r === c.r ? 'primary' : 'secondary'} onClick={() => choose(c.r)}>{c.label}</Button>)}
    </div>
    <div className="try-controls">
      <Button tone="primary" onClick={toggle}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={snap.xray} onClick={() => store.set({ xray: !store.get().xray })}><Eye size={16} aria-hidden="true" />X-ray</Button>
      <Link className="primary-link" to="/lab/M05/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
  </section>;
};
export default Plant;
