// Power against belt speed with the tight side kept at its limit. The curve, the point, the peak and the zero are the model's.
// With `only`, the graph shows just the speeds tried, without the curve, its peak or its zero.
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PLOT, powerPlot, speed, speedPoints } from './view';

export function PowerPlot({ speedMPerS, heldW, testId, extra, only, height = 260 }: { speedMPerS?: number; heldW?: number | null; testId?: string; extra?: { name: string; powerKW: number }; only?: readonly number[] | undefined; height?: number }) {
  const d = powerPlot(speedMPerS, heldW ?? null);
  const tried = only === undefined ? null : speedPoints(only), current = tried && !tried.length ? null : d.current;
  const list = tried?.map((q) => q.label).join(', ');
  const points = d.curve.map((q) => [q.speedMPerS, q.powerKW] as const);
  return <>
    <LinePlot {...(testId ? { testId } : {})} height={height}
      summary={tried
        ? `Power against belt speed. ${tried.length ? `Only the speeds you have tried are marked: ${list}.` : 'No speed tried yet.'}`
        : `Power against belt speed. It rises to ${d.peak.label} and falls to ${d.zero.label}.${d.current ? ` Now ${d.current.label}.` : ''}`}
      x={{ name: 'Belt speed', unit: 'm/s', min: 0, max: PLOT.maxSpeedMPerS }}
      y={{ name: 'Power', unit: 'kW', min: 0, max: PLOT.maxPowerKW }}
      series={[
        tried
          ? { name: 'Flat belt', points: [], dots: tried.map((q) => [q.speedMPerS, q.powerKW] as const) }
          : { name: 'Flat belt', points, dots: [[d.peak.speedMPerS, d.peak.powerKW], [d.zero.speedMPerS, d.zero.powerKW]] },
        ...(extra ? [{ name: extra.name, points: [], dots: [[speedMPerS ?? 0, extra.powerKW] as const] }] : []),
      ]}
      lines={d.hold ? [{ axis: 'y' as const, at: d.hold.powerKW, label: 'hold mark' }] : []}
      {...(current ? { cursor: { x: current.speedMPerS, ys: [current.powerKW] } } : {})} />
    <p className="f06-under">{tried
      ? (tried.length ? `Speeds tried: ${list}.` : 'The speeds you try are marked here.')
      : `Peak ${d.peak.label}; ${d.zero.label}.${d.current ? ` Now at ${speed(d.current.speedMPerS)} m/s.` : ''}`}{d.hold ? ` Hold mark: ${d.hold.label}.` : ''}</p>
  </>;
}
