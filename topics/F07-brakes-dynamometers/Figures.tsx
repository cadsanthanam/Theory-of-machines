// The drawings of the lesson and the problem cards, and the hints opened one at a time. Each drawing is the view's layout; its caption and
// text alternative are lesson.ts's FIGURES. Problem drawings show only what is given: no forces, tensions or (where it would give the
// answer) turning arrow.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { FIGURE_CASES, HINTS, TRY_IN_LAB, items, practice, worked } from './content';
import { askFor } from './labCase';
import type { ActivityId } from './labCase';
import { FIGURES } from './lesson';
import type { BlockInput } from './model';
import { BandDrawing, BlockDrawing, RopeDrawing } from './Rig';
import { EXPERIMENT, bandCase, blockCase, stageText } from './view';

/** The "Predict first" line of each idea, from the manuscript. */
export const PREDICTIONS: Readonly<Record<string, string>> = {
  brake: 'Where does the drum’s energy go when the brake stops it?',
  direction: 'The drum turns counter-clockwise. Which way does it drag the block?',
  lever: 'If the rubbing face were level with the pivot, would the direction of rotation matter?',
  selfhelp: 'Is more help from friction always better?',
  band: 'Which end of the band is tight: the one on the lever, or the one where the drum runs in?',
  bandDirection: 'Reverse the drum. Does the braking torque go up or down?',
  rope: 'With the same two readings, would a thicker rope mean more power or less?',
};

const text = (key: string): string => FIGURES[key]!.text;
function Fig({ name, children }: { name: string; children: ReactNode }) {
  return <figure className="gear-figure f07-figure" data-figure={name}>{children}<figcaption>{text(name)}</figcaption></figure>;
}
const preset = () => blockCase() as BlockInput;

/** The drawings of the seven ideas and of the Overview. */
export const lessonFigures: Readonly<Record<string, ReactNode>> = {
  drum: <Fig name="drum"><BandDrawing input={bandCase()} turning={EXPERIMENT.startSense.band} label={text('drum')} /></Fig>,
  frictionForces: <Fig name="frictionForces"><BlockDrawing input={preset()} forces="all" turning="ccw" label={text('frictionForces')} /></Fig>,
  leverForces: <Fig name="leverForces"><div className="f07-two">
    <BlockDrawing input={preset()} forces="lever" dims turning="hidden" label={stageText(preset())} />
    <BlockDrawing input={blockCase(EXPERIMENT.faceStepsMm[5]) as BlockInput} forces="lever" dims turning="hidden" label={stageText(blockCase(EXPERIMENT.faceStepsMm[5]))} />
  </div></Fig>,
  bandBoth: <Fig name="bandBoth"><div className="f07-two">{(['cw', 'ccw'] as const).map((s) =>
    <BandDrawing key={s} input={bandCase(s)} tensions values turning={s} label={stageText(bandCase(s))} />)}</div></Fig>,
  ropeBrake: <Fig name="ropeBrake"><RopeDrawing weightN={EXPERIMENT.startWeightN} label={text('ropeBrake')} /></Fig>,
};

function problemDrawing(name: string): ReactNode {
  const { input, turning } = FIGURE_CASES[name]!, label = text(name);
  return <Fig name={name}>{input.device === 'block' ? <BlockDrawing input={input} forces="none" dims turning={turning} label={label} />
    : input.device === 'band' ? <BandDrawing input={input} turning={turning} label={label} />
    : <RopeDrawing weightN={input.deadWeightN} label={label} />}</Fig>;
}

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="f07-hints">{lines.map((line, i) => <details key={line} data-testid="f07-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}
/** The words under a worked example that take the learner to its activity. */
function LabLink({ problemId }: { problemId: string }) {
  const activity = ('A' + problemId.slice(-3)) as ActivityId;
  return <Link className="gear-link" to="/lab/F07/experiment" onClick={() => askFor(activity)} data-testid="f07-lab-link">{TRY_IN_LAB[problemId]}</Link>;
}

// The shared cards show one hint, and only on practice. All the hints go in with the card's drawing so that they open one at a time,
// and the lab link of a worked example goes in with its drawing. A card looks its drawing up in this list only.
const onCard = (p: GearProblem): boolean => Boolean(p.figure || HINTS[p.id] || TRY_IN_LAB[p.id]);
const withCard = (p: GearProblem): GearProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return onCard(p) ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const solveProblems = [...worked, ...practice].map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...worked, ...practice, ...items].filter(onCard).map((p) => ['card-' + p.id, <div key={p.id}>
  {p.figure ? problemDrawing(p.figure) : null}
  {TRY_IN_LAB[p.id] ? <LabLink problemId={p.id} /> : null}
  {HINTS[p.id] ? <Hints lines={HINTS[p.id]!} /> : null}
</div>]));
