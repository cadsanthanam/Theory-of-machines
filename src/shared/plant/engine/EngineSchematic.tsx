// The flat drawing of the engine exhibit's chain: crank, rod and piston in a fixed cylinder, with the two dead centres and the stroke between them.
// It is the still-image view of both stations that show the exhibit, and the stage of the M04 Experiment.
// Presentation only (master SSOT P2, A3): every position and length is passed in, in millimetres, by the caller, which takes them from the M04 model.
// The length of the stroke answers a guess the lesson asks for first, so it is printed, and put in the accessible name, only once the crank has been turned through both ends.
import { useEffect, useRef, useState } from 'react';
import { endsPassed } from './engineView';
import './schematic.css';

type Pt = readonly [number, number];
export interface SchematicProps {
  /** Crank and rod lengths in millimetres, as shown beside the bars. */
  readonly crankMm: number; readonly rodMm: number;
  /** The crank pin A and the piston pin B, in millimetres from the crank pivot O, y up. */
  readonly a: Pt; readonly b: Pt;
  /** The piston pin's nearest and furthest position along the cylinder, and the travel between them, in millimetres. */
  readonly xMin: number; readonly xMax: number; readonly strokeMm: number;
}

const MIN_LABEL_PX = 12;
// One drawing frame for every crank choice, so the stroke changes size on screen but the stage does not jump.
const VIEW = { x: -66, y: -92, w: 288, h: 158 }, BLOCK = { w: 32, h: 24 };

/**
 * Has the learner turned this engine through both ends of the stroke? Read from the crank pin's successive positions, so the handle, the keys and Play all count the same.
 * Remembered for each crank and rod length while the drawing is on the page: a new crank asks a new question.
 */
function useBothEndsSeen(rMm: number, lMm: number, a: Pt): boolean {
  const engine = `${rMm}/${lMm}`, deg = Math.atan2(a[1], a[0]) * 180 / Math.PI;
  const last = useRef({ engine, deg }), [seen, setSeen] = useState<Readonly<Record<string, { readonly out: boolean; readonly in: boolean }>>>({});
  useEffect(() => {
    const from = last.current;
    last.current = { engine, deg };
    if (from.engine !== engine || from.deg === deg) return;
    const now = endsPassed(from.deg, deg);
    if (!now.out && !now.in) return;
    setSeen(old => {
      const was = old[engine] ?? { out: false, in: false }, out = was.out || now.out, inn = was.in || now.in;
      return out === was.out && inn === was.in ? old : { ...old, [engine]: { out, in: inn } };
    });
  }, [engine, deg]);
  const rec = seen[engine];
  return !!rec && rec.out && rec.in;
}

export function EngineSchematic({ crankMm: rMm, rodMm: lMm, a: A, b: B, xMin, xMax, strokeMm }: SchematicProps) {
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(1);
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0 && r.height > 0) setScale(Math.min(r.width / VIEW.w, r.height / VIEW.h)); });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const bothEnds = useBothEndsSeen(rMm, lMm, A);
  const fs = Math.max(MIN_LABEL_PX / scale, 4), thick = 5, O: Pt = [0, 0];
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
  return <><svg ref={svg} className="sc-stage" viewBox={`${VIEW.x} ${-(VIEW.y + VIEW.h)} ${VIEW.w} ${VIEW.h}`} role="img"
    aria-label={`Slider-crank: crank ${rMm} mm turns about a fixed pivot, rod ${lMm} mm, piston in a fixed cylinder.${bothEnds ? ` Stroke ${strokeMm} mm.` : ''}`}>
    <rect x={VIEW.x} y={-(VIEW.y + VIEW.h)} width={VIEW.w} height={VIEW.h} fill="var(--stage)" />
    <circle cx={0} cy={0} r={rMm} fill="none" stroke="var(--grid)" strokeWidth={1} strokeDasharray="4 4" />
    {/* the cylinder, drawn as a rail on the line of travel, so the rod never has to cross a wall */}
    <rect x={xMin - BLOCK.w} y={-4} width={xMax - xMin + 2 * BLOCK.w} height={8} rx={4} fill="var(--ground)" />
    {/* dead centres and the stroke between them */}
    <line x1={xMin} y1={Y(-BLOCK.h / 2 - 4)} x2={xMin} y2={Y(yb - 6)} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
    <line x1={xMax} y1={Y(-BLOCK.h / 2 - 4)} x2={xMax} y2={Y(yb - 6)} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
    <line x1={xMin} y1={Y(yb)} x2={xMax} y2={Y(yb)} stroke="var(--success)" strokeWidth={3} />
    <text x={(xMin + xMax) / 2} y={Y(yb) + fs * 1.4} textAnchor="middle" fontSize={fs} fill="var(--text)">{bothEnds ? `Stroke ${strokeMm} mm` : 'Stroke'}</text>
    <rect x={B[0] - BLOCK.w / 2} y={-BLOCK.h / 2} width={BLOCK.w} height={BLOCK.h} rx={3} fill="var(--output)" />
    {bar(O, A, 'var(--moving)')}{bar(A, B, 'var(--coupler)')}
    {tag(O, A, `${rMm}`)}{tag(A, B, `${lMm}`)}
    <path d={`M${support[0] - 8} ${Y(support[1]) + 16}L${support[0]} ${Y(support[1])}L${support[0] + 8} ${Y(support[1]) + 16}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.5} />
    {[O, A, B].map((p, i) => <circle key={i} cx={p[0]} cy={Y(p[1])} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />)}
  </svg>
    {/* A change inside a picture is not announced, so the same words are spoken when they appear. */}
    <span className="sr-only" role="status" data-testid="schematic-stroke">{bothEnds ? `Both ends seen. Stroke ${strokeMm} mm.` : ''}</span></>;
}
