// M07 figures of the written sections: the clamp as a line drawing, Watt's linkage and the steering layout.
// Presentation only. Every point comes from the model (content.ts clampAt, which calls model.ts) or from special.ts; this file solves nothing.
// The drawings carry letters, never numbers, so a figure of a problem cannot give an answer away.
import { clampAt, clamps } from './content';
import type { FigureSpec } from './lesson';
import { steerFor, wattAt, wattPivots } from './special';
import type { WattDims } from './special';

type P = readonly [number, number];
const DEG = Math.PI / 180, MM = 1000;
const add = (p: P, q: P, k = 1): P => [p[0] + k * q[0], p[1] + k * q[1]];
const unit = (p: P, q: P): P => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
/** A frame that holds every point with a margin, as an SVG viewBox with y flipped (the model's y is up). It is never flatter than `shape` (height over width), so a drawing of links in one line still has room for its letters. */
function frame(points: readonly P[], pad: number, shape = 0) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const x = Math.min(...xs) - pad, w = Math.max(...xs) - Math.min(...xs) + 2 * pad, tight = Math.max(...ys) - Math.min(...ys) + 2 * pad, h = Math.max(tight, shape * w), y = Math.max(...ys) + pad + (h - tight) / 2;
  return { box: `${x} ${-y} ${w} ${h}`, x, top: y, w, h, font: Math.max(w, h * 1.3) * 0.045 };
}
const Y = (n: number) => -n;
const line = (p: P, q: P, stroke: string, width: number, dash?: string) => <line x1={p[0]} y1={Y(p[1])} x2={q[0]} y2={Y(q[1])} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} />;
/** An arc of a circle about `centre` from angle `from` to angle `to` (radians, anticlockwise positive), as a path. */
function arc(centre: P, radius: number, from: number, to: number, stroke: string, width: number, dash?: string) {
  const p: P = [centre[0] + radius * Math.cos(from), centre[1] + radius * Math.sin(from)], q: P = [centre[0] + radius * Math.cos(to), centre[1] + radius * Math.sin(to)];
  const sweep = to > from ? 0 : 1, large = Math.abs(to - from) > Math.PI ? 1 : 0;
  return <path d={`M ${p[0]} ${Y(p[1])} A ${radius} ${radius} 0 ${large} ${sweep} ${q[0]} ${Y(q[1])}`} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash} />;
}
/** The angle at `corner` between the rays to p and to q, drawn as a small arc with a letter outside it. */
function angleMark(corner: P, p: P, q: P, radius: number, letter: string, font: number) {
  const a = Math.atan2(p[1] - corner[1], p[0] - corner[0]);
  let turn = Math.atan2(q[1] - corner[1], q[0] - corner[0]) - a;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  const midAngle = a + turn / 2, at: P = [corner[0] + (radius + font * 0.8) * Math.cos(midAngle), corner[1] + (radius + font * 0.8) * Math.sin(midAngle)];
  return <g>{arc(corner, radius, a, a + turn, 'var(--accent)', font * 0.12)}<text x={at[0]} y={Y(at[1]) + font * 0.35} fontSize={font} fontWeight={700} textAnchor="middle" fill="var(--accent)">{letter}</text></g>;
}
const where = (h: number) => (h === 0 ? 'with its links in line' : h > 0 ? `with its handle ${h} degrees back from the in-line position` : `with its handle ${-h} degrees past the in-line position`);
const MARK_WORDS: Record<FigureSpec['marks'][number], string> = {
  beta: 'the angle beta at pin B is marked', zeta: 'the angle zeta at pin C is marked', line: 'a dashed line runs through A, B and C', arc: 'a dashed arc shows the path of the jaw about D',
  AC: 'a dashed line joins A to C', DB: 'a dashed line joins D to B',
};

/** The clamp as a line drawing at one handle angle: fixed pivots A and D, handle crank AB, link BC, clamp arm from D through C to the jaw J. */
export function ClampFigure({ spec }: { spec: FigureSpec }) {
  const c = clamps[spec.clamp], pose = clampAt(spec.clamp, spec.h), mm = (p: P): P => [p[0] * MM, p[1] * MM];
  const A = mm(pose.points.A), B = mm(pose.points.B), C = mm(pose.points.C), J = mm(pose.points.J), D: P = [0, 0];
  const has = (m: FigureSpec['marks'][number]) => spec.marks.includes(m);
  const grip = add(A, unit(B, A), c.a * 1.6), inLineC: P = [-c.c[0], -c.c[1]], lineEnd = add(inLineC, unit(A, inLineC), 30), lineStart = add(A, unit(inLineC, A), 14);
  const jawAngle = Math.atan2(J[1], J[0]), arcEnd = Math.max(jawAngle - 25 * DEG, 70 * DEG);
  const arcPoints: P[] = has('arc') ? [[-c.jaw, 0], [c.jaw * Math.cos(arcEnd), c.jaw * Math.sin(arcEnd)]] : [];
  // Room is kept under the two fixed pivots for their ground marks and, below those, their letters.
  const fr = frame([A, B, C, D, J, grip, [D[0], D[1] - 12], [A[0], A[1] - 12], ...arcPoints, ...(has('line') ? [lineEnd, lineStart] : [])], 18, 0.5), fs = fr.font;
  const centre: P = [(A[0] + B[0] + C[0] + D[0] + J[0]) / 5, (A[1] + B[1] + C[1] + D[1] + J[1]) / 5];
  // The letter C stands square to the link, on the side away from D (so `side` points towards D).
  const along = unit(B, C), square: P = [-along[1], along[0]], side: P = square[0] * C[0] + square[1] * C[1] > 0 ? [-square[0], -square[1]] : square;
  const letter = (p: P, t: string, away: P = centre, far = 1.15) => { const at = add(p, unit(away, p), fs * far); return <text x={at[0]} y={Y(at[1]) + fs * 0.35} fontSize={fs} fontWeight={700} textAnchor="middle" fill="var(--text)">{t}</text>; };
  const pin = (p: P, fixed = false) => <circle cx={p[0]} cy={Y(p[1])} r={fs * 0.3} fill={fixed ? 'var(--text)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={fs * 0.1} />;
  const foot = (p: P) => <path d={`M ${p[0]} ${Y(p[1])} l ${-fs * 0.7} ${fs * 1.1} h ${fs * 1.4} Z`} fill="var(--ground)" stroke="var(--text)" strokeWidth={fs * 0.06} />;
  const label = `Line drawing of a toggle clamp ${where(spec.h)}. A and D are fixed pivots. The handle crank runs from A to pin B, the link from B to pin C, and the clamp arm from D through C to the jaw J.${spec.marks.length ? ' Also shown: ' + spec.marks.map((m) => MARK_WORDS[m]).join('; ') + '.' : ''}`;
  return <svg className="tgl-figure" viewBox={fr.box} role="img" aria-label={label} data-testid="tgl-clamp-figure">
    <rect x={fr.x} y={-fr.top} width={fr.w} height={fr.h} fill="var(--stage)" />
    {has('arc') && arc(D, c.jaw, Math.PI, arcEnd, 'var(--success)', fs * 0.1, `${fs * 0.4} ${fs * 0.3}`)}
    {has('line') && line(lineStart, lineEnd, 'var(--accent)', fs * 0.1, `${fs * 0.4} ${fs * 0.3}`)}
    {foot(D)}{foot(A)}
    {line(A, grip, 'var(--moving)', fs * 0.28)}{line(A, B, 'var(--moving)', fs * 0.42)}
    {line(D, J, 'var(--output)', fs * 0.42)}{line(D, C, 'var(--output)', fs * 0.42)}{line(C, J, 'var(--output)', fs * 0.2)}
    {line(B, C, 'var(--coupler)', fs * 0.42)}
    {has('AC') && line(A, C, 'var(--accent)', fs * 0.1, `${fs * 0.4} ${fs * 0.3}`)}
    {has('DB') && line(D, B, 'var(--accent)', fs * 0.1, `${fs * 0.4} ${fs * 0.3}`)}
    {has('beta') && angleMark(B, A, C, fs * 1.5, 'β', fs)}
    {has('zeta') && angleMark(C, B, D, fs * 1.5, 'ζ', fs)}
    {pin(D, true)}{pin(A, true)}{pin(B)}{pin(C)}<circle cx={J[0]} cy={Y(J[1])} r={fs * 0.24} fill="var(--text)" />
    {letter(D, 'D', add(D, [0, 1]), 2.1)}{letter(A, 'A', add(A, [0, 1]), 2.1)}{letter(B, 'B', spec.h === 0 ? add(B, [0, 1]) : add(add(B, unit(B, A)), unit(B, C)))}{letter(C, 'C', add(C, side))}{letter(J, 'J', D)}
  </svg>;
}

/** Watt's linkage in its middle position, with the path of the middle point P of the short link over the range it can reach. */
export function WattFigure({ dims }: { dims: WattDims }) {
  const { O, Q } = wattPivots(dims), now = wattAt(dims, 0)!, path: P[] = [];
  for (let q = -40; q <= 40; q += 0.5) { const w = wattAt(dims, q); if (w) path.push(w.P); }
  const ys = path.map((p) => p[1]), fr = frame([O, Q, now.A, now.B, ...path], dims.bar * 0.14), fs = fr.font;
  const pin = (p: P, fixed = false) => <circle cx={p[0]} cy={Y(p[1])} r={fs * 0.3} fill={fixed ? 'var(--text)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={fs * 0.1} />;
  const text = (p: P, t: string, dx: number, dy: number) => <text x={p[0] + dx * fs} y={Y(p[1]) + dy * fs} fontSize={fs} fontWeight={700} textAnchor="middle" fill="var(--text)">{t}</text>;
  return <svg className="tgl-figure" viewBox={fr.box} role="img" data-testid="tgl-watt-figure"
    aria-label="Watt's linkage: two equal level bars turn about fixed pivots O and Q on opposite sides, and a short upright link joins their free ends A and B. The middle point P of the short link traces a curve like a figure of eight whose middle part runs close to a straight upright line.">
    <rect x={fr.x} y={-fr.top} width={fr.w} height={fr.h} fill="var(--stage)" />
    {line([dims.bar, Math.min(...ys)], [dims.bar, Math.max(...ys)], 'var(--text)', fs * 0.06)}
    <polyline points={path.map((p) => `${p[0]},${Y(p[1])}`).join(' ')} fill="none" stroke="var(--success)" strokeWidth={fs * 0.12} strokeDasharray={`${fs * 0.4} ${fs * 0.3}`} />
    {line(O, now.A, 'var(--moving)', fs * 0.42)}{line(Q, now.B, 'var(--output)', fs * 0.42)}{line(now.A, now.B, 'var(--coupler)', fs * 0.42)}
    {pin(O, true)}{pin(Q, true)}{pin(now.A)}{pin(now.B)}<circle cx={now.P[0]} cy={Y(now.P[1])} r={fs * 0.3} fill="var(--accent)" />
    {text(O, 'O', 0, -0.8)}{text(Q, 'Q', 0, 1.5)}{text(now.A, 'A', 0.9, -0.5)}{text(now.B, 'B', -0.9, 1.1)}{text(now.P, 'P', -1, 0.35)}
  </svg>;
}

/** A car from above in an ideal left turn: the lines of both front axles and of the rear axle meet at the turn centre. */
export function SteerFigure({ pivots, wheelbase, inner }: { pivots: number; wheelbase: number; inner: number }) {
  const s = steerFor(pivots, wheelbase, inner)!, half = pivots / 2, centre: P = [-half - s.centre, 0];
  const fl: P = [-half, wheelbase], frn: P = [half, wheelbase], rl: P = [-half, 0], rr: P = [half, 0];
  const fr = frame([centre, fl, frn, rl, rr, [centre[0] - wheelbase * 0.25, 0], [half + wheelbase * 0.3, wheelbase + wheelbase * 0.3], [0, -wheelbase * 0.3]], wheelbase * 0.12), fs = fr.font, len = wheelbase * 0.2, wide = wheelbase * 0.07;
  const wheel = (p: P, deg: number) => <rect x={p[0] - wide / 2} y={Y(p[1]) - len / 2} width={wide} height={len} rx={wide * 0.25} fill="var(--text)" transform={`rotate(${-deg} ${p[0]} ${Y(p[1])})`} />;
  const dash = `${fs * 0.4} ${fs * 0.3}`;
  const text = (p: P, t: string, dx: number, dy: number) => <text x={p[0] + dx * fs} y={Y(p[1]) + dy * fs} fontSize={fs * 0.8} textAnchor="middle" fill="var(--text)">{t}</text>;
  return <svg className="tgl-figure" viewBox={fr.box} role="img" data-testid="tgl-steer-figure"
    aria-label="A car seen from above, turning left. The inner front wheel is steered through a larger angle than the outer front wheel. Dashed lines along the two front axles and along the rear axle all meet at one point to the left of the car, the turn centre.">
    <rect x={fr.x} y={-fr.top} width={fr.w} height={fr.h} fill="var(--stage)" />
    <rect x={-half} y={Y(wheelbase)} width={pivots} height={wheelbase} fill="none" stroke="var(--ground)" strokeWidth={fs * 0.12} />
    {line(fl, centre, 'var(--accent)', fs * 0.08, dash)}{line(frn, centre, 'var(--accent)', fs * 0.08, dash)}{line(rr, centre, 'var(--accent)', fs * 0.08, dash)}
    {wheel(rl, 0)}{wheel(rr, 0)}{wheel(fl, inner)}{wheel(frn, s.outer)}
    <circle cx={centre[0]} cy={Y(centre[1])} r={fs * 0.25} fill="var(--accent)" />
    {text(centre, 'Turn centre', 1.6, 1.6)}{text(fl, 'Inner wheel', -2.6, -1.7)}{text(frn, 'Outer wheel', 0.6, -1.7)}{text([0, 0], 'Rear axle', 0, 1.7)}
  </svg>;
}
