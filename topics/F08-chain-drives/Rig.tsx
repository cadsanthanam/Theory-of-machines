// The drawings of F08: one sprocket with its chain riding on the corners, and the two sprockets of a drive with the pins the chain lies
// on. view.ts lays each one out in millimetres with y upward, from the model's pin positions; this file only turns that into shapes. The
// straight parts of the chain between the two sprockets are not drawn: that geometry belongs to the belt topic (topic SSOT 2.7). `u` is
// stage units per screen pixel.
import type { ReactNode } from 'react';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { driveLayout, sprocketLayout } from './view';
import type { Point } from './view';
import type { Params } from './model';

type Box = { readonly left: number; readonly right: number; readonly bottom: number; readonly top: number };
/** Millimetres with y upward to stage units with y downward. */
function frame(box: Box, width: number) {
  const k = width / (box.right - box.left);
  return { k, width, height: (box.top - box.bottom) * k, at: (p: Point): [number, number] => [(p[0] - box.left) * k, (box.top - p[1]) * k] };
}
type Frame = ReturnType<typeof frame>;
const xy = (p: readonly [number, number]): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const line = (points: readonly (readonly [number, number])[]): string => 'M' + points.map(xy).join('L');

function Stage({ box, label, testId, stageWidth, maxHeight, margins, children }: { box: Box; label: string; testId?: string | undefined; stageWidth: number; maxHeight: number; margins?: (mmPerPixel: number) => { readonly bottom: number; readonly top: number }; children: (f: Frame, u: number) => ReactNode }) {
  // Lettering keeps its size on the screen, so a margin that holds it is worked out from the size the drawing is shown at.
  const { svg, u } = useStageScale(stageWidth), f = frame(margins ? { ...box, ...margins((u * (box.right - box.left)) / stageWidth) } : box, stageWidth);
  return <svg ref={svg} className="vel-stage f08-stage" viewBox={`0 0 ${f.width} ${f.height}`} style={{ maxWidth: (maxHeight * f.width) / f.height }} role="img" aria-label={label} data-testid={testId}>{children(f, u)}</svg>;
}

function Arrow({ from, to, u, colour }: { from: [number, number]; to: [number, number]; u: number; colour: string }) {
  const x = to[0] - from[0], y = to[1] - from[1], n = Math.hypot(x, y);
  if (n < 0.5) return null;
  const dx = x / n, dy = y / n, h = Math.min(10 * u, n * 0.6), base: [number, number] = [to[0] - dx * h, to[1] - dy * h];
  return <g data-arrow="true">
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={colour} strokeWidth={2.4 * u} />
    <path d={line([to, [base[0] - dy * h * 0.5, base[1] + dx * h * 0.5], [base[0] + dy * h * 0.5, base[1] - dx * h * 0.5]]) + 'Z'} fill={colour} />
  </g>;
}

/** The pitch circle, the polygon of pins and the pins. */
function Wheel({ f, u, centreMm, radiusMm, pinsMm, pinMm }: { f: Frame; u: number; centreMm: Point; radiusMm: number; pinsMm: readonly Point[]; pinMm: number }) {
  const c = f.at(centreMm), pins = pinsMm.map(f.at);
  return <g data-wheel="true">
    <circle cx={c[0]} cy={c[1]} r={radiusMm * f.k} fill="var(--surface)" stroke="var(--ground)" strokeWidth={u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <path data-part="polygon" d={line(pins) + 'Z'} fill="none" stroke="var(--coupler)" strokeWidth={2 * u} />
    {pins.map((p, i) => <circle key={i} data-pin="wheel" cx={p[0]} cy={p[1]} r={Math.max(2 * u, pinMm * f.k)} fill="var(--stage)" stroke="var(--coupler)" strokeWidth={1.4 * u} />)}
    <circle cx={c[0]} cy={c[1]} r={3 * u} fill="var(--ground)" />
  </g>;
}

export interface SprocketProps {
  readonly input: Params;
  readonly chiRad: number;
  readonly label: string;
  readonly testId?: string | undefined;
  /** Draw the velocity of the carrying pin, its part along the chain, the speed bar and the height gauge. */
  readonly values: boolean;
}

export function SprocketDrawing({ input, chiRad, label, testId, values }: SprocketProps) {
  const l = sprocketLayout(input, chiRad), R = l.pitchRadiusMm, pitch = Math.hypot(l.pinsMm[0]![0] - l.pinsMm[1]![0], l.pinsMm[0]![1] - l.pinsMm[1]![1]);
  const box: Box = { left: -R - 62, right: R + 66, bottom: -R - 14, top: R + 40 };
  return <Stage box={box} label={label} testId={testId} stageWidth={480} maxHeight={430}>{(f, u) => {
    const at = f.at, centre = at(l.centreMm), carrier = at(l.carrierMm);
    const ringR = Math.max(6 * u, pitch * 0.32 * f.k);
    const gaugeX = f.width - 14 * u, gaugeBase = at([0, R - 30])[1], tall = l.gauge.fullMm * f.k, now = l.gauge.heightMm * f.k;
    return <>
      <Wheel f={f} u={u} centreMm={l.centreMm} radiusMm={R} pinsMm={l.pinsMm} pinMm={pitch * 0.16} />
      <TurnArrow centreMm={[centre[0], -centre[1]]} radiusMm={R * f.k * 0.55} sense={input.driverSpeedRadS === 0 ? 0 : l.sense === 'cw' ? -1 : 1} u={u} />
      <path data-part="strand" d={line([carrier, ...l.strandMm.map(at)])} fill="none" stroke="var(--output)" strokeWidth={3 * u} />
      {l.strandMm.map((p, i) => <circle key={i} data-pin="strand" cx={at(p)[0]} cy={at(p)[1]} r={Math.max(2 * u, pitch * 0.16 * f.k)} fill="var(--stage)" stroke="var(--output)" strokeWidth={1.4 * u} />)}
      <circle data-pin="carrier" cx={carrier[0]} cy={carrier[1]} r={ringR} fill="none" stroke="var(--marker)" strokeWidth={2.4 * u} />
      {values ? <>
        {l.arrows.map((a, i) => <g key={a.key} data-speed={a.key}>
          <Arrow from={at(a.fromMm)} to={at(a.toMm)} u={u} colour={i === 0 ? 'var(--marker)' : 'var(--moving)'} />
          <text x={i === 0 ? at(a.toMm)[0] : f.width - 30 * u} y={i === 0 ? Math.min(at(a.toMm)[1], carrier[1] - ringR) - 7 * u : at(a.fromMm)[1] - 10 * u} fontSize={12 * u} fontWeight={i === 1 ? 700 : 400} textAnchor={i === 0 ? 'start' : 'end'}>{i === 0 ? `pin ${a.label}` : `chain ${a.label}`}</text>
        </g>)}
        <g data-gauge={l.gauge.heightMm.toFixed(3)}>
          <line x1={gaugeX} x2={gaugeX} y1={gaugeBase} y2={gaugeBase - tall} stroke="var(--ground)" strokeWidth={u} />
          {[0, 1].map((i) => <line key={i} x1={gaugeX - 7 * u} x2={gaugeX + 7 * u} y1={gaugeBase - i * tall} y2={gaugeBase - i * tall} stroke="var(--ground)" strokeWidth={u} />)}
          <line x1={gaugeX - 9 * u} x2={gaugeX + 9 * u} y1={gaugeBase - now} y2={gaugeBase - now} stroke="var(--marker)" strokeWidth={3 * u} />
          <text x={f.width - 4} y={gaugeBase + 16 * u} fontSize={11 * u} textAnchor="end">height × {l.gauge.magnification}</text>
        </g>
        <line x1={8} x2={8 + l.scaleBar.lengthMm * f.k} y1={f.height - 6} y2={f.height - 6} stroke="var(--marker)" strokeWidth={3 * u} />
        <text x={8} y={f.height - 10 - 3 * u} fontSize={11 * u}>{l.scaleBar.label}</text>
      </> : null}
    </>;
  }}</Stage>;
}

export interface DriveProps {
  readonly input: Params;
  readonly label: string;
  readonly testId?: string | undefined;
  /** Which tooth numbers are written; the others are shown as a question mark. */
  readonly counted: { readonly driver: boolean; readonly driven: boolean };
  /** The distance between the centres as a number, as the letter C, or not at all. */
  readonly distance: 'value' | 'letter' | 'none';
  /** The turning arrow of the driven sprocket. A problem drawing leaves it out: the sense is asked for. */
  readonly drivenTurn?: boolean;
  /** Plain circles with no pins to count, where the tooth numbers are the unknowns. */
  readonly sketch?: boolean;
  readonly onPick?: ((which: 'driver' | 'driven') => void) | undefined;
}

export function DriveDrawing({ input, label, testId, counted, distance, drivenTurn = true, sketch = false, onPick }: DriveProps) {
  const l = driveLayout(input), r1 = l.driver.pitchRadiusMm, r2 = l.driven.pitchRadiusMm, apart = l.centres.distanceMm;
  const box: Box = { left: -r1 - 24, right: apart + r2 + 16, bottom: -r2, top: r2 };
  return <Stage box={box} label={label} testId={testId} stageWidth={560} maxHeight={360} margins={(px) => ({ bottom: -r2 - 40 * px, top: r2 + 8 + 22 * px })}>{(f, u) => {
    const at = f.at;
    const wheel = (which: 'driver' | 'driven', d: typeof l.driver) => {
      const c = at(d.centreMm), R = d.pitchRadiusMm * f.k;
      return <g data-sprocket={which} {...(onPick ? { onClick: () => onPick(which), style: { cursor: 'pointer' } } : {})}>
        {sketch ? <>
          <circle cx={c[0]} cy={c[1]} r={R} fill="var(--surface)" stroke="var(--coupler)" strokeWidth={2 * u} />
          {/* the chain lies on the half of each circle away from the other sprocket */}
          <path data-part="wrap" d={`M${xy([c[0], c[1] - R])}A${R} ${R} 0 0 ${which === 'driver' ? 0 : 1} ${xy([c[0], c[1] + R])}`} fill="none" stroke="var(--output)" strokeWidth={4 * u} />
          <circle cx={c[0]} cy={c[1]} r={3 * u} fill="var(--ground)" />
        </> : <>
          <Wheel f={f} u={u} centreMm={d.centreMm} radiusMm={d.pitchRadiusMm} pinsMm={d.pinsMm} pinMm={2.5} />
          {d.chainPinsMm.map((p, i) => <circle key={i} data-pin="chain" cx={at(p)[0]} cy={at(p)[1]} r={Math.max(2 * u, 3.4 * f.k)} fill="var(--output)" />)}
        </>}
        {which === 'driver' || drivenTurn ? <TurnArrow centreMm={[c[0], -c[1]]} radiusMm={R * 0.55} sense={d.sense === 'cw' ? -1 : 1} u={u} /> : null}
        <text data-label={which} x={c[0]} y={at([0, -r2])[1] + 18 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle">{counted[which] ? `${d.teeth} teeth` : '? teeth'}</text>
        <text x={c[0]} y={at([0, -r2])[1] + 33 * u} fontSize={11 * u} textAnchor="middle">{which}</text>
      </g>;
    };
    const y = at([0, r2 + 8])[1];
    return <>
      {wheel('driver', l.driver)}
      {wheel('driven', l.driven)}
      {distance === 'none' ? null : <g data-centres="true" stroke="var(--muted)" strokeWidth={u}>
        <line x1={at([0, 0])[0]} x2={at([apart, 0])[0]} y1={y} y2={y} />
        {[0, apart].map((x) => <line key={x} x1={at([x, 0])[0]} x2={at([x, 0])[0]} y1={y - 5 * u} y2={y + 5 * u} />)}
        <text x={(at([0, 0])[0] + at([apart - r2, 0])[0]) / 2} y={y - 5 * u} fontSize={12 * u} textAnchor="middle" stroke="none">{distance === 'value' ? l.centres.label : 'C'}</text>
      </g>}
    </>;
  }}</Stage>;
}
