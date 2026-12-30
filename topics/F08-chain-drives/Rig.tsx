// The drawings of F08: one sprocket with its chain riding on the corners, and the two sprockets of a drive with the pins the chain lies
// on. view.ts lays each one out in millimetres with y upward, from the model's pin positions; this file only turns that into shapes. The
// straight parts of the chain between the two sprockets are not drawn: that geometry belongs to the belt topic (topic SSOT 2.7). `u` is
// stage units per screen pixel.
import type { ReactNode } from 'react';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { driveLayout, numberedLayout, pitchLayout, sprocketLayout, threeLayout, toothRad } from './view';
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

/** The sketched teeth, the pitch circle, the polygon of pins and the pins. */
function Wheel({ f, u, centreMm, radiusMm, pinsMm, teethMm, pinMm }: { f: Frame; u: number; centreMm: Point; radiusMm: number; pinsMm: readonly Point[]; teethMm: readonly Point[]; pinMm: number }) {
  const c = f.at(centreMm), pins = pinsMm.map(f.at);
  return <g data-wheel="true">
    <path data-part="teeth" d={line(teethMm.map(f.at)) + 'Z'} fill="var(--surface)" stroke="var(--muted)" strokeWidth={u} strokeLinejoin="round" />
    <circle cx={c[0]} cy={c[1]} r={radiusMm * f.k} fill="none" stroke="var(--ground)" strokeWidth={u} strokeDasharray={`${5 * u} ${4 * u}`} />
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
      <Wheel f={f} u={u} centreMm={l.centreMm} radiusMm={R} pinsMm={l.pinsMm} teethMm={l.teethMm} pinMm={pitch * 0.16} />
      <TurnArrow centreMm={[centre[0], -centre[1]]} radiusMm={R * f.k * 0.55} sense={input.driverSpeedRadS === 0 ? 0 : l.sense === 'cw' ? -1 : 1} u={u} />
      <path data-part="strand" d={line([carrier, ...l.strandMm.map(at)])} fill="none" stroke="var(--output)" strokeWidth={3 * u} />
      {l.strandMm.map((p, i) => <circle key={i} data-pin="strand" cx={at(p)[0]} cy={at(p)[1]} r={Math.max(2 * u, pitch * 0.16 * f.k)} fill="var(--stage)" stroke="var(--output)" strokeWidth={1.4 * u} />)}
      <circle data-pin="carrier" cx={carrier[0]} cy={carrier[1]} r={ringR} fill="none" stroke="var(--marker)" strokeWidth={2.4 * u} />
      {values ? <>
        {l.arrows.map((a, i) => <g key={a.key} data-speed={a.key}>
          <Arrow from={at(a.fromMm)} to={at(a.toMm)} u={u} colour={i === 0 ? 'var(--marker)' : 'var(--moving)'} />
          <text x={i === 0 ? at(a.toMm)[0] : f.width - 30 * u} y={i === 0 ? Math.min(at(a.toMm)[1], carrier[1] - ringR) - 21 * u : at(a.fromMm)[1] - 10 * u} fontSize={12 * u} fontWeight={i === 1 ? 700 : 400} textAnchor={i === 0 ? 'start' : 'end'}>{i === 0 ? `pin ${a.label}` : `chain ${a.label}`}</text>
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
  /** Givens written above the drive. */
  readonly given?: readonly string[];
  /** Ring the pin at the top of the driver, which carries the chain, and draw its level velocity. */
  readonly carrying?: boolean;
  readonly onPick?: ((which: 'driver' | 'driven') => void) | undefined;
}

export function DriveDrawing({ input, label, testId, counted, distance, drivenTurn = true, sketch = false, given = [], carrying = false, onPick }: DriveProps) {
  // with the carrying pin asked for, the driver is shown half a tooth past a change of pin, so that one pin stands at its top
  const l = driveLayout(input, carrying ? toothRad(input.driverTeeth) / 2 : 0), r1 = l.driver.pitchRadiusMm, r2 = l.driven.pitchRadiusMm, apart = l.centres.distanceMm;
  const box: Box = { left: -r1 - 24, right: apart + r2 + 16, bottom: -r2 - 6, top: r2 };
  return <Stage box={box} label={label} testId={testId} stageWidth={560} maxHeight={360} margins={(px) => ({ bottom: -r2 - 6 - 40 * px, top: r2 + 10 + (distance === 'none' ? 0 : 22 * px) + 18 * px * given.length })}>{(f, u) => {
    const at = f.at;
    const wheel = (which: 'driver' | 'driven', d: typeof l.driven) => {
      const c = at(d.centreMm), R = d.pitchRadiusMm * f.k;
      // a tap anywhere from the top of the sprocket to its labels counts it, and never less than 44 pixels across
      const reach = Math.max(R, 22 * u);
      return <g data-sprocket={which} {...(onPick ? { onClick: () => onPick(which), style: { cursor: 'pointer' } } : {})}>
        {onPick ? <rect data-part="tap" x={c[0] - reach} y={c[1] - reach} width={2 * reach} height={at([0, -r2])[1] + 36 * u - (c[1] - reach)} fill="transparent" /> : null}
        {sketch ? <>
          <circle cx={c[0]} cy={c[1]} r={R} fill="var(--surface)" stroke="var(--coupler)" strokeWidth={2 * u} />
          {/* the chain lies on the half of each circle away from the other sprocket */}
          <path data-part="wrap" d={`M${xy([c[0], c[1] - R])}A${R} ${R} 0 0 ${which === 'driver' ? 0 : 1} ${xy([c[0], c[1] + R])}`} fill="none" stroke="var(--output)" strokeWidth={4 * u} />
          <circle cx={c[0]} cy={c[1]} r={3 * u} fill="var(--ground)" />
        </> : <>
          <Wheel f={f} u={u} centreMm={d.centreMm} radiusMm={d.pitchRadiusMm} pinsMm={d.pinsMm} teethMm={d.teethMm} pinMm={2.5} />
          {d.chainPinsMm.map((p, i) => <circle key={i} data-pin="chain" cx={at(p)[0]} cy={at(p)[1]} r={Math.max(2 * u, 3.4 * f.k)} fill="var(--output)" />)}
        </>}
        {which === 'driver' || drivenTurn ? <TurnArrow centreMm={[c[0], -c[1]]} radiusMm={R * 0.55} sense={d.sense === 'cw' ? -1 : 1} u={u} /> : null}
        <text data-label={which} x={c[0]} y={at([0, -r2])[1] + 18 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle">{counted[which] ? `${d.teeth} teeth` : sketch ? `z${which === 'driver' ? '₁' : '₂'} = ?` : '? teeth'}</text>
        <text x={c[0]} y={at([0, -r2])[1] + 33 * u} fontSize={11 * u} textAnchor="middle">{which}</text>
      </g>;
    };
    const y = at([0, r2 + 10])[1];
    return <>
      {wheel('driver', l.driver)}
      {wheel('driven', l.driven)}
      {carrying ? <g data-part="carrying">
        <circle cx={at(l.driver.carrierMm)[0]} cy={at(l.driver.carrierMm)[1]} r={Math.max(5 * u, 5.5 * f.k)} fill="none" stroke="var(--marker)" strokeWidth={2 * u} />
        <Arrow from={at(l.driver.carrierMm)} to={at([l.driver.carrierMm[0] - 0.9 * r1, l.driver.carrierMm[1]])} u={u} colour="var(--marker)" />
      </g> : null}
      {given.map((words, i) => <text key={words} data-given="true" x={4} y={(14 + 17 * i) * u} fontSize={12 * u}>{words}</text>)}
      {distance === 'none' ? null : <g data-centres="true" stroke="var(--muted)" strokeWidth={u}>
        <line x1={at([0, 0])[0]} x2={at([apart, 0])[0]} y1={y} y2={y} />
        {[0, apart].map((x) => <line key={x} x1={at([x, 0])[0]} x2={at([x, 0])[0]} y1={y - 5 * u} y2={y + 5 * u} />)}
        <text x={(at([0, 0])[0] + at([apart - r2, 0])[0]) / 2} y={y - 5 * u} fontSize={12 * u} textAnchor="middle" stroke="none">{distance === 'value' ? l.centres.label : 'C'}</text>
      </g>}
    </>;
  }}</Stage>;
}

/** The first idea: one side of the polygon marked p, the arc crossed out, and the radius and half angle of half a side. */
export function PitchDrawing({ label }: { label: string }) {
  const l = pitchLayout(), R = l.pitchRadiusMm, out = R + 28;
  return <Stage box={{ left: -out, right: out, bottom: -out, top: out }} label={label} stageWidth={420} maxHeight={420}>{(f, u) => {
    const at = f.at, c = at(l.centreMm), cross = at(l.crossMm), x = 6 * u;
    const words = (q: Point, text: string) => <text x={at(q)[0]} y={at(q)[1] + 4 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle">{text}</text>;
    return <>
      <Wheel f={f} u={u} centreMm={l.centreMm} radiusMm={R} pinsMm={l.pinsMm} teethMm={l.teethMm} pinMm={2.5} />
      <g data-part="triangle" fill="none" stroke="var(--marker)" strokeWidth={1.6 * u}>
        <path d={line([c, at(l.sideMm[1]), at(l.middleMm)]) + 'Z'} />
        <path d={line(l.angleMm.map(at))} />
      </g>
      <g data-part="pitch" stroke="var(--output)" strokeWidth={2 * u}>
        <path d={line([at(l.sideMm[0]), at(l.sideMm[1])])} />
        <path d={line(l.pitchMark.lineMm.map(at))} />
        {l.sideMm.map((q, i) => <path key={i} d={line([at(q), at(l.pitchMark.lineMm[i]!)])} strokeWidth={u} />)}
      </g>
      <path data-part="arc" d={line(l.arcMm.map(at))} fill="none" stroke="var(--muted)" strokeWidth={2 * u} />
      <path data-part="crossed" d={`M${xy([cross[0] - x, cross[1] - x])}L${xy([cross[0] + x, cross[1] + x])}M${xy([cross[0] - x, cross[1] + x])}L${xy([cross[0] + x, cross[1] - x])}`} stroke="var(--marker)" strokeWidth={2.6 * u} />
      {words(l.pitchMark.labelMm, 'p')}
      {words(l.radiusLabelMm, 'R')}
      {words(l.angleLabelMm, '180°/z')}
    </>;
  }}</Stage>;
}

/** The sprockets of 9, 17 and 25 teeth side by side, at one pitch and one scale. */
export function ThreeDrawing({ label }: { label: string }) {
  const wheels = threeLayout(), last = wheels[wheels.length - 1]!, big = last.pitchRadiusMm;
  const box: Box = { left: -8, right: last.centreMm[0] + big + 8, bottom: -big - 8, top: big + 8 };
  return <Stage box={box} label={label} stageWidth={480} maxHeight={230} margins={(px) => ({ bottom: -big - 8 - 20 * px, top: big + 8 })}>{(f, u) => <>
    {wheels.map((w) => <g key={w.teeth} data-counted={w.teeth}>
      <Wheel f={f} u={u} centreMm={w.centreMm} radiusMm={w.pitchRadiusMm} pinsMm={w.pinsMm} teethMm={w.teethMm} pinMm={2.2} />
      <text x={f.at(w.centreMm)[0]} y={f.height - 5 * u} fontSize={12 * u} fontWeight={700} textAnchor="middle">{w.teeth} teeth</text>
    </g>)}
  </>}</Stage>;
}

/** Millimetres to screen pixels for the two numbered sprockets, so that they are drawn to one scale. */
const NUMBERED_PIXELS_PER_MM = 1.3;
/** One sprocket of the preset alone, its teeth numbered inside the pitch circle. */
export function NumberedDrawing({ which, label }: { which: 'driver' | 'driven'; label: string }) {
  const l = numberedLayout(which), out = l.pitchRadiusMm + 8, width = Math.round(2 * out * NUMBERED_PIXELS_PER_MM);
  return <div className="f08-numbered" style={{ width }}>
    <Stage box={{ left: -out, right: out, bottom: -out, top: out }} label={label} stageWidth={width} maxHeight={width}>{(f, u) => <>
      <Wheel f={f} u={u} centreMm={l.centreMm} radiusMm={l.pitchRadiusMm} pinsMm={l.pinsMm} teethMm={l.teethMm} pinMm={2.2} />
      {l.numbers.map(({ n, angleRad }) => {
        const r = l.pitchRadiusMm * f.k - 12 * u, c = f.at(l.centreMm);
        return <text key={n} data-tooth={n} x={c[0] + r * Math.cos(angleRad)} y={c[1] - r * Math.sin(angleRad) + 4.2 * u} fontSize={12 * u} textAnchor="middle">{n}</text>;
      })}
    </>}</Stage>
  </div>;
}
