// M03 lesson figures: one four-bar drawn to scale for the Overview, the Concepts and the problems.
// Every point drawn is a pose of the M03 model (queryAt); this file only draws, it solves nothing (master S3, chapter SSOT X3).
// Link colours and names are those of the Experiment (X2). Colour is never the only cue: every link carries its length and the key names the roles.
// Fixed-pivot supports are drawn only where a link is fixed ('roles'); a loop with no link fixed ('plain') has none.
import { useEffect, useRef, useState } from 'react';
import { queryAt, roles } from './model';
import type { Pt } from './model';
import { bar } from './content';
import type { FigureSpec } from './content';

const DEG = Math.PI / 180, MIN_LABEL_PX = 12, PREFERRED_LABEL_PX = 13;
type Pose = { readonly A: Pt; readonly B: Pt };

function poses(spec: FigureSpec): { main: Pose; faint: Pose[] } {
  const x = bar(spec.mm, spec.ground, spec.input);
  const at = (deg: number, branch: 1 | -1): Pose => {
    const q = queryAt({ ...x, branch }, deg * DEG);
    if (!q.A || !q.B) throw new Error(`M03 figure: no pose at ${deg} degrees`);
    return { A: q.A, B: q.B };
  };
  const [first, ...rest] = spec.degs;
  if (first === undefined) throw new Error('M03 figure: no angle to draw');
  return { main: at(first, 1), faint: [...rest.map(d => at(d, 1)), ...(spec.mirror ? [at(first, -1)] : [])] };
}

export function LinkageFigure({ spec }: { spec: FigureSpec }) {
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(0);
  const r = roles(bar(spec.mm, spec.ground, spec.input)), { main, faint } = poses(spec);
  const O: Pt = [0, 0], D: Pt = [r.g, 0], all = [O, D, main.A, main.B, ...faint.flatMap(p => [p.A, p.B])];
  const size = Math.max(r.g, r.a, r.b, r.c), m = size * 0.24;
  const x0 = Math.min(...all.map(p => p[0])) - m, x1 = Math.max(...all.map(p => p[0])) + m, y0 = Math.min(...all.map(p => p[1])) - m, y1 = Math.max(...all.map(p => p[1])) + m;
  const w = x1 - x0, h = y1 - y0;
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const box = entry?.contentRect; if (box && box.width > 0) setScale(box.width / w); });
    observer.observe(node);
    return () => observer.disconnect();
  }, [w]);
  // Labels are sized in drawing units so that they come out at 13 CSS px (never under 12) at the width the figure is shown at.
  const fs = scale > 0 ? Math.max(PREFERRED_LABEL_PX, MIN_LABEL_PX) / scale : size / 14, thick = size / 34, Y = (v: number) => -v;
  // A 'plain' figure shows a loop with no link fixed: no role colours and no fixed-pivot supports, so the drawing cannot answer for the learner
  // (or mislead, where the question fixes a different link from the one drawn along the bottom).
  const fixed = spec.look === 'roles';
  const colour = fixed ? { ground: 'var(--ground)', input: 'var(--moving)', coupler: 'var(--coupler)', output: 'var(--output)' } : { ground: 'var(--text)', input: 'var(--text)', coupler: 'var(--text)', output: 'var(--text)' };
  const line = (p: Pt, q: Pt, stroke: string, key: string, dim = false) => <line key={key} x1={p[0]} y1={Y(p[1])} x2={q[0]} y2={Y(q[1])} stroke={stroke} strokeWidth={dim ? thick * 0.7 : thick} strokeLinecap="round" opacity={dim ? 0.4 : 1} />;
  const centre: Pt = [(O[0] + D[0] + main.A[0] + main.B[0]) / 4, (O[1] + D[1] + main.A[1] + main.B[1]) / 4];
  // A pin letter goes where it is furthest, by angle, from everything drawn at that pin: the links that meet there and, at a fixed pin, its support.
  const letterAt = (p: Pt, others: readonly Pt[], fixed: boolean): Pt => {
    const taken = [...others.map(q => Math.atan2(q[1] - p[1], q[0] - p[0])), ...(fixed ? [-Math.PI / 2] : [])], out = Math.atan2(p[1] - centre[1], p[0] - centre[0]);
    const gap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    let best = out, score = -1;
    for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, v = Math.min(...taken.map(t => gap(a, t))) - gap(a, out) * 0.05; if (v > score) { score = v; best = a; } }
    const by = thick * 1.1 + fs * 0.75;
    return [p[0] + Math.cos(best) * by, p[1] + Math.sin(best) * by];
  };
  const text = (p: Pt, label: string, key: string, bold = false) => <text key={key} x={p[0]} y={Y(p[1])} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fontWeight={bold ? 700 : 400} fill="var(--text)">{label}</text>;
  const beside = (p: Pt, q: Pt, label: string, key: string) => {
    const mid: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if ((mid[0] - centre[0]) * nx + (mid[1] - centre[1]) * ny < 0) { nx = -nx; ny = -ny; }
    // Clear of the link whatever its slope: half the link, a gap, then the half-extent of the label measured along the normal.
    const off = thick / 2 + fs * 0.3 + Math.abs(nx) * label.length * fs * 0.29 + Math.abs(ny) * fs * 0.55;
    return text([mid[0] + nx * off, mid[1] + ny * off], label, key);
  };
  const support = (p: Pt, key: string) => <path key={key} className="fb-support" d={`M${p[0] - thick * 1.6} ${Y(p[1]) + thick * 2.6}L${p[0]} ${Y(p[1])}L${p[0] + thick * 1.6} ${Y(p[1]) + thick * 2.6}Z`} fill="var(--surface)" stroke={colour.ground} strokeWidth={thick / 3} />;
  // The arc at B between BA and BD: the shorter way round, so it is the angle between the two links.
  const arc = () => {
    const { A, B } = main, a0 = Math.atan2(A[1] - B[1], A[0] - B[0]), a1 = Math.atan2(D[1] - B[1], D[0] - B[0]), rad = Math.min(r.b, r.c) * 0.22;
    const sweep = ((a1 - a0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), ccw = sweep <= Math.PI;
    const p0: Pt = [B[0] + rad * Math.cos(a0), B[1] + rad * Math.sin(a0)], p1: Pt = [B[0] + rad * Math.cos(a1), B[1] + rad * Math.sin(a1)];
    return <path d={`M${p0[0]} ${Y(p0[1])}A${rad} ${rad} 0 0 ${ccw ? 0 : 1} ${p1[0]} ${Y(p1[1])}`} fill="none" stroke="var(--text)" strokeWidth={thick / 3} />;
  };
  return <figure className="fb-figure">
    <svg ref={svg} viewBox={`${x0} ${-(y0 + h)} ${w} ${h}`} role="img" aria-label={spec.alt} data-testid="fb-figure">
      <rect x={x0} y={-(y0 + h)} width={w} height={h} fill="var(--stage)" />
      {faint.map((p, i) => <g key={i}>{line(O, p.A, colour.input, 'i', true)}{line(p.A, p.B, colour.coupler, 'c', true)}{line(D, p.B, colour.output, 'o', true)}</g>)}
      {line(O, D, colour.ground, 'ground')}{fixed && support(O, 'sO')}{fixed && support(D, 'sD')}
      {spec.diagonal && <line x1={main.A[0]} y1={Y(main.A[1])} x2={D[0]} y2={Y(D[1])} stroke="var(--text)" strokeWidth={thick / 3} strokeDasharray={`${thick} ${thick}`} />}
      {line(O, main.A, colour.input, 'input')}{line(main.A, main.B, colour.coupler, 'coupler')}{line(D, main.B, colour.output, 'output')}
      {spec.angle && arc()}
      {beside(O, D, `${r.g} mm`, 'lg')}{beside(O, main.A, `${r.a} mm`, 'la')}{beside(main.A, main.B, `${r.b} mm`, 'lb')}{beside(D, main.B, `${r.c} mm`, 'lc')}
      {[O, D, main.A, main.B].map((p, i) => <circle key={i} cx={p[0]} cy={Y(p[1])} r={thick * 0.9} fill="var(--surface)" stroke="var(--text)" strokeWidth={thick / 3} />)}
      {spec.letters && text(letterAt(O, [D, main.A], fixed), 'O', 'O', true)}{spec.letters && text(letterAt(D, [O, main.B], fixed), 'D', 'D', true)}
      {spec.letters && text(letterAt(main.A, spec.diagonal ? [O, main.B, D] : [O, main.B], false), 'A', 'A', true)}{spec.letters && text(letterAt(main.B, [main.A, D], false), 'B', 'B', true)}
    </svg>
    {spec.look === 'roles' && <ul className="fb-key" aria-label="Key"><li><i className="key-ground" aria-hidden="true" />Fixed link</li><li><i className="key-in" aria-hidden="true" />Input</li><li><i className="key-co" aria-hidden="true" />Coupler</li><li><i className="key-out" aria-hidden="true" />Output</li></ul>}
    <figcaption>{spec.caption}</figcaption>
  </figure>;
}
