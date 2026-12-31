// The drawings of the lesson and of the problem cards, and the hints opened one at a time. Every curve and position comes from the model
// through view.ts; nothing here computes a cam.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { CASES, items, LAB_CASES, once, problemOf, RETURNS, solved, thirty } from './content';
import type { LabId, SwingProblem } from './content';
import { FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { ArmShape, CamDrawing, CamStage, curvePath, frame, PivotStations, stationFrame } from './Rig';
import { armAt, circles, curves, fig, mm, peaksOf, pointAt, solutionOf, START, stations, swingCurve } from './view';
import type { Point, Settings } from './view';

function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c04-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const still = (s: Settings, thetaDeg: number, label: string, show = { cam: true, pitch: true, arm: true }, pressure = false) =>
  <CamDrawing box={frame(s)} label={label}>{(u) => <CamStage s={s} thetaDeg={thetaDeg} u={u} show={show} pressure={pressure} />}</CamDrawing>;
/** A drawing made when it is first shown, not when the lesson loads: each one asks the model about its cam. */
function Later({ make }: { make: () => ReactNode }) { return <>{make()}</>; }
const later = (make: () => ReactNode) => <Later make={make} />;
const angleAxis = { name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 } as const;
const dot = (p: Point, r: number) => <circle cx={p[0]} cy={-p[1]} r={r} fill="var(--marker)" />;
const line = (a: Point, b: Point, width: number, stroke = 'var(--ground)', dash?: string) => <line x1={a[0]} y1={-a[1]} x2={b[0]} y2={-b[1]} stroke={stroke} strokeWidth={width} strokeDasharray={dash} />;
const word = (p: Point, text: string, u: number, anchor: 'start' | 'middle' | 'end' = 'middle') => <text x={p[0]} y={-p[1]} fontSize={12 * u} textAnchor={anchor} data-label={text}>{text}</text>;

const overview = later(() => <Fig name="overview"><div className="c04-pair">
  {still(START, 60, FIGURES.overview.text, { cam: true, pitch: false, arm: true })}
  <LinePlot height={220} x={angleAxis} y={{ name: 'Swing', unit: 'degrees', min: 0, max: START.swingDeg + 5, step: 5 }} series={[{ name: 'Arm', points: swingCurve(START) }]} summary={FIGURES.overview.text} />
</div></Fig>);

/** A frame that holds the pivot, the cam centre and everything between and above them. */
// The room below is for the word under the pivot, clear of the scale bar in the corner also where a browser sets text wider.
const armFrame = (s: Settings) => ({ x0: -s.pivotMm - 14, y0: -34, w: s.pivotMm + 34, h: s.armMm + 34 });
const O: Point = [0, 0];
const triangle = later(() => <Fig name="triangle"><CamDrawing box={armFrame(START)} label={FIGURES.triangle.text}>{(u) => {
  const { pivot, centre } = armAt(START, 0), along = (to: Point): Point => { const n = Math.hypot(to[0] - centre[0], to[1] - centre[1]); return [centre[0] + ((to[0] - centre[0]) * 7) / n, centre[1] + ((to[1] - centre[1]) * 7) / n]; };
  const p = along(pivot), q = along(O), corner: Point = [p[0] + q[0] - centre[0], p[1] + q[1] - centre[1]];
  return <>
    <circle r={circles(START).prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
    {line(pivot, O, 1.2 * u)}{line(O, centre, 1.2 * u)}{line(pivot, centre, 3, 'var(--coupler)')}
    <path d={curvePath([p, corner, q])} fill="none" stroke="var(--ground)" strokeWidth={u} />
    {dot(pivot, 3 * u)}{dot(O, 3 * u)}{dot(centre, 3 * u)}
    {word([pivot[0], -14], 'pivot', u)}{word([0, -14], 'cam centre', u, 'end')}{word([centre[0] + 5 * u, centre[1] + 6 * u], 'roller centre', u, 'start')}
  </>;
}}</CamDrawing></Fig>);

const full = solutionOf(START).data.fullSwing;
const arc = later(() => <Fig name="arc"><CamDrawing box={armFrame(START)} label={FIGURES.arc.text}>{(u) => {
  const low = armAt(START, 0), high = armAt(START, START.riseDeg);
  const path: Point[] = Array.from({ length: 25 }, (_, i) => armAt(START, (i * START.riseDeg) / 24).centre);
  return <>
    {line(low.pivot, low.centre, 1.2 * u)}{line(high.pivot, high.centre, 1.2 * u, 'var(--coupler)')}
    {line(O, low.centre, u, 'var(--muted)', `${4 * u} ${3 * u}`)}{line(O, high.centre, u, 'var(--muted)', `${4 * u} ${3 * u}`)}
    <path d={curvePath(path)} fill="none" stroke="var(--marker)" strokeWidth={3 * u} />
    {dot(low.pivot, 3 * u)}{dot(O, 3 * u)}{dot(low.centre, 3 * u)}{dot(high.centre, 3 * u)}
    {word([low.pivot[0], -14], 'pivot', u)}{word([0, -14], 'centre', u)}
  </>;
}}</CamDrawing>
  <p className="gear-note">Along the arc {fig(mm(full.arcTravel), 1)} mm; further from the cam centre {fig(mm(full.radiusGain), 1)} mm.</p></Fig>);

const pivots = later(() => <Fig name="pivot-stations"><CamDrawing box={stationFrame(START)} label={FIGURES['pivot-stations'].text}>{(u) => <>
  <PivotStations s={START} u={u} />
  {stations(START).filter((st) => st.thetaDeg % 120 === 0).map((st) => <g key={st.thetaDeg}>
    <circle cx={st.pivot[0]} cy={-st.pivot[1]} r={START.armMm} fill="none" stroke="var(--coupler)" strokeWidth={0.6 * u} strokeDasharray={`${3 * u} ${3 * u}`} opacity={0.5} />
    <ArmShape s={START} pivot={st.pivot} centre={st.end} /></g>)}
</>}</CamDrawing></Fig>);

const tight: Settings = { ...thirty, baseMm: 30, rollerMm: 10 };
const camFigure = later(() => <Fig name="cam"><div className="c04-two">
  <div><CamDrawing box={stationFrame(START)} label={`The cam inside the roller circles. ${FIGURES.cam.text}`}>{(u) => <>
    <path d={curvePath(curves(START, 2).cam.flatMap((p) => p.points))} fill="none" stroke="var(--moving)" strokeWidth={2.4 * u} />
    {stations(START).map((st) => <circle key={st.thetaDeg} cx={st.end[0]} cy={-st.end[1]} r={START.rollerMm} fill="none" stroke="var(--coupler)" strokeWidth={0.8 * u} />)}
    <circle r={2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
  </>}</CamDrawing><p>The cam touches every circle</p></div>
  <div>{still(tight, 0, `A cam that cannot be followed. ${FIGURES.cam.text}`, { cam: true, pitch: true, arm: false })}<p>Dotted: cannot be followed</p></div>
</div></Fig>);

const riseAt = peaksOf(START).riseAt;
const pressure = later(() => <Fig name="pressure">{still(START, riseAt, FIGURES.pressure.text, { cam: true, pitch: false, arm: true }, true)}</Fig>);

function ReturnBars() {
  const falls = RETURNS.map((returnDeg) => ({ returnDeg, angle: peaksOf({ ...START, returnDeg }).fall }));
  return <Fig name="return-bars"><ul className="c04-bars" aria-label="Largest pressure angle on the return">{falls.map((f) => <li key={f.returnDeg}>
    <span>Return {f.returnDeg}°</span><span className="c04-bar" style={{ width: `${(100 * f.angle) / 30}%` }} /><span>{fig(f.angle, 1)}°</span></li>)}</ul></Fig>;
}

const layout = later(() => <Fig name="layout"><CamDrawing box={stationFrame(START)} label={FIGURES.layout.text}>{(u) => {
  const c = circles(START), { pivot, centre } = armAt(START, 0);
  return <>
    <circle r={c.pivot} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${u} ${3 * u}`} strokeLinecap="round" />
    <circle r={c.prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
    {line(pivot, O, u)}<ArmShape s={START} pivot={pivot} centre={centre} />
    <circle r={2.2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
  </>;
}}</CamDrawing></Fig>);

const P103 = CASES.P103, OPEN = [60, 240];
const open = later(() => <Fig name="stations-open"><CamDrawing box={stationFrame(P103)} label={FIGURES['stations-open'].text}>{(u) => <>
  <PivotStations s={P103} u={u} />
  {stations(P103).filter((st) => !OPEN.includes(st.thetaDeg)).map((st) => <circle key={st.thetaDeg} cx={st.end[0]} cy={-st.end[1]} r={3 * u} fill="var(--marker)" data-station={st.thetaDeg} />)}
</>}</CamDrawing></Fig>);

const stage = later(() => <Fig name="stage">{still(START, 0, FIGURES.stage.text)}<p className="gear-note">The roller’s centre starts {fig(mm(pointAt(START, 0).radius), 0)} mm from the cam centre.</p></Fig>);

export const figures: Readonly<Record<FigureKey, ReactNode>> = {
  overview, triangle, arc, 'pivot-stations': pivots, cam: camFigure, pressure, 'return-bars': <ReturnBars />, layout, 'stations-open': open, stage,
};

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="c04-hints">{lines.map((text, i) => <details key={text} data-testid="c04-hint"><summary>{lines.length > 1 ? `Hint ${i + 1}` : 'Hint'}</summary><p>{text}</p></details>)}</div>;
}
const LINK_WORDS: Partial<Record<LabId, string>> = { P107short: 'Open the smaller swing in the lab', P107: 'Open the larger swing in the lab' };
const casesOf = (p: SwingProblem) => LAB_CASES.filter((c) => problemOf(c) === p.id);
const labLinks = (ids: readonly LabId[]) => <>{ids.map((id) => <p key={id} className="c04-lab-link"><Link className="gear-link" to={`/lab/C04/experiment?case=${id}`} data-testid={'c04-open-' + id}>{LINK_WORDS[id] ?? 'Open this cam in the lab'}</Link></p>)}</>;
/** The lab shows what a practice problem or a question asks, so their link waits until the card says Right or shows its solution. */
function LabAfter({ ids, waiting }: { ids: readonly LabId[]; waiting: string }) {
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
  return <div ref={box}>{open ? labLinks(ids) : <p className="vel-note">{waiting}</p>}</div>;
}
/** The way from a card to its cam in the Experiment: at once for a worked example, after the answer otherwise. */
function toLab(p: SwingProblem): ReactNode {
  const ids = casesOf(p);
  if (!ids.length) return null;
  if (p.kind === 'worked') return labLinks(ids);
  return <LabAfter ids={ids} waiting={p.kind === 'practice' ? 'After a right answer, or once you open the solution, you can open this cam in the lab.' : 'After a right answer you can open this cam in the lab.'} />;
}
// A card shows one drawing: here the problem's own, with its way into the lab and its hints under it, so that all reach the shared card.
const withCard = (p: SwingProblem): SwingProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return p.figure || p.hints || casesOf(p).length ? { ...rest, figure: 'card-' + p.id } : rest;
};
/** The cards of one page with the drawings that go under them. */
const pageOf = (cards: readonly SwingProblem[]) => ({
  problems: cards.map(withCard),
  figures: Object.fromEntries(cards.filter((p) => p.figure || p.hints || casesOf(p).length).map((p) =>
    ['card-' + p.id, <>{p.figure ? figures[p.figure as FigureKey] : null}{toLab(p)}{p.hints ? <Hints lines={p.hints} /> : null}</>])) as Readonly<Record<string, ReactNode>>,
});
export const solvedPage = once(() => pageOf(solved())), questionPage = once(() => pageOf(items()));
