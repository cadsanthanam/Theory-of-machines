// The drawings of the lesson and the hints of the problem cards, opened one at a time. Every curve and position comes from the model
// through view.ts; nothing here computes a cam.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { B5, items, LAB_CASES, least, problemOf, solved } from './content';
import type { DesignProblem, LabId } from './content';
import { FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { AccelerationPlot, PressurePlot } from './PressurePlot';
import { CamDrawing, CamStage, frame } from './Rig';
import { CHAPTER, fig, lawName, lineText, START } from './view';
import type { Settings } from './view';

function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c05-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const still = (s: Settings, thetaDeg: number, label: string, show: { pitch: boolean; follower: boolean; bend?: boolean }) =>
  <CamDrawing s={s} box={frame(s)} label={label}>{(u) => <CamStage s={s} thetaDeg={thetaDeg} u={u} show={show} />}</CamDrawing>;

const overview = <Fig name="overview"><div className="c05-two">
  {still(START, 0, FIGURES.overview.text, { pitch: false, follower: true })}
  <PressurePlot s={START} height={220} mark />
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

export const figures: Readonly<Record<FigureKey, ReactNode>> = { overview, 'limit-plot': limitPlot, changes, bend, undercut, 'least-base': leastBase, laws };

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="c05-hints">{lines.map((text, i) => <details key={text} data-testid="c05-hint"><summary>{lines.length > 1 ? `Hint ${i + 1}` : 'Hint'}</summary><p>{text}</p></details>)}</div>;
}
const casesOf = (p: DesignProblem) => LAB_CASES.filter((c) => problemOf(c) === p.id);
const labLinks = (ids: readonly LabId[]) => <>{ids.map((id) => <p key={id} className="c05-lab-link"><Link className="gear-link" to={`/lab/C05/experiment?case=${id}`} data-testid={'c05-open-' + id}>Open this cam in the lab</Link></p>)}</>;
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
function toLab(p: DesignProblem): ReactNode {
  const ids = casesOf(p);
  if (!ids.length) return null;
  if (p.kind === 'worked') return labLinks(ids);
  return <LabAfter ids={ids} waiting={p.kind === 'practice' ? 'After a right answer, or once you open the solution, you can open this cam in the lab.' : 'After a right answer you can open this cam in the lab.'} />;
}
// The shared cards show one hint and only on practice; the way into the lab and the hints go in with the card's drawing, the hints opening one at a time.
const withCard = (p: DesignProblem): DesignProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return p.hints || casesOf(p).length ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter((p) => p.hints || casesOf(p).length).map((p) => ['card-' + p.id, <>{toLab(p)}{p.hints ? <Hints lines={p.hints} /> : null}</>]));
