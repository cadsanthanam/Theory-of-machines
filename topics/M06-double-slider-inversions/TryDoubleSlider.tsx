// M06 Experiment, "Trace the path" (chapter SSOT M06, X1, X8): elliptical trammel, Scotch yoke and Oldham coupling.
// One screen: one instruction, the stage, one handle, one observation after an action, a few controls.
// Every position comes from model.ts; this file draws and times, it solves nothing. No inversion mapping between the
// three machines is claimed (chapter SSOT OI-03); the optional 3D exploded Oldham view is not built.
// Stage is also the figure of the written sections (Reading.tsx): show 'machine' leaves the answers off, show 'path' draws only a
// wanted path, and names letters the points. The Experiment uses the defaults, which draw everything and no letters.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { locusOf, oldhamAt, oldhamOrbit, trammelAt, yokeAt, yokeStroke } from './model';
import type { Pt } from './model';

const DEG = Math.PI / 180, MIN_LABEL_PX = 12, SPEED = 45, MM = 1000, START_DEG = 60, ROD = 12; // ROD: the yoke's drawn rod keeps one length and moves with it
export type Machine = 'trammel' | 'yoke' | 'oldham';
export const machines: { id: Machine; label: string }[] = [
  { id: 'trammel', label: 'Elliptical trammel' }, { id: 'yoke', label: 'Scotch yoke' }, { id: 'oldham', label: 'Oldham coupling' }
];
// Sizes in mm. Chapter SSOT M06: trammel point 30 and 60 mm from the ends (axes 120 by 60 mm) and the midpoint (circle);
// Scotch yoke r = 25 mm (stroke 50) with presets 15 and 35 (new); Oldham offsets are proposals (OI-06).
type Size = readonly [number, number]; // [a, b] for the trammel, [r, 0] for the yoke, [e, 0] for the Oldham coupling
export const settings: Record<Machine, { label: string; v: Size }[]> = {
  trammel: [{ label: 'Ellipse: 30 and 60 mm', v: [60, 30] }, { label: 'Circle: dot at the middle', v: [45, 45] }],
  yoke: [{ label: 'Crank 15 mm', v: [15, 0] }, { label: 'Crank 25 mm', v: [25, 0] }, { label: 'Crank 35 mm', v: [35, 0] }],
  oldham: [{ label: 'Offset 10 mm', v: [10, 0] }, { label: 'Offset 20 mm', v: [20, 0] }, { label: 'Offset 30 mm', v: [30, 0] }]
};
const defaultSetting: Record<Machine, number> = { trammel: 0, yoke: 1, oldham: 1 };
export const instruction: Record<Machine, string> = {
  trammel: 'Turn the handle and watch the dot on the bar. Each slider only moves in a straight line.',
  yoke: 'Turn the handle and watch the yoke slide to and fro as the pin goes round.',
  oldham: 'Turn the handle and watch the middle disc between the two shafts.'
};
export function observationFor(m: Machine, v: Size, touched: boolean): string {
  if (!touched) return '';
  if (m === 'trammel') return v[0] === v[1] ? `The dot traces a circle ${2 * v[0]} mm across, though each slider only moves in a straight line.` : `The dot traces an ellipse ${2 * v[0]} mm wide and ${2 * v[1]} mm tall, though each slider only moves in a straight line.`;
  if (m === 'yoke') return `The yoke slides ${2 * v[0]} mm to and fro while the crank turns once: twice the crank length.`;
  return `The disc centre goes round a circle ${v[0]} mm across, twice for each turn of the shafts, while both shafts turn at the same speed.`;
}

// The drawn yoke (mm): half its height, its slot, and the sliding piece that fills the slot from side to side. A crank of 38 mm still fits.
export const YOKE = { half: 49, slotHalf: 45, slotW: 12, pieceW: 11, pieceH: 13 } as const;
// One drawing frame per machine (mm, y up), so the stage does not jump when the setting changes.
const VIEWS: Record<Machine, { x: number; y: number; w: number; h: number }> = {
  trammel: { x: -108, y: -108, w: 216, h: 216 }, yoke: { x: -76, y: -68, w: 152, h: 136 }, oldham: { x: -78, y: -66, w: 186, h: 132 }
};

/**
 * show: 'all' (the Experiment) draws the machine with its path and sizes. 'machine' leaves out the traced path and the sizes that a
 * problem asks for. 'path' is for a problem that gives a wanted trammel path and asks for the trammel: it draws the guides and the
 * path only, and the text alternative names only the path. names: letter the points.
 */
export type Show = 'all' | 'machine' | 'path';
/** 'path' can be asked for the trammel only: the other two machines have no figure that gives a path and asks for the machine. */
export type StageProps = { v: Size; deg: number; names?: boolean } & ({ m: Machine; show?: 'all' | 'machine' } | { m: 'trammel'; show: 'path' });
export function Stage({ m, v, deg, show = 'all', names = false }: StageProps) {
  // The type forbids it; this stops a caller that gets round the type from being handed the full drawing, answers and all.
  if (show === 'path' && m !== 'trammel') throw new Error(`Stage: show "path" exists only for the trammel, not for the ${m}`);
  const bare = show === 'machine', pathOnly = show === 'path';
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(1), view = VIEWS[m];
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0 && r.height > 0) setScale(Math.min(r.width / view.w, r.height / view.h)); });
    observer.observe(node);
    return () => observer.disconnect();
  }, [view.w, view.h]);
  const q = deg * DEG, fs = Math.max(MIN_LABEL_PX / scale, 4), Y = (n: number) => -n;
  const line = (p: Pt, r: Pt, stroke: string, w: number, dash?: string) => <line x1={p[0]} y1={Y(p[1])} x2={r[0]} y2={Y(r[1])} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
  const pin = (p: Pt, rad = 4) => <circle cx={p[0]} cy={Y(p[1])} r={rad} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />;
  const frame = <rect x={view.x} y={-(view.y + view.h)} width={view.w} height={view.h} fill="var(--stage)" />;
  const name = (p: Pt, dx: number, dy: number, s: string) => names ? <text x={p[0] + dx} y={Y(p[1]) + dy} fontSize={fs} fontWeight={700} textAnchor="middle" fill="var(--text)">{s}</text> : null;
  const svgProps = { ref: svg, className: 'ds-stage', viewBox: `${view.x} ${-(view.y + view.h)} ${view.w} ${view.h}`, role: 'img' as const };
  if (m === 'trammel') {
    const [a, b] = v, p = trammelAt({ a: a / MM, b: b / MM }, q), A: Pt = [p.A![0] * MM, 0], B: Pt = [0, p.B![1] * MM], P: Pt = [p.P![0] * MM, p.P![1] * MM], sq = 8;
    const wanted = a === b ? `a circle ${2 * a} mm across` : `an ellipse ${2 * a} mm wide and ${2 * b} mm tall`;
    if (pathOnly) return <svg {...svgProps} aria-label={`The wanted path of the dot: ${wanted}, centred on the crossing of a horizontal guide and a vertical guide. The trammel is not drawn.`}>
      {frame}
      {line([-100, 0], [100, 0], 'var(--ground)', 3)}{line([0, -100], [0, 100], 'var(--ground)', 3)}
      <ellipse cx={0} cy={0} rx={a} ry={b} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
      <text x={-100} y={-fs * 0.5} fontSize={fs} fill="var(--text)">Guides</text>
      {/* two short lines in the lower left corner, clear of the upright guide */}
      <text x={-100} y={100 - fs * 1.3} fontSize={fs} fill="var(--text)">{a === b ? `Path: ${2 * a} mm across` : `Path: ${2 * a} mm wide,`}</text>
      {a !== b && <text x={-100} y={100} fontSize={fs} fill="var(--text)">{2 * b} mm tall</text>}
    </svg>;
    return <svg {...svgProps} aria-label={`Elliptical trammel: bar ${a + b} mm between a slider on a horizontal guide and a slider on a vertical guide; the dot is ${b} mm from one end and ${a} mm from the other.`}>
      {frame}
      {line([-100, 0], [100, 0], 'var(--ground)', 3)}{line([0, -100], [0, 100], 'var(--ground)', 3)}
      {!bare && <ellipse cx={0} cy={0} rx={a} ry={b} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />}
      <rect x={A[0] - sq} y={-sq} width={2 * sq} height={2 * sq} rx={2} fill="var(--output)" /><rect x={-sq} y={Y(B[1]) - sq} width={2 * sq} height={2 * sq} rx={2} fill="var(--output)" />
      {line(A, B, 'var(--coupler)', 5)}{pin(A, 3.5)}{pin(B, 3.5)}
      <circle cx={P[0]} cy={Y(P[1])} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
      <text x={-100} y={-fs * 0.5} fontSize={fs} fill="var(--text)">Guides</text>
      {name(A, 0, sq + fs * 1.1, 'A')}{name(B, -sq - fs * 0.7, fs * 0.35, 'B')}{name(P, fs * 0.9, -fs * 0.7, 'P')}
    </svg>;
  }
  if (m === 'yoke') {
    const [r] = v, p = yokeAt({ r: r / MM }, q), Q: Pt = [p.Q![0] * MM, p.Q![1] * MM], X = p.X! * MM, yb = -55;
    return <svg {...svgProps} aria-label={`Scotch yoke: crank ${r} mm turns about a fixed bearing; a small sliding piece on its pin fits a slot in a yoke that can only move sideways.${bare ? '' : ` Stroke ${2 * r} mm.`}`}>
      {frame}
      <rect x={-76} y={-3} width={152} height={6} rx={3} fill="var(--ground)" />
      <circle cx={0} cy={0} r={r} fill="none" stroke="var(--grid)" strokeWidth={1} strokeDasharray="4 4" />
      {/* the yoke: a block with a vertical slot, and its rod; it only moves along the guide */}
      <line data-testid="yoke-rod" x1={X + 14} y1={0} x2={X + 14 + ROD} y2={0} stroke="var(--output)" strokeWidth={5} strokeLinecap="round" />
      <rect data-testid="yoke-body" x={X - 14} y={-YOKE.half} width={28} height={2 * YOKE.half} rx={3} fill="var(--output)" />
      <rect data-testid="yoke-slot" x={X - YOKE.slotW / 2} y={-YOKE.slotHalf} width={YOKE.slotW} height={2 * YOKE.slotHalf} rx={1.5} fill="var(--stage)" />
      {/* the sliding piece, the fourth part: it turns on the crank pin and slides in the slot, so it stays upright and moves with the pin */}
      <rect data-testid="yoke-piece" x={Q[0] - YOKE.pieceW / 2} y={Y(Q[1]) - YOKE.pieceH / 2} width={YOKE.pieceW} height={YOKE.pieceH} rx={1} fill="var(--coupler)" stroke="var(--surface)" strokeWidth={0.75} />
      {line([0, 0], Q, 'var(--moving)', 5)}{pin([0, 0])}{pin(Q, 3)}
      {!bare && <><line x1={-r} y1={Y(-YOKE.half - 1)} x2={-r} y2={Y(yb - 6)} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" /><line x1={r} y1={Y(-YOKE.half - 1)} x2={r} y2={Y(yb - 6)} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
      <line x1={-r} y1={-yb} x2={r} y2={-yb} stroke="var(--success)" strokeWidth={3} />
      <text x={0} y={-yb + fs * 1.4} textAnchor="middle" fontSize={fs} fill="var(--text)">Stroke {2 * r} mm</text></>}
      {name([0, 0], -fs * 0.9, fs * 1.5, 'O')}{name([X + 14, Q[1]], fs * 0.8, fs * 0.35, 'Q')}
    </svg>;
  }
  const [e] = v, p = oldhamAt({ e: e / MM }, q), C: Pt = [p.C![0] * MM, p.C![1] * MM], A: Pt = [0, 0], B: Pt = [e, 0], R = 11, L = 38;
  const u: Pt = [Math.cos(q), Math.sin(q)], w: Pt = [-Math.sin(q), Math.cos(q)];
  return <svg {...svgProps} aria-label={`Oldham coupling seen along the shafts: two parallel shafts ${e} mm apart joined by a middle disc with two crossed slots.${bare ? '' : ` The disc centre circles ${e} mm across.`}`}>
    {frame}
    <circle cx={C[0]} cy={Y(C[1])} r={42} fill="var(--surface)" stroke="var(--output)" strokeWidth={3} />
    {line([A[0] - L * u[0], A[1] - L * u[1]], [A[0] + L * u[0], A[1] + L * u[1]], 'var(--moving)', 3)}
    {line([B[0] - L * w[0], B[1] - L * w[1]], [B[0] + L * w[0], B[1] + L * w[1]], 'var(--coupler)', 3)}
    <circle cx={A[0]} cy={Y(A[1])} r={R} fill="none" stroke="var(--moving)" strokeWidth={2.5} /><circle cx={B[0]} cy={Y(B[1])} r={R} fill="none" stroke="var(--coupler)" strokeWidth={2.5} />
    {pin(A, 3)}{pin(B, 3)}
    {!bare && <circle cx={e / 2} cy={0} r={e / 2} fill="none" stroke="var(--success)" strokeWidth={2.5} strokeDasharray="4 3" />}
    <circle cx={C[0]} cy={Y(C[1])} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
    {!bare && <text x={-74} y={Y(-56)} fontSize={fs} fill="var(--text)">Dashed circle {e} mm across</text>}
    {name(A, -R - fs * 0.6, fs * 0.35, 'A')}{name(B, R + fs * 0.6, fs * 0.35, 'B')}{name(C, fs * 1.2 * Math.cos(q + Math.PI / 4), fs * 0.35 - fs * 1.2 * Math.sin(q + Math.PI / 4), 'C') /* in the clear wedge between the two slot lines */}
  </svg>;
}

export function TryDoubleSlider() {
  const [machine, setMachine] = useState<Machine>('trammel'), [pick, setPick] = useState<Record<Machine, number>>({ ...defaultSetting });
  const [deg, setDeg] = useState(START_DEG), [playing, setPlaying] = useState(false), [touched, setTouched] = useState(false);
  const degRef = useRef(deg);
  degRef.current = deg;
  const v = settings[machine][pick[machine]]!.v, [v0, v1] = v;
  const move = (d: number) => { setTouched(true); setPlaying(false); setDeg(d); };
  const reset = () => { setPlaying(false); setDeg(START_DEG); setTouched(false); setPick({ ...defaultSetting }); setMachine('trammel'); };
  const choose = (next: Machine) => { setPlaying(false); setMachine(next); setDeg(START_DEG); setTouched(false); };
  // Entry is paused (X8). Every setting turns all the way round, so playback simply loops.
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
  const toggle = () => { setTouched(true); setPlaying((p) => !p); };
  const q = deg * DEG, fmt = (n: number) => (n * MM).toFixed(1);
  const numbers: [string, string, string][] = machine === 'trammel'
    ? (() => { const t = trammelAt({ a: v0 / MM, b: v1 / MM }, q), loc = locusOf({ a: v0 / MM, b: v1 / MM }); return [['Bar', `${v0 + v1} mm`, 'ds-bar'], ['Path of the dot', `${loc} ${2 * v0} by ${2 * v1} mm`, 'ds-locus'], ['Dot, from the guide crossing', `${fmt(t.P![0])} mm across, ${fmt(t.P![1])} mm up`, 'ds-pos']]; })()
    : machine === 'yoke'
      ? (() => { const y = yokeAt({ r: v0 / MM }, q); return [['Crank', `${v0} mm`, 'ds-crank'], ['Stroke', `${yokeStroke({ r: v0 / MM }) * MM} mm = 2 × ${v0} mm`, 'ds-stroke'], ['Yoke, from the middle (right is positive)', `${fmt(y.X!)} mm`, 'ds-pos']]; })()
      : (() => { const o = oldhamAt({ e: v0 / MM }, q), orb = oldhamOrbit({ e: v0 / MM }); return [['Shaft offset', `${v0} mm`, 'ds-offset'], ['Circle of the disc centre', `${orb.diameter * MM} mm across`, 'ds-circle'], ['Disc centre', `${fmt(o.C![0])} mm across, ${fmt(o.C![1])} mm up`, 'ds-pos']]; })();
  return <section className="try-double" data-testid="try-double" aria-label="Trace the path">
    <p className="try-instruction">{instruction[machine]}</p>
    <Stage m={machine} v={v} deg={deg} />
    <p className="ds-key" aria-label="Key">{machine === 'trammel' ? 'Dot = traced point; dashed line = its path' : machine === 'yoke' ? 'Small block on the pin = the sliding piece; dashed lines = the two ends of travel' : 'Dashed circle = path of the disc centre'}</p>
    <div className="try-handle"><label><span className="try-cue" aria-hidden={touched}>{touched ? '' : 'Drag me'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Handle: turning angle" aria-valuetext={Math.round(deg) + ' degrees'} onChange={(e) => move(+e.target.value)} onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); toggle(); } }} /></label></div>
    <p className="try-observation" role="status" data-testid="observation">{observationFor(machine, v, touched)}</p>
    <div className="try-controls">
      <label className="sr-only" htmlFor="try-double-machine">Machine</label>
      <select id="try-double-machine" value={machine} onChange={(e) => choose(e.target.value as Machine)}>{machines.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
      <label className="sr-only" htmlFor="try-double-setting">Size</label>
      <select id="try-double-setting" value={pick[machine]} onChange={(e) => { setTouched(true); setPick({ ...pick, [machine]: +e.target.value }); }}>{settings[machine].map((o, i) => <option key={o.label} value={i}>{o.label}</option>)}</select>
      <Button tone="primary" onClick={toggle}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Link className="primary-link" to="/lab/M06/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <details className="try-more"><summary>More</summary><div className="try-more-body">
      <dl className="ds-numbers" data-testid="ds-numbers">{numbers.map(([k, val, id]) => <div key={id}><dt>{k}</dt><dd data-testid={id}>{val}</dd></div>)}</dl>
      {machine === 'trammel' && <p>Each slider moves in a straight line, yet the dot on the bar moves on a curve. Put the dot at the middle of the bar and the curve becomes a circle.</p>}
      {machine === 'yoke' && <p>The sliding piece turns on the pin and slides in the slot. The pin goes round a circle, but the yoke only moves sideways: it follows the sideways part of the pin's motion, so its travel is twice the crank length.</p>}
      {machine === 'oldham' && <p>The middle disc can slide along both slots, so it carries the turning from one shaft to the other even when the shafts are not in line. With zero offset the circle shrinks to a point.</p>}
      <p>These three machines are drawn separately. Which one you get by fixing a different link of the same chain is not shown here yet.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid parts and frictionless sliding; positions only, no forces, wear or speeds. Sizes are teaching values, not equipment ratings. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
