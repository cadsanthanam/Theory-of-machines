// The drawings and plots of the written pages of D11 (figure briefs of the manuscript) and the hints of its problems. All drawings are original.
// Places of joints and every speed and force come from model.ts through view.ts; the two sketches (the generator set and the speed against time)
// are pictures of an idea, not of a computation, and say so.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { HINTS, items, solved } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { Arrow, HartnellDrawing, Label, PorterDrawing } from './Rig';
import { AXES, HARTNELL, PORTER, WATT_SAME_ARMS, bandCurves, controllingLine, curve, settingName, spring, springSettings } from './view';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, children }: { k: string; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{FIGURES[k]!.note ? <> {FIGURES[k]!.note}</> : null}</figcaption></figure>;
}
function Drawing({ width, height, label, children }: { width: number; height: number; label: string; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(width);
  return <svg ref={svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>{children(u)}</svg>;
}
const box = (x: number, y: number, width: number, height: number, u: number) => <rect x={x} y={y} width={width} height={height} rx={6} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />;
const line = (x1: number, y1: number, x2: number, y2: number, u: number, width = 2, colour = 'var(--ground)') => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colour} strokeWidth={width * u} strokeLinecap="round" />;

/** An engine that drives a generator that lights lamps, with a governor on top and a lever to the throttle. */
function SetupFigure() {
  return <Fig k="setup"><Drawing width={360} height={245} label={words('setup')}>{(u) => <>
    {box(60, 135, 110, 75, u)}
    {line(170, 180, 232, 180, u, 6)}
    {box(232, 150, 108, 60, u)}
    {[252, 287, 322].map((x) => <g key={x}>{line(x, 150, x, 116, u, 1)}<circle cx={x} cy={108} r={9} fill="var(--surface)" stroke="var(--output)" strokeWidth={2.5 * u} /></g>)}
    {line(115, 135, 115, 45, u, 4, 'var(--muted)')}
    {[-1, 1].map((side) => <g key={side}>{line(115, 50, 115 + side * 30, 80, u)}{line(115 + side * 30, 80, 115, 108, u)}<circle cx={115 + side * 30} cy={80} r={9} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} /></g>)}
    <rect x={103} y={104} width={24} height={14} rx={3} fill="var(--surface)" stroke="var(--moving)" strokeWidth={2 * u} />
    {line(103, 112, 62, 112, u, 2.5)}
    {line(62, 112, 30, 128, u, 2.5)}
    {line(30, 128, 30, 148, u, 1.5)}
    <circle cx={30} cy={165} r={16} fill="var(--surface)" stroke="var(--ground)" strokeWidth={2 * u} />
    {line(20, 172, 40, 158, u, 4, 'var(--output)')}
    {line(46, 165, 60, 165, u, 5)}
    <Label x={115} y={30} u={u}>governor</Label>
    <Label x={150} y={114} u={u} anchor="start">sleeve</Label>
    <Label x={115} y={177} u={u}>engine</Label>
    <Label x={286} y={185} u={u}>generator</Label>
    <Label x={6} y={232} u={u} anchor="start">throttle</Label>
    <rect x={198} y={14} width={158} height={62} rx={6} fill="var(--surface)" stroke="var(--control-border)" strokeWidth={u} />
    <Label x={277} y={38} u={u}>speed (rev/min)</Label>
    <Label x={277} y={64} u={u}>steady</Label>
  </>}</Drawing></Fig>;
}

/** Speed against time: a ripple in every cycle, a step when the load changes, and the governor bringing the level back. A sketch.
 *  With `rises` the load goes up, so the speed steps down: the same picture turned over. */
export const speedSketch = (rises = false): string => {
  const drop = (x: number) => (x < 150 ? 128 : x < 162 ? 128 - ((x - 150) / 12) * 52 : x < 215 ? 76 : 116 - 40 * Math.exp(-(x - 215) / 34));
  const level = (x: number) => (rises ? 208 - drop(x) : drop(x));
  return Array.from({ length: 313 }, (_, i) => { const x = 36 + i; return `${i ? 'L' : 'M'}${x} ${(level(x) + 6 * Math.sin((x / 16) * 2 * Math.PI)).toFixed(1)}`; }).join('');
};
function SpeedFigure({ rises = false }: { rises?: boolean }) {
  const key = rises ? 'speed-rises' : 'speed';
  return <Fig k={key}><Drawing width={360} height={224} label={words(key)}>{(u) => <>
    {line(34, 14, 34, 184, u, 1.5, 'var(--muted)')}
    {line(34, 184, 352, 184, u, 1.5, 'var(--muted)')}
    <line x1={150} x2={150} y1={rises ? 80 : 76} y2={184} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${4 * u} ${4 * u}`} />
    <path d={speedSketch(rises)} fill="none" stroke="var(--moving)" strokeWidth={2.5 * u} strokeLinejoin="round" />
    <Label x={40} y={22} u={u} anchor="start">speed</Label>
    <Label x={354} y={204} u={u} anchor="end">time</Label>
    <Label x={150} y={204} u={u}>{rises ? 'load rises' : 'load drops'}</Label>
    <Label x={354} y={30} u={u} anchor="end">change of level:</Label>
    <Label x={354} y={50} u={u} anchor="end">the governor’s job</Label>
    <Label x={156} y={156} u={u} anchor="start">ripple in each cycle:</Label>
    <Label x={156} y={176} u={u} anchor="start">the flywheel’s job</Label>
  </>}</Drawing></Fig>;
}

/** One ball on its arm: the forces on it. With `lower`, the pull of a Porter governor's lower arm too. Arrow lengths are not to scale. */
export function BallForces({ lower = false, label }: { lower?: boolean; label: string }) {
  // The arm lies along (150, 200) from the pivot; with the weight 90 long, the pull that balances it is (−67.5, −90).
  const pivot = [50, 30] as const, ball = [200, 230] as const;
  return <Drawing width={420} height={lower ? 420 : 360} label={label}>{(u) => <>
    {line(pivot[0], 10, pivot[0], 345, u, 7, 'var(--muted)')}
    {line(pivot[0], pivot[1], ball[0], ball[1], u, 4)}
    {lower ? line(ball[0], ball[1], pivot[0], 430, u, 4) : null}
    <circle cx={ball[0]} cy={ball[1]} r={20} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5 * u} />
    <Arrow name="weight" from={ball} to={[ball[0], ball[1] + 90]} u={u} colour="var(--output)" />
    <Arrow name="upper" from={ball} to={[ball[0] - 67.5, ball[1] - 90]} u={u} colour="var(--coupler)" />
    {lower ? <Arrow name="lower" from={ball} to={[ball[0] - 60, ball[1] + 80]} u={u} colour="var(--coupler)" dash={`${7 * u} ${4 * u}`} /> : null}
    <Arrow name="sum" from={ball} to={[ball[0] - 67.5, ball[1]]} u={u} colour="var(--accent)" />
    {lower ? null : <line x1={ball[0] - 67.5} y1={ball[1] - 90} x2={ball[0] - 67.5} y2={ball[1]} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${4 * u} ${4 * u}`} />}
    <Label x={ball[0] + 14} y={ball[1] + 90} u={u} anchor="start">weight m g</Label>
    <Label x={ball[0] - 40} y={ball[1] - 100} u={u} anchor="start">{lower ? 'pull of upper arm' : 'pull of the arm'}</Label>
    {lower ? <Label x={ball[0] + 14} y={ball[1] + 130} u={u} anchor="start">pull of lower arm</Label> : null}
    <Label x={ball[0] + 28} y={ball[1] - 4} u={u} anchor="start">sum =</Label>
    <Label x={ball[0] + 28} y={ball[1] - 4 + 17 * u} u={u} anchor="start">m ω² r</Label>
  </>}</Drawing>;
}
const BallFigure = () => <Fig k="ball"><BallForces label={words('ball')} /></Fig>;

function PairFigure() {
  return <Fig k="pair"><div className="d11-two">
    <PorterDrawing p={WATT_SAME_ARMS} radiusM={PORTER.radiusLowM} marks label={words('watt-half')} />
    <PorterDrawing p={PORTER} radiusM={PORTER.radiusLowM} marks label={words('porter-half')} />
  </div></Fig>;
}

/** The sleeve alone, with its weight and the friction on it, while it rises or falls. */
function Sleeve({ rising }: { rising: boolean }) {
  return <Drawing width={240} height={240} label={words(rising ? 'rising-half' : 'falling-half')}>{(u) => <>
    {line(120, 8, 120, 232, u, 7, 'var(--muted)')}
    {box(84, 96, 72, 48, u)}
    <Arrow name="motion" from={rising ? [68, 144] : [68, 96]} to={rising ? [68, 96] : [68, 144]} u={u} colour="var(--moving)" />
    <Arrow name="weight" from={[100, 144]} to={[100, 204]} u={u} colour="var(--output)" />
    <Arrow name="friction" from={rising ? [172, 112] : [172, 128]} to={rising ? [172, 172] : [172, 68]} u={u} colour="var(--marker)" dash={`${7 * u} ${4 * u}`} />
    <Label x={120} y={30} u={u}>{rising ? 'rising:' : 'falling:'}</Label>
    <Label x={120} y={52} u={u}>{rising ? 'friction down' : 'friction up'}</Label>
    <Label x={100} y={224} u={u}>weight</Label>
    <Label x={182} y={rising ? 194 : 58} u={u}>F</Label>
  </>}</Drawing>;
}
/** The rising and falling speeds against radius, with the gap shaded. */
export function BandPlot({ cursor, testId }: { cursor?: { readonly radiusMm: number; readonly rpm: number }; testId?: string }) {
  const { rise, fall } = bandCurves();
  const points = (c: typeof rise) => c.map((q) => [q.radiusMm, q.rpm] as const);
  const y = { name: 'Speed', unit: 'rev/min', min: 140, max: 260 };
  // The shaded shape runs out along the rising speeds and back along the falling speeds; the level it is measured from is the foot of the plot.
  return <LinePlot {...(testId ? { testId } : {})} x={{ name: 'Ball radius', unit: 'mm', min: 150, max: 200, step: 10 }} y={y} height={240}
    series={[{ name: 'Rising', points: points(rise) }, { name: 'Falling', points: points(fall) }]}
    areas={[{ points: [...points(rise), ...points(fall).reverse()], level: y.min, above: 'dead band' }]}
    {...(cursor ? { cursor: { x: cursor.radiusMm, ys: [cursor.rpm] } } : {})} summary={words('band-plot')} />;
}
const FrictionFigure = () => <Fig k="friction"><div className="d11-two"><Sleeve rising /><Sleeve rising={false} /></div><BandPlot /></Fig>;

const HartnellFigure = () => <Fig k="hartnell"><HartnellDrawing p={HARTNELL} radiusM={HARTNELL.fulcrumRadiusM} marks label={words('hartnell')} /></Fig>;

/** The controlling force of the three spring settings, carried on to the spindle axis. */
export function ControllingPlot({ testId, cursor }: { testId?: string; cursor?: { readonly radiusMm: number; readonly forceN: number } }) {
  return <LinePlot {...(testId ? { testId } : {})} x={{ name: 'Ball radius', unit: 'mm', min: 0, max: 150, step: 50 }} y={{ name: 'Controlling force', unit: 'N', min: -200, max: 800, step: 200 }} height={240}
    series={springSettings().map((s) => ({ name: settingName(s), points: controllingLine(s) }))}
    lines={[{ axis: 'x', at: 100, label: 'inner stop' }]} {...(cursor ? { cursor: { x: cursor.radiusMm, ys: [cursor.forceN] } } : {})} summary={words('controlling')} />;
}
/** The speed that holds the balls, against their radius, for the three spring settings on one scale. */
function SpringCurvesPlot() {
  const [from, to] = AXES.hartnell.radiusMm, [low, high] = AXES.hartnell.rpm;
  return <LinePlot testId="d11-three-curves" x={{ name: 'Ball radius', unit: 'mm', min: from, max: to, step: 10 }} y={{ name: 'Speed', unit: 'rev/min', min: low, max: high }} height={240}
    series={springSettings().map((s) => ({ name: settingName(s), points: curve(spring(s)).map((c) => [c.radiusMm, c.rpm] as const) }))} summary={words('classes')} />;
}
const ClassesFigure = () => <Fig k="classes"><SpringCurvesPlot /><details className="d11-read"><summary>More: the controlling force of the three settings</summary><ControllingPlot testId="d11-figure-controlling" /></details></Fig>;

/** The speed of the Porter governor over its travel, with the two stops. */
function RangeFigure() {
  const [low, high] = AXES.porter.rpm;
  return <Fig k="range"><LinePlot testId="d11-range" x={{ name: 'Ball radius', unit: 'mm', min: AXES.porter.radiusMm[0], max: AXES.porter.radiusMm[1], step: 10 }} y={{ name: 'Speed', unit: 'rev/min', min: low, max: high }} height={240}
    series={[{ name: 'Speed that holds the balls', points: curve(PORTER).map((c) => [c.radiusMm, c.rpm] as const) }]}
    lines={[{ axis: 'x', at: AXES.porter.radiusMm[0], label: 'inner stop' }, { axis: 'x', at: AXES.porter.radiusMm[1], label: 'outer stop' }]} summary={words('range')} /></Fig>;
}

/** The figures by the keys of lesson.ts and content.ts. A practice problem or a question shows its drawing, if it has one, and then its hints. */
const drawings: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <SetupFigure />, speed: <SpeedFigure />, 'speed-rises': <SpeedFigure rises />, ball: <BallFigure />, pair: <PairFigure />, friction: <FrictionFigure />,
  hartnell: <HartnellFigure />, classes: <ClassesFigure />, range: <RangeFigure />,
};
/** A problem that the manuscript points to an activity of the Experiment. The activity keeps its own governor. */
const inLab = (activity: 2 | 3, text: string) => <p className="d11-try-link"><Link className="gear-link" to={`/lab/D11/experiment?activity=${activity}`}>{text}</Link></p>;
const LINKS: Readonly<Record<string, ReactNode>> = {
  'D11-P002': inLab(2, 'Try friction at the sleeve in the Experiment, on another governor'),
  'D11-P006': inLab(3, 'Try spring settings in the Experiment, on another governor'),
};
/** Which drawing stands beside each practice problem. */
export const PRACTICE_DRAWING: Readonly<Record<string, string>> = { 'D11-P004': 'pair', 'D11-P005': 'friction', 'D11-P006': 'hartnell', 'D11-P008': 'speed-rises' };
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawings,
  ...Object.fromEntries(solved.filter((p) => p.kind === 'practice').map((p) => [p.figure!, <>{drawings[PRACTICE_DRAWING[p.id]!]}<Hints key={p.id} lines={HINTS[p.id]!} />{LINKS[p.id]}</>])),
  'lab-D11-P002': <><FrictionFigure />{LINKS['D11-P002']}</>,
  ...Object.fromEntries(items.map((p) => [p.figure!, <Hints key={p.id} lines={HINTS[p.id]!} />])),
};
