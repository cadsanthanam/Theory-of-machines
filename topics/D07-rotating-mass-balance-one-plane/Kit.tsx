// The drawing kit of D07 (topic SSOT 3.7): the learner builds the polygon of m r arrows head to tail, draws the closing side and measures it.
// The drawing is stored in drawing units as lengths, directions and the two points of the closing side; view.ts turns them into segments and
// marks them (never screen pixels). The kit fills in no length and no direction. A drawing is kept for the visit, like the answers.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { GearProblem } from '../../src/shared/gears/lesson';
import type { Field } from '../../src/shared/learning/grade';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, Label, TurnMark, onCircle, viewPoint } from './Rig';
import {
  DRAG_NOTE,
  DRAWING_SURFACE, arrowFits, arrowHint, degrees, directionOf, drawingSummary, fig, lengthOf, labelRoom, markDrawing, placeBeside, readingOf, segmentAt, sig,
  surfaceHalf, surfaceLabels, surfaceRooms, wrapDeg,
} from './view';
import type { Construction, LabelBox, Point, Segment } from './view';

export interface Drawn { readonly lengthU: number; readonly angleDeg: number }
/** Points are numbered from the start: 0 is O, k is the head of arrow k. */
export interface Made { readonly arrows: readonly Drawn[]; readonly closing: { readonly from: number; readonly to: number } | null }
interface History { readonly past: readonly Made[]; readonly now: Made; readonly future: readonly Made[] }

const EMPTY: Made = { arrows: [], closing: null };
const NEW: History = { past: [], now: EMPTY, future: [] };
let drawings: ReadonlyMap<string, History> = new Map();
const listeners = new Set<() => void>();
const publish = (id: string, next: History) => { drawings = new Map(drawings).set(id, next); listeners.forEach((l) => l()); };
const historyOf = (id: string): History => drawings.get(id) ?? NEW;
export function resetDrawings(): void { drawings = new Map(); listeners.forEach((l) => l()); }
export const useDrawings = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => drawings);
export const drawingOf = (all: ReadonlyMap<string, History>, id: string): Made => all.get(id)?.now ?? EMPTY;

/** The arrows as segments, each from the head of the one before, and the closing side between its two points. */
export function segmentsOf(made: Made): { readonly points: readonly Point[]; readonly arrows: readonly Segment[]; readonly closing: Segment | null } {
  const points: Point[] = [[0, 0]], arrows = made.arrows.map((a) => { const s = segmentAt(points[points.length - 1]!, a.lengthU, a.angleDeg); points.push(s.to); return s; });
  const c = made.closing, from = c ? points[c.from] : undefined, to = c ? points[c.to] : undefined;
  return { points, arrows, closing: from && to && c!.from !== c!.to ? { from, to } : null };
}

/** A change to a drawing, kept for Undo; a closing side whose point is gone goes with it. */
function change(id: string, next: Made): void {
  const h = historyOf(id), c = next.closing, kept = c && c.from <= next.arrows.length && c.to <= next.arrows.length ? next : { ...next, closing: null };
  publish(id, { past: [...h.past, h.now].slice(-DRAWING_SURFACE.undoSteps), now: kept, future: [] });
}
const undo = (id: string) => { const h = historyOf(id), last = h.past[h.past.length - 1]; if (last) publish(id, { past: h.past.slice(0, -1), now: last, future: [h.now, ...h.future] }); };
const redo = (id: string) => { const h = historyOf(id), [next, ...rest] = h.future; if (next) publish(id, { past: [...h.past, h.now], now: next, future: rest }); };

// ---- Marking the reading with the shared answer fields -----------------------------------------------------------------------------------

/**
 * The problem as the shared card marks it: a reading is checked against the side the learner drew (±1 % or ±0.5 units, ±1°), and only
 * once every arrow and the closing side are right. Until then each reading field answers with the first fault of the drawing. A reply
 * never prints the reading it marks: it sends the learner back to the Measure tool.
 */
export function drawnProblem(p: GearProblem, c: Construction, made: Made, balanceMm?: number): GearProblem {
  const s = segmentsOf(made), r = readingOf(c, s.arrows, s.closing, balanceMm === undefined ? undefined : balanceMm / 1000), fault = 'fault' in r ? r.fault.message : null;
  const marked = (f: Field): { field: Field; says: string } => {
    if (f.kind !== 'number' || !['unbalance', 'unbalanceAngle', 'balanceMass', 'balanceAngle'].includes(f.id)) return { field: f, says: '' };
    if ('fault' in r) return { field: { ...f, expected: Number.NaN, also: [] }, says: `Check your drawing first. ${fault!}` };
    const turns = (deg: number) => ({ expected: deg, abs: r.angleRoomDeg, also: [deg - 360, deg + 360] });
    if (f.id === 'unbalance') return { field: { ...f, expected: r.sizeKgmm, abs: r.sizeRoomKgmm }, says: 'It does not match your closing side. Read its length with the Measure tool, then turn units into kg·mm with the scale.' };
    if (f.id === 'unbalanceAngle') return { field: { ...f, ...turns(r.angleDeg) }, says: 'It does not match your closing side. Read its direction with the Measure tool.' };
    // Only the drawing that asks for a balance has these two fields, and it gives the radius.
    if (f.id === 'balanceMass') return { field: { ...f, expected: r.balance!.massKg, abs: r.balance!.massRoomKg }, says: 'Only m r is fixed: divide your reading of U by the balance radius.' };
    return { field: { ...f, ...turns(r.balance!.angleDeg) }, says: 'The balance goes opposite your closing side: turn its direction through 180°.' };
  };
  const all = p.fields.map(marked), summary = s.closing && !fault ? drawingSummary(c, s.closing) + ' ' : '';
  return {
    ...p, fields: all.map((m) => m.field), explanation: summary + p.explanation,
    advice: { ...p.advice, ...Object.fromEntries(all.filter((m) => m.says).map((m) => [m.field.id, { slips: [], otherwise: m.says }])) },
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
  readonly handlers?: {
    readonly down?: (at: Point) => void; readonly move?: (at: Point) => void; readonly up?: () => void; readonly keys?: (e: KeyboardEvent) => void;
  } | undefined;
}
/** The grid with the 0° direction, the sense of angles and the printed scale. x is to the right and y up, in drawing units. */
export function Surface({ scaleText, label, testId, children, points = [], handlers }: SurfaceProps) {
  const half = surfaceHalf(points);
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
  return <svg ref={svg} className={handlers ? 'd07-surface d07-live' : 'd07-surface'} viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} data-testid={testId}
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
export function Drawing({ made, u, rooms, half, faint }: { made: Made; u: number; rooms: readonly LabelBox[]; half: number; faint?: Segment | null }) {
  const s = segmentsOf(made);
  const onScreen = (a: Segment) => ({ from: flip(a.from), to: flip(a.to) });
  // The numbers are placed first, then the closing side; the lines they keep off are the sides themselves.
  const sides = [...s.arrows, ...(s.closing ? [s.closing] : [])], texts = [...s.arrows.map((_, i) => String(i + 1)), ...(s.closing ? ['closing side'] : [])];
  const dot = (p: Point, i: number): LabelBox => { const r = (i ? 2.5 : 3.5) * u; return { x0: p[0] - r, x1: p[0] + r, y0: -p[1] - r, y1: -p[1] + r }; };
  const origin = { x: -8 * u, y: 14 * u };
  const at = placeBeside(sides.map(onScreen), texts, [...rooms, labelRoom(origin.x, origin.y, 'O', u), ...s.points.map(dot)], u, half);
  return <g>
    {faint ? <g data-faint="true"><Arrow from={flip(faint.from)} to={flip(faint.to)} u={u} colour="var(--success)" width={5} faint /></g> : null}
    {s.arrows.map((a, i) => <g key={i} data-arrow="mass"><Arrow from={flip(a.from)} to={flip(a.to)} u={u} colour="var(--moving)" /></g>)}
    {s.closing ? <g data-arrow="closing"><Arrow from={flip(s.closing.from)} to={flip(s.closing.to)} u={u} colour="var(--output)" width={2.5} dash /></g> : null}
    {s.points.map((p, i) => <circle key={i} cx={p[0]} cy={-p[1]} r={(i ? 2.5 : 3.5) * u} fill="var(--text)" />)}
    <Label x={origin.x} y={origin.y} u={u} size={12}>O</Label>
    {texts.map((text, i) => <Label key={i} x={at[i]![0]} y={at[i]![1]} u={u} size={12} bold name={i < s.arrows.length ? 'number' : 'closing'}>{text}</Label>)}
  </g>;
}

/** The end view of the masses beside the surface: each mass numbered as the problem lists it, at its angle and radius. */
export function Sketch({ c, mark, label }: { c: Construction; mark?: number | undefined; label: string }) {
  const { svg, u } = useStageScale(200), far = Math.max(...c.targets.map((t) => t.radiusMm)), k = 68 / far;
  return <svg ref={svg} className="d07-sketch" viewBox="-100 -100 200 200" role="img" aria-label={label}>
    <circle r={80} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.5 * u} />
    <line x1={60} x2={80} y1={0} y2={0} stroke="var(--text)" strokeWidth={3 * u} />
    <Label x={90} y={4 * u} u={u} size={12}>0°</Label>
    <circle r={5} fill="var(--ground)" />
    {c.targets.map((t, i) => {
      const [x, y] = onCircle(k * t.radiusMm, t.angleDeg);
      return <g key={i}>
        <line x1={0} y1={0} x2={x} y2={y} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${3 * u}`} />
        {mark === i + 1 ? <circle cx={x} cy={y} r={13 * u} fill="none" stroke="var(--success)" strokeWidth={3 * u} data-highlight="true" /> : null}
        <circle cx={x} cy={y} r={9 * u} fill="var(--stage)" stroke="var(--moving)" strokeWidth={2 * u} />
        <text x={x} y={y + 4 * u} fontSize={12 * u} textAnchor="middle" fontWeight={700}>{i + 1}</text>
      </g>;
    })}
  </svg>;
}
const sketchWords = (c: Construction) => 'End view of the masses, numbered as listed: ' + c.targets.map((t, i) => `${i + 1}, ${sig(t.massKg, 2)} kg at ${fig(t.radiusMm, 0)} mm and ${fig(t.angleDeg, 0)}°`).join('; ') + '.';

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
  return <li className="d07-row">
    <span>Arrow {index}, from ({fig(from[0], 1)}, {fig(from[1], 1)})</span>
    <label>Direction (°)<input type="text" inputMode="decimal" value={angle} onChange={(e) => setAngle(e.target.value)} onBlur={commit} onKeyDown={enter} /></label>
    <label>Length (units)<input type="text" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} onBlur={commit} onKeyDown={enter} /></label>
    <Button onClick={onRemove} aria-label={`Remove arrow ${index}`}>Remove</Button>
  </li>;
}

export interface DrawingKitProps {
  readonly id: string;
  readonly c: Construction;
  /** A practice problem shows the exact value after Check; a question keeps it for the right answer. */
  readonly practice?: boolean;
  /** The second and third rungs of the hint ladder, as the problem words them. */
  readonly rungs?: readonly [string, string];
}
export function DrawingKit({ id, c, practice = false, rungs = ['The arrow and the tool you need are highlighted.', 'The correct arrow is drawn faintly for you to copy.'] }: DrawingKitProps) {
  const all = useDrawings(), history = all.get(id) ?? NEW, made = history.now, s = segmentsOf(made), end = s.points[s.points.length - 1]!;
  const [tool, setTool] = useState<Tool>('arrow'), [angle, setAngle] = useState(''), [length, setLength] = useState('');
  const [from, setFrom] = useState(0), [to, setTo] = useState(-1), [picked, setPicked] = useState<number | null>(null), [measured, setMeasured] = useState('closing');
  const [checked, setChecked] = useState<Made | null>(null), [rung, setRung] = useState(0), [clearing, setClearing] = useState(false);
  const draft = drawnFrom(angle, length), preview = tool === 'arrow' && draft ? segmentAt(end, draft.lengthU, draft.angleDeg) : null;
  const last = to < 0 || to >= s.points.length ? s.points.length - 1 : to, start = from < s.points.length ? from : 0;

  const place = (a: Drawn | null = draft) => {
    if (!a) return;
    change(id, { ...made, arrows: [...made.arrows, a] });
    setAngle(''); setLength('');
  };
  const close = (a: number, b: number) => { if (a !== b) change(id, { ...made, closing: { from: a, to: b } }); };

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

  const fault = markDrawing(c, s.arrows, s.closing, 'unbalance');
  // The faint arrow of the third rung: from where the first wrong arrow starts, or from the end; for the closing side, start to last head.
  const faint = rung < 3 || !fault ? null : fault.arrow ? (() => {
    const t = c.targets[fault.arrow - 1]!, wrongAt = s.arrows.findIndex((a) => !c.targets.some((x) => arrowFits(a, x)));
    return segmentAt(wrongAt < 0 ? end : s.points[wrongAt]!, t.lengthU, t.angleDeg);
  })() : { from: [0, 0] as Point, to: end };
  const wanted: Tool | null = rung >= 2 && fault ? (fault.arrow ? 'arrow' : 'closing') : null;
  const stale = checked !== made;
  const segment = measured === 'closing' ? s.closing : s.arrows[Number(measured)];
  const reading = segment ? `${measured === 'closing' ? 'Closing side' : 'Arrow ' + (Number(measured) + 1)}: length ${fig(lengthOf(segment), 1)} units, direction ${fig(directionOf(segment), 1)}°.` : 'Nothing to measure yet.';
  const words = `Drawing surface. ${made.arrows.length} arrows drawn${s.closing ? ' and the closing side' : ''}. With the Arrow tool: left and right arrow keys turn the arrow, up and down change its length, Enter places it.`;

  return <div className="d07-kit" data-testid={'d07-kit-' + id}>
    <p className="d07-kit-title">Drawing kit</p>
    <div className="d07-kit-views">
      <Sketch c={c} mark={rung >= 2 && fault?.arrow ? fault.arrow : undefined} label={sketchWords(c)} />
      <Surface scaleText={c.scaleText} label={words} testId="d07-surface" handlers={handlers} points={s.points}>
        {(u, rooms, half) => <>
          <Drawing made={made} u={u} rooms={rooms} half={half} faint={faint} />
          {preview ? <g data-preview="true"><Arrow from={flip(preview.from)} to={flip(preview.to)} u={u} colour="var(--muted)" width={2} dash /></g> : null}
        </>}
      </Surface>
    </div>
    {tool === 'arrow' ? <p className="gear-note" data-testid="d07-drag-note">{DRAG_NOTE}</p> : null}
    <div className="d07-tools" role="group" aria-label="Tools">
      {TOOLS.map(([t, name]) => <Button key={t} tone={t === tool ? 'primary' : 'secondary'} aria-pressed={t === tool} data-hint={wanted === t || undefined} onClick={() => { setTool(t); setPicked(null); }}>{name}</Button>)}
    </div>
    {tool === 'arrow' ? <form className="d07-tool" onSubmit={(e) => { e.preventDefault(); place(); }}>
      <label>Direction (°)<input type="text" inputMode="decimal" value={angle} onChange={(e) => setAngle(e.target.value)} data-testid="d07-draw-angle" /></label>
      <label>Length (units)<input type="text" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} data-testid="d07-draw-length" /></label>
      <Button type="submit" aria-disabled={!draft || undefined} data-testid="d07-place">Place arrow {made.arrows.length + 1}</Button>
    </form> : null}
    {tool === 'closing' ? <div className="d07-tool">
      <label>From<select value={start} onChange={(e) => setFrom(Number(e.target.value))} data-testid="d07-from">{s.points.map((_, i) => <option key={i} value={i}>{pointName(i)}</option>)}</select></label>
      <label>To<select value={last} onChange={(e) => setTo(Number(e.target.value))} data-testid="d07-to">{s.points.map((_, i) => <option key={i} value={i}>{pointName(i)}</option>)}</select></label>
      <Button aria-disabled={start === last || undefined} onClick={() => close(start, last)} data-testid="d07-close">Draw closing side</Button>
    </div> : null}
    {tool === 'measure' ? <div className="d07-tool">
      <label>Side<select value={measured} onChange={(e) => setMeasured(e.target.value)} data-testid="d07-side">
        <option value="closing">Closing side</option>{s.arrows.map((_, i) => <option key={i} value={i}>Arrow {i + 1}</option>)}
      </select></label>
      <p role="status" data-testid="d07-measure">{reading}</p>
    </div> : null}
    <div className="d07-tools">
      <Button disabled={!history.past.length} onClick={() => undo(id)} data-testid="d07-kit-undo">Undo</Button>
      <Button disabled={!history.future.length} onClick={() => redo(id)} data-testid="d07-kit-redo">Redo</Button>
      {clearing ? <>
        <Button tone="danger" onClick={() => { change(id, EMPTY); setClearing(false); setRung(0); }} data-testid="d07-clear-yes">Yes, clear the drawing</Button>
        <Button onClick={() => setClearing(false)}>Keep it</Button>
      </> : <Button disabled={!made.arrows.length} onClick={() => setClearing(true)} data-testid="d07-clear">Clear</Button>}
    </div>
    <ul className="d07-list" aria-label="What is drawn">
      {made.arrows.map((a, i) => <Row key={i} index={i + 1} arrow={a} from={s.points[i]!}
        onChange={(next) => change(id, { ...made, arrows: made.arrows.map((x, k) => (k === i ? next : x)) })}
        onRemove={() => change(id, { arrows: made.arrows.filter((_, k) => k !== i), closing: null })} />)}
      {made.closing && s.closing ? <li className="d07-row"><span>Closing side, from {pointName(made.closing.from)} to {pointName(made.closing.to)}</span><Button onClick={() => change(id, { ...made, closing: null })} aria-label="Remove the closing side">Remove</Button></li> : null}
      {!made.arrows.length ? <li>Nothing is drawn yet.</li> : null}
    </ul>
    <div className="d07-tools">
      <Button onClick={() => setChecked(made)} data-testid="d07-kit-check">Check my drawing</Button>
      <Button aria-disabled={rung >= 3 || undefined} onClick={() => setRung(Math.min(3, rung + 1))} data-testid="d07-kit-hint">{rung === 0 ? 'Hint on my drawing' : rung < 3 ? 'More help' : 'All help shown'}</Button>
    </div>
    <div className="d07-feedback" role="status" data-testid="d07-kit-result">
      {stale ? null : <>
        <p>{fault ? fault.message : 'Your arrows and closing side are right. Measure the closing side, turn units into kg·mm with the scale, and type your answers below.'}</p>
        {/* The exact value is an answer of the practice problem: only for a drawing that passes. */}
        {practice && !fault && s.closing ? <p>{drawingSummary(c, s.closing)}</p> : null}
      </>}
    </div>
    {rung > 0 ? <ol className="d07-rungs" data-testid="d07-rungs" aria-live="polite">
      {!fault ? <li>Your drawing passes: nothing to fix.</li> : <>
        <li>{fault.arrow ? arrowHint(c, fault.arrow) : fault.message}</li>
        {rung >= 2 ? <li>{rungs[0]}</li> : null}
        {rung >= 3 ? <li>{rungs[1]}</li> : null}
      </>}
    </ol> : null}
  </div>;
}

// ---- The worked example: the drawing grows with the steps shown --------------------------------------------------------------------------

/** Steps of the worked example before the first arrow: the principle and the values of m r. */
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
  const n = c.targets.length, arrows = Math.max(0, Math.min(n, shown - STEPS_BEFORE)), closed = shown > STEPS_BEFORE + n, balance = shown > STEPS_BEFORE + n + 1;
  const made: Made = { arrows: c.targets.slice(0, arrows).map((t) => ({ lengthU: t.lengthU, angleDeg: t.angleDeg })), closing: closed ? { from: balance ? n : 0, to: balance ? 0 : n } : null };
  return <div className="d07-kit-views" ref={box} data-testid="d07-worked-drawing" data-arrows={arrows}>
    <Sketch c={c} label={sketchWords(c)} />
    <Surface scaleText={c.scaleText} label={label} testId="d07-worked-surface">{(u, rooms, half) => <Drawing made={made} u={u} rooms={rooms} half={half} />}</Surface>
  </div>;
}
