// The drawings of F07: the block brake and its lever, the band brake and the rope brake. view.ts lays each one out in millimetres with y
// upward, from the model's forces and tensions; this file only turns that into shapes. `u` is stage units per screen pixel.
import type { ReactNode } from 'react';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { bandLayout, blockLayout, forceText, ropeLayout, scaleBarText, tensionAt } from './view';
import type { Arrow as ForceArrow, Box, Point } from './view';
import type { BandInput, BlockInput, DrumSense } from './model';

/** Which way the arrow on a drum is drawn: `both` when a problem asks for both, `hidden` when it would give the answer. */
export type Turning = DrumSense | 'both' | 'hidden';

/** Millimetres with y upward to stage units with y downward. */
function frame(box: Box, width: number, pad: number) {
  const k = (width - 2 * pad) / (box.right - box.left);
  return {
    k, width, height: (box.top - box.bottom) * k + 2 * pad,
    at: (p: Point): [number, number] => [(p[0] - box.left) * k + pad, (box.top - p[1]) * k + pad],
  };
}
type Frame = ReturnType<typeof frame>;
const xy = (p: readonly [number, number]): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const line = (points: readonly (readonly [number, number])[]): string => 'M' + points.map(xy).join('L');

/** The drawing box. A tall drawing is made narrower, so that it is never taller than the screen can show. */
function Stage({ box, label, testId, children, stageWidth = 520, maxHeight = 520, fixedWidth }: { box: Box; label: string; testId?: string | undefined; children: (f: Frame, u: number) => ReactNode; stageWidth?: number; maxHeight?: number; fixedWidth?: boolean }) {
  const f = frame(box, stageWidth, 26), { svg, u } = useStageScale(f.width);
  return <svg ref={svg} className="vel-stage f07-stage" viewBox={`0 0 ${f.width} ${f.height}`} style={{ maxWidth: fixedWidth ? stageWidth : (maxHeight * f.width) / f.height }} role="img" aria-label={label} data-testid={testId}>{children(f, u)}</svg>;
}

/** A force arrow, `from` and `to` in stage units, drawn solid, dashed or dotted. A pull by hand has a grip mark at its tail. */
function Force({ from, to, u, kind, colour, grip }: { from: [number, number]; to: [number, number]; u: number; kind: ForceArrow['line']; colour: string; grip?: boolean }) {
  const x = to[0] - from[0], y = to[1] - from[1], n = Math.hypot(x, y);
  if (n < 0.5) return null;
  const dx = x / n, dy = y / n, h = Math.min(9 * u, n * 0.6), base: [number, number] = [to[0] - dx * h, to[1] - dy * h];
  return <g data-arrow="true">
    {/* The grip lies behind the tail, so that the whole of a short arrow is still seen. */}
    {grip ? <rect data-grip="true" x={from[0] - 6 * u} y={from[1] - (dy > 0 ? 5 : 0) * u} width={12 * u} height={5 * u} rx={2 * u} fill={colour} /> : null}
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={colour} strokeWidth={2.4 * u} {...(kind === 'solid' ? {} : { strokeDasharray: kind === 'dashed' ? `${7 * u} ${4 * u}` : `${2.4 * u} ${3 * u}` })} />
    <path d={line([to, [base[0] - dy * h * 0.5, base[1] + dx * h * 0.5], [base[0] + dy * h * 0.5, base[1] - dx * h * 0.5]]) + 'Z'} fill={colour} />
  </g>;
}

/** The drum, its axle and the arrow or arrows for the way it turns. */
function Drum({ f, u, centreMm, radiusMm, turning }: { f: Frame; u: number; centreMm: Point; radiusMm: number; turning: Turning }) {
  const c = f.at(centreMm), r = radiusMm * f.k;
  return <g data-turning={turning}>
    <circle cx={c[0]} cy={c[1]} r={r} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.5 * u} />
    <circle cx={c[0]} cy={c[1]} r={3 * u} fill="var(--ground)" />
    {turning === 'ccw' ? <TurnArrow centreMm={[c[0], -c[1]]} radiusMm={r * 0.6} sense={1} u={u} />
      : turning === 'cw' ? <TurnArrow centreMm={[c[0], -c[1]]} radiusMm={r * 0.6} sense={-1} u={u} />
      : turning === 'both' ? <>
        <TurnArrow centreMm={[c[0], -c[1]]} radiusMm={r * 0.6} sense={1} u={u} middleRad={Math.PI} />
        <TurnArrow centreMm={[c[0], -c[1]]} radiusMm={r * 0.6} sense={-1} u={u} middleRad={0} />
      </> : null}
  </g>;
}

/** The pivot: a pin on a small base. */
function Pivot({ at, u }: { at: [number, number]; u: number }) {
  return <g data-pivot="true">
    <path d={line([at, [at[0] - 8 * u, at[1] + 13 * u], [at[0] + 8 * u, at[1] + 13 * u]]) + 'Z'} fill="var(--ground)" />
    <circle cx={at[0]} cy={at[1]} r={4 * u} fill="var(--surface)" stroke="var(--ground)" strokeWidth={2 * u} />
  </g>;
}

const COLOUR: Readonly<Record<ForceArrow['key'], string>> = {
  pull: 'var(--marker)', normal: 'var(--moving)', frictionOnBlock: 'var(--output)', frictionOnDrum: 'var(--output)', pivot: 'var(--coupler)',
};
const SHORT: Readonly<Record<ForceArrow['key'], string>> = { pull: 'F', normal: 'N', frictionOnBlock: 'on block', frictionOnDrum: 'on drum', pivot: 'pin' };

/** The length of an arrow that shows a direction only. */
const PLAIN_MM = 50;

export interface BlockProps {
  readonly input: BlockInput;
  readonly label: string;
  readonly testId?: string | undefined;
  /** The frame to draw in; by default the drawing's own. A given frame keeps one scale on the screen whatever its height. */
  readonly box?: Box | undefined;
  /**
   * `all`: every force on the block and the drum to the one scale. `lever`: the lever with its block taken alone, with every force on
   * it, the pivot pin's included. `none`: only the pull, at a fixed length and with no value.
   */
  readonly forces: 'all' | 'lever' | 'none';
  readonly values?: boolean;
  /** Draw N and the friction at one length, so that the drawing shows which way they act and not how large they are. */
  readonly directionsOnly?: boolean;
  readonly dims?: boolean;
  /** Mark the three distances of the lever with their letters only. */
  readonly arms?: boolean;
  readonly turning: Turning;
}

export function BlockDrawing({ input, label, testId, box, forces, values, directionsOnly, dims, arms, turning }: BlockProps) {
  const l = blockLayout(input), lever = forces === 'lever', own = box ?? l.bounds;
  const reach = Math.max(120, l.pullPointMm[0] * 0.12);
  /** An arrow that shows a direction only is drawn at one length, whatever its size. */
  const plain = (q: ForceArrow): ForceArrow => {
    const x = q.toMm[0] - q.fromMm[0], y = q.toMm[1] - q.fromMm[1], n = Math.hypot(x, y);
    return !directionsOnly || q.key === 'pull' || n === 0 ? q : { ...q, toMm: [q.fromMm[0] + (PLAIN_MM * x) / n, q.fromMm[1] + (PLAIN_MM * y) / n] };
  };
  const shown = forces === 'none' ? [] : (lever ? [...l.arrows.filter((a) => a.key !== 'frictionOnDrum'), ...l.pivotArrow] : l.arrows).map(plain);
  const pin = shown.find((q) => q.key === 'pivot');
  const wanted: Box = {
    left: Math.min(own.left, lever ? -110 : -40), right: Math.max(own.right, l.pullPointMm[0] + 60),
    bottom: lever ? Math.min(l.contactMm[1] - 40, l.pullPointMm[1] - reach - 30, pin ? pin.toMm[1] - 30 : 0) - 30 : forces === 'none' ? Math.min(own.bottom, l.pullPointMm[1] - reach) : own.bottom,
    top: Math.max(lever ? Math.max(...shown.map((a) => a.toMm[1]), l.blockTopMm) : own.top, l.blockTopMm) + (dims || arms ? 150 : 40),
  };
  return <Stage box={wanted} label={label} testId={testId} maxHeight={lever ? 360 : 520} fixedWidth={box !== undefined}>{(f, u) => {
    const at = f.at, pivot = at(l.pivotMm), contact = at(l.contactMm), end = at(l.pullPointMm);
    const top = at([0, l.blockTopMm])[1], half = Math.max(16 * u, l.drum.radiusMm * f.k * 0.34), blockHeight = contact[1] - top;
    const shoe = 60 * f.k;
    /** The dimension lines stand above the brake: the longest highest. */
    const row = (i: number) => at([0, Math.max(l.blockTopMm, 0)])[1] - (16 + 20 * i) * u;
    const [a, b, c] = l.dimensions;
    return <>
      {lever ? null : <Drum f={f} u={u} centreMm={l.drum.centreMm} radiusMm={l.drum.radiusMm} turning={turning} />}
      {/* A block far below the lever hangs from it on a stem. */}
      {blockHeight > shoe ? <line data-part="stem" x1={contact[0]} x2={contact[0]} y1={top} y2={contact[1] - shoe} stroke="var(--ground)" strokeWidth={7 * u} /> : null}
      <rect data-part="block" x={contact[0] - half} y={contact[1] - Math.min(shoe, Math.max(2 * u, blockHeight))} width={2 * half} height={Math.min(shoe, Math.max(2 * u, blockHeight))} rx={2 * u} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.6 * u} />
      <path data-part="lever" d={line(l.leverMm.map(at))} fill="none" stroke="var(--ground)" strokeWidth={5 * u} strokeLinejoin="round" />
      <Pivot at={pivot} u={u} />
      {forces === 'none' ? <Force from={end} to={[end[0], end[1] + reach * f.k]} u={u} kind="solid" colour={COLOUR.pull} grip /> : null}
      {forces === 'none' ? <text x={end[0] - 6 * u} y={end[1] + reach * f.k} fontSize={13 * u} fontWeight={700} textAnchor="end">F</text> : null}
      {shown.map((q) => {
        const rub = shown.find((a) => a.key === 'frictionOnBlock'), rubRight = rub !== undefined && rub.toMm[0] > rub.fromMm[0];
        /** The row of the pin's name: under its arrow, and clear of the pivot. The friction name under a block goes a row lower if it would share it. */
        const pinRow = pin ? Math.max(at(pin.toMm)[1] + 13 * u, pivot[1] + 26 * u) : -Infinity;
        const under = Math.abs(contact[1] + 16 * u - pinRow) < 16 * u ? pinRow + 16 * u : contact[1] + 16 * u;
        const from = at(q.fromMm), to = at(q.toMm), rightward = to[0] >= from[0];
        const name = values ? (q.key === 'pull' ? `F = ${q.newtons} N` : q.key === 'normal' ? `N = ${forceText(q.newtons)}` : `${SHORT[q.key]} ${forceText(q.newtons)}`) : SHORT[q.key];
        // The friction labels start outside the block, one above its face and one below, clear of the lever.
        // On a narrow screen the pull's name stands above its end of the lever and N's above the friction names, so that none covers another.
        // With the lever taken alone there is no drum: the pull is named under its arrow and the friction under the block.
        const spot: { x: number; y: number; anchor: 'start' | 'end' | 'middle' } = q.key === 'pull' ? { x: from[0] + 4 * u, y: lever ? to[1] + 14 * u : from[1] - 9 * u, anchor: 'end' }
          : q.key === 'normal' ? { x: to[0] + 6 * u, y: Math.min(to[1] + 2 * u, contact[1] - (rubRight && !lever ? 23 : 17) * u), anchor: 'start' }
          : q.key === 'pivot' ? { x: to[0] - (rightward ? 0 : 8 * u), y: pinRow, anchor: rightward ? 'middle' : 'start' }
          : lever ? { x: contact[0], y: under, anchor: 'middle' }
          : { x: contact[0] + (rightward ? 1 : -1) * (half + 6 * u), y: from[1] + (q.key === 'frictionOnBlock' ? -1 * u : 13 * u), anchor: rightward ? 'start' : 'end' };
        return <g key={q.key} data-force={q.key} data-newtons={directionsOnly ? undefined : q.newtons}>
          <Force from={from} to={to} u={u} kind={q.line} colour={COLOUR[q.key]} grip={q.key === 'pull'} />
          <text x={spot.x} y={spot.y} fontSize={12 * u} textAnchor={spot.anchor}>{name}</text>
        </g>;
      })}
      {dims ? <g data-dims="true" stroke="var(--muted)" strokeWidth={u}>
        {[a!, b!].map((d, i) => { const y = row(i === 0 ? 1 : 0), x0 = at(d.fromMm)[0], x1 = at(d.toMm)[0]; return <g key={d.key}>
          <line x1={x0} x2={x1} y1={y} y2={y} /><line x1={x0} x2={x0} y1={y - 4 * u} y2={y + 4 * u} /><line x1={x1} x2={x1} y1={y - 4 * u} y2={y + 4 * u} />
          <text x={(x0 + x1) / 2} y={y - 4 * u} fontSize={11 * u} textAnchor="middle" stroke="none">{d.text}</text>
        </g>; })}
        <line x1={contact[0] + half + 8 * u} x2={contact[0] + half + 8 * u} y1={at(c!.fromMm)[1]} y2={contact[1]} />
        <line x1={contact[0]} x2={contact[0] + half + 12 * u} y1={contact[1]} y2={contact[1]} strokeDasharray={`${3 * u} ${3 * u}`} />
        <text x={contact[0] + half + 12 * u} y={(at(c!.fromMm)[1] + contact[1]) / 2 + 12 * u} fontSize={11 * u} stroke="none">{c!.text}</text>
        {lever ? null : <text x={at(l.drum.centreMm)[0]} y={at(l.drum.centreMm)[1] + 18 * u} fontSize={11 * u} textAnchor="middle" stroke="none">r = {Math.round(l.drum.radiusMm)} mm</text>}
      </g> : null}
      {arms ? <g data-arms="true" stroke="var(--muted)" strokeWidth={u}>
        {/* a and b stand above the lever; a is lettered near the pull, clear of the name of N. */}
        {[{ d: a!, i: 1, at: l.contactMm[0] + 0.85 * (l.pullPointMm[0] - l.contactMm[0]) }, { d: b!, i: 0, at: l.contactMm[0] / 2 }].map(({ d, i, at: middle }) => { const y = row(i), x0 = at(d.fromMm)[0], x1 = at(d.toMm)[0]; return <g key={d.key}>
          <line x1={x0} x2={x1} y1={y} y2={y} /><line x1={x0} x2={x0} y1={y - 4 * u} y2={y + 4 * u} /><line x1={x1} x2={x1} y1={y - 4 * u} y2={y + 4 * u} />
          <text data-arm={d.key} x={at([middle, 0])[0]} y={y - 4 * u} fontSize={12 * u} textAnchor="middle" stroke="none">{d.key}</text>
        </g>; })}
        {/* c stands beside the block, on the side away from the name of the friction on it: from the pivot's height down to the face. */}
        {(() => {
          const rub = shown.find((q) => q.key === 'frictionOnBlock'), side = rub && rub.toMm[0] > rub.fromMm[0] ? -1 : 1;
          const x = contact[0] + side * (half + 8 * u), y0 = pivot[1], y1 = contact[1];
          return <g><line x1={x} x2={x} y1={y0} y2={y1} /><line x1={x - 4 * u} x2={x + 4 * u} y1={y0} y2={y0} /><line x1={x - 4 * u} x2={x + 4 * u} y1={y1} y2={y1} />
            <text data-arm="c" x={x + side * 6 * u} y={y1 - 2 * u} fontSize={12 * u} textAnchor={side > 0 ? 'start' : 'end'} stroke="none">c</text></g>;
        })()}
      </g> : null}
      {values && forces !== 'none' ? <g data-scale="true">
        <line x1={8} x2={8 + l.scaleBarMm * f.k} y1={f.height - 6} y2={f.height - 6} stroke="var(--marker)" strokeWidth={3 * u} />
        <text x={8} y={f.height - 10 - 3 * u} fontSize={11 * u}>{scaleBarText('block')}</text>
      </g> : null}
    </>;
  }}</Stage>;
}

export interface BandProps {
  readonly input: BandInput;
  readonly label: string;
  readonly testId?: string | undefined;
  /** Say which straight part is tight and which slack, and draw the band as thick as its tension. */
  readonly tensions?: boolean;
  readonly values?: boolean;
  /** The marker, at this step of the wrap counted from the slack end. */
  readonly markerStep?: number | undefined;
  readonly turning: Turning;
}

export function BandDrawing({ input, label, testId, tensions, values, markerStep, turning }: BandProps) {
  const l = bandLayout(input), c = l.drum.centreMm, r = l.drum.radiusMm;
  const grow = 40, box: Box = { left: l.bounds.left - grow, right: l.bounds.right + 30, bottom: l.bounds.bottom - grow, top: l.bounds.top + grow };
  return <Stage box={box} label={label} testId={testId}>{(f, u) => {
    const at = f.at, centre = at(c), thick = (widthMm: number) => (tensions ? widthMm * f.k : 5 * u);
    /** A point of the band moved outwards from the drum's centre. */
    const out = (p: Point, by: number): [number, number] => {
      const q = at(p), d = Math.hypot(q[0] - centre[0], q[1] - centre[1]) || 1;
      return [q[0] + ((q[0] - centre[0]) / d) * by, q[1] + ((q[1] - centre[1]) / d) * by];
    };
    const inner = l.wrap.map((w) => at(w.atMm)), outer = l.wrap.map((w) => out(w.atMm, thick(w.widthMm)));
    const run = (s: typeof l.pinRun, which: 'pin' | 'lever') => {
      const from = at(s.fromMm), to = at(s.toMm), t = thick(s.widthMm), far = out(s.toMm, t), shift: [number, number] = [far[0] - to[0], far[1] - to[1]];
      return <path data-run={which} data-width={s.widthMm.toFixed(2)} d={line([from, to, [to[0] + shift[0], to[1] + shift[1]], [from[0] + shift[0], from[1] + shift[1]]]) + 'Z'} fill="var(--coupler)" />;
    };
    const marker = markerStep === undefined ? null : tensionAt(input, markerStep), spot = marker ? at(l.markerMm(marker.psiRad)) : null;
    const pinMid = at([(l.pinRun.fromMm[0] + l.pinRun.toMm[0]) / 2, (l.pinRun.fromMm[1] + l.pinRun.toMm[1]) / 2]);
    const leverMid = at([(l.leverRun.fromMm[0] + l.leverRun.toMm[0]) / 2, (l.leverRun.fromMm[1] + l.leverRun.toMm[1]) / 2]);
    return <>
      <Drum f={f} u={u} centreMm={c} radiusMm={r} turning={turning} />
      <path data-band="wrap" d={line([...outer, ...[...inner].reverse()]) + 'Z'} fill="var(--coupler)" />
      {run(l.pinRun, 'pin')}{run(l.leverRun, 'lever')}
      <path data-part="lever" d={line(l.leverMm.map(at))} fill="none" stroke="var(--ground)" strokeWidth={5 * u} />
      <Pivot at={at(l.pivotMm)} u={u} />
      {l.arrows.map((q) => <g key={q.key}><Force from={at(q.fromMm)} to={at(q.toMm)} u={u} kind={q.line} colour={COLOUR.pull} grip />
        <text x={at(q.toMm)[0] - 6 * u} y={at(q.toMm)[1] + 6 * u} fontSize={12 * u} textAnchor="end">{values ? `F = ${q.newtons} N` : 'F'}</text></g>)}
      {l.arrows.length === 0 ? <><Force from={at(l.pullPointMm)} to={[at(l.pullPointMm)[0], at(l.pullPointMm)[1] + 26 * u]} u={u} kind="solid" colour={COLOUR.pull} grip />
        <text x={at(l.pullPointMm)[0] - 6 * u} y={at(l.pullPointMm)[1] + 26 * u} fontSize={12 * u} textAnchor="end">F</text></> : null}
      {/* Both ends are always named; with the tensions on, each name has "tight" or "slack" under it. */}
      <text data-end="pin" x={pinMid[0] - (tensions ? 16 : 6) * u} y={pinMid[1] + 14 * u} fontSize={12 * u} textAnchor="end">pin end</text>
      <text data-end="lever" x={leverMid[0] + (tensions ? 10 : 8) * u} y={leverMid[1]} fontSize={12 * u}>lever end</text>
      {tensions ? <>
        <text data-label="pin" x={pinMid[0] - 16 * u} y={pinMid[1] + 33 * u} fontSize={12 * u} fontWeight={700} textAnchor="end">{l.pinRun.label}</text>
        <text data-label="lever" x={leverMid[0] + 10 * u} y={leverMid[1] + 18 * u} fontSize={12 * u} fontWeight={700}>{l.leverRun.label}</text>
      </> : null}
      {marker && spot ? <g data-marker={marker.psiDeg.toFixed(2)}>
        <line x1={centre[0]} y1={centre[1]} x2={spot[0]} y2={spot[1]} stroke="var(--marker)" strokeWidth={1.4 * u} />
        <circle cx={spot[0]} cy={spot[1]} r={6 * u} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5 * u} />
        {values ? <text x={centre[0]} y={centre[1] - 14 * u} fontSize={12 * u} textAnchor="middle" data-label="marker">{forceText(marker.tensionN)}</text> : null}
      </g> : null}
      {values ? <g data-scale="true">
        <line x1={8} x2={8 + l.scaleBarMm * f.k} y1={f.height - 6} y2={f.height - 6} stroke="var(--marker)" strokeWidth={3 * u} />
        <text x={8} y={f.height - 10 - 3 * u} fontSize={11 * u}>{scaleBarText('band')}</text>
      </g> : null}
    </>;
  }}</Stage>;
}

export function RopeDrawing({ weightN, label, testId }: { weightN: number; label: string; testId?: string | undefined }) {
  const l = ropeLayout(weightN), R = l.rope.radiusMm, floor = l.floorMm, D = l.drum.radiusMm;
  const box: Box = { left: -R - 420, right: R + 420, bottom: floor - 90, top: R + 90 };
  return <Stage box={box} label={label} testId={testId} maxHeight={460}>{(f, u) => {
    const at = f.at, centre = at([0, 0]), width = Math.max(3 * u, l.rope.widthMm * f.k);
    const left = at(l.balance.fromMm), right = at(l.weight.fromMm), down = at(l.weight.toMm), ground = at([0, floor]);
    const box2 = 34 * u;
    return <>
      <line x1={0} x2={f.width} y1={ground[1]} y2={ground[1]} stroke="var(--ground)" strokeWidth={2 * u} />
      <Drum f={f} u={u} centreMm={[0, 0]} radiusMm={D} turning={l.drum.sense} />
      <circle data-rope="turn" cx={centre[0]} cy={centre[1]} r={R * f.k} fill="none" stroke="var(--coupler)" strokeWidth={width} />
      <line data-rope="weight" x1={right[0]} y1={right[1]} x2={down[0]} y2={down[1]} stroke="var(--coupler)" strokeWidth={width} />
      <rect x={down[0] - box2 / 2} y={down[1]} width={box2} height={box2} fill="var(--moving)" />
      <line data-rope="balance" x1={left[0]} y1={left[1]} x2={left[0]} y2={ground[1] - 46 * u} stroke="var(--coupler)" strokeWidth={width} />
      <rect x={left[0] - 9 * u} y={ground[1] - 46 * u} width={18 * u} height={34 * u} rx={4 * u} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.6 * u} />
      <line x1={left[0]} x2={left[0]} y1={ground[1] - 12 * u} y2={ground[1]} stroke="var(--ground)" strokeWidth={2 * u} />
      <text data-label="weight" x={down[0] - box2 / 2 - 4 * u} y={down[1] + box2 / 2} fontSize={12 * u} fontWeight={700} textAnchor="end">{l.weight.label}</text>
      <text data-label="spring" x={left[0] + 13 * u} y={ground[1] - 26 * u} fontSize={12 * u} fontWeight={700}>{l.balance.label}</text>
      <text x={centre[0]} y={centre[1] + 18 * u} fontSize={11 * u} textAnchor="middle">{l.labels.drum}</text>
      {/* Below the drum, where the rope is straight and nothing crosses its name. */}
      <text x={left[0] + 8 * u} y={centre[1] + R * f.k + 16 * u} fontSize={11 * u}>{l.labels.rope}</text>
    </>;
  }}</Stage>;
}

/** The lever of the band brake taken alone: the pull, the band's pull on its lever end and the pin. Arrows show directions only. */
export function BandLeverFree({ input, label }: { input: BandInput; label: string }) {
  const l = bandLayout(input), a = l.pullPointMm[0], b = l.leverRun.fromMm[0], long = 110;
  const box: Box = { left: -70, right: a + 50, bottom: -long - 40, top: long + 40 };
  return <Stage box={box} label={label} maxHeight={260}>{(f, u) => {
    const at = f.at, pivot = at(l.pivotMm), foot = at([b, 0]), end = at([a, 0]);
    return <>
      <path data-part="lever" d={line(l.leverMm.map(at))} fill="none" stroke="var(--ground)" strokeWidth={5 * u} />
      <Pivot at={pivot} u={u} />
      <g data-force="pull"><Force from={end} to={at([a, -long])} u={u} kind="solid" colour={COLOUR.pull} grip />
        <text x={end[0] - 7 * u} y={at([a, -long])[1]} fontSize={12 * u} textAnchor="end">F</text></g>
      <g data-force="tension"><Force from={foot} to={at([b, long])} u={u} kind="solid" colour="var(--coupler)" />
        <text x={foot[0] + 8 * u} y={at([b, long])[1] + 10 * u} fontSize={12 * u}>T, band at the lever end</text></g>
      <text x={pivot[0] - 8 * u} y={pivot[1] + 28 * u} fontSize={12 * u}>pin at O: no moment</text>
    </>;
  }}</Stage>;
}

/** The rope of the rope brake taken alone: the two readings pulling down and the drum's friction along it. Directions only. */
export function RopeFree({ weightN, label }: { weightN: number; label: string }) {
  const l = ropeLayout(weightN), R = l.rope.radiusMm;
  const box: Box = { left: -R - 180, right: R + 180, bottom: -1.9 * R, top: R + 250 };
  return <Stage box={box} label={label} maxHeight={320}>{(f, u) => {
    const at = f.at, centre = at([0, 0]), long = 0.75 * R;
    return <>
      <circle data-rope="turn" cx={centre[0]} cy={centre[1]} r={R * f.k} fill="none" stroke="var(--coupler)" strokeWidth={4 * u} />
      <circle cx={centre[0]} cy={centre[1]} r={2.5 * u} fill="var(--ground)" />
      {([['W', R, 1.2], ['S', -R, 0.8]] as const).map(([name, x, share]) => <g key={name} data-force={name}>
        <Force from={at([x, 0])} to={at([x, -long * share])} u={u} kind="solid" colour="var(--moving)" />
        <text x={at([x, 0])[0]} y={at([x, -long * share])[1] + 14 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle">{name}</text></g>)}
      {/* The drum turns counter-clockwise, and drags the rope the same way round. */}
      {[45, 90, 135, 270].map((deg) => {
        const t = (deg * Math.PI) / 180, on: Point = [(R + 70) * Math.cos(t), (R + 70) * Math.sin(t)], half = 0.2 * R;
        return <g key={deg} data-force="friction"><Force from={at([on[0] + half * Math.sin(t), on[1] - half * Math.cos(t)])} to={at([on[0] - half * Math.sin(t), on[1] + half * Math.cos(t)])} u={u} kind="dotted" colour="var(--output)" /></g>;
      })}
      <text x={centre[0]} y={at([0, R + 170])[1]} fontSize={12 * u} textAnchor="middle">friction from the drum</text>
    </>;
  }}</Stage>;
}
