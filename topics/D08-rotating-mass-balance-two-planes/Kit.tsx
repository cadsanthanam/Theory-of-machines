// The drawing kit of D08 (topic SSOT 3.7): the learner fills the table of arms and m r, builds the couple polygon and then the force
// polygon head to tail, draws the closing sides and measures them. A drawing is stored in drawing units as lengths, directions and the two
// points of the closing side; view.ts turns them into segments and marks them (never screen pixels). The kit fills in no length and no
// direction. The table and the drawings are kept for the visit, like the answers.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { GearProblem } from '../../src/shared/gears/lesson';
import type { Field } from '../../src/shared/learning/grade';
import { Button } from '../../src/shared/ui/Button';
import type { Given } from './content';
import type { Params } from './model';
import { ARROW_LEADER_PX, Arrow, EndPicture, Label, Leader, SidePicture, TurnMark, nearestOn, viewPoint } from './Rig';
import {
  DRAG_NOTE,
  DRAWING_SURFACE, TABLE_CELLS, arrowFits, arrowHint, balanceFromCouple, balanceTarget, coupleReading, degrees, directionOf, fig, forceReading, lengthOf, labelRoom, markBound, markDrawing, markTable, massForRadius, massText, placeBeside,
  readingRoom, segmentAt, sig, surfaceLabels, surfaceRooms, wrapDeg,
} from './view';
import type { Construction, LabelBox, Point, Polygon, Segment, TargetArrow } from './view';

export interface Drawn { readonly lengthU: number; readonly angleDeg: number }
/** Points are numbered from the start: 0 is O, k is the head of arrow k. */
export interface Made { readonly arrows: readonly Drawn[]; readonly closing: { readonly from: number; readonly to: number } | null }
interface History { readonly past: readonly Made[]; readonly now: Made; readonly future: readonly Made[] }
export interface Work { readonly couple: History; readonly force: History; readonly table: readonly (readonly string[])[] }
/** A case the kit draws: the masses as given, the planes, and the polygons as the model finds them. */
export interface KitCase {
  readonly c: Construction;
  readonly params: Params;
  readonly masses: readonly Given[];
  readonly planes: readonly [number, number];
  /** 'balance': both polygons are closed by a balance. 'totals': U_z is the side from the start to the last head, and no mass is added. */
  readonly mode: 'balance' | 'totals';
}

const EMPTY: Made = { arrows: [], closing: null };
const NEW_HISTORY: History = { past: [], now: EMPTY, future: [] };
const NEW: Work = { couple: NEW_HISTORY, force: NEW_HISTORY, table: [] };
let works: ReadonlyMap<string, Work> = new Map();
const listeners = new Set<() => void>();
const publish = (id: string, next: Work) => { works = new Map(works).set(id, next); listeners.forEach((l) => l()); };
const workOf = (id: string): Work => works.get(id) ?? NEW;
export function resetDrawings(): void { works = new Map(); listeners.forEach((l) => l()); }
export const useDrawings = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => works);
export const drawingOf = (all: ReadonlyMap<string, Work>, id: string): Work => all.get(id) ?? NEW;

/** The arrows as segments, each from the head of the one before, and the closing side between its two points. */
export function segmentsOf(made: Made): { readonly points: readonly Point[]; readonly arrows: readonly Segment[]; readonly closing: Segment | null } {
  const points: Point[] = [[0, 0]], arrows = made.arrows.map((a) => { const s = segmentAt(points[points.length - 1]!, a.lengthU, a.angleDeg); points.push(s.to); return s; });
  const c = made.closing, from = c ? points[c.from] : undefined, to = c ? points[c.to] : undefined;
  return { points, arrows, closing: from && to && c!.from !== c!.to ? { from, to } : null };
}

/** A change to a drawing, kept for Undo; a closing side whose point is gone goes with it. */
function change(id: string, which: Polygon, next: Made): void {
  const work = workOf(id), h = work[which], c = next.closing, kept = c && c.from <= next.arrows.length && c.to <= next.arrows.length ? next : { ...next, closing: null };
  publish(id, { ...work, [which]: { past: [...h.past, h.now].slice(-DRAWING_SURFACE.undoSteps), now: kept, future: [] } });
}
function undo(id: string, which: Polygon): void {
  const work = workOf(id), h = work[which], last = h.past[h.past.length - 1];
  if (last) publish(id, { ...work, [which]: { past: h.past.slice(0, -1), now: last, future: [h.now, ...h.future] } });
}
function redo(id: string, which: Polygon): void {
  const work = workOf(id), h = work[which], [next, ...rest] = h.future;
  if (next) publish(id, { ...work, [which]: { past: [...h.past, h.now], now: next, future: rest } });
}
function fillCell(id: string, row: number, column: number, text: string): void {
  const work = workOf(id), table = [...work.table];
  for (let i = 0; i <= row; i += 1) table[i] = table[i] ?? [];
  const cells = [...table[row]!];
  for (let k = 0; k <= column; k += 1) cells[k] = cells[k] ?? '';
  cells[column] = text;
  table[row] = cells;
  publish(id, { ...work, table });
}

// ---- Marking ----------------------------------------------------------------------------------------------------------------------------

export interface Fault { readonly step: 'table' | 'couple' | 'force'; readonly arrow: number; readonly message: string }
/** What the learner's closing sides say: U_z from the couple polygon, the two balance m r, and the first fault of each polygon. */
export interface Marked {
  readonly table: Fault | null;
  readonly couple: Fault | null;
  readonly force: Fault | null;
  /** Targets of the force polygon: the masses, and the M balance arrow once the couple polygon is right. */
  readonly forceTargets: readonly TargetArrow[];
  /** The side of the couple polygon: kg·mm², its direction, its length in units. */
  readonly uz: { readonly size: number; readonly deg: number; readonly units: number } | null;
  /** The two balance masses as m r in kg·mm, from the learner's closing sides. */
  readonly balanceM: { readonly size: number; readonly deg: number } | null;
  readonly balanceL: { readonly size: number; readonly deg: number } | null;
}
export function markWork(k: KitCase, work: Work): Marked {
  const { c, mode } = k;
  // An empty polygon is answered without naming an arrow: the arrow itself is the first rung of the hint.
  const said = (made: Made, message: string) => (made.arrows.length ? message : 'Nothing is drawn yet. Draw one arrow for each mass, head to tail.');
  const t = markTable(c, work.table), table: Fault | null = t ? { step: 'table', arrow: Number(/mass (\d+)/.exec(t)?.[1] ?? 0), message: t } : null;
  const couple = segmentsOf(work.couple.now), force = segmentsOf(work.force.now);
  const cf = markDrawing(c, 'couple', c.couple, couple.arrows, couple.closing, mode === 'balance' ? 'closing' : 'total');
  const side = !cf && couple.closing ? couple.closing : null;
  let uz = side ? coupleReading(c, side) : null;
  let coupleFault: Fault | null = cf ? { step: 'couple', arrow: cf.arrow, message: said(work.couple.now, cf.message) } : null;
  let balanceM = mode === 'balance' && uz ? balanceFromCouple(c, uz) : null;
  const bound = uz ? (mode === 'balance' ? markBound(balanceM!.size, balanceM!.deg, c.exact.balanceM, c.bounds.balanceM) : markBound(uz.size, uz.deg, c.exact.couple, c.bounds.couple)) : null;
  if (bound) { coupleFault = { step: 'couple', arrow: 0, message: bound }; uz = null; balanceM = null; }

  const forceTargets = balanceM ? [...c.force, balanceTarget(c, balanceM.size, balanceM.deg)] : c.force;
  let forceFault: Fault | null, balanceL: Marked['balanceL'] = null;
  if (mode === 'balance' && !balanceM) forceFault = { step: 'couple', arrow: 0, message: 'Finish the couple polygon first: its closing side gives the M balance arrow of the force polygon.' };
  else {
    const ff = markDrawing(c, 'force', forceTargets, force.arrows, force.closing, mode === 'balance' ? 'closing' : null);
    forceFault = ff ? { step: 'force', arrow: ff.arrow, message: said(work.force.now, ff.message) } : null;
    if (!ff && mode === 'balance' && force.closing) {
      balanceL = forceReading(c, force.closing);
      const far = markBound(balanceL.size, balanceL.deg, c.exact.balanceL, c.bounds.balanceL);
      if (far) { forceFault = { step: 'force', arrow: 0, message: far }; balanceL = null; }
    }
  }
  return { table, couple: coupleFault, force: forceFault, forceTargets, uz, balanceM, balanceL };
}
const firstFault = (m: Marked): Fault | null => m.table ?? m.couple ?? m.force;
const POLYGON_NAME: Record<Polygon, string> = { couple: 'Couple polygon', force: 'Force polygon' };
const saying = (f: Fault): string => (f.step === 'table' ? f.message : `${POLYGON_NAME[f.step]}: ${f.message}`);

/**
 * The problem as the shared card marks it. A reading is checked against the side the learner drew, and only once the polygon it comes from
 * is right; until then the field answers with the first fault of that polygon. A reply never prints the reading it marks.
 */
export function drawnProblem(p: GearProblem, k: KitCase, work: Work): GearProblem {
  const m = markWork(k, work), { c } = k;
  const faultOf = (id: string): Fault | null => (['massM', 'angleM', 'couple', 'coupleAngle', 'coupleCloses'].includes(id) ? m.couple
    : ['massL', 'angleL'].includes(id) ? m.couple ?? m.force : id === 'forceCloses' ? m.force : null);
  const marked = (f: Field): { field: Field; says: string } => {
    const fault = faultOf(f.id), first = fault ? `Check your drawing first. ${saying(fault)}` : '';
    if (f.kind === 'choice') return { field: fault ? { ...f, answer: -1 } : f, says: first };
    if (!['massM', 'angleM', 'massL', 'angleL', 'couple', 'coupleAngle'].includes(f.id)) return { field: f, says: '' };
    if (fault) return { field: { ...f, expected: Number.NaN, also: [] }, says: first };
    const turns = (deg: number, room: number) => ({ expected: deg, abs: room, also: [deg - 360, deg + 360] });
    const balance = f.id === 'massL' || f.id === 'angleL' ? m.balanceL : m.balanceM;
    if (f.id === 'couple') return { field: { ...f, expected: m.uz!.size, abs: readingRoom(m.uz!.units, c.unitKgmm2) }, says: 'It does not match your side from the start to the last head. Read its length with the Measure tool, then turn units into kg·mm² with the scale.' };
    if (f.id === 'coupleAngle') return { field: { ...f, ...turns(m.uz!.deg, 1) }, says: 'It does not match your side from the start to the last head. Read its direction with the Measure tool.' };
    if (f.id === 'angleM' || f.id === 'angleL') return { field: { ...f, ...turns(balance!.deg, 1) }, says: 'It does not match your closing side. Read its direction with the Measure tool.' };
    // The room of the answer rule (SSOT 3.6), about the value of the learner's own side.
    const expected = massForRadius(balance!.size, k.params.correctionRadii[f.id === 'massM' ? 'mM' : 'lM']);
    return { field: { ...f, expected }, says: f.id === 'massM' ? 'It does not match your closing side: turn its length into kg·mm², divide by the distance from L to M, then by the balance radius.' : 'It does not match your closing side: turn its length into kg·mm, then divide by the balance radius.' };
  };
  const all = p.fields.map(marked);
  return {
    ...p, fields: all.map((x) => x.field),
    advice: { ...p.advice, ...Object.fromEntries(all.filter((x) => x.says).map((x) => [x.field.id, x.field.kind === 'choice' ? x.field.options.map(() => x.says) : { slips: [], otherwise: x.says }])) },
  };
}

// ---- The drawing surface -----------------------------------------------------------------------------------------------------------------

const W = DRAWING_SURFACE.halfWidthU;
const flip = (p: Point): Point => [p[0], -p[1]];

export interface SurfaceProps {
  readonly scaleText: string;
  readonly label: string;
  readonly testId: string;
  /** Draws over the grid; it is told the room the fixed labels take and how far the surface reaches. */
  readonly children: (u: number, rooms: readonly LabelBox[], half: number) => ReactNode;
  /** The drawing as it stands: the surface widens so that no end of it is out of sight. */
  readonly points?: readonly Point[] | undefined;
  /** A finished drawing that is only read: the surface is cut to fit these points, so that it is not lost in the page. */
  readonly fit?: readonly Point[] | undefined;
  readonly handlers?: {
    readonly down?: (at: Point) => void; readonly move?: (at: Point) => void; readonly up?: () => void; readonly keys?: (e: KeyboardEvent) => void;
  } | undefined;
}
/** The grid with the 0° direction, the sense of angles and the printed scale. x is to the right and y up, in drawing units. */
export function Surface({ scaleText, label, testId, children, points = [], fit, handlers }: SurfaceProps) {
  const room = (p: Point, spare: number) => Math.ceil(Math.max(Math.abs(p[0]), Math.abs(p[1])) / DRAWING_SURFACE.gridU + spare) * DRAWING_SURFACE.gridU;
  const half = fit ? Math.max(40, ...fit.map((p) => room(p, 2))) : Math.max(W, ...points.map((p) => room(p, 1)));
  const { svg, u } = useStageScale(2 * half), held = useRef(false);
  const grid = Array.from({ length: (2 * half) / DRAWING_SURFACE.gridU + 1 }, (_, i) => -half + i * DRAWING_SURFACE.gridU);
  const where = (e: PointerEvent<SVGSVGElement>): Point => {
    const [x, y] = viewPoint(e.currentTarget, e.clientX, e.clientY, [-half, -half, 2 * half, 2 * half]);
    return [x, -y];
  };
  const pointer = handlers?.down ? {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => {
      // The press must not start a text selection, or a later drag is taken for a drag of that text and cancelled. Stopping it also stops
      // the press from giving the drawing focus, which its keys need. Focus given by a script draws a ring, so the ring waits for a key.
      e.preventDefault(); e.currentTarget.setAttribute('data-pointed', ''); e.currentTarget.focus({ preventScroll: true });
      e.currentTarget.setPointerCapture?.(e.pointerId); held.current = true; handlers.down!(where(e));
    },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => { if (held.current) handlers.move?.(where(e)); },
    onPointerUp: () => { if (held.current) { held.current = false; handlers.up?.(); } },
    onPointerCancel: () => { held.current = false; },
  } : {};
  const at = surfaceLabels(half, u), scaleY = at.scaleY;
  return <svg ref={svg} className={handlers ? 'd08-surface d08-live' : 'd08-surface'} viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} data-testid={testId}
    {...(handlers ? {
      role: 'application', tabIndex: 0,
      onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => { e.currentTarget.removeAttribute('data-pointed'); handlers.keys?.(e); },
      onBlur: (e: FocusEvent<SVGSVGElement>) => e.currentTarget.removeAttribute('data-pointed'),
    } : { role: 'img' })} aria-label={label} {...pointer}>
    {grid.map((g) => <path key={g} d={`M${g} ${-half}V${half}M${-half} ${g}H${half}`} stroke="var(--border)" strokeWidth={(g === 0 ? 1.6 : 0.6) * u} fill="none" />)}
    <Label x={at.zero.x} y={at.zero.y} u={u} anchor="end" name="zero">0°</Label>
    <TurnMark radius={half - 22} from={40} to={60} u={u} colour="var(--ground)" />
    <Label x={at.angles.x} y={at.angles.y} u={u} anchor="start" size={12} name="angles">angles</Label>
    {children(u, surfaceRooms(half, u, scaleText), half)}
    <path d={`M${-half + 6} ${scaleY}h10m0 ${-4 * u}v${8 * u}m-10 ${-8 * u}v${8 * u}`} stroke="var(--text)" strokeWidth={2 * u} fill="none" />
    <Label x={at.scale.x} y={at.scale.y} u={u} anchor="start" size={12} name="scale">{scaleText}</Label>
  </svg>;
}

/** The arrows, the closing side and the points, numbered as they were drawn. Each number and the words "closing side" stand beside their
 *  own side, where they cover no other label. */
export function Drawing({ made, u, rooms, half, faint, names }: { made: Made; u: number; rooms: readonly LabelBox[]; half: number; faint?: Segment | null; names?: readonly string[] }) {
  const s = segmentsOf(made);
  const onScreen = (a: Segment) => ({ from: flip(a.from), to: flip(a.to) });
  // The numbers are placed first, then the closing side; the lines they keep off are the sides themselves.
  const sides = [...s.arrows, ...(s.closing ? [s.closing] : [])];
  const texts = [...s.arrows.map((_, i) => names?.[i] ?? String(i + 1)), ...(s.closing ? ['closing side'] : [])];
  const dot = (p: Point, i: number): LabelBox => { const r = (i ? 2.5 : 3.5) * u; return { x0: p[0] - r, x1: p[0] + r, y0: -p[1] - r, y1: -p[1] + r }; };
  const origin = { x: -8 * u, y: 14 * u };
  const lines = sides.map(onScreen);
  const at = placeBeside(lines, texts, [...rooms, labelRoom(origin.x, origin.y, 'O', u, 12), ...s.points.map(dot)], u, { x0: -half, x1: half, y0: -half, y1: half });
  return <g>
    {faint ? <g data-faint="true"><Arrow from={flip(faint.from)} to={flip(faint.to)} u={u} colour="var(--success)" width={5} faint /></g> : null}
    {s.arrows.map((a, i) => <g key={i} data-arrow="mass"><Arrow from={flip(a.from)} to={flip(a.to)} u={u} colour="var(--moving)" /></g>)}
    {s.closing ? <g data-arrow="closing"><Arrow from={flip(s.closing.from)} to={flip(s.closing.to)} u={u} colour="var(--output)" width={2.5} dash /></g> : null}
    {s.points.map((p, i) => <circle key={i} cx={p[0]} cy={-p[1]} r={(i ? 2.5 : 3.5) * u} fill="var(--text)" />)}
    <Label x={origin.x} y={origin.y} u={u} size={12}>O</Label>
    {texts.map((text, i) => <Leader key={i} dot={nearestOn(lines[i]!, [at[i]![0], at[i]![1] - 4 * u])} at={at[i]!} text={text} u={u} from={ARROW_LEADER_PX} />)}
    {texts.map((text, i) => <Label key={i} x={at[i]![0]} y={at[i]![1]} u={u} size={12} bold name={i < s.arrows.length ? 'number' : 'closing'}>{text}</Label>)}
  </g>;
}

// ---- The kit ----------------------------------------------------------------------------------------------------------------------------

type Tool = 'arrow' | 'closing' | 'measure';
const TOOLS: readonly (readonly [Tool, string])[] = [['arrow', 'Arrow'], ['closing', 'Closing side'], ['measure', 'Measure']];
const snap = (v: number, step: number) => Math.round(v / step) * step;
const read = (text: string): number | null => { const n = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.')); return text.trim() !== '' && Number.isFinite(n) ? n : null; };
const pointName = (i: number) => (i === 0 ? 'Start O' : `Head of arrow ${i}`);
const tidy = (n: number) => String(Math.round(n * 10) / 10);
/** A typed direction and length the tool accepts, or null. */
const drawnFrom = (angle: string, length: string): Drawn | null => {
  const a = read(angle), l = read(length);
  return a === null || l === null || l <= 0 || l > 2 * W ? null : { angleDeg: wrapDeg(a), lengthU: l };
};

/** One row of the text list: the same arrow, to be read and changed without the surface. */
function Row({ index, arrow, from, onChange, onRemove }: { index: number; arrow: Drawn; from: Point; onChange: (a: Drawn) => void; onRemove: () => void }) {
  const [angle, setAngle] = useState(tidy(arrow.angleDeg)), [length, setLength] = useState(tidy(arrow.lengthU));
  useEffect(() => { setAngle(tidy(arrow.angleDeg)); setLength(tidy(arrow.lengthU)); }, [arrow.angleDeg, arrow.lengthU]);
  const commit = () => {
    const next = drawnFrom(angle, length);
    if (!next) { setAngle(tidy(arrow.angleDeg)); setLength(tidy(arrow.lengthU)); return; }
    if (tidy(next.angleDeg) !== tidy(arrow.angleDeg) || tidy(next.lengthU) !== tidy(arrow.lengthU)) onChange(next);
  };
  const enter = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } };
  return <li className="d08-row">
    <span>Arrow {index}, from ({fig(from[0], 1)}, {fig(from[1], 1)})</span>
    <label>Direction (°)<input type="text" inputMode="decimal" value={angle} onChange={(e) => setAngle(e.target.value)} onBlur={commit} onKeyDown={enter} /></label>
    <label>Length (units)<input type="text" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} onBlur={commit} onKeyDown={enter} /></label>
    <Button onClick={onRemove} aria-label={`Remove arrow ${index}`}>Remove</Button>
  </li>;
}

/** The side and end views of the case, each mass numbered as the problem lists it. */
function Views({ k, mark }: { k: KitCase; mark?: number | undefined }) {
  const listed = k.masses.map((g, i) => `${i + 1}, ${massText(g.kg)} at ${g.mm} mm, ${g.deg}° and z = ${g.z} mm`).join('; ');
  const planes = `Balance planes L at ${k.planes[0]} and M at ${k.planes[1]} mm.`;
  return <div className="d08-views">
    <SidePicture params={k.params} phiRad={0} support="none" names={k.masses.map((g, i) => `${i + 1}: ${massText(g.kg)}`)} mark={mark} label={`Side view of the shaft. Masses, numbered as listed: ${listed}. ${planes}`} />
    <EndPicture params={k.params} phiRad={0} names={k.masses.map((_, i) => String(i + 1))} mark={mark} label={`End view from the right-hand end. ${k.masses.map((g, i) => `Mass ${i + 1} at ${g.deg}°`).join('; ')}.`} />
  </div>;
}

function Table({ id, k, work, mark }: { id: string; k: KitCase; work: Work; mark?: number | undefined }) {
  return <div className="gear-scroll" role="region" aria-label="Table to fill before drawing" tabIndex={0}>
    <table className="gear-table d08-table" data-testid="d08-kit-table">
      <caption>Table about plane L, at z = {k.planes[0]} mm. Fill the last three columns.</caption>
      <thead><tr><th scope="col">Mass</th><th scope="col">m (kg)</th><th scope="col">r (mm)</th><th scope="col">θ (°)</th><th scope="col">z (mm)</th>{TABLE_CELLS.map(([key, name]) => <th key={key} scope="col">{name}</th>)}</tr></thead>
      <tbody>{k.masses.map((g, i) => <tr key={i} data-hint={mark === i + 1 || undefined}>
        <th scope="row">{i + 1}</th><td>{g.kg}</td><td>{g.mm}</td><td>{g.deg}</td><td>{g.z}</td>
        {TABLE_CELLS.map(([key, name], column) => <td key={key}>
          <input type="text" inputMode="decimal" autoComplete="off" aria-label={`Mass ${i + 1}, ${name}`} value={work.table[i]?.[column] ?? ''} onChange={(e) => fillCell(id, i, column, e.target.value)} data-testid={`d08-cell-${i + 1}-${key}`} />
        </td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

export interface DrawingKitProps {
  readonly id: string;
  readonly k: KitCase;
  /** A practice problem shows the exact values after a Check that the drawing passes; a question keeps them for the right answer. */
  readonly practice?: boolean;
  /** The second and third rungs of the hint ladder, as the problem words them. */
  readonly rungs?: readonly [string, string];
}
const DEFAULT_RUNGS = ['The arrow and the tool you need are highlighted.', 'The correct arrow is drawn faintly for you to copy.'] as const;

export function DrawingKit({ id, k, practice = false, rungs = DEFAULT_RUNGS }: DrawingKitProps) {
  const all = useDrawings(), work = drawingOf(all, id), { c } = k;
  const [which, setWhich] = useState<Polygon>('couple');
  const history = work[which], made = history.now, s = segmentsOf(made), end = s.points[s.points.length - 1]!;
  const [tool, setTool] = useState<Tool>('arrow'), [angle, setAngle] = useState(''), [length, setLength] = useState('');
  const [from, setFrom] = useState(0), [to, setTo] = useState(-1), [picked, setPicked] = useState<number | null>(null), [measured, setMeasured] = useState('closing');
  const [checked, setChecked] = useState<Work | null>(null), [rung, setRung] = useState(0), [clearing, setClearing] = useState(false);
  const draft = drawnFrom(angle, length), preview = tool === 'arrow' && draft ? segmentAt(end, draft.lengthU, draft.angleDeg) : null;
  const last = to < 0 || to >= s.points.length ? s.points.length - 1 : to, start = from < s.points.length ? from : 0;
  const scaleText = which === 'couple' ? c.coupleScaleText : c.forceScaleText;

  const show = (next: Polygon) => { setWhich(next); setAngle(''); setLength(''); setFrom(0); setTo(-1); setPicked(null); setMeasured('closing'); setClearing(false); };
  const place = (a: Drawn | null = draft) => {
    if (!a) return;
    change(id, which, { ...made, arrows: [...made.arrows, a] });
    setAngle(''); setLength('');
  };
  const close = (a: number, b: number) => { if (a !== b) change(id, which, { ...made, closing: { from: a, to: b } }); };

  // Pointer: a drag from the current end sets the arrow, in whole degrees and half units; letting go places it.
  const dragged = useRef<Drawn | null>(null);
  const aim = (p: Point) => {
    const dx = p[0] - end[0], dy = p[1] - end[1], l = snap(Math.hypot(dx, dy), DRAWING_SURFACE.snapU);
    const a = wrapDeg(snap(degrees(Math.atan2(dy, dx)), DRAWING_SURFACE.snapDeg));
    dragged.current = l > 0 ? { angleDeg: a, lengthU: l } : null;
    setAngle(tidy(a)); setLength(tidy(l));
  };
  const nearest = (p: Point) => s.points.map((q, i) => [Math.hypot(p[0] - q[0], p[1] - q[1]), i] as const).sort((a, b) => a[0] - b[0]).find(([d]) => d <= 12)?.[1];
  const handlers = {
    down: (p: Point) => {
      if (tool === 'arrow') { dragged.current = null; aim(p); return; }
      const hit = nearest(p);
      if (tool !== 'closing' || hit === undefined) return;
      if (picked === null) { setPicked(hit); setFrom(hit); } else { setTo(hit); close(picked, hit); setPicked(null); }
    },
    move: (p: Point) => { if (tool === 'arrow') aim(p); },
    up: () => { if (tool === 'arrow' && dragged.current) { place(dragged.current); dragged.current = null; } },
    keys: (e: KeyboardEvent) => {
      if (tool !== 'arrow') return;
      const big = e.shiftKey, turn = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0, grow = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (e.key === 'Enter') { e.preventDefault(); place(); return; }
      if (!turn && !grow) return;
      e.preventDefault();
      // Left turns the arrow counter-clockwise, up makes it longer.
      setAngle(tidy(wrapDeg((read(angle) ?? 0) + turn * (big ? 10 : DRAWING_SURFACE.snapDeg))));
      setLength(tidy(Math.max(0, (read(length) ?? 0) + grow * (big ? 5 : DRAWING_SURFACE.snapU))));
    },
  };

  const marked = markWork(k, work), fault = firstFault(marked);
  // What the first fault asks to be drawn, on the polygon it belongs to: a missing mass arrow, the M balance arrow, or the closing side.
  const onThis = !!fault && fault.step === which;
  const targets = which === 'couple' ? c.couple : marked.forceTargets;
  const missingBalance = which === 'force' && k.mode === 'balance' && !!fault && /M balance arrow/.test(fault.message) && fault.arrow === 0;
  const wantedArrow: TargetArrow | undefined = onThis ? (fault.arrow ? targets.find((t) => t.number === fault.arrow) : missingBalance ? targets.find((t) => t.number === 0) : undefined) : undefined;
  const wantsSide = onThis && !wantedArrow && /side from|closing side/.test(fault.message);
  // The faint arrow of the third rung: from where the first wrong arrow starts, or from the end; for the closing side, start to last head.
  let faint: Segment | null = null;
  if (rung >= 3 && wantedArrow) {
    const wrongAt = s.arrows.findIndex((a) => !targets.some((x) => arrowFits(a, x)));
    faint = segmentAt(wrongAt < 0 ? end : s.points[wrongAt]!, wantedArrow.lengthU, wantedArrow.angleDeg);
  } else if (rung >= 3 && wantsSide && s.arrows.length) {
    faint = k.mode === 'totals' ? { from: [0, 0], to: end } : { from: end, to: [0, 0] };
  }
  const wantedTool: Tool | null = rung >= 2 && onThis ? (wantedArrow ? 'arrow' : wantsSide ? 'closing' : null) : null;
  const markedMass = rung >= 2 && fault && fault.arrow ? fault.arrow : undefined;
  const hint = () => {
    const next = Math.min(3, rung + 1);
    setRung(next);
    if (fault && fault.step !== 'table' && fault.step !== which) show(fault.step);
  };
  const hintLines = (f: Fault): string[] => {
    if (f.step === 'table') {
      const g = k.masses[f.arrow - 1]!;
      return [f.message,
        'The row of that mass is highlighted. The arm is z of the mass − z of plane L; m r is the mass in kg times the radius in mm; the last column is m r times the arm.',
        `For mass ${f.arrow}: arm = ${g.z} − ${k.planes[0]} mm and m r = ${g.kg} × ${g.mm} kg·mm. Then multiply the two.`];
    }
    return [f.arrow ? arrowHint(c, f.step, f.arrow) : saying(f), rungs[0], rungs[1]];
  };

  const stale = checked !== work;
  const segment = measured === 'closing' ? s.closing : s.arrows[Number(measured)];
  const reading = segment ? `${measured === 'closing' ? 'Closing side' : 'Arrow ' + (Number(measured) + 1)}: length ${fig(lengthOf(segment), 1)} units, direction ${fig(directionOf(segment), 1)}°.` : 'Nothing to measure yet.';
  const words = `${POLYGON_NAME[which]} drawing surface. ${made.arrows.length} arrows drawn${s.closing ? ' and the closing side' : ''}. With the Arrow tool: left and right arrow keys turn the arrow, up and down change its length, Enter places it.`;
  const passes = k.mode === 'balance' ? 'Your table and both polygons are right. Measure the two closing sides, turn units into values with the scales, and type your answers below.'
    : 'Your table and both polygons are right. Measure the side from the start to the last head of the couple polygon, and type your answers below.';
  const exact = `Exact values from the model: U_z = ${sig(c.exact.couple.size, 4)} kg·mm² at ${fig(c.exact.couple.deg, 1)}°; balance m r ${sig(c.exact.balanceM.size, 4)} kg·mm at ${fig(c.exact.balanceM.deg, 1)}° in M and ${sig(c.exact.balanceL.size, 4)} kg·mm at ${fig(c.exact.balanceL.deg, 1)}° in L.`;

  return <div className="d08-kit" data-testid={'d08-kit-' + id}>
    <p className="d08-kit-title">Drawing kit</p>
    <Views k={k} mark={markedMass} />
    <Table id={id} k={k} work={work} mark={rung >= 2 && fault?.step === 'table' ? fault.arrow : undefined} />
    <div className="d08-tools" role="group" aria-label="Which polygon">
      {(['couple', 'force'] as const).map((p) => <Button key={p} tone={p === which ? 'primary' : 'secondary'} aria-pressed={p === which} onClick={() => show(p)} data-testid={'d08-tab-' + p}>{POLYGON_NAME[p]}</Button>)}
    </div>
    <Surface key={which} scaleText={scaleText} label={words} testId="d08-surface" handlers={handlers} points={s.points}>
      {(u, rooms, half) => <>
        <Drawing made={made} u={u} rooms={rooms} half={half} faint={faint} />
        {preview ? <g data-preview="true"><Arrow from={flip(preview.from)} to={flip(preview.to)} u={u} colour="var(--muted)" width={2} dash /></g> : null}
      </>}
    </Surface>
    {tool === 'arrow' ? <p className="gear-note" data-testid="d08-drag-note">{DRAG_NOTE}</p> : null}
    <div className="d08-tools" role="group" aria-label="Tools">
      {TOOLS.map(([t, name]) => <Button key={t} tone={t === tool ? 'primary' : 'secondary'} aria-pressed={t === tool} data-hint={wantedTool === t || undefined} onClick={() => { setTool(t); setPicked(null); }}>{name}</Button>)}
    </div>
    {tool === 'arrow' ? <form className="d08-tool" onSubmit={(e) => { e.preventDefault(); place(); }}>
      <label>Direction (°)<input type="text" inputMode="decimal" value={angle} onChange={(e) => setAngle(e.target.value)} data-testid="d08-draw-angle" /></label>
      <label>Length (units)<input type="text" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} data-testid="d08-draw-length" /></label>
      <Button type="submit" aria-disabled={!draft || undefined} data-testid="d08-place">Place arrow {made.arrows.length + 1}</Button>
    </form> : null}
    {tool === 'closing' ? <div className="d08-tool">
      <label>From<select value={start} onChange={(e) => setFrom(Number(e.target.value))} data-testid="d08-from">{s.points.map((_, i) => <option key={i} value={i}>{pointName(i)}</option>)}</select></label>
      <label>To<select value={last} onChange={(e) => setTo(Number(e.target.value))} data-testid="d08-to">{s.points.map((_, i) => <option key={i} value={i}>{pointName(i)}</option>)}</select></label>
      <Button aria-disabled={start === last || undefined} onClick={() => close(start, last)} data-testid="d08-close">Draw closing side</Button>
    </div> : null}
    {tool === 'measure' ? <div className="d08-tool">
      <label>Side<select value={measured} onChange={(e) => setMeasured(e.target.value)} data-testid="d08-measure-side">
        <option value="closing">Closing side</option>{s.arrows.map((_, i) => <option key={i} value={i}>Arrow {i + 1}</option>)}
      </select></label>
      <p role="status" data-testid="d08-measure">{reading}</p>
    </div> : null}
    <div className="d08-tools">
      <Button disabled={!history.past.length} onClick={() => undo(id, which)} data-testid="d08-kit-undo">Undo</Button>
      <Button disabled={!history.future.length} onClick={() => redo(id, which)} data-testid="d08-kit-redo">Redo</Button>
      {clearing ? <>
        <Button tone="danger" onClick={() => { change(id, which, EMPTY); setClearing(false); setRung(0); }} data-testid="d08-clear-yes">Yes, clear this polygon</Button>
        <Button onClick={() => setClearing(false)}>Keep it</Button>
      </> : <Button disabled={!made.arrows.length} onClick={() => setClearing(true)} data-testid="d08-clear">Clear</Button>}
    </div>
    <ul className="d08-list" aria-label={`What is drawn on the ${POLYGON_NAME[which].toLowerCase()}`}>
      {made.arrows.map((a, i) => <Row key={`${which}-${i}`} index={i + 1} arrow={a} from={s.points[i]!}
        onChange={(next) => change(id, which, { ...made, arrows: made.arrows.map((x, n) => (n === i ? next : x)) })}
        onRemove={() => change(id, which, { arrows: made.arrows.filter((_, n) => n !== i), closing: null })} />)}
      {made.closing && s.closing ? <li className="d08-row"><span>Closing side, from {pointName(made.closing.from)} to {pointName(made.closing.to)}</span><Button onClick={() => change(id, which, { ...made, closing: null })} aria-label="Remove the closing side">Remove</Button></li> : null}
      {!made.arrows.length ? <li>Nothing is drawn yet.</li> : null}
    </ul>
    <div className="d08-tools">
      <Button onClick={() => setChecked(work)} data-testid="d08-kit-check">Check my drawing</Button>
      <Button aria-disabled={rung >= 3 || undefined} onClick={hint} data-testid="d08-kit-hint">{rung === 0 ? 'Hint on my drawing' : rung < 3 ? 'More help' : 'All help shown'}</Button>
    </div>
    <div className="d08-feedback" role="status" data-testid="d08-kit-result">
      {stale ? null : <>
        <p>{fault ? saying(fault) : passes}</p>
        {/* The exact values answer the practice problem: only for a drawing that passes. */}
        {practice && !fault ? <p data-testid="d08-kit-exact">{exact}</p> : null}
      </>}
    </div>
    {rung > 0 ? <ol className="d08-rungs" data-testid="d08-rungs" aria-live="polite">
      {!fault ? <li>Your drawing passes: nothing to fix.</li> : hintLines(fault).slice(0, rung).map((line) => <li key={line}>{line}</li>)}
    </ol> : null}
  </div>;
}

// ---- The worked example: the drawing grows with the steps shown --------------------------------------------------------------------------

/** Steps of the worked example before the first arrow: the principle and the table. */
const STEPS_BEFORE = 2;
export function WorkedDrawing({ c, label }: { c: Construction; label: string }) {
  const box = useRef<HTMLDivElement>(null), [shown, setShown] = useState(0);
  // The shared card does not tell its figure how many steps are open, so this counts the ones the card prints.
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card) return;
    const look = () => setShown(card.querySelectorAll('[data-testid=gear-steps] > li').length);
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true });
    return () => seen.disconnect();
  }, []);
  // Step by step: the couple arrows, their closing side, the force arrows with the M balance arrow, their closing side.
  const n = c.couple.length, masses = c.force.length, drawn = (t: TargetArrow): Drawn => ({ lengthU: t.lengthU, angleDeg: t.angleDeg });
  const couple: Made = { arrows: shown > STEPS_BEFORE ? c.couple.map(drawn) : [], closing: shown > STEPS_BEFORE + 1 ? { from: n, to: 0 } : null };
  const force: Made = {
    arrows: shown > STEPS_BEFORE + 2 ? [...c.force.map(drawn), drawn(balanceTarget(c, c.exact.balanceM.size, c.exact.balanceM.deg))] : [],
    closing: shown > STEPS_BEFORE + 3 ? { from: masses + 1, to: 0 } : null,
  };
  const panel = (name: string, scaleText: string, made: Made, testId: string, fit: readonly Point[], names?: readonly string[]) => <div className="d08-worked-panel">
    <p>{name}</p>
    <Surface scaleText={scaleText} label={`${name} of ${label}`} testId={testId} fit={fit}>{(u, rooms, half) => <Drawing made={made} u={u} rooms={rooms} half={half} {...(names ? { names } : {})} />}</Surface>
  </div>;
  return <div className="d08-worked" ref={box} data-testid="d08-worked-drawing" data-couple={couple.arrows.length} data-force={force.arrows.length}>
    {panel('Couple polygon', c.coupleScaleText, couple, 'd08-worked-couple', c.coupleHeads)}
    {panel('Force polygon', c.forceScaleText, force, 'd08-worked-force', c.forceHeads, [...c.force.map((t) => String(t.number)), 'M'])}
  </div>;
}
