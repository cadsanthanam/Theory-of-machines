// The figures of the written pages of D07, and the problems as those pages take them: each with its hints, the drawing kit where the learner
// draws, and the way into the Experiment where the specification gives one. All drawings are original, in the style of the Experiment disc.
// Every value comes from model.ts through view.ts, content.ts and lesson.ts; nothing here works a force or an unbalance out.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, FORCE_GRAPH, HINTS, TRY_IN_LAB, items, paramsOf, practice, worked } from './content';
import { Hints } from './Hints';
import { DrawingKit, WorkedDrawing, drawingOf, drawnProblem } from './Kit';
import type { useDrawings } from './Kit';
import { FIGURES } from './lesson';
import { Arrow, DiscBase, DiscPicture, KnifePicture, Label, Mass, PhasorPicture, TOPIC_DIAGRAM, TurnMark, onCircle, placeLabels, stageBox, viewBoxOf } from './Rig';
import {
  EXPERIMENT, balanceMassKg, balanceMassText, constructionOf, degrees, discAt, discDrawing, fig, forceCurve, forceText, heavySideDeg, massText,
  numberOf, phasorDrawing, releaseAt, sig, solved, withExactBalance, wrapDeg,
} from './view';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}

const disc = discAt(), run = solved(disc), first = disc.masses[0]!;
const balanceDeg = degrees(numberOf(run.correctionAngle));

/** One mass alone, with the arrow of its pull through it; the arrow is not to a scale. */
function PullDrawing() {
  const alone = { ...disc, masses: [first] }, d = discDrawing(alone, 0), rim = d.rimMm, box = stageBox(rim), { svg, u } = useStageScale(2 * box.half);
  return <svg ref={svg} viewBox={viewBoxOf(rim)} role="img" aria-label={words('pull')}>
    <DiscBase rim={rim} markRad={0} u={u} />
    <TurnMark radius={rim * 0.5} from={35} to={125} u={u} colour="var(--text)" />
    <Arrow from={[0, 0]} to={[rim - 8, 0]} u={u} colour="var(--output)" width={4} />
    {/* Above the arrow and inside the rim, so that it covers neither the arrow nor the label of the x axis. */}
    <Mass m={d.masses[0]!} u={u} at={{ x: d.masses[0]!.xMm - 22 * u, y: -d.masses[0]!.dotMm - 8 * u }} />
    <Label x={-box.half + 6 * u} y={box.bottom - 8 * u} u={u} anchor="start" bold>{forceText(solved(alone).rotatingForce)} at {EXPERIMENT.startRevPerMin} rev/min</Label>
  </svg>;
}

/** The two balance masses of equal m r, on the line of the balance. */
function TwoChoices() {
  const farM = EXPERIMENT.balanceRadiusM, nearM = farM / 2, farMm = fig(1000 * farM, 0), nearMm = fig(1000 * nearM, 0);
  const near = numberOf(solved({ ...disc, correction: { kind: 'add', given: 'radius', radiusM: nearM } }).correctionMass);
  const { svg, u } = useStageScale(520), far = onCircle(160, balanceDeg), close = onCircle(80, balanceDeg), end = onCircle(200, balanceDeg);
  return <svg ref={svg} viewBox="-260 -225 520 460" role="img" aria-label={`Two equal choices on the ${fig(balanceDeg, 1)}° line: ${balanceMassText(balanceMassKg())} at ${farMm} mm, or ${balanceMassText(near)} at ${nearMm} mm.`}>
    <circle r={200} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={2.5 * u} />
    <line x1={170} x2={200} y1={0} y2={0} stroke="var(--text)" strokeWidth={4 * u} />
    <Label x={188} y={-8 * u} u={u} anchor="end">0°</Label>
    <circle r={12} fill="var(--ground)" />
    <line x1={0} y1={0} x2={end[0]} y2={end[1]} stroke="var(--output)" strokeWidth={2 * u} strokeDasharray={`${6 * u} ${5 * u}`} />
    {[far, close].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i ? 17 : 12} fill="var(--stage)" stroke="var(--output)" strokeWidth={3 * u} />)}
    <Label x={far[0] + 10} y={far[1] + 36 + 4 * u} u={u} bold>{balanceMassText(balanceMassKg())} at {farMm} mm</Label>
    <Label x={close[0] + 24} y={close[1] - 4} u={u} anchor="start" bold>{balanceMassText(near)} at {nearMm} mm</Label>
    <Label x={0} y={-90} u={u}>both at {fig(balanceDeg, 1)}°</Label>
  </svg>;
}

function ClosedFigure() {
  return <Fig k="closed" note={`Dashed: the balance arrow, ${sig(1000 * run.unbalance)} kg·mm at ${fig(balanceDeg, 1)}°.`}>
    <div className="d07-two">
      <PhasorPicture drawing={phasorDrawing(withExactBalance())} box={TOPIC_DIAGRAM} total={false} label={words('closed')} />
      <TwoChoices />
    </div>
  </Fig>;
}

function KnifeFigure() {
  const heavy = heavySideDeg(disc), rest = releaseAt(disc, 360 / EXPERIMENT.releaseDegPerSecond).phiRad;
  return <Fig k="knife" note="Left: as released. Right: at rest.">
    <div className="d07-two">
      <KnifePicture params={disc} phiRad={0} heavyDeg={heavy} weights turn="clockwise" label={words('knife')} />
      <KnifePicture params={disc} phiRad={rest} heavyDeg={heavy} label="The disc at rest, its heavy side straight down." />
    </div>
  </Fig>;
}

/** A long shaft seen from the side: two equal masses on opposite sides, near its two ends. */
function TwoPlanes() {
  const { svg, u } = useStageScale(360);
  const bearing = (x: number) => <g>
    <rect x={x - 9} y={82} width={18} height={36} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2 * u} />
    <path d={`M${x} 118v26M${x - 20} 144h40`} stroke="var(--ground)" strokeWidth={3 * u} fill="none" />
  </g>;
  const mass = (x: number, way: -1 | 1) => <g>
    <line x1={x} x2={x} y1={100} y2={100 + 38 * way} stroke="var(--coupler)" strokeWidth={5 * u} />
    <circle cx={x} cy={100 + 38 * way} r={13} fill="var(--moving)" />
    <Arrow from={[x, 100 + 53 * way]} to={[x, 100 + 90 * way]} u={u} colour="var(--output)" width={3} />
    <Label x={x + 20} y={100 + 40 * way + 4 * u} u={u} anchor="start" bold>m</Label>
  </g>;
  return <svg ref={svg} viewBox="0 0 360 200" role="img" aria-label={words('twoPlanes')}>
    <rect x={20} y={94} width={320} height={12} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.5 * u} />
    {bearing(42)}{bearing(318)}
    {mass(110, -1)}{mass(250, 1)}
  </svg>;
}

const p1 = CASES.P001, p2 = CASES.P002, p3 = CASES.P003;
function FourMasses() {
  const d = discDrawing(paramsOf(p1.masses), 0), rim = d.rimMm, box = stageBox(rim), { svg, u } = useStageScale(2 * box.half);
  const labels = p1.masses.map((m) => `${m.kg} kg, ${m.mm} mm`), { places, zero } = placeLabels(d.masses, labels, u, box.half, { rim, deg: 0 });
  return <svg ref={svg} viewBox={viewBoxOf(rim)} role="img" aria-label={words('fourMasses')}>
    <DiscBase rim={rim} markRad={0} u={u} zero={zero} />
    {d.masses.map((m, i) => <Mass key={i} m={m} u={u} at={places[i]!} label={labels[i]!} />)}
  </svg>;
}

function AddOrRemove() {
  const { svg, u } = useStageScale(360), deg = p3.deg, tip = onCircle(145, deg), drill = onCircle(p3.removeMm, deg), add = onCircle(p3.addMm, deg + 180);
  return <svg ref={svg} viewBox="-180 -170 360 340" role="img" aria-label={words('addOrRemove')}>
    <circle r={150} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={2.5 * u} />
    {[p3.removeMm, p3.addMm].map((r) => <circle key={r} r={r} fill="none" stroke="var(--ground)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${5 * u}`} />)}
    <circle r={9} fill="var(--ground)" />
    <Arrow from={[0, 0]} to={tip} u={u} colour="var(--output)" width={3} />
    <Label x={tip[0] + 8 * u} y={tip[1] + 4 * u} u={u} anchor="start" bold>U at {deg}°</Label>
    <circle cx={drill[0]} cy={drill[1]} r={10} fill="var(--stage)" stroke="var(--text)" strokeWidth={2.5 * u} />
    <Label x={drill[0] + 16} y={drill[1] + 4 * u} u={u} anchor="start">drill here</Label>
    <circle cx={add[0]} cy={add[1]} r={10} fill="var(--moving)" />
    <Label x={add[0] + 16} y={add[1] + 4 * u} u={u} anchor="start">add here</Label>
    <Label x={-p3.removeMm + 4} y={4 * u} u={u} anchor="start" size={12}>{p3.removeMm} mm</Label>
    <Label x={-p3.addMm} y={-20 * u} u={u} size={12}>{p3.addMm} mm</Label>
  </svg>;
}

const c4 = CASES.P004;
function ForceGraph() {
  const marks = FORCE_GRAPH.map((p) => [p.rpm, p.newtons] as const);
  return <LinePlot testId="d07-force-graph" height={240} x={{ name: 'Speed', unit: 'rev/min', min: 0, max: 2000, step: 500 }} y={{ name: 'Force', unit: 'N', min: 0, max: 250, step: 50 }}
    series={[{ name: 'Force on the two bearings', points: forceCurve(c4.forceN, c4.rpm, c4.newRpm[0] + 200), dots: marks }]} summary={words('forceGraph')}
    table={{ caption: 'The marked points', columns: ['Speed (rev/min)', 'Force (N)'], rows: FORCE_GRAPH.map((p) => [fig(p.rpm, 0), sig(p.newtons)]) }} />;
}

const inLab = (id: 'P001' | 'P005') => <p className="d07-try-link"><Link className="gear-link" to={`/lab/D07/experiment?case=${id}`} data-testid={'d07-open-' + id}>Try it in the lab</Link></p>;
/** The way into the lab of practice problem 1, whose case prints marked answers: only after a right answer, or once the solution is shown
 *  (SSOT 3.4). */
function LabAfter({ id }: { id: 'P005' }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false);
  // The shared card gives its figure no news of the answer, so this reads what the card prints.
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card) return;
    const look = () => setOpen(!!card.querySelector('[data-testid=gear-solution]') || !!card.querySelector('[data-testid=gear-result]')?.textContent?.startsWith('Right.'));
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true, characterData: true });
    return () => seen.disconnect();
  }, []);
  return <div ref={box}>{open ? inLab(id) : null}</div>;
}
const twoKit = constructionOf(paramsOf(p2.masses), p2.unitKgmm);
const kitOf = { 'D07-P006': constructionOf(paramsOf(CASES.P006.masses), CASES.P006.unitKgmm), 'D07-P102': constructionOf(paramsOf(CASES.P102.masses), CASES.P102.unitKgmm) } as const;
const listed = (masses: readonly { kg: number; mm: number; deg: number }[]) => masses.map((m) => `${massText(m.kg)} at ${m.mm} mm and ${m.deg}°`).join(', ');

/** What stands in the figure place of a practice problem or a question: its hints, and the kit or the link where it has one. */
function Extras({ p }: { p: GearProblem }) {
  const id = p.id, kit = kitOf[id as keyof typeof kitOf];
  return <>
    {id === 'D07-P005' ? <figure className="gear-figure"><DiscPicture params={paramsOf(CASES.P005.masses)} label={`End view of the three masses: ${listed(CASES.P005.masses)}.`} /></figure> : null}
    {id === 'D07-P005' ? <LabAfter id="P005" /> : null}
    {/* For question 2 the ladder of the kit is the hint: it starts at the first step that is off. */}
    {id === 'D07-P102' ? null : <Hints lines={HINTS[id]!} />}
    {kit ? <DrawingKit id={id} c={kit} practice={p.kind === 'practice'} {...(id === 'D07-P102' ? { rungs: [HINTS[id]![1]!, HINTS[id]![2]!] as const } : {})} /> : null}
  </>;
}

/** The figures by the keys of lesson.ts and content.ts, and the extras of every practice problem and question by its id. */
export const figures: Readonly<Record<string, ReactNode>> = {
  disc: <Fig k="disc"><DiscPicture params={disc} label={words('disc')} /></Fig>,
  pull: <Fig k="pull" note="The pull turns with the disc."><PullDrawing /></Fig>,
  polygon: <Fig k="polygon" note={`On the disc. Dashed: the total, ${sig(1000 * run.unbalance)} kg·mm at ${fig(degrees(numberOf(run.unbalanceAngle)), 1)}°.`}>
    <PhasorPicture drawing={phasorDrawing(disc)} box={TOPIC_DIAGRAM} label={words('polygon')} />
  </Fig>,
  closed: <ClosedFigure />,
  knife: <KnifeFigure />,
  twoPlanes: <Fig k="twoPlanes"><TwoPlanes /></Fig>,
  fourMasses: <><Fig k="fourMasses"><FourMasses /></Fig><p className="gear-note">{TRY_IN_LAB['D07-P001']}</p>{inLab('P001')}</>,
  drawnPolygon: <Fig k="drawnPolygon" note="It grows as you show the steps."><WorkedDrawing c={twoKit} label={words('drawnPolygon')} /></Fig>,
  addOrRemove: <Fig k="addOrRemove" note={`Heavy side at ${p3.deg}°; the mass is added at ${fig(wrapDeg(p3.deg + 180), 0)}°.`}><AddOrRemove /></Fig>,
  forceGraph: <Fig k="forceGraph"><ForceGraph /></Fig>,
  ...Object.fromEntries([...practice, ...items].map((p) => [p.id, <Extras key={p.id} p={p} />])),
};

/** A practice problem or question as the shared page takes it: its extras in the figure place, its hints there and not on the card, and a
 *  drawn problem marked against the learner's own drawing. */
function slotted(p: GearProblem, drawings: ReturnType<typeof useDrawings>): GearProblem {
  const shown: GearProblem = { ...p, figure: p.id };
  delete (shown as { hint?: string }).hint;
  if (p.id === 'D07-P006') return drawnProblem(shown, kitOf['D07-P006'], drawingOf(drawings, p.id), CASES.P006.balanceMm);
  if (p.id === 'D07-P102') return drawnProblem(shown, kitOf['D07-P102'], drawingOf(drawings, p.id));
  return shown;
}
export const solveProblems = (drawings: ReturnType<typeof useDrawings>): readonly GearProblem[] => [...worked, ...practice.map((p) => slotted(p, drawings))];
export const assessmentItems = (drawings: ReturnType<typeof useDrawings>): readonly GearProblem[] => items.map((p) => slotted(p, drawings));
