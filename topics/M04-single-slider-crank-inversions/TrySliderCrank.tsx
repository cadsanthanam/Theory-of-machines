// M04 Experiment, "Turn the crank" (chapter SSOT M04, X1, X8): one screen, one instruction, the stage, one handle,
// one observation after an action, a few controls. Every position comes from model.ts; this file draws and times, it solves nothing.
// "Fix a different link" is not built: the inversion-to-machine mapping is still open (chapter SSOT OI-02).
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { queryAt, runOf } from './model';
import type { Pt, Run, SliderCrankInput } from './model';
import { CRANKS, MM, ROD_MM, START_CRANK, START_DEG, inputOf as stationInput, isCrank } from './station';
import { engineSession } from './plantStore';

const DEG = Math.PI / 180, MIN_LABEL_PX = 12, SPEED = 45;
// Chapter SSOT M04: r = 40 mm (source, checked), r = 30 mm (source), r = 50 mm (new, OI-06); rod 140 mm.
export const crankChoicesMm = CRANKS;
export const instruction = 'Turn the handle and watch the piston slide to and fro.';
export const inputOf = (crankMm: number): SliderCrankInput => stationInput(crankMm);

/** True when crank and rod line up (0 or 180 degrees for the centred chain): a dead centre. */
export const atDeadCentre = (deg: number) => { const m = ((deg % 180) + 180) % 180; return m < 0.5 || m > 179.5; };
export function observationFor(strokeMm: number, touched: boolean, deadCentre: boolean): string {
  if (!touched) return '';
  if (deadCentre) return 'Dead centre: the crank and rod line up, so the piston stops for an instant and turns back.';
  return `The piston travels ${strokeMm} mm between its two dead centres: twice the crank length.`;
}

// One drawing frame for every crank choice, so the stroke changes size on screen but the stage does not jump.
const VIEW = { x: -66, y: -92, w: 288, h: 158 }, BLOCK = { w: 32, h: 24 };

export function Stage({ x, run, deg }: { x: SliderCrankInput; run: Run; deg: number }) {
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(1);
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0 && r.height > 0) setScale(Math.min(r.width / VIEW.w, r.height / VIEW.h)); });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const q = queryAt(x, deg * DEG), fs = Math.max(MIN_LABEL_PX / scale, 4), thick = 5;
  const A: Pt = [q.A![0] * MM, q.A![1] * MM], B: Pt = [q.B![0] * MM, q.B![1] * MM], O: Pt = [0, 0];
  const xMin = run.xMin! * MM, xMax = run.xMax! * MM, strokeMm = Math.round(run.stroke! * MM), rMm = Math.round(x.r * MM), lMm = Math.round(x.l * MM);
  const Y = (v: number) => -v, yb = -(50 + 22);
  const bar = (p: Pt, r: Pt, colour: string) => <line x1={p[0]} y1={Y(p[1])} x2={r[0]} y2={Y(r[1])} stroke={colour} strokeWidth={thick} strokeLinecap="round" />;
  // Length labels sit beside each bar, on the side away from the middle of the linkage, so they never cover a bar.
  const centre: Pt = [(O[0] + A[0] + B[0]) / 3, (O[1] + A[1] + B[1]) / 3];
  const tag = (p: Pt, r: Pt, text: string) => {
    const m: Pt = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], dx = r[0] - p[0], dy = r[1] - p[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if ((m[0] - centre[0]) * nx + (m[1] - centre[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return <text x={m[0] + nx * 13} y={Y(m[1] + ny * 13)} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fill="var(--text)">{text}</text>;
  };
  const support: Pt = O;
  return <svg ref={svg} className="sc-stage" viewBox={`${VIEW.x} ${-(VIEW.y + VIEW.h)} ${VIEW.w} ${VIEW.h}`} role="img"
    aria-label={`Slider-crank: crank ${rMm} mm turns about a fixed pivot, rod ${lMm} mm, slider on a fixed guide. Stroke ${strokeMm} mm.`}>
    <rect x={VIEW.x} y={-(VIEW.y + VIEW.h)} width={VIEW.w} height={VIEW.h} fill="var(--stage)" />
    <circle cx={0} cy={0} r={rMm} fill="none" stroke="var(--grid)" strokeWidth={1} strokeDasharray="4 4" />
    {/* the fixed guide: a rail on the line of travel, so the rod never has to cross a wall */}
    <rect x={xMin - BLOCK.w} y={-4} width={xMax - xMin + 2 * BLOCK.w} height={8} rx={4} fill="var(--ground)" />
    {/* dead centres and the stroke between them */}
    <line x1={xMin} y1={Y(-BLOCK.h / 2 - 4)} x2={xMin} y2={Y(yb - 6)} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
    <line x1={xMax} y1={Y(-BLOCK.h / 2 - 4)} x2={xMax} y2={Y(yb - 6)} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
    <line x1={xMin} y1={Y(yb)} x2={xMax} y2={Y(yb)} stroke="var(--success)" strokeWidth={3} />
    <text x={(xMin + xMax) / 2} y={Y(yb) + fs * 1.4} textAnchor="middle" fontSize={fs} fill="var(--text)">Stroke {strokeMm} mm</text>
    <rect x={B[0] - BLOCK.w / 2} y={-BLOCK.h / 2} width={BLOCK.w} height={BLOCK.h} rx={3} fill="var(--output)" />
    {bar(O, A, 'var(--moving)')}{bar(A, B, 'var(--coupler)')}
    {tag(O, A, `${rMm}`)}{tag(A, B, `${lMm}`)}
    <path d={`M${support[0] - 8} ${Y(support[1]) + 16}L${support[0]} ${Y(support[1])}L${support[0] + 8} ${Y(support[1]) + 16}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.5} />
    {[O, A, B].map((p, i) => <circle key={i} cx={p[0]} cy={Y(p[1])} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />)}
  </svg>;
}

export function TrySliderCrank() {
  // The crank and the angle live in the page session shared with the Plant visit, so both views show the same engine (chapter SSOT N6, X3).
  const snap = useSyncExternalStore(engineSession.subscribe, engineSession.get), crank: number = snap.crank, deg = snap.deg;
  const [playing, setPlaying] = useState(false), [touched, setTouched] = useState(false);
  const setCrank = (c: number) => { if (isCrank(c)) engineSession.set({ crank: c }); };
  const setDeg = (d: number) => engineSession.set({ deg: d });
  const x = useMemo(() => inputOf(crank), [crank]), run = useMemo(() => runOf(x), [x]);
  const degRef = useRef(deg);
  degRef.current = deg;
  const move = (d: number) => { setTouched(true); setPlaying(false); setDeg(d); };
  const reset = () => { setPlaying(false); engineSession.set({ deg: START_DEG, crank: START_CRANK }); setTouched(false); };
  // Entry is paused (X8). The rod is longer than every crank offered, so the crank always turns all the way round.
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (now: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) { const next = (((degRef.current + (SPEED * Math.min(now - last, 100)) / 1000) % 360) + 360) % 360; setDeg(next); degRef.current = next; }
      last = now; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  useEffect(() => { const hide = () => { if (document.hidden) setPlaying(false); }; document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide); }, []);
  const toggle = () => { setTouched(true); setPlaying((v) => !v); };
  const q = queryAt(x, deg * DEG), strokeMm = Math.round(run.stroke! * MM);
  return <section className="try-slider" data-testid="try-slider" aria-label="Turn the crank">
    <p className="try-instruction">{instruction}</p>
    <Stage x={x} run={run} deg={deg} />
    <ul className="sc-key" aria-label="Key"><li><i className="key-ground" aria-hidden="true" />Fixed guide</li><li><i className="key-in" aria-hidden="true" />Crank (handle)</li><li><i className="key-co" aria-hidden="true" />Rod</li><li><i className="key-out" aria-hidden="true" />Slider</li><li><i className="key-arc" aria-hidden="true" />Stroke</li></ul>
    <div className="try-handle"><label><span className="try-cue" aria-hidden={touched}>{touched ? '' : 'Drag me'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Handle: crank angle" aria-valuetext={Math.round(deg) + ' degrees'} onChange={(e) => move(+e.target.value)} onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); toggle(); } }} /></label></div>
    <p className="try-observation" role="status" data-testid="observation">{observationFor(strokeMm, touched, !playing && atDeadCentre(deg))}</p>
    <div className="try-controls">
      <label className="sr-only" htmlFor="try-slider-crank">Crank length</label>
      <select id="try-slider-crank" value={crank} onChange={(e) => { setTouched(true); setCrank(+e.target.value); }}>{crankChoicesMm.map((c) => <option key={c} value={c}>Crank: {c} mm</option>)}</select>
      <Button tone="primary" onClick={toggle}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Link className="primary-link" to="/lab/M04/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <details className="try-more"><summary>More</summary><div className="try-more-body">
      <dl className="sc-numbers" data-testid="sc-numbers">
        <div><dt>Crank</dt><dd data-testid="sc-crank">{crank} mm</dd></div>
        <div><dt>Rod</dt><dd>{ROD_MM} mm</dd></div>
        <div><dt>Slider, from the crank pivot</dt><dd data-testid="sc-x">{(q.x! * MM).toFixed(1)} mm</dd></div>
        <div><dt>Dead centres</dt><dd data-testid="sc-dead">{(run.xMin! * MM).toFixed(0)} mm and {(run.xMax! * MM).toFixed(0)} mm</dd></div>
        <div><dt>Stroke</dt><dd data-testid="sc-stroke">{strokeMm} mm = 2 × {crank} mm</dd></div>
      </dl>
      <p>At a dead centre the crank and the rod lie on one line. The piston reaches the end of its travel there and turns back.</p>
      <p>Fixing a different link gives other machines (oscillating cylinder, rotary engine, hand pump). That part is not built yet.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; positions only, no forces or speeds. The guide line passes through the crank pivot. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
