// G02 Experiment activity 2, "Build a flank" (topic SSOT section 3.2). The learner lays off six strings; build.ts holds the rules.
import { useState } from 'react';
import { Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { parseNumber } from '../../src/shared/learning/grade';
import { redo, undo } from '../../src/shared/construction/construction';
import type { History } from '../../src/shared/construction/construction';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { BASE_MM, POINT_MM, TANGENTS, WAYS, begin, check, comparison, describe, drawString, drawnPoint, tangentPoint } from './build';
import type { Verdict, WayId } from './build';
import { BaseCircle, Dot, Ground, Letter, path, viewBox } from './Rig';
import { DEG } from '../../src/shared/learning/authoring';
import { stringView } from './view';

const BOX = { x: -10, y: -66, width: 110, height: 80 };
export function TryBuild() {
  const [h, setH] = useState<History>(begin), [way, setWay] = useState<WayId | null>(null), [size, setSize] = useState(''), [error, setError] = useState(''), [verdict, setVerdict] = useState<Verdict | null>(null), [hint, setHint] = useState(false), [curve, setCurve] = useState(false);
  const { svg, u } = useStageScale(BOX.width), c = h.present, n = c.items.length, deg = TANGENTS[n], length = parseNumber(size);
  const after = (next: History) => { setH(next); setVerdict(null); setError(''); };
  const draw = () => { const r = drawString(h, way, size); if ('error' in r) { setError(r.error); return; } after(r.history); setSize(''); };
  const reset = () => { after(begin()); setWay(null); setSize(''); setHint(false); setCurve(false); };
  const all = n === TANGENTS.length, points = TANGENTS.slice(0, n).map((_, i) => drawnPoint(c, i)!), done = all && verdict?.right;
  return <div data-testid="g02-build" data-drawn={n}>
    <svg ref={svg} className="vel-stage" viewBox={viewBox(BOX)} role="img" data-testid="g02-build-stage" aria-label={`A base circle of radius ${BASE_MM} mm with the start S on the right and radii every 15 degrees up to 90 degrees. ${describe(c)}`}>
      <Ground box={BOX} /><BaseCircle baseMm={BASE_MM} u={u} />
      {TANGENTS.map((d, i) => { const T = tangentPoint(d); return <g key={d}><line x1={0} y1={0} x2={T[0]} y2={-T[1]} stroke={i === n ? 'var(--accent)' : 'var(--ground)'} strokeWidth={(i === n ? 3 : 1.2) * u} /><Dot at={T} u={u} /><Letter at={[T[0] * 0.87, T[1] * 0.87]} dy={5} size={12} u={u}>{d + '°'}</Letter></g>; })}
      {curve ? <path d={path(stringView(BASE_MM, 90 * DEG).curveMm)} fill="none" stroke="var(--accent)" strokeWidth={7 * u} opacity={0.35} data-testid="g02-true-curve" /> : null}
      {points.map((p, i) => { const T = tangentPoint(TANGENTS[i]!); return <g key={i} data-string={i}><line x1={T[0]} y1={-T[1]} x2={p[0]} y2={-p[1]} stroke="var(--accent)" strokeWidth={2 * u} /><Dot at={p} u={u} colour="var(--output)" /></g>; })}
      {done ? <path d={path([[BASE_MM, 0] as Vec, ...points])} fill="none" stroke="var(--output)" strokeWidth={2.5 * u} /> : null}
      <Dot at={[BASE_MM, 0]} u={u} /><Letter at={[BASE_MM, 0]} dx={12} dy={16} u={u}>S</Letter>
      <g stroke="var(--text)" strokeWidth={2 * u} aria-hidden="true"><path fill="none" d={`M66 8v2h20v-2`} /><text x={66} y={8 - 5 * u} fontSize={12 * u} fill="var(--text)" stroke="none">20 mm</text></g>
    </svg>
    <form className="g02-build-form" onSubmit={(e) => { e.preventDefault(); draw(); }} aria-label="Draw the next string">
      {all ? <p><strong>All six strings are drawn.</strong> Check your points.</p> : <>
        <p data-testid="g02-build-task"><strong>String {n + 1} of {TANGENTS.length}.</strong> The string touches the circle at the end of the radius at {deg}°. Radius of the circle: {BASE_MM} mm. Give the length to one decimal place or better.</p>
        <fieldset className="gear-options g02-ways"><legend>Which way does the string run from there?</legend>{WAYS.map((w) => <label key={w.id} className={way === w.id ? 'gear-option picked' : 'gear-option'}><input type="radio" name="g02-way" value={w.id} checked={way === w.id} onChange={() => { setWay(w.id); setError(''); }} /><span className="gear-dot" aria-hidden="true" />{w.name}</label>)}</fieldset>
        <div className="gear-field"><label htmlFor="g02-string">Length of the string<span className="gear-unit"> (mm)</span></label><input id="g02-string" type="text" autoComplete="off" value={size} aria-invalid={size !== '' && length === null ? true : undefined} aria-describedby="g02-build-error" onChange={(e) => { setSize(e.target.value); setError(''); }} /></div>
      </>}
      <p id="g02-build-error" className="gear-error" role="status">{error}</p>
      <div className="vel-controls">
        {all ? null : <Button tone="primary" type="submit" data-testid="g02-draw">Draw the string</Button>}
        <Button {...(all ? { tone: 'primary' as const } : {})} disabled={n === 0} onClick={() => setVerdict(check(c))} data-testid="g02-check">Check my points</Button>
        <Button disabled={h.past.length === 0} onClick={() => after(undo(h))} data-testid="g02-undo"><Undo2 size={16} aria-hidden="true" />Undo</Button>
        <Button disabled={h.future.length === 0} onClick={() => after(redo(h))} data-testid="g02-redo"><Redo2 size={16} aria-hidden="true" />Redo</Button>
        <Button aria-expanded={hint} onClick={() => setHint(!hint)} data-testid="g02-hint">{hint ? 'Hide the hint' : 'Hint'}</Button>
        <Button aria-pressed={curve} onClick={() => setCurve(!curve)} data-testid="g02-curve">{curve ? 'Hide the true curve' : 'Show the true curve'}</Button>
        <Button onClick={reset} data-testid="g02-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      </div>
    </form>
    {hint ? <p data-testid="g02-hint-text">The string was lying on the circle from S to the point where it now touches. So its length is that arc: the radius times the angle in radians. Multiply degrees by π/180 to get radians.</p> : null}
    <p className="vel-observation" role="status" data-testid="g02-build-verdict">{verdict?.text ?? ''}</p>
    {done ? <div className="gear-scroll" role="region" aria-label="Your points and the exact points" tabIndex={0}><table className="gear-table" data-testid="g02-build-table"><thead><tr>{['Radius at', 'Your string', 'Your point, from O', 'Exact point, from O'].map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{comparison(c).map(([a, ...rest]) => <tr key={a}><th scope="row">{a}</th>{rest.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div> : null}
    <p className="gear-note">A point counts as right within {POINT_MM} mm. You see the drawing to scale; the numbers decide, not your eye.</p>
  </div>;
}
