// Placing your own station points and drawing the pitch curve through them (topic SSOT 3.7, in a form a keyboard can use). Each point is
// compared with the model through view.ts; nothing is scored. The smooth curve is drawn through the learner's points only.
import { useState } from 'react';
import { Button } from '../../src/shared/ui/Button';
import { CamDrawing, curvePath, PivotStations, stationFrame } from './Rig';
import { curves, fig, fromStart, markPoint, placingSays, plain, STATIONS, stations, throughPoints } from './view';
import type { Placing, Point, Settings } from './view';

interface Mark { readonly thetaDeg: number; readonly distance: number; readonly direction: number; readonly point: Point; readonly placing: Placing }
/** A curve through only a few points says nothing about a cam. */
const FEWEST = 6;
const read = (text: string): number | null => { const v = Number(text.trim().replace('−', '-')); return text.trim() !== '' && Number.isFinite(v) ? v : null; };

export function Construct({ s }: { s: Settings }) {
  const [station, setStation] = useState(30), [distance, setDistance] = useState(''), [direction, setDirection] = useState('');
  const [marks, setMarks] = useState<readonly Mark[]>([]), [curve, setCurve] = useState(false), [compare, setCompare] = useState(false), [error, setError] = useState('');
  const mark = () => {
    const d = read(distance), a = read(direction);
    if (d === null || d <= 0 || a === null) { setError('Enter a distance from the cam centre in millimetres and a direction in degrees.'); return; }
    const point = fromStart(d, a);
    setError('');
    setMarks([...marks.filter((m) => m.thetaDeg !== station), { thetaDeg: station, distance: d, direction: a, point, placing: markPoint(s, station, point) }]);
  };
  const ordered = [...marks].sort((a, b) => a.thetaDeg - b.thetaDeg), last = marks.at(-1);
  const own = curve && ordered.length >= FEWEST ? throughPoints(ordered.map((m) => m.point)) : null, box = stationFrame(s);
  const picked = stations(s).find((st) => st.thetaDeg === station)!;

  return <div className="c04-construct" data-testid="c04-construct">
    <h2>Place your own points</h2>
    <p className="vel-note">The cam is held still, with the pivot’s starting place on the left. Choose a station and the arm’s arc from that pivot is drawn. Mark where the roller’s centre is on it: how far from the cam centre, and in what direction, anticlockwise from the line to the starting place. The curve can be drawn once six points are marked.</p>
    <div className="c04-construct-grid">
      <CamDrawing box={box} label={`Twelve places for the pivot with ${marks.length} of your points marked.`} testId="c04-construct-drawing">{(u) => <>
        <PivotStations s={s} u={u} />
        <circle cx={picked.pivot[0]} cy={-picked.pivot[1]} r={s.armMm} fill="none" stroke="var(--coupler)" strokeWidth={0.8 * u} strokeDasharray={`${3 * u} ${3 * u}`} data-curve="arc" />
        {compare ? <path d={curvePath(curves(s, 2).pitch)} fill="none" stroke="var(--moving)" strokeWidth={1.4 * u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} data-curve="program" /> : null}
        {own ? <path d={curvePath(own)} fill="none" stroke="var(--coupler)" strokeWidth={2 * u} data-curve="yours" /> : null}
        {marks.map((m) => <circle key={m.thetaDeg} cx={m.point[0]} cy={-m.point[1]} r={4 * u} fill={m.placing === 'right' ? 'var(--marker)' : 'var(--stage)'} stroke="var(--marker)" strokeWidth={2 * u} data-mark={m.placing} />)}
      </>}</CamDrawing>
      <form className="c04-form" onSubmit={(e) => { e.preventDefault(); mark(); }}>
        <label className="c04-field">Station<select value={station} onChange={(e) => setStation(Number(e.target.value))} data-testid="c04-mark-station">{STATIONS.map((a) => <option key={a} value={a}>{a}°</option>)}</select></label>
        <label className="c04-field">Distance from the cam centre (mm)<input type="text" inputMode="decimal" value={distance} onChange={(e) => setDistance(e.target.value)} data-testid="c04-mark-distance" /></label>
        <label className="c04-field">Direction from the starting line (degrees, anticlockwise)<input type="text" inputMode="decimal" value={direction} onChange={(e) => setDirection(e.target.value)} data-testid="c04-mark-direction" /></label>
        <div className="vel-controls">
          <Button type="submit" tone="primary" data-testid="c04-mark">Mark the point</Button>
          <Button onClick={() => setMarks(marks.slice(0, -1))} disabled={!marks.length}>Undo</Button>
          <Button onClick={() => { setMarks([]); setCurve(false); setCompare(false); }} disabled={!marks.length}>Clear</Button>
          <Button onClick={() => setCurve(!curve)} disabled={marks.length < FEWEST} data-testid="c04-draw">{curve ? 'Hide my curve' : 'Draw the pitch curve'}</Button>
          <Button onClick={() => setCompare(!compare)} data-testid="c04-compare">{compare ? 'Hide the true pitch curve' : 'Compare with the true pitch curve'}</Button>
        </div>
      </form>
    </div>
    {error ? <p className="gear-error" role="alert">{error}</p> : null}
    <p className="vel-note" role="status" data-testid="c04-mark-says">{last ? `Station ${last.thetaDeg}°: ${placingSays(last.placing, s)}` : ''}</p>
    {own ? <p className="vel-note">The solid curve is drawn through your points.</p> : null}
    {marks.length ? <ul className="c04-marks" aria-label="Your points">{ordered.map((m) => <li key={m.thetaDeg}>{m.thetaDeg}°: {plain(m.distance)} mm at {fig(m.direction, 1)}°, {m.placing === 'right' ? 'right' : 'not yet right'}</li>)}</ul> : null}
  </div>;
}
