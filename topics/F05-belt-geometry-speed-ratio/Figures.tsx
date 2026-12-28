// The drawings of the lesson, and the hints of the problem cards, opened one at a time. Every position comes from the model through
// view.ts; the titles and text alternatives are view.ts's figureTexts().
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { items, solved } from './content';
import type { F05Problem } from './content';
import { askFor } from './labCase';
import { predictions } from './lesson';
import { DriveDrawing, Strip } from './Rig';
import { F05_DEFAULT_INPUT } from './model';
import { DRIVE_STAGE, LAB_LINKS, PRESET, STOCK_LENGTH_M, dataOf, driveScene, figureTexts, inputFor, stepInput } from './view';

const texts = figureTexts();
const text = (key: string) => texts[key]!;

function Fig({ name, concept, children }: { name: string; concept?: string; children: ReactNode }) {
  return <>
    {concept ? <p className="f05-predict"><strong>Predict first.</strong> {predictions[concept]}</p> : null}
    <figure className="gear-figure f05-figure" data-figure={name}>{children}<figcaption>{text(name).alt}</figcaption></figure>
  </>;
}

const open = F05_DEFAULT_INPUT, crossed = stepInput(PRESET.cMm, 'crossed');
const thin = { ...open, beltThicknessM: 0, slip: 0 };
const length = dataOf(open).beltLengthM;
const pair = (children: (p: typeof open) => ReactNode) => <div className="f05-two">{[open, crossed].map((p) => <div key={p.drive}>
  {children(p)}<p>{p.drive === 'open' ? 'Open belt' : 'Crossed belt'}</p></div>)}</div>;

const stock = inputFor({ drive: 'open', d1Mm: PRESET.d1Mm, d2Mm: PRESET.d2Mm, lengthM: STOCK_LENGTH_M });

/** The sizes, the shaft distance and the motor's speed on the Overview drawing: view.ts's labels of it, after the two pulley names. */
function driveLabels(u: number): ReactNode {
  const [small, large] = driveScene(open)!.pulleys, [, , d1, d2, apart, motor] = text('drive').labels!;
  return <g data-label="sizes" fontSize={12 * u}>
    <text x={small.centre[0]} y={small.centre[1] + small.radius + 14 * u} textAnchor="middle">{d1}</text>
    <text x={large.centre[0]} y={large.centre[1] + 18 * u} textAnchor="middle">{d2}</text>
    <text x={(small.centre[0] + large.centre[0]) / 2} y={small.centre[1] - 5 * u} textAnchor="middle">{apart}</text>
    <text x={4} y={DRIVE_STAGE.height - 6}>{motor}</text>
  </g>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  drive: <Fig name="drive"><DriveDrawing p={open} label={text('drive').alt} senses="driver" wraps={false}>{driveLabels}</DriveDrawing></Fig>,
  triangle: <Fig name="triangle" concept="tangent">{pair((p) => <DriveDrawing p={p} label={`${p.drive === 'open' ? 'Open' : 'Crossed'} belt with its right-angled triangle`} triangle names={false} />)}</Fig>,
  wraps: <Fig name="wraps" concept="wrap">{pair((p) => <DriveDrawing p={p} label={`${p.drive === 'open' ? 'Open' : 'Crossed'} belt with the angle of each pulley that it covers shaded`} values names={false} />)}</Fig>,
  unrolled: <Fig name="unrolled" concept="length">
    <DriveDrawing p={open} label="The open drive with the four parts of the belt numbered and coloured" pieces={length} names={false} />
    <Strip p={open} lSI={length} label={text('unrolled').alt} />
  </Fig>,
  oneSpeed: <Fig name="oneSpeed" concept="speed"><DriveDrawing p={thin} label={text('oneSpeed').alt} speed senses /></Fig>,
  directions: <Fig name="directions" concept="direction">{pair((p) => <DriveDrawing p={p} label={p.drive === 'open' ? 'Open belt: both pulleys turn anticlockwise' : 'Crossed belt: the pulleys turn opposite ways'} senses names={false} />)}</Fig>,
  moveApart: <Fig name="moveApart" concept="fit"><DriveDrawing p={stepInput(900)} ghost={open} label={text('moveApart').alt} names={false}>
    {(u) => <g data-label="apart"><line x1={350} x2={400} y1={205} y2={205} stroke="var(--marker)" strokeWidth={2 * u} /><path d={`M410 205L${410 - 10 * u} ${205 - 5 * u}L${410 - 10 * u} ${205 + 5 * u}Z`} fill="var(--marker)" /></g>}
  </DriveDrawing></Fig>,
  p001: <Fig name="p001"><DriveDrawing p={open} label={text('p001').alt} triangle names={false} /></Fig>,
  p002: <Fig name="p002"><DriveDrawing p={crossed} label={text('p002').alt} triangle names={false} /></Fig>,
  p005: <Fig name="p005"><DriveDrawing p={stock} label={text('p005').alt} /></Fig>,
};

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="f05-hints">{lines.map((line, i) => <details key={line} data-testid="f05-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}
/** The button under a worked example that opens its case in the lab. */
function LabLink({ problemId }: { problemId: string }) {
  const link = LAB_LINKS.find((l) => l.problemId === problemId)!;
  return <Link className="gear-link" to={link.to} onClick={() => askFor(link.drive)} data-testid="f05-lab-link">{link.label}</Link>;
}

// The shared cards show one hint, and only on practice. Both hints go in with the card's drawing so that they open one at a time,
// and the lab link of a worked example goes in with its drawing. A card looks its drawing up in this list only.
const linked = (p: F05Problem): boolean => LAB_LINKS.some((l) => l.problemId === p.id);
const onCard = (p: F05Problem): boolean => Boolean(p.figure || p.hints) || linked(p);
const withCard = (p: F05Problem): F05Problem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return onCard(p) ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter(onCard).map((p) => ['card-' + p.id, <div key={p.id}>
  {p.figure ? figures[p.figure] : null}
  {linked(p) ? <LabLink problemId={p.id} /> : null}
  {p.hints ? <Hints lines={p.hints} /> : null}
</div>]));
