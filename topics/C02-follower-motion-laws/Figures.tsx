// The graphs of the lesson and the worked examples, and the hints opened one at a time. Every curve is made of model positions through
// view.ts; the shared plot draws the points. Nothing here computes a motion.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { at, CASES, items, solved } from './content';
import type { MotionProblem } from './content';
import { FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { FollowerDrawing } from './Rig';
import { bottomDeg, curve, EXPERIMENT_LAWS, fig, jumpLines, LAW_NAME, marks, motionOf, plain, plotPoints, positionAt, sig3, START } from './view';
import type { Quantity, Settings } from './view';

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c02-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const angleAxis = { name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 } as const;
const whole = (s: Settings) => curve(s, 's', 2).flat();
const riseOnly = (s: Settings): PlotPoint[] => Array.from({ length: s.riseDeg / 2 + 1 }, (_, i) => [2 * i, 1000 * positionAt(s, 2 * i).displacement.valueSI!] as const);

const times = (() => {
  const d = motionOf(START), ends = [0, START.riseDeg, START.riseDeg + START.topDeg, START.riseDeg + START.topDeg + START.returnDeg, 360];
  return { angles: ends.map((a) => plain(a) + '°'), seconds: ends.map((a) => (a === 0 ? '0' : sig3((a / 360) * d.turnTime))) };
})();
const overview = <Fig name="overview"><div className="c02-pair">
  <FollowerDrawing s={START} thetaDeg={60} />
  <LinePlot height={220} x={angleAxis} y={{ name: 'Displacement', unit: 'mm', min: 0, max: 25, step: 5 }} series={[{ name: 'Follower', points: whole(START) }]} summary={FIGURES.overview.text} />
</div></Fig>;
const diagram = <Fig name="diagram"><LinePlot height={220} x={angleAxis} y={{ name: 'Displacement', unit: 'mm', min: 0, max: 25, step: 5 }} series={[{ name: 'Follower', points: whole(START) }]}
  lines={[{ axis: 'y', at: START.liftMm, label: `lift ${START.liftMm} mm` }]} summary={FIGURES.diagram.text} /></Fig>;
const timeAxis = <Fig name="times"><LinePlot height={220} x={angleAxis} y={{ name: 'Displacement', unit: 'mm', min: 0, max: 25, step: 5 }} series={[{ name: 'Follower', points: whole(START), dots: [[START.riseDeg, START.liftMm], [START.riseDeg + START.topDeg, START.liftMm], [START.riseDeg + START.topDeg + START.returnDeg, 0]] }]} summary={FIGURES.times.text} />
  <table className="c02-times"><tbody><tr><th scope="row">Cam angle</th>{times.angles.map((a) => <td key={a}>{a}</td>)}</tr><tr><th scope="row">Time (s)</th>{times.seconds.map((t, i) => <td key={i}>{t}</td>)}</tr></tbody></table></Fig>;

const unit = (s: Settings): PlotPoint[] => riseOnly(s).map(([deg, mm]) => [deg / s.riseDeg, mm / s.liftMm] as const);
const stroke = <Fig name="stroke"><LinePlot height={200} x={{ name: 'Fraction of the stroke angle, u', min: 0, max: 1, step: 0.25 }} y={{ name: 'Fraction of the lift', min: 0, max: 1, step: 0.25 }}
  series={[{ name: 'Simple harmonic', points: unit(START), dots: unit(START).filter((_, i) => i % (START.riseDeg / 8) === 0) }]} summary={FIGURES.stroke.text} /></Fig>;
const fourLaws = <Fig name="four-laws"><LinePlot height={240} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: START.riseDeg, step: 30 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: 20, step: 5 }}
  series={EXPERIMENT_LAWS.map((riseLaw) => ({ name: capital(LAW_NAME[riseLaw]), points: riseOnly({ ...START, riseLaw }) }))} summary={FIGURES['four-laws'].text} /></Fig>;
const onRiseOnly = (points: readonly (PlotPoint | null)[]) => points.filter((p) => p === null || p[0] <= START.riseDeg);
const rateY = (q: Quantity) => ({ name: 'Acceleration', unit: 'm/s²', min: q === 'a' ? -20 : -1, max: q === 'a' ? 20 : 1, step: 10 });
const rateAxis = { name: 'Cam angle', unit: 'degrees', min: 0, max: START.riseDeg, step: 30 } as const;
const jump = <Fig name="jump"><LinePlot height={200} x={rateAxis} y={rateY('a')}
  series={[{ name: 'Acceleration', points: onRiseOnly(plotPoints(START, 'a')), dots: marks(START, 'a').filter((p) => p[0] <= START.riseDeg) }, { name: 'Jump', points: onRiseOnly(jumpLines(START, 'a')) }]} summary={FIGURES.jump.text} /></Fig>;
const accelerations = <Fig name="accelerations"><div className="c02-four">{EXPERIMENT_LAWS.map((riseLaw) => {
  const s = { ...START, riseLaw }, bad = motionOf(s).joins.some((j) => j.class === 'velocity-step' && j.angle < 1e-9);
  return <div key={riseLaw}><h4>{capital(LAW_NAME[riseLaw])}{bad ? ': not finite at both ends' : ''}</h4>
    <LinePlot height={180} x={rateAxis} y={rateY('a')} series={[{ name: 'Acceleration', points: onRiseOnly(plotPoints(s, 'a')) }]}
      lines={bad ? [{ axis: 'x', at: 0 }, { axis: 'x', at: s.riseDeg }] : []} summary={`${capital(LAW_NAME[riseLaw])}: acceleration over one rise. ${FIGURES.accelerations.text}`} /></div>;
})}</div></Fig>;

const P1 = CASES.P001, third = at(P1, 50);
const strokeThird = <Fig name="stroke-third"><LinePlot height={200} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: P1.riseDeg, step: 50 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: P1.liftMm, step: 10 }}
  series={[{ name: 'Rise', points: riseOnly(P1), dots: [[50, third.s]] }]} lines={[{ axis: 'x', at: 50, label: `50°, ${fig(third.s, 2)} mm` }]} summary={FIGURES['stroke-third'].text} /></Fig>;
const P101 = CASES.P101;
const reading = <Fig name="diagram-reading"><LinePlot height={220} x={{ ...angleAxis, step: 30 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: 30, step: 6 }} series={[{ name: 'Follower', points: whole(P101) }]}
  lines={[{ axis: 'y', at: P101.liftMm, label: `lift ${P101.liftMm} mm` }]} summary={FIGURES['diagram-reading'].text} />
  <p className="gear-note">Rise from 0° to {P101.riseDeg}°, dwell to {P101.riseDeg + P101.topDeg}°, return to {P101.riseDeg + P101.topDeg + P101.returnDeg}°, dwell for the last {bottomDeg(P101)}°.</p></Fig>;

export const figures: Readonly<Record<FigureKey, ReactNode>> = {
  overview, diagram, times: timeAxis, stroke, 'four-laws': fourLaws, jump, accelerations, 'stroke-third': strokeThird, 'diagram-reading': reading,
};

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="c02-hints">{lines.map((line, i) => <details key={line} data-testid="c02-hint"><summary>{lines.length > 1 ? `Hint ${i + 1}` : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}
// A card shows one drawing: here the problem's own, with its hints under it, so that both reach the shared card.
const withCard = (p: MotionProblem): MotionProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return p.figure || p.hints ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter((p) => p.figure || p.hints).map((p) =>
  ['card-' + p.id, <>{p.figure ? figures[p.figure as FigureKey] : null}{p.hints ? <Hints lines={p.hints} /> : null}</>]));
