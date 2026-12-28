// Power against belt speed with the tight side kept at its limit. The curve, the point, the peak and the zero are the model's.
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PLOT, powerPlot, speed } from './view';

export function PowerPlot({ speedMPerS, heldW, testId, extra, height = 260 }: { speedMPerS?: number; heldW?: number | null; testId?: string; extra?: { name: string; powerKW: number }; height?: number }) {
  const d = powerPlot(speedMPerS, heldW ?? null);
  const points = d.curve.map((q) => [q.speedMPerS, q.powerKW] as const);
  return <>
    <LinePlot {...(testId ? { testId } : {})} height={height}
      summary={`Power against belt speed. It rises to ${d.peak.label} and falls to ${d.zero.label}.${d.current ? ` Now ${d.current.label}.` : ''}`}
      x={{ name: 'Belt speed', unit: 'm/s', min: 0, max: PLOT.maxSpeedMPerS }}
      y={{ name: 'Power', unit: 'kW', min: 0, max: PLOT.maxPowerKW }}
      series={[
        { name: 'Flat belt', points, dots: [[d.peak.speedMPerS, d.peak.powerKW], [d.zero.speedMPerS, d.zero.powerKW]] },
        ...(extra ? [{ name: extra.name, points: [], dots: [[speedMPerS ?? 0, extra.powerKW] as const] }] : []),
      ]}
      lines={d.hold ? [{ axis: 'y' as const, at: d.hold.powerKW, label: 'hold mark' }] : []}
      {...(d.current ? { cursor: { x: d.current.speedMPerS, ys: [d.current.powerKW] } } : {})} />
    <p className="f06-under">Peak {d.peak.label}; {d.zero.label}.{d.current ? ` Now at ${speed(d.current.speedMPerS)} m/s.` : ''}{d.hold ? ` Hold mark: ${d.hold.label}.` : ''}</p>
  </>;
}
