// The drawings of the lesson and the hints of the problem cards, opened one at a time. Every curve and position comes from the model
// through view.ts; nothing here computes a cam.
import type { ReactNode } from 'react';
import { B5, items, least, solved } from './content';
import type { DesignProblem } from './content';
import { FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { AccelerationPlot, PressurePlot } from './PressurePlot';
import { CamDrawing, CamStage, frame } from './Rig';
import { CHAPTER, fig, lawName, lineText, plain, START } from './view';
import type { Settings } from './view';

function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c05-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const still = (s: Settings, thetaDeg: number, label: string, show: { pitch: boolean; follower: boolean; bend?: boolean }) =>
  <CamDrawing s={s} box={frame(s)} label={label}>{(u) => <CamStage s={s} thetaDeg={thetaDeg} u={u} show={show} />}</CamDrawing>;

const overview = <Fig name="overview"><div className="c05-two">
  {still(START, 0, FIGURES.overview.text, { pitch: false, follower: true })}
  <PressurePlot s={START} height={220} />
</div></Fig>;

const limitPlot = <Fig name="limit-plot"><PressurePlot s={START} /></Fig>;

const CHANGED: readonly (readonly [string, Settings])[] = [
  [`Base circle ${fig(least.base, 1)} mm`, { ...START, baseMm: least.base }],
  [`Follower line ${lineText(Math.round(least.offset * 100) / 100)}`, { ...START, offsetMm: least.offset }],
  [`Return over ${fig(least.back, 1)}°`, { ...START, returnDeg: least.back }],
  [`Roller ${fig(least.roller, 1)} mm`, { ...START, rollerMm: least.roller }],
];
const changes = <Fig name="changes"><div className="c05-two">{CHANGED.map(([name, s]) => <div key={name}><PressurePlot s={s} height={170} /><p>{name}</p></div>)}</div></Fig>;

const bend = <Fig name="bend">{still(START, 0, FIGURES.bend.text, { pitch: true, follower: false, bend: true })}</Fig>;

const sharp: Settings = { ...START, returnDeg: 30 };
const undercut = <Fig name="undercut">{still(sharp, 0, FIGURES.undercut.text, { pitch: true, follower: false })}</Fig>;

const BARS = [['No undercutting', B5.noUndercut], [`The ${START.limitDeg}° line`, B5.forLimit]] as const;
const leastBase = <Fig name="least-base"><ul className="c05-bars" aria-label="Least base circle for each rule">{BARS.map(([name, value]) => <li key={name}>
  <span>{name}</span><span><span className="c05-bar" style={{ width: `${(100 * value) / Math.max(B5.noUndercut, B5.forLimit)}%` }} /></span><span>{fig(value, 2)} mm</span></li>)}</ul></Fig>;

const laws = <Fig name="laws">{(['simple-harmonic', 'cycloidal', 'polynomial-345'] as const).map((law) =>
  <div key={law}><AccelerationPlot s={{ ...CHAPTER, riseLaw: law }} height={170} /><p className="gear-note">With a {lawName[law]} rise</p></div>)}</Fig>;

const stage = <Fig name="stage">{still(START, 0, FIGURES.stage.text, { pitch: true, follower: true })}<PressurePlot s={START} thetaDeg={0} height={200} />
  <p className="gear-note">The cam has a base circle of {plain(START.baseMm)} mm and a roller of {plain(START.rollerMm)} mm.</p></Fig>;

export const figures: Readonly<Record<FigureKey, ReactNode>> = { overview, 'limit-plot': limitPlot, changes, bend, undercut, 'least-base': leastBase, laws, stage };

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="c05-hints">{lines.map((text, i) => <details key={text} data-testid="c05-hint"><summary>{lines.length > 1 ? `Hint ${i + 1}` : 'Hint'}</summary><p>{text}</p></details>)}</div>;
}
// The shared cards show one hint and only on practice; the hints go in with the card's drawing so that they open one at a time.
const withCard = (p: DesignProblem): DesignProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return p.hints ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter((p) => p.hints).map((p) => ['card-' + p.id, <Hints key={p.id} lines={p.hints!} />]));
