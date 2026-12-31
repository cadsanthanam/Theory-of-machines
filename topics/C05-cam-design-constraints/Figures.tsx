// The drawings of the lesson and the hints of the problem cards, opened one at a time. Every curve and position comes from the model
// through view.ts; nothing here computes a cam.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LAB_CASES, problemOf, SEARCHES, values } from './content';
import type { DesignProblem, Drawn, LabId, SearchKey } from './content';
import { FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { AccelerationPlot, PressurePlot } from './PressurePlot';
import { Pending } from './Searching';
import { CamDrawing, CamStage, frame } from './Rig';
import { CHAPTER, fig, lawName, lineText, START } from './view';
import type { Settings } from './view';

function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c05-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const still = (s: Settings, thetaDeg: number, label: string, show: { pitch: boolean; follower: boolean; bend?: boolean }) =>
  <CamDrawing s={s} box={frame(s)} label={label}>{(u) => <CamStage s={s} thetaDeg={thetaDeg} u={u} show={show} />}</CamDrawing>;

function Overview() {
  return <Fig name="overview"><div className="c05-two">
    {still(START, 0, FIGURES.overview.text, { pitch: false, follower: true })}
    <PressurePlot s={START} height={220} mark />
  </div></Fig>;
}

const limitPlot = <Fig name="limit-plot"><PressurePlot s={START} /></Fig>;

function Changes() {
  const { least } = values;
  const changed: readonly (readonly [string, Settings])[] = [
    [`Base circle ${fig(least.base, 1)} mm`, { ...START, baseMm: least.base }],
    [`Follower line ${lineText(Math.round(least.offset * 100) / 100)}`, { ...START, offsetMm: least.offset }],
    [`Return over ${fig(least.back, 1)}°`, { ...START, returnDeg: least.back }],
    [`Roller ${fig(least.roller, 1)} mm`, { ...START, rollerMm: least.roller }],
  ];
  return <Fig name="changes"><div className="c05-two">{changed.map(([name, s]) => <div key={name}><PressurePlot s={s} height={170} /><p>{name}</p></div>)}</div></Fig>;
}

function Bend() {
  return <Fig name="bend">{still(START, 0, FIGURES.bend.text, { pitch: true, follower: false, bend: true })}</Fig>;
}

const sharp: Settings = { ...START, returnDeg: 30 };
function Undercut() {
  return <Fig name="undercut">{still(sharp, 0, FIGURES.undercut.text, { pitch: true, follower: false })}</Fig>;
}

function LeastBase() {
  const { B5 } = values, bars = [['No undercutting', B5.noUndercut], [`The ${START.limitDeg}° line`, B5.forLimit]] as const;
  return <Fig name="least-base"><ul className="c05-bars" aria-label="Least base circle for each rule">{bars.map(([name, value]) => <li key={name}>
    <span>{name}</span><span><span className="c05-bar" style={{ width: `${(100 * value) / Math.max(B5.noUndercut, B5.forLimit)}%` }} /></span><span>{fig(value, 2)} mm</span></li>)}</ul></Fig>;
}

const laws = <Fig name="laws">{(['simple-harmonic', 'cycloidal', 'polynomial-345'] as const).map((law) =>
  <div key={law}><AccelerationPlot s={{ ...CHAPTER, riseLaw: law }} height={170} /><p className="gear-note">With a {lawName[law]} rise</p></div>)}</Fig>;

export const figures: Readonly<Record<FigureKey, ReactNode>> = { overview: <Overview />, 'limit-plot': limitPlot, changes: <Changes />, bend: <Bend />, undercut: <Undercut />, 'least-base': <LeastBase />, laws };

/** The searches each drawing prints a figure from; the others need none. */
const DRAWN_FROM: Partial<Record<FigureKey, readonly SearchKey[]>> = { changes: ['base', 'offset', 'return', 'roller'], 'least-base': ['sharp-base'] };
/** The drawings of the Concepts page while some concepts are still searching: each of those says so, in place of a drawing that needs the search. */
export function figuresWhile(searching: readonly FigureKey[]): Readonly<Record<string, ReactNode>> {
  if (!searching.length) return figures;
  const shown: Record<string, ReactNode> = { ...figures };
  for (const name of searching) {
    const ready = (DRAWN_FROM[name] ?? []).every((k) => SEARCHES[k].done());
    shown[name] = <>{ready ? figures[name] : null}<Pending /></>;
  }
  return shown;
}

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
// The shared cards show one hint and only on practice; the way into the lab and the hints go in with the card's drawing, the hints opening
// one at a time. So does the line that says a card is still being worked out.
const hasExtras = ({ problem: p, needs }: Drawn) => needs.length > 0 || !!p.hints || casesOf(p).length > 0;
const withCard = (card: Drawn): DesignProblem => {
  const { hint: _joined, ...rest } = card.problem; void _joined;
  return hasExtras(card) ? { ...rest, figure: 'card-' + rest.id } : rest;
};
/** What a shared page is given: its problems as far as they are in, and what stands with each card. */
export const pageOf = (cards: readonly Drawn[]) => ({
  problems: cards.map(withCard),
  figures: Object.fromEntries(cards.filter(hasExtras).map(({ problem: p, searching, needs }) =>
    // A card that searched keeps the line’s space when it is done, so that nothing moves under a finger as the values arrive.
    ['card-' + p.id, <>{searching.length ? <Pending /> : needs.length ? <p className="c05-working" aria-hidden="true">{'\u00a0'}</p> : null}{toLab(p)}{p.hints ? <Hints lines={p.hints} /> : null}</>])) as Readonly<Record<string, ReactNode>>,
});
