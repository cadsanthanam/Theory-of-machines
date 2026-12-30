// The drawings of the lesson and of the problem cards, and the hints opened one at a time. Every curve and position comes from the model
// through view.ts; nothing here computes a cam.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { CASES, FOUR_CURVES, items, LAB_CASES, once, solved } from './content';
import type { LabId, ProfileProblem } from './content';
import { FIGURE_ANGLES, FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { CamDrawing, CamStage, curvePath, FollowerShape, frame, stationFrame, StationLines } from './Rig';
import { circles, curves, displacementCurve, fig, fromPolar, mm, pointAt, START, STATIONS, stations, TIP_CHOICES, withTip } from './view';
import type { Point, Settings } from './view';

function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c03-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const still = (s: Settings, thetaDeg: number, label: string, show = { cam: true, pitch: true, follower: true }, pressure = false) =>
  <CamDrawing box={frame(s)} label={label}>{(u) => <CamStage s={s} thetaDeg={thetaDeg} u={u} show={show} pressure={pressure} />}</CamDrawing>;
/** A drawing made when it is first shown, not when the lesson loads: each one asks the model about its cam. */
function Later({ make }: { make: () => ReactNode }) { return <>{make()}</>; }
const later = (make: () => ReactNode) => <Later make={make} />;
const angleAxis = { name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 } as const;

const overview = later(() => <Fig name="overview"><div className="c03-pair">
  {still(START, 60, FIGURES.overview.text, { cam: true, pitch: false, follower: true })}
  <LinePlot height={220} x={angleAxis} y={{ name: 'Displacement', unit: 'mm', min: 0, max: START.liftMm + 5, step: 5 }} series={[{ name: 'Follower', points: displacementCurve(START) }]} summary={FIGURES.overview.text} />
</div></Fig>);

/** A short arrow round the centre, clockwise on the screen. */
function ClockwiseArrow({ r, u }: { r: number; u: number }) {
  const at = (deg: number): Point => fromPolar(r, deg), points = Array.from({ length: 13 }, (_, i) => at(20 + i * 10)), [ex, ey] = at(140), [bx, by] = at(128);
  const dx = ex - bx, dy = ey - by, n = Math.hypot(dx, dy) || 1;
  const head: Point[] = [[ex + (dx / n) * 4 * u, ey + (dy / n) * 4 * u], [ex - (dy / n) * 4 * u, ey + (dx / n) * 4 * u], [ex + (dy / n) * 4 * u, ey - (dx / n) * 4 * u]];
  return <g data-arrow="clockwise"><path d={curvePath(points)} fill="none" stroke="var(--marker)" strokeWidth={2 * u} /><path d={curvePath(head) + 'Z'} fill="var(--marker)" /></g>;
}
const heldCam = later(() => <Fig name="held-cam"><CamDrawing box={stationFrame(START)} label={FIGURES['held-cam'].text}>{(u) => <>
  <path d={curvePath(curves(START, 2).cam.flatMap((p) => p.points))} fill="none" stroke="var(--moving)" strokeWidth={2.4 * u} />
  {stations(START).filter((st) => st.thetaDeg % 90 === 0).map((st) => <FollowerShape key={st.thetaDeg} s={START} at={st.trace} along={st.along} touch={st.trace} />)}
  <ClockwiseArrow r={circles(START).base * 0.6} u={u} />
  <circle r={2.2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
</>}</CamDrawing></Fig>);

/** The station lines, with the points at the stations asked for and, if wanted, the curve through all of them. */
function Stations({ s, omit = [], curve, label }: { s: Settings; omit?: readonly number[]; curve?: boolean; label: string }) {
  return <CamDrawing box={stationFrame(s)} label={label}>{(u) => <>
    <StationLines s={s} u={u} />
    {curve ? <path d={curvePath(curves(s, 2).pitch)} fill="none" stroke="var(--moving)" strokeWidth={1.8 * u} /> : null}
    {omit.length === STATIONS.length ? null : stations(s).filter((st) => !omit.includes(st.thetaDeg)).map((st) => <circle key={st.thetaDeg} cx={st.trace[0]} cy={-st.trace[1]} r={3 * u} fill="var(--marker)" data-station={st.thetaDeg} />)}
  </>}</CamDrawing>;
}
const stationsFigure = later(() => <Fig name="stations"><Stations s={START} curve label={FIGURES.stations.text} /></Fig>);
const empty = later(() => <Fig name="stations-empty"><Stations s={START} omit={STATIONS} label={FIGURES['stations-empty'].text} /></Fig>);
const open = later(() => <Fig name="stations-open"><Stations s={CASES.P101} omit={[60, 210, 270]} label={FIGURES['stations-open'].text} /></Fig>);

const OFF: Settings = { ...START, offsetMm: 10 }, STEP_AT = 60;
const step = stations(OFF).find((st) => st.thetaDeg === STEP_AT)!;
const startHeight = Math.sqrt(circles(OFF).prime ** 2 - OFF.offsetMm ** 2);
const meets: Point = [step.touches[0] + step.along[0] * startHeight, step.touches[1] + step.along[1] * startHeight];
const offsetStep = later(() => <Fig name="offset-step"><CamDrawing box={stationFrame(OFF)} label={FIGURES['offset-step'].text}>{(u) => {
  const c = circles(OFF);
  return <>
    <circle r={c.prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <circle r={c.offset} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${8 * u} ${3 * u} ${2 * u} ${3 * u}`} />
    <line x1={step.touches[0]} y1={-step.touches[1]} x2={step.trace[0]} y2={-step.trace[1]} stroke="var(--ground)" strokeWidth={u} />
    <line x1={meets[0]} y1={-meets[1]} x2={step.trace[0]} y2={-step.trace[1]} stroke="var(--coupler)" strokeWidth={4 * u} />
    {[step.touches, meets, step.trace].map(([x, y], i) => <circle key={i} cx={x} cy={-y} r={3 * u} fill="var(--marker)" />)}
    <circle r={2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
    <text x={step.touches[0]} y={-step.touches[1] + 16 * u} fontSize={12 * u} textAnchor="middle" data-label="touches">touches</text>
    <text x={meets[0]} y={-meets[1] + 16 * u} fontSize={12 * u} textAnchor="start" data-label="prime">prime circle</text>
    <text x={(meets[0] + step.trace[0]) / 2} y={-(meets[1] + step.trace[1]) / 2 - 8 * u} fontSize={12 * u} textAnchor="middle" data-label="step">s</text>
  </>;
}}</CamDrawing></Fig>);

const threeCams = later(() => <Fig name="three-cams"><div className="c03-three">{TIP_CHOICES.map(({ tip, label }) => {
  const s = withTip(START, tip);
  return <div key={tip}>{still(s, 0, `${label}: ${FIGURES['three-cams'].text}`)}<p>{label}, base circle {s.baseMm} mm</p></div>;
})}</div></Fig>);
const pressure = later(() => <Fig name="pressure">{still(START, FIGURE_ANGLES.rise, FIGURES.pressure.text, { cam: true, pitch: false, follower: true }, true)}</Fig>);

const FLAT = withTip(START, 'flat-face'), BACK = CASES.P008;
const flatFace = later(() => <Fig name="flat-face"><div className="c03-three">
  {[60, 225].map((deg) => <div key={deg}>{still(FLAT, deg, `Flat face at ${deg}°. ${FIGURES['flat-face'].text}`, { cam: true, pitch: false, follower: true })}
    <p>At {deg}°: {fig(Math.abs(mm(pointAt(FLAT, deg).contactOffset!)), 1)} mm {pointAt(FLAT, deg).contactOffset! > 0 ? 'right' : 'left'} of the centre line</p></div>)}
  <div>{still(BACK, 0, `A cam that cannot be followed. ${FIGURES['flat-face'].text}`, { cam: true, pitch: false, follower: false })}<p>Dotted: cannot be followed</p></div>
</div></Fig>);

const P103 = CASES.P103;
/** A: the roller centre’s path; B: the cam; C: A moved straight in by the roller radius; D: the base circle. */
function fourCurves() {
  const { pitch, cam } = curves(P103, 2), inward = pitch.map(([x, y]) => { const r = Math.hypot(x, y); return [(x * (r - P103.rollerMm)) / r, (y * (r - P103.rollerMm)) / r] as Point; });
  const lines: readonly (readonly [string, readonly Point[] | null, string | undefined, number])[] = [['A', pitch, '2 3', 45], ['B', cam.flatMap((p) => p.points), undefined, 195], ['C', inward, '9 4', 300], ['D', null, '6 3 1.5 3', 110]];
  const radiusAt = (points: readonly Point[] | null, deg: number) => {
    if (!points) return P103.baseMm;
    const near = points.reduce((best, p) => { const a = (Math.atan2(p[0], p[1]) * 180) / Math.PI, gap = Math.abs(((a - deg + 540) % 360) - 180); return gap < best.gap ? { gap, r: Math.hypot(...p) } : best; }, { gap: 999, r: 0 });
    return near.r;
  };
  const reach = Math.max(...pitch.map((p) => Math.hypot(...p))), half = reach + 16;
  return <Fig name="four-curves"><CamDrawing box={{ x0: -half, y0: -half, w: 2 * half, h: 2 * half }} label={FIGURES['four-curves'].text}>{(u) => <>
    {lines.map(([letter, points, dash]) => {
      const style = { fill: 'none', stroke: 'var(--moving)', strokeWidth: 1.8 * u, strokeDasharray: dash?.split(' ').map((d) => Number(d) * u).join(' ') };
      return points ? <path key={letter} d={curvePath(points)} {...style} /> : <circle key={letter} r={P103.baseMm} {...style} />;
    })}
    {lines.map(([letter, points, , deg]) => {
      const on = fromPolar(radiusAt(points, deg), deg), out = fromPolar(reach + 9, deg);
      return <g key={letter}><line x1={on[0]} y1={-on[1]} x2={out[0]} y2={-out[1]} stroke="var(--muted)" strokeWidth={0.8 * u} />
        <circle cx={on[0]} cy={-on[1]} r={2.5 * u} fill="var(--marker)" />
        <text x={out[0]} y={-out[1] + 4 * u} fontSize={14 * u} fontWeight={700} textAnchor="middle" data-label="letter">{letter}</text></g>;
    })}
    <circle r={2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
  </>}</CamDrawing><ul className="c03-letters">{FOUR_CURVES.map((text, i) => <li key={text}>{'ABCD'[i]}: {text}</li>)}</ul></Fig>;
}

const stage = later(() => <Fig name="stage">{still(START, 0, FIGURES.stage.text)}</Fig>);

export const figures: Readonly<Record<FigureKey, ReactNode>> = {
  overview, 'held-cam': heldCam, stations: stationsFigure, 'offset-step': offsetStep, 'three-cams': threeCams, pressure, 'flat-face': flatFace,
  'stations-empty': empty, 'stations-open': open, 'four-curves': later(fourCurves), stage,
};

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="c03-hints">{lines.map((line, i) => <details key={line} data-testid="c03-hint"><summary>{lines.length > 1 ? `Hint ${i + 1}` : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}
const caseOf = (p: ProfileProblem): LabId | undefined => LAB_CASES.find((c) => p.id === 'C03-' + c);
const labLink = (id: LabId) => <p className="c03-lab-link"><Link className="gear-link" to={`/lab/C03/experiment?case=${id}`} data-testid={'c03-open-' + id}>Open this cam in the lab</Link></p>;
/** The lab shows what a practice problem or a question asks, so their link waits until the card says Right or shows its solution. */
function LabAfter({ id, waiting }: { id: LabId; waiting: string }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false);
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card) return;
    const look = () => setOpen(!!card.querySelector('[data-testid=gear-solution]') || !!card.querySelector('[data-testid=gear-result]')?.textContent?.startsWith('Right.'));
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true, characterData: true });
    return () => seen.disconnect();
  }, []);
  return <div ref={box}>{open ? labLink(id) : <p className="vel-note">{waiting}</p>}</div>;
}
/** The way from a card to its cam in the Experiment: at once for a worked example, after the answer otherwise. */
function toLab(p: ProfileProblem): ReactNode {
  const id = caseOf(p);
  if (!id) return null;
  if (p.kind === 'worked') return labLink(id);
  return <LabAfter id={id} waiting={p.kind === 'practice' ? 'After a right answer, or once you open the solution, you can open this cam in the lab.' : 'After a right answer you can open this cam in the lab.'} />;
}
// A card shows one drawing: here the problem's own, with its way into the lab and its hints under it, so that all reach the shared card.
const withCard = (p: ProfileProblem): ProfileProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return p.figure || p.hints || caseOf(p) ? { ...rest, figure: 'card-' + p.id } : rest;
};
/** The cards of one page with the drawings that go under them. */
const pageOf = (cards: readonly ProfileProblem[]) => ({
  problems: cards.map(withCard),
  figures: Object.fromEntries(cards.filter((p) => p.figure || p.hints || caseOf(p)).map((p) =>
    ['card-' + p.id, <>{p.figure ? figures[p.figure as FigureKey] : null}{toLab(p)}{p.hints ? <Hints lines={p.hints} /> : null}</>])) as Readonly<Record<string, ReactNode>>,
});
export const solvedPage = once(() => pageOf(solved())), questionPage = once(() => pageOf(items()));
