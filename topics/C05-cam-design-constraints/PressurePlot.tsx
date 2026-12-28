// The size of the pressure angle over one turn against its limit line. The part over the line is drawn dashed and named "Over the line".
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { accelerationEnd, accelerationPeak, accelerationPieces, accelerationRows, DEG_AXIS, fig, lawName, peaksOf, pointAt, pressureCurve } from './view';
import type { Point, Settings } from './view';

export function PressurePlot({ s, thetaDeg, testId, height = 240 }: { s: Settings; thetaDeg?: number; testId?: string; height?: number }) {
  const flat = s.tip === 'flat-face', pieces = pressureCurve(s), peaks = peaksOf(s);
  const part = (over: boolean) => pieces.filter((p) => p.over === over).flatMap((p, i): (Point | null)[] => (i ? [null, ...p.points] : [...p.points]));
  const over = part(true), most = Math.max(peaks.rise, peaks.fall), top = Math.max(60, Math.ceil(most / 10) * 10);
  const now = thetaDeg === undefined || flat ? 0 : Math.abs(pointAt(s, thetaDeg).pressureAngle) * (180 / Math.PI);
  return <LinePlot {...(testId ? { testId } : {})} height={height} x={DEG_AXIS} y={{ name: 'Pressure angle size', unit: 'degrees', min: 0, max: top, step: 10 }}
    series={[{ name: 'At or under the line', points: part(false) }, ...(over.length ? [{ name: 'Over the line', points: over }] : [])]}
    lines={[{ axis: 'y', at: s.limitDeg, label: `guide figure ${s.limitDeg}°` }]} {...(thetaDeg === undefined ? {} : { cursor: { x: thetaDeg, ys: [now] } })}
    summary={flat ? 'A flat face has no pressure angle: the line stays at zero.' : `The size of the pressure angle over one turn: at most ${peaks.rise.toFixed(1)}° on the rise and ${peaks.fall.toFixed(1)}° on the return, against a guide figure of ${s.limitDeg}°.`} />;
}

/** The acceleration over the rise and the wait after it; a step shows as a gap. The return has its own law and is left out. */
export function AccelerationPlot({ s, thetaDeg, testId, height = 220, values = false }: { s: Settings; thetaDeg?: number; testId?: string; height?: number; values?: boolean }) {
  const points = accelerationPieces(s), most = accelerationPeak(s), top = Math.max(20, Math.ceil(most / 10) * 10), end = accelerationEnd(s);
  return <LinePlot {...(testId ? { testId } : {})} height={height} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: end, step: 30 }} y={{ name: 'Acceleration on the rise', unit: 'm/s²', min: -top, max: top }} series={[{ name: 'Acceleration', points }]}
    lines={[{ axis: 'y', at: 0 }]} {...(thetaDeg === undefined || thetaDeg > end ? {} : { cursor: { x: thetaDeg, ys: [] } })}
    {...(values ? { table: { caption: 'Acceleration on the rise, every 10 degrees', columns: ['Cam angle', 'Acceleration (m/s²)'], rows: accelerationRows(s) } } : {})}
    summary={`The follower’s acceleration over the rise${s.topDeg ? ' and the wait at the top' : ''} with a ${lawName[s.riseLaw]} rise: at most ${fig(most, most < 10 ? 2 : 1)} m/s² in size on the rise.`} />;
}
