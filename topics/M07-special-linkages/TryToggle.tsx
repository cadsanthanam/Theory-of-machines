// M07 Experiment, "Try the toggle clamp" (chapter SSOT M07, X1, X8): one handle, the clamp seen from the side, one observation after an action.
// Every position comes from model.ts through station.ts; this file draws and times, it solves nothing. Only the toggle is built; the Watt straight line and the steering geometry wait for sources (OI-04).
// The same Stage is the still-image view of the Plant visit station.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, RotateCcw, Ruler } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { DIMS, MM, OPEN, OVER, angleAtB, perDegree, pinsMm, riseMm, turnTo } from './station';
import { clampSession } from './plantStore';
import { CLAMP } from './clampView';

const MIN_LABEL_PX = 12, SPEED = 24, START = OPEN;
type P = readonly [number, number];
/** The clamp seen from the side, in mm with D at the origin and y up (SVG y is flipped here). One frame, so the stage does not jump when the handle moves. */
const VIEW = { x: -140, y: -78, w: 360, h: 226 };
const GRIP = 112; // length of the handle from A to the end of the grip, mm

export function Stage({ H, line = false }: { H: number; line?: boolean }) {
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(1);
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0 && r.height > 0) setScale(Math.min(r.width / VIEW.w, r.height / VIEW.h)); });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const p = pinsMm(H), A: P = [DIMS.A[0] * MM, DIMS.A[1] * MM], fs = Math.max(MIN_LABEL_PX / scale, 4), Y = (n: number) => -n;
  const th = p.theta, ct = Math.cos(th), st = Math.sin(th);
  const arm = (lx: number, ly: number): P => [lx * ct - ly * st, lx * st + ly * ct]; // a point in the arm's own frame
  const u: P = [(p.B[0] - A[0]) / DIMS.a / MM, (p.B[1] - A[1]) / DIMS.a / MM]; // from A toward B
  const jaw = DIMS.jaw * MM, J = arm(jaw, 0), tip = arm(jaw, CLAMP.spindle), up = arm(jaw, -20), padL = arm(jaw - CLAMP.padR, CLAMP.spindle), padR = arm(jaw + CLAMP.padR, CLAMP.spindle);
  const grip: P = [A[0] - u[0] * GRIP, A[1] - u[1] * GRIP], gripStart: P = [A[0] - u[0] * 62, A[1] - u[1] * 62];
  const seg = (a: P, b: P, stroke: string, w: number, dash?: string) => <line x1={a[0]} y1={Y(a[1])} x2={b[0]} y2={Y(b[1])} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
  const pin = (q: P, r = 4.2) => <circle cx={q[0]} cy={Y(q[1])} r={r} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />;
  const lbl = (q: P, t: string) => <text x={q[0] + 6} y={Y(q[1]) - 7} fontSize={fs} fontWeight={700} fill="var(--text)">{t}</text>;
  const plateY = -60; // the bedplate top, 60 mm below D
  const ext = (a: P, b: P, m: number): P => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + ((b[0] - a[0]) / d) * m, b[1] + ((b[1] - a[1]) / d) * m]; };
  const label = `Toggle clamp seen from the side: a handle pivoted at A turns a link that moves the clamp arm, pivoted at D, down onto the workpiece. Handle at ${Math.round(H)} degrees from its stop, jaw ${riseMm(H).toFixed(1)} millimetres along its arc from its lowest point.`;
  return <svg ref={svg} className="tg-stage" viewBox={`${VIEW.x} ${-(VIEW.y + VIEW.h)} ${VIEW.w} ${VIEW.h}`} role="img" aria-label={label}>
    <rect x={VIEW.x} y={-(VIEW.y + VIEW.h)} width={VIEW.w} height={VIEW.h} fill="var(--stage)" />
    <rect x={-150} y={Y(plateY)} width={380} height={14} fill="var(--ground)" />
    <rect x={-150} y={Y(-25)} width={95} height={35} fill="var(--grid)" stroke="var(--text)" strokeWidth={0.8} />
    <rect x={-20} y={Y(18)} width={40} height={-plateY - 18 + 0} fill="var(--ground)" opacity={0.55} /><rect x={A[0] - 14} y={Y(A[1] + 14)} width={28} height={A[1] + 14 - plateY} fill="var(--ground)" opacity={0.55} />
    {seg(p.C, p.B, 'var(--coupler)', 9)}
    {seg([0, 0], p.C, 'var(--output)', 18)}{seg([0, 0], J, 'var(--output)', 14)}{seg(ext([0, 0], J, 7), [0, 0], 'var(--output)', 14)}
    {seg(up, tip, 'var(--text)', 5)}{seg(padL, padR, 'var(--text)', 7)}
    {seg(A, p.B, 'var(--moving)', 14)}{seg(A, gripStart, 'var(--moving)', 14)}{seg(gripStart, grip, 'var(--text)', 15)}
    {line && <>{seg(A, ext(A, p.C, 28), 'var(--accent)', 2.2, '5 4')}<circle cx={p.B[0]} cy={Y(p.B[1])} r={6} fill="none" stroke="var(--accent)" strokeWidth={2.2} /></>}
    {pin([0, 0])}{pin(A)}{pin(p.B, 3.6)}{pin(p.C, 3.6)}
    {lbl([0, 0], 'D')}{lbl(A, 'A')}{lbl(p.B, 'B')}{lbl(p.C, 'C')}
    <text className="tg-note" x={VIEW.x + 6} y={-(VIEW.y) - 6} fontSize={fs * 0.9} fill="var(--text)">Workpiece</text>
  </svg>;
}

export function TryToggle() {
  // The handle is the Plant visit's handle (chapter SSOT N6, X3): one session, so moving it here moves it there. Play, the cue and the toggle-position line are presentation only and stay local.
  const store = clampSession, H = useSyncExternalStore(store.subscribe, () => store.get().handle);
  const setH = (h: number) => store.set(turnTo(store.get(), h));
  const [playing, setPlaying] = useState(false), [touched, setTouched] = useState(() => clampSession.get().handle !== START), [line, setLine] = useState(false);
  const hRef = useRef(H), dir = useRef(-1);
  hRef.current = H;
  const move = (h: number) => { setTouched(true); setPlaying(false); setH(h); };
  const reset = () => { setPlaying(false); store.set({ handle: START }); setTouched(false); setLine(false); dir.current = -1; };
  // Entry is paused (X8). Play lowers the handle to the stop and lifts it again.
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (now: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) {
        let h = hRef.current + dir.current * (SPEED * Math.min(now - last, 100)) / 1000;
        if (h <= 0) { h = 0; dir.current = 1; } else if (h >= OPEN) { h = OPEN; dir.current = -1; }
        setH(h); hRef.current = h;
      }
      last = now; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  useEffect(() => { const hide = () => { if (document.hidden) setPlaying(false); }; document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide); }, []);
  const observation = touched ? `The jaw has moved ${riseMm(H).toFixed(1)} mm along its arc from its lowest point and moves ${perDegree(H).toFixed(2)} mm for each degree of handle here.${H <= OVER + 10 ? ' The links are nearly in a line, so the jaw barely moves.' : ''}` : '';
  return <section className="try-toggle" data-testid="try-toggle" aria-label="Try the toggle clamp">
    <p className="try-instruction">Lower the handle and watch the jaw.</p>
    <Stage H={H} line={line} />
    <p className="tg-key" aria-label="Key">Blue = handle, teal = link, violet = clamp arm; dashed line = where the links lie when they are in line</p>
    <div className="try-handle"><label><span className="try-cue" aria-hidden={touched}>{touched ? '' : 'Drag me'}</span>
      <input type="range" min={0} max={OPEN} step={1} value={Math.round(H)} aria-label="Handle: angle from the stop" aria-valuetext={Math.round(H) + ' degrees'} onChange={e => move(+e.target.value)} /></label></div>
    <p className="try-observation" role="status" data-testid="observation">{observation}</p>
    <div className="try-controls">
      <Button tone="primary" onClick={() => { setTouched(true); setPlaying(p => !p); }}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button aria-pressed={line} onClick={() => setLine(v => !v)}><Ruler size={16} aria-hidden="true" />Show toggle position</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Link className="primary-link" to="/lab/M07/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <details className="try-more"><summary>More</summary><div className="try-more-body">
      <dl className="tg-numbers" data-testid="tg-numbers">
        <div><dt>Handle angle from the stop</dt><dd data-testid="tg-handle">{Math.round(H)}°</dd></div>
        <div><dt>Jaw distance along its arc from its lowest point</dt><dd data-testid="tg-rise">{riseMm(H).toFixed(1)} mm</dd></div>
        <div><dt>Jaw movement per degree of handle</dt><dd data-testid="tg-rate">{perDegree(H).toFixed(2)} mm</dd></div>
        <div><dt>Angle at the handle pin B</dt><dd data-testid="tg-angle">{angleAtB(H).toFixed(1)}°</dd></div>
      </dl>
      <p>The handle turns the link, and the link moves the arm. When the handle pivot A, the handle pin B and the link pin C lie in one straight line, the arm stops for an instant while the handle keeps turning: that is the toggle position. A few degrees further the handle meets its stop.</p>
      <p>For a closer look at the same clamp with a guess and a test, open the plant visit.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid parts and frictionless pins; positions only, no forces or speeds. The clamp is a teaching model with proposed sizes, not a real product. Only the toggle is built; the Watt straight line and the steering geometry wait for sources. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
