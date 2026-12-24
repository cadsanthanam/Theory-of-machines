// Placing your own station points and drawing the pitch curve through them (topic SSOT 3.7, in a form a keyboard can use). Each point is
// compared with the model through view.ts; nothing is scored. The smooth curve is drawn through the learner's points only.
import { useState } from 'react';
import { Button } from '../../src/shared/ui/Button';
import { CamDrawing, curvePath, StationLines, stationFrame } from './Rig';
import { curves, fig, fromPolar, markPoint, plain, STATIONS, throughPoints } from './view';
import type { Placing, Point, Settings } from './view';

interface Mark { readonly thetaDeg: number; readonly distance: number; readonly direction: number; readonly point: Point; readonly placing: Placing }
const say = (m: Mark, offset: boolean): string => m.placing === 'right' ? `The point at ${m.thetaDeg}° is where it belongs.`
  : m.placing === 'distance' ? `The point at ${m.thetaDeg}°: the distance from the centre is not right. Measure from the prime circle: prime radius and then the displacement.`
    : offset ? `The point at ${m.thetaDeg}°: the direction is not right. Step off along the line that touches the offset circle.`
      : `The point at ${m.thetaDeg}°: the direction is not right. Count the stations clockwise from the start line.`;
/** A curve through only a few points says nothing about a cam. */
const FEWEST = 6;
const read = (text: string): number | null => { const v = Number(text.trim().replace('−', '-')); return text.trim() !== '' && Number.isFinite(v) ? v : null; };

export function Construct({ s }: { s: Settings }) {
  const [station, setStation] = useState(30), [distance, setDistance] = useState(''), [direction, setDirection] = useState<string | null>(null);
  const [marks, setMarks] = useState<readonly Mark[]>([]), [curve, setCurve] = useState(false), [compare, setCompare] = useState(false), [error, setError] = useState('');
  const offset = s.offsetMm !== 0, directionText = direction ?? (offset ? '' : String(station));

  const mark = () => {
    const d = read(distance), a = read(directionText);
    if (d === null || d <= 0 || a === null) { setError('Enter a distance from the centre in millimetres and a direction in degrees.'); return; }
    const point = fromPolar(d, a);
    setError('');
    setMarks([...marks.filter((m) => m.thetaDeg !== station), { thetaDeg: station, distance: d, direction: a, point, placing: markPoint(s, station, point) }]);
  };
  const ordered = [...marks].sort((a, b) => a.thetaDeg - b.thetaDeg), last = marks.at(-1);
  const own = curve && ordered.length >= FEWEST ? throughPoints(ordered.map((m) => m.point)) : null, box = stationFrame(s);

  return <div className="c03-construct" data-testid="c03-construct">
    <h3>Place your own points</h3>
    <p className="vel-note">For each station, work out how far from the centre the trace point is, and mark it. The curve can be drawn once six points are marked. The cam is held still and the start line points up.</p>
    <div className="c03-construct-grid">
      <CamDrawing box={box} label={`Station lines every 30 degrees with ${marks.length} of your points placed.`} testId="c03-construct-drawing">{(u) => <>
        <StationLines s={s} u={u} />
        {compare ? <path d={curvePath(curves(s, 2).pitch)} fill="none" stroke="var(--moving)" strokeWidth={1.6 * u} strokeDasharray={`${1.5 * u} ${3 * u}`} strokeLinecap="round" data-curve="program" /> : null}
        {own ? <path d={curvePath(own)} fill="none" stroke="var(--coupler)" strokeWidth={2 * u} data-curve="yours" /> : null}
        {marks.map((m) => <circle key={m.thetaDeg} cx={m.point[0]} cy={-m.point[1]} r={4 * u} fill={m.placing === 'right' ? 'var(--marker)' : 'var(--stage)'} stroke="var(--marker)" strokeWidth={2 * u} data-mark={m.placing} />)}
      </>}</CamDrawing>
      <form className="c03-form" onSubmit={(e) => { e.preventDefault(); mark(); }}>
        <label className="c03-field">Station<select value={station} onChange={(e) => { setStation(Number(e.target.value)); setDirection(null); }} data-testid="c03-mark-station">{STATIONS.map((a) => <option key={a} value={a}>{a}°</option>)}</select></label>
        <label className="c03-field">Distance from the centre (mm)<input type="text" inputMode="decimal" value={distance} onChange={(e) => setDistance(e.target.value)} data-testid="c03-mark-distance" /></label>
        <label className="c03-field">Direction, clockwise from the start line (degrees)<input type="text" inputMode="decimal" value={directionText} onChange={(e) => setDirection(e.target.value)} data-testid="c03-mark-direction" /></label>
        <div className="vel-controls">
          <Button type="submit" tone="primary" data-testid="c03-mark">Mark the point</Button>
          <Button onClick={() => setMarks(marks.slice(0, -1))} disabled={!marks.length}>Undo</Button>
          <Button onClick={() => { setMarks([]); setCurve(false); setCompare(false); }} disabled={!marks.length}>Clear</Button>
          <Button onClick={() => setCurve(!curve)} disabled={marks.length < FEWEST} data-testid="c03-draw">{curve ? 'Hide my curve' : 'Draw the pitch curve'}</Button>
          <Button onClick={() => setCompare(!compare)} data-testid="c03-compare">{compare ? 'Hide the program’s curve' : 'Compare with the program’s curve'}</Button>
        </div>
      </form>
    </div>
    {error ? <p className="gear-error" role="alert">{error}</p> : null}
    <p className="vel-note" role="status" data-testid="c03-mark-says">{last ? say(last, offset) : ''}</p>
    {own ? <p className="vel-note">The solid curve is drawn through your points.</p> : null}
    {marks.length ? <ul className="c03-marks" aria-label="Your points">{ordered.map((m) => <li key={m.thetaDeg}>{m.thetaDeg}°: {plain(m.distance)} mm at {fig(m.direction, 0)}° from the start line, {m.placing === 'right' ? 'right' : 'not yet right'}</li>)}</ul> : null}
  </div>;
}
