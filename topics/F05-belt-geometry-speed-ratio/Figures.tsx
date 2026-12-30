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

// view.ts's labels of the figures: the sizes of a worked example's triangle and the speeds of the two pulleys.
const sizes001 = text('p001').labels!, sizes002 = text('p002').labels!;
const [apart005, length005] = text('p005').labels!;
const [, , turns1, turns2] = text('oneSpeed').labels!;
// Which way each pulley turns, motor first: the scene's words for the model's speeds.
const ways = (p: typeof open) => driveScene(p)!.senses.map((s) => s.words);
const oneSpeedHeads = [[turns1!, ways(thin)[0]!], [turns2!, ways(thin)[1]!]] as const;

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
  oneSpeed: <Fig name="oneSpeed" concept="speed"><DriveDrawing p={thin} label={text('oneSpeed').alt} speed senses speedLabels heads={oneSpeedHeads} /></Fig>,
  directions: <Fig name="directions" concept="direction">{pair((p) => <DriveDrawing p={p} label={p.drive === 'open' ? 'Open belt: both pulleys turn anticlockwise' : 'Crossed belt: the pulleys turn opposite ways'} senses names={false}
    heads={[[ways(p)[0]!], [ways(p)[1]!]]} />)}</Fig>,
  moveApart: <Fig name="moveApart" concept="fit"><DriveDrawing p={stepInput(900)} ghost={open} label={text('moveApart').alt} names={false}>
    {(u) => <g data-label="apart"><line x1={350} x2={400} y1={205} y2={205} stroke="var(--marker)" strokeWidth={2 * u} /><path d={`M410 205L${410 - 10 * u} ${205 - 5 * u}L${410 - 10 * u} ${205 + 5 * u}Z`} fill="var(--marker)" />
      <text x={340} y={209} fontSize={12 * u} textAnchor="end">{text('moveApart').labels![0]}</text></g>}
  </DriveDrawing></Fig>,
  p001: <Fig name="p001"><DriveDrawing p={open} label={text('p001').alt} triangle names={false} foot={sizes001} /></Fig>,
  p002: <Fig name="p002"><DriveDrawing p={crossed} label={text('p002').alt} triangle names={false} foot={sizes002} /></Fig>,
  // The stock belt's drive, with the triangle of the first idea (SSOT 3.4), its shaft distance on the long side and its length on the belt.
  p005: <Fig name="p005"><DriveDrawing p={stock} label={text('p005').alt} triangle longSide={apart005!}>
    {(u) => <text x={DRIVE_STAGE.width / 2 - 40} y={DRIVE_STAGE.originY + 88} fontSize={12 * u} textAnchor="middle" data-label="length">{length005}</text>}
  </DriveDrawing></Fig>,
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
const onCard = (p: F05Problem): boolean => Boolean(p.figure || p.hints || p.find) || linked(p);
const withCard = (p: F05Problem): F05Problem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return onCard(p) ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter(onCard).map((p) => ['card-' + p.id, <div key={p.id}>
  {p.find ? <p data-testid="f05-find"><strong>Find.</strong> {p.find}</p> : null}
  {p.figure ? figures[p.figure] : null}
  {linked(p) ? <LabLink problemId={p.id} /> : null}
  {p.hints ? <Hints lines={p.hints} /> : null}
</div>]));
