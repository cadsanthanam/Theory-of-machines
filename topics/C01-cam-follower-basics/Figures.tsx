// The drawings of the lesson, the worked examples and the questions, and the hints opened one at a time. The cam drawings are stills of the
// Experiment's own stage; the curves come from the model through view.ts. Nothing here computes a motion.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, items, LAB_CASES, solved } from './content';
import type { CamProblem, LabId } from './content';
import { FIGURES } from './lesson';
import type { FigureKey } from './lesson';
import { CamDrawing, CamStage, layout, viewBoxOf } from './Rig';
import { curve, discOf, START, TIP_NAME, toDeg, wrapDeg } from './view';
import type { Settings } from './view';
import type { Tip } from './model';

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
function Fig({ name, children }: { name: FigureKey; children: ReactNode }) {
  return <figure className="gear-figure c01-figure">{children}<figcaption>{FIGURES[name].caption}</figcaption></figure>;
}
const still = (name: FigureKey, s: Settings, extra: Partial<Parameters<typeof CamDrawing>[0]> = {}) =>
  <Fig name={name}><CamDrawing s={s} thetaDeg={0} label={FIGURES[name].text} {...extra} /></Fig>;

/** The preset with the three joints named: each name has a clear corner and a leader to its joint. */
function Joints() {
  const box = layout(START), { svg, u } = useStageScale(box.right - box.left), size = 13 * u, top = discOf(START);
  const contactY = 1000 * (top.highestHeight! - top.lift); // the roller's lowest centre height
  const names = [
    { text: 'sliding pair', x: box.left + 3 * u, y: box.top - 14 * u, to: [-4, contactY + 24] as const, end: false },
    { text: 'turning pair', x: box.left + 3 * u, y: box.bottom + 8, to: [-3 * u, -3 * u] as const, end: false },
    { text: 'higher pair', x: box.right - 3 * u, y: box.top - 14 * u, to: [2, contactY - START.rollerMm] as const, end: true },
  ];
  return <svg ref={svg} viewBox={viewBoxOf(box, u)} role="img" aria-label={FIGURES.joints.text}>
    <CamStage s={START} thetaDeg={0} u={u} />
    {names.map((n) => <g key={n.text}>
      <line x1={n.end ? n.x - 36 * u : n.x + 36 * u} y1={-(n.y > 0 ? n.y - 6 * u : n.y + 13 * u)} x2={n.to[0]} y2={-n.to[1]} stroke="var(--muted)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <text x={n.x} y={-n.y} fontSize={size} textAnchor={n.end ? 'end' : 'start'} data-label="joint">{n.text}</text>
    </g>)}
  </svg>;
}

/** One follower sketch in a cell 120 wide and 118 high: a piece of cam, the follower, and two lines of words. */
function Sketch({ x, y, tip, swings, offsetX = 0, words, u }: { x: number; y: number; tip: Tip; swings?: boolean; offsetX?: number; words: readonly [string, string]; u: number }) {
  const foot = 62, cx = 60 + offsetX;
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M22 ${foot + 26}Q60 ${foot - 14} 98 ${foot + 26}`} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2} />
    <circle cx={60} cy={foot + 24} r={2.5} fill="var(--ground)" />
    {swings ? <g stroke="var(--coupler)" strokeWidth={3} fill="none">
      <line x1={14} y1={18} x2={cx} y2={tip === 'roller' ? foot - 4 : tip === 'knife' ? foot + 2 : foot - 3} />
      <circle cx={14} cy={18} r={4} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2} />
    </g> : <g stroke="var(--coupler)" strokeWidth={3} fill="none">
      <line x1={cx} y1={6} x2={cx} y2={tip === 'roller' ? foot - 4 : tip === 'knife' ? foot - 2 : foot - 2} />
      <path d={`M${cx - 7} 16V36M${cx + 7} 16V36`} stroke="var(--ground)" strokeWidth={2} />
    </g>}
    {tip === 'knife' ? <path d={`M${cx} ${foot + 6}l-5 -10h10Z`} fill="var(--coupler)" /> : tip === 'roller' ? <circle cx={cx} cy={foot - 3} r={9} fill="var(--stage)" stroke="var(--coupler)" strokeWidth={2.5} />
      : <line x1={cx - 18} x2={cx + 18} y1={foot + 3} y2={foot + 3} stroke="var(--coupler)" strokeWidth={5} />}
    <text x={60} y={88 + 13 * u} fontSize={13 * u} textAnchor="middle" data-label="sketch">{words[0]}</text>
    <text x={60} y={88 + 28 * u} fontSize={13 * u} textAnchor="middle" data-label="sketch">{words[1]}</text>
  </g>;
}
function Words() {
  const { svg, u } = useStageScale(360), row = 92 + 34 * u, tips: readonly Tip[] = ['knife', 'roller', 'flat'];
  return <svg ref={svg} viewBox={`0 0 360 ${3 * row}`} role="img" aria-label={FIGURES.words.text}>
    {tips.map((tip, i) => <Sketch key={tip} u={u} x={120 * i} y={0} tip={tip} words={['slides', TIP_NAME[tip]]} />)}
    {tips.map((tip, i) => <Sketch key={tip} u={u} x={120 * i} y={row} tip={tip} swings words={['swings', TIP_NAME[tip]]} />)}
    <Sketch u={u} x={30} y={2 * row} tip="roller" words={['in line', '']} />
    <Sketch u={u} x={210} y={2 * row} tip="roller" offsetX={-14} words={['offset left', '']} />
  </svg>;
}

/** The three tips with their trace points ringed. */
function Trace() {
  const { svg, u } = useStageScale(360), tips: readonly Tip[] = ['knife', 'roller', 'flat'];
  return <svg ref={svg} viewBox={`0 0 360 ${104 + 20 * u}`} role="img" aria-label={FIGURES.trace.text}>
    {tips.map((tip, i) => {
      const x = 60 + 120 * i, ring = tip === 'roller' ? 58 : 76;
      return <g key={tip}>
        <path d={`M${x - 46} 100Q${x} 52 ${x + 46} 100`} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2} />
        <line x1={x} y1={6} x2={x} y2={tip === 'roller' ? 58 : tip === 'knife' ? 66 : 76} stroke="var(--coupler)" strokeWidth={3} />
        {tip === 'knife' ? <path d={`M${x} 76l-5 -12h10Z`} fill="var(--coupler)" /> : tip === 'roller' ? <circle cx={x} cy={58} r={18} fill="none" stroke="var(--coupler)" strokeWidth={2.5} />
          : <line x1={x - 24} x2={x + 24} y1={76} y2={76} stroke="var(--coupler)" strokeWidth={5} />}
        <circle cx={x} cy={ring} r={6} fill="none" stroke="var(--output)" strokeWidth={2.5} data-ring={tip} />
        <text x={x} y={104 + 13 * u} fontSize={13 * u} textAnchor="middle" data-label="sketch">{TIP_NAME[tip]}</text>
      </g>;
    })}
  </svg>;
}

function Diagram({ name, s, tips }: { name: FigureKey; s: Settings; tips: readonly Tip[] }) {
  return <LinePlot height={220} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 60 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: 25, step: 5 }}
    series={tips.map((tip) => ({ name: capital(TIP_NAME[tip]), points: curve({ ...s, tip }, 2) }))} summary={FIGURES[name].text} />;
}

const right: Settings = { ...START, tip: 'knife', lineMm: 10 }, events = discOf(right);
const lowAt = wrapDeg(toDeg(events.lowestAngle!)), highAt = wrapDeg(toDeg(events.highestAngle!));
export const figures: Readonly<Record<FigureKey, ReactNode>> = {
  preset: still('preset', START, { centreNames: true }),
  joints: <Fig name="joints"><Joints /></Fig>,
  words: <Fig name="words"><Words /></Fig>,
  trace: <Fig name="trace"><Trace /></Fig>,
  curves: still('curves', START, { curves: true }),
  diagram: <Fig name="diagram"><Diagram name="diagram" s={START} tips={['knife', 'roller', 'flat']} /></Fig>,
  offset: still('offset', right, { thetaDeg: lowAt, marks: [{ deg: lowAt, text: 'lowest' }, { deg: highAt, text: 'highest' }] }),
  'preset-curves': still('preset-curves', START, { curves: true, centreNames: true }),
  letters: still('letters', CASES.P104, { letters: true }),
  'offset-case': still('offset-case', CASES.P106),
};

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="c01-hints">{lines.map((line, i) => <details key={line} data-testid="c01-hint"><summary>{lines.length > 1 ? `Hint ${i + 1}` : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}
const labLink = (id: LabId) => <p className="c01-lab-link"><Link className="gear-link" to={`/lab/C01/experiment?case=${id}`} data-testid={'c01-open-' + id}>Open this cam in the lab</Link></p>;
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
function toLab(p: CamProblem): ReactNode {
  const id = LAB_CASES.find((c) => 'C01-' + c === p.id);
  if (!id) return null;
  if (p.kind === 'worked') return labLink(id);
  return <LabAfter id={id} waiting={p.kind === 'practice' ? 'After a right answer, or once you open the solution, you can open this cam in the lab.' : 'After a right answer you can open this cam in the lab.'} />;
}
// A card shows one drawing: here the problem's own, with its hints and its way into the lab under it, so that all reach the shared card.
const withCard = (p: CamProblem): CamProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return p.figure || p.hints ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter((p) => p.figure || p.hints).map((p) =>
  ['card-' + p.id, <>{p.figure ? figures[p.figure as FigureKey] : null}{toLab(p)}{p.hints ? <Hints lines={p.hints} /> : null}</>]));
