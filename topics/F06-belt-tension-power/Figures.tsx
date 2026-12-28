// The drawings of the lesson, and the hints of the problem cards, opened one at a time. Every tension and position comes from the model
// through view.ts; the titles and text alternatives are view.ts's figureTexts().
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { items, solved } from './content';
import type { F06Problem } from './content';
import { askFor } from './labCase';
import { predictions } from './lesson';
import { PowerPlot } from './PowerPlot';
import { DriveDrawing, GrooveDrawing, PieceDrawing, PulleyDrawing, RangeDrawing } from './Rig';
import { LAB_LINKS, PRESET, V_BELT, dataOf, figureTexts, limitInput, splitBars } from './view';

const texts = figureTexts();
const text = (key: string) => texts[key]!;

function Fig({ name, concept, children }: { name: string; concept?: string; children: ReactNode }) {
  return <>
    {concept ? <p className="f06-predict"><strong>Predict first.</strong> {predictions[concept]}</p> : null}
    <figure className="gear-figure f06-figure" data-figure={name}>{children}<figcaption>{text(name).alt}</figcaption></figure>
  </>;
}

/** The two tensions as bars, each split into what carries the belt round the curve and what grips. */
function SplitBars() {
  const { bars, caption } = splitBars(), most = Math.max(...bars.map((b) => b.totalN));
  return <ul className="f06-split" aria-label="The two tensions, split">{bars.map((b) => <li key={b.label}>
    <strong>{b.label}</strong>
    <span className="f06-track"><span className="f06-bar f06-bar-own" style={{ width: `${(100 * b.centrifugalN) / most}%` }} /><span className="f06-bar" style={{ width: `${(100 * b.grippingN) / most}%` }} /></span>
    <span>{b.centrifugalLabel}, {b.grippingLabel}</span>
  </li>)}<li>{caption}</li></ul>;
}

const marked = { values: true, p: PRESET } as const;
const vee = dataOf(limitInput(V_BELT)).powerW! / 1000;

export const figures: Readonly<Record<string, ReactNode>> = {
  drive: <Fig name="drive"><DriveDrawing label={text('drive').alt} /></Fig>,
  piece: <Fig name="piece" concept="piece"><PieceDrawing label={text('piece').alt} /></Fig>,
  tension: <Fig name="tension" concept="wrap"><PulleyDrawing {...marked} label={text('tension').alt} markerStep={54} /></Fig>,
  wraps: <Fig name="wraps" concept="first-to-slip"><DriveDrawing label={text('wraps').alt} wraps /></Fig>,
  split: <Fig name="split" concept="mass-and-initial-tension"><SplitBars /></Fig>,
  speed: <Fig name="speed" concept="speed"><PowerPlot speedMPerS={PRESET.beltSpeedMPerS} height={240} /></Fig>,
  vee: <Fig name="vee" concept="v-belt"><GrooveDrawing label={text('vee').alt} /></Fig>,
  p001: <Fig name="p001"><PulleyDrawing {...marked} label={text('p001').alt} /></Fig>,
  p002: <Fig name="p002"><PowerPlot speedMPerS={PRESET.beltSpeedMPerS} extra={{ name: 'V-belt at this speed', powerKW: vee }} height={240} /></Fig>,
  p005: <Fig name="p005"><RangeDrawing label={text('p005').alt} /></Fig>,
};

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="f06-hints">{lines.map((line, i) => <details key={line} data-testid="f06-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}
/** The button under a worked example that opens its case in the lab. */
function LabLink({ problemId }: { problemId: string }) {
  const link = LAB_LINKS.find((l) => l.problemId === problemId)!;
  return <Link className="gear-link" to={link.to} onClick={() => askFor(link.activity)} data-testid="f06-lab-link">{link.label}</Link>;
}

// The shared cards show one hint, and only on practice. Both hints go in with the card's drawing so that they open one at a time,
// and the lab link of a worked example goes in with its drawing. A card looks its drawing up in this list only.
const linked = (p: F06Problem): boolean => LAB_LINKS.some((l) => l.problemId === p.id);
const onCard = (p: F06Problem): boolean => Boolean(p.figure || p.hints) || linked(p);
const withCard = (p: F06Problem): F06Problem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return onCard(p) ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const workedAndPractice = solved.map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...solved, ...items].filter(onCard).map((p) => ['card-' + p.id, <div key={p.id}>
  {p.figure ? figures[p.figure] : null}
  {linked(p) ? <LabLink problemId={p.id} /> : null}
  {p.hints ? <Hints lines={p.hints} /> : null}
</div>]));
