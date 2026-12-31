// M08 figures of the written sections: squared paper seen from above, drawn to scale from the cases of content.ts and the model.
// This file draws; it solves nothing. A figure always shows the givens of its case (the marks in both positions). Anything more is
// a layer the caller names, so the figure of a problem cannot show an answer by accident: the pivot, the centre lines, the arms,
// a tried peg, where the blade lands, a third point, or the suggested pegs of a question.
// Colour is never the only signal: every point is lettered, position 1 is dashed and position 2 is a solid outline.
import { blade, cases, moveOf, pivoted, pt, tried } from './content';
import type { FigureSpec, Layer, Marks, Mm } from './content';

/** The paper, in millimetres with y up: 10 mm squares. Every case fits it (checked by the independent reference). */
export const PAPER = { x: [-65, 65], y: [-55, 65] } as const;
const VIEW = { x: -79, y: -64, w: 153, h: 136 };
// The colours of the Experiment's own drawing: amber for mark A, teal for mark B, green for the target, red for a miss.
const AMBER = '#F59E0B', TEAL = '#14B8A6', GREEN = '#16A34A', RED = '#DC2626';
const Y = (v: number) => -v;
const unit = (p: Mm, q: Mm): Mm => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
const clampX = (v: number) => Math.min(PAPER.x[1] - 5, Math.max(PAPER.x[0] + 5, v)), clampY = (v: number) => Math.min(PAPER.y[1] - 4, Math.max(PAPER.y[0] + 4, v));

function Letter({ at, away, text }: { at: Mm; away: Mm; text: string }) {
  // The letter stands 7.5 mm from its point, on the side away from `away` (the other end of the blade, or the pivot).
  const u = unit(away, at), x = clampX(at[0] + u[0] * 7.5), y = clampY(at[1] + u[1] * 7.5);
  return <text x={x} y={Y(y) + 1.8} textAnchor="middle" fontSize={5.2} fontWeight={600} className="pv-halo">{text}</text>;
}
function Dot({ at, color, name }: { at: Mm; color: string; name: string }) {
  return <circle data-point={name} cx={at[0]} cy={Y(at[1])} r={1.9} fill={color} stroke="var(--text)" strokeWidth={0.5} />;
}
/** The blade as a rounded bar from just before A to just after B. */
function Bar({ A, B, kind }: { A: Mm; B: Mm; kind: 'first' | 'target' | 'landed' }) {
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]), deg = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
  const look = kind === 'first' ? { fill: 'none', stroke: 'var(--text)', strokeDasharray: '2.4 1.6', strokeWidth: 0.7 } : kind === 'target' ? { fill: 'none', stroke: GREEN, strokeWidth: 1 } : { fill: 'var(--text)', fillOpacity: 0.28, stroke: 'var(--text)', strokeWidth: 0.7 };
  return <rect data-blade={kind} x={-3.5} y={-2.6} width={len + 7} height={5.2} rx={2.4} transform={`translate(${A[0]} ${Y(A[1])}) rotate(${-deg})`} {...look} />;
}
/** The centre line of a move: through its middle, at right angles to it, across the whole paper. */
function CentreLine({ from, to, color, name }: { from: Mm; to: Mm; color: string; name: string }) {
  const m: Mm = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], u = unit(from, to), k = 400;
  return <g data-line={name}>
    <line x1={from[0]} y1={Y(from[1])} x2={to[0]} y2={Y(to[1])} stroke={color} strokeWidth={0.5} strokeDasharray="1.2 1.2" />
    <line x1={m[0] + u[1] * k} y1={Y(m[1] - u[0] * k)} x2={m[0] - u[1] * k} y2={Y(m[1] + u[0] * k)} stroke={color} strokeWidth={0.9} />
  </g>;
}
function Peg({ at, name, away }: { at: Mm; name: string; away: Mm }) {
  return <g data-peg={name}><circle cx={at[0]} cy={Y(at[1])} r={2.8} fill="var(--surface)" stroke="var(--text)" strokeWidth={1} /><circle cx={at[0]} cy={Y(at[1])} r={0.9} fill="var(--text)" />{name && <Letter at={at} away={away} text={name} />}</g>;
}
const round = (p: Mm, d = 0) => pt(p, d);

/** What the figure shows, in words: the givens and the layers on show, never more. */
export function describe(spec: FigureSpec): string {
  const c = cases[spec.id], has = (l: Layer) => spec.layers.includes(l);
  if (c.kind === 'pair') return '';
  if (c.kind === 'move') {
    const m = moveOf(c);
    return `Squared paper. A mark must go from A1 ${round(c.A1)} to A2 ${round(c.A2)} millimetres.${has('lines') ? ' The centre line of the move passes through its middle and stands at right angles to it.' : ''}${has('peg') ? ` Three pegs stand on the centre line, at ${m.pegs.map((p) => round(p.at)).join(', ')}. An arc about each peg passes through A1 and A2.` : ''}`;
  }
  const parts = [`Squared paper. A blade with marks A and B. Position 1, dashed: A1 ${round(c.A1)} and B1 ${round(c.B1)} millimetres. Position 2, green outline: A2 ${round(c.A2)} and B2 ${round(c.B2)}.`];
  if (has('lines')) parts.push(blade(c).count === 'one' ? 'The centre lines of the two moves are drawn. They cross at one point.' : 'The centre lines of the two moves are drawn. They are parallel.');
  if (has('pivot')) parts.push(`The pivot C is at ${round(pivoted(c).pivot)}.`);
  if (has('arms')) parts.push('Arms join the pivot to each mark in both positions.');
  if (has('peg')) { const pegs = 'pegs' in c ? c.pegs : 'peg' in c ? [c.peg] : []; parts.push(pegs.length === 1 ? `A peg P is at ${round(pegs[0]!)}.` : `Two pegs are tried: ${pegs.map((p, i) => `P${i + 1} at ${round(p)}`).join(' and ')}.`); }
  if (has('landing') && 'peg' in c) { const t = tried(c, c.peg); parts.push(`After the full turn about P the blade lies parallel to its target. Mark A lands at ${round(t.landA, 1)} and mark B at ${round(t.landB, 1)}.`); }
  if (has('mark') && 'mark' in c) parts.push(`A sensor D on the blade is at ${round(c.mark)} in position 1.`);
  if (has('options') && 'options' in c) parts.push(`Four suggested pegs are ringed: ${Object.values(c.options).map((p) => round(p)).join(', ')}.`);
  return parts.join(' ');
}

function Paper() {
  const xs: number[] = [], ys: number[] = [];
  for (let x = PAPER.x[0] + 5; x <= PAPER.x[1] - 5; x += 10) xs.push(x);
  for (let y = PAPER.y[0] + 5; y <= PAPER.y[1] - 5; y += 10) ys.push(y);
  const weight = (v: number) => (v === 0 ? 0.9 : 0.25);
  return <g aria-hidden="true">
    <rect x={PAPER.x[0]} y={Y(PAPER.y[1])} width={PAPER.x[1] - PAPER.x[0]} height={PAPER.y[1] - PAPER.y[0]} fill="var(--surface)" stroke="var(--text)" strokeWidth={0.5} />
    {xs.map((x) => <line key={'x' + x} x1={x} y1={Y(PAPER.y[0])} x2={x} y2={Y(PAPER.y[1])} stroke="var(--grid, var(--border))" strokeWidth={weight(x)} />)}
    {ys.map((y) => <line key={'y' + y} x1={PAPER.x[0]} y1={Y(y)} x2={PAPER.x[1]} y2={Y(y)} stroke="var(--grid, var(--border))" strokeWidth={weight(y)} />)}
    {xs.filter((x) => x % 20 === 0).map((x) => <text key={'nx' + x} x={x} y={Y(PAPER.y[0]) + 6} textAnchor="middle" fontSize={4.4}>{String(x).replace('-', '−')}</text>)}
    {ys.filter((y) => y % 20 === 0).map((y) => <text key={'ny' + y} x={PAPER.x[0] - 1.5} y={Y(y) + 1.6} textAnchor="end" fontSize={4.4}>{String(y).replace('-', '−')}</text>)}
  </g>;
}

function Move({ spec }: { spec: FigureSpec }) {
  const c = cases[spec.id];
  if (c.kind !== 'move') return null;
  const m = moveOf(c), has = (l: Layer) => spec.layers.includes(l);
  return <>
    {has('lines') && <CentreLine from={c.A1} to={c.A2} color={AMBER} name="A" />}
    {has('peg') && m.pegs.map((p, i) => {
      // The shorter arc from A1 to A2 about this peg (for the peg at the middle, a half circle).
      const turn = (c.A1[0] - p.at[0]) * (c.A2[1] - p.at[1]) - (c.A1[1] - p.at[1]) * (c.A2[0] - p.at[0]);
      return <path key={i} data-arc={i} d={`M ${c.A1[0]} ${Y(c.A1[1])} A ${p.reach} ${p.reach} 0 0 ${turn > 0 ? 0 : 1} ${c.A2[0]} ${Y(c.A2[1])}`} fill="none" stroke="var(--text)" strokeWidth={0.6} strokeDasharray="0.8 1.4" />;
    })}
    {has('peg') && m.pegs.map((p, i) => <Peg key={i} at={p.at} name="" away={m.mid} />)}
    <Dot at={c.A1} color={AMBER} name="A1" /><Dot at={c.A2} color={AMBER} name="A2" />
    <Letter at={c.A1} away={c.A2} text="A1" /><Letter at={c.A2} away={c.A1} text="A2" />
  </>;
}

function Blade({ spec }: { spec: FigureSpec }) {
  const c = cases[spec.id];
  if (c.kind !== 'blade') return null;
  const b: Marks = c, has = (l: Layer) => spec.layers.includes(l);
  const C = has('pivot') || has('arms') ? pivoted(b).pivot : null;
  const pegs: readonly Mm[] = !has('peg') ? [] : 'pegs' in c ? c.pegs : 'peg' in c ? [c.peg] : [];
  const land = has('landing') && 'peg' in c ? tried(b, c.peg) : null;
  const centre: Mm = [(b.A1[0] + b.A2[0] + b.B1[0] + b.B2[0]) / 4, (b.A1[1] + b.A2[1] + b.B1[1] + b.B2[1]) / 4];
  return <>
    {has('lines') && <><CentreLine from={b.A1} to={b.A2} color={AMBER} name="A" /><CentreLine from={b.B1} to={b.B2} color={TEAL} name="B" /></>}
    {has('arms') && C && <g data-arms="">{([[b.A1, AMBER], [b.A2, AMBER], [b.B1, TEAL], [b.B2, TEAL]] as const).map(([p, color], i) => <line key={i} x1={C[0]} y1={Y(C[1])} x2={p[0]} y2={Y(p[1])} stroke={color} strokeWidth={0.8} />)}</g>}
    <Bar A={b.A1} B={b.B1} kind="first" /><Bar A={b.A2} B={b.B2} kind="target" />
    {land && <><Bar A={land.landA} B={land.landB} kind="landed" />
      <line data-miss="A" x1={land.landA[0]} y1={Y(land.landA[1])} x2={b.A2[0]} y2={Y(b.A2[1])} stroke={RED} strokeWidth={1.1} /><line data-miss="B" x1={land.landB[0]} y1={Y(land.landB[1])} x2={b.B2[0]} y2={Y(b.B2[1])} stroke={RED} strokeWidth={1.1} /></>}
    <Dot at={b.A1} color={AMBER} name="A1" /><Dot at={b.B1} color={TEAL} name="B1" /><Dot at={b.A2} color={AMBER} name="A2" /><Dot at={b.B2} color={TEAL} name="B2" />
    <Letter at={b.A1} away={b.B1} text="A1" /><Letter at={b.B1} away={b.A1} text="B1" /><Letter at={b.A2} away={b.B2} text="A2" /><Letter at={b.B2} away={b.A2} text="B2" />
    {has('options') && 'options' in c && Object.entries(c.options).map(([key, p]) => <circle key={key} data-option="" cx={p[0]} cy={Y(p[1])} r={2.6} fill="none" stroke="var(--text)" strokeWidth={0.9} />)}
    {has('mark') && 'mark' in c && <g data-mark=""><rect x={c.mark[0] - 1.8} y={Y(c.mark[1]) - 1.8} width={3.6} height={3.6} fill="var(--text)" transform={`rotate(45 ${c.mark[0]} ${Y(c.mark[1])})`} /><Letter at={c.mark} away={centre} text="D" /></g>}
    {pegs.map((p, i) => <Peg key={i} at={p} name={pegs.length === 1 ? 'P' : `P${i + 1}`} away={C ?? centre} />)}
    {has('pivot') && C && <g data-pivot=""><circle cx={C[0]} cy={Y(C[1])} r={2.3} fill="var(--text)" stroke="var(--surface)" strokeWidth={0.6} /><Letter at={C} away={pegs[0] ?? centre} text="C" /></g>}
  </>;
}

export function Figure({ spec, caption }: { spec: FigureSpec; caption: string }) {
  const clip = `pv-paper-${spec.id}-${spec.layers.join('-')}`;
  return <figure className="pv-figure" data-testid={`pv-figure-${spec.id}`}>
    <svg className="pv-paper" viewBox={`${VIEW.x} ${-(VIEW.y + VIEW.h)} ${VIEW.w} ${VIEW.h}`} role="img" aria-label={describe(spec)}>
      <defs><clipPath id={clip}><rect x={PAPER.x[0]} y={Y(PAPER.y[1])} width={PAPER.x[1] - PAPER.x[0]} height={PAPER.y[1] - PAPER.y[0]} /></clipPath></defs>
      <Paper />
      <g clipPath={`url(#${clip})`}><Move spec={spec} /><Blade spec={spec} /></g>
    </svg>
    <figcaption>{caption}</figcaption>
  </figure>;
}
