// The drawings of the lesson and the problem cards, and the hints opened one at a time. Each drawing is the view's layout; its caption and
// text alternative are lesson.ts's FIGURES. Problem drawings show only what is given: no forces, tensions or (where it would give the
// answer) turning arrow.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { CASES, FIGURE_CASES, HINTS, TRY_IN_LAB, bandInput, blockInput, items, practice, worked } from './content';
import { askFor } from './labCase';
import type { ActivityId } from './labCase';
import { FIGURES } from './lesson';
import type { BlockInput } from './model';
import { BandDrawing, BandLeverFree, BlockDrawing, RopeDrawing, RopeFree } from './Rig';
import { BADGES, EXPERIMENT, SENSE_WORDS, bandCase, blockCase, stageText } from './view';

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
    <div><BlockDrawing input={blockCase(EXPERIMENT.faceStepsMm[5]) as BlockInput} forces="lever" dims turning="hidden" label={stageText(blockCase(EXPERIMENT.faceStepsMm[5]))} />
      <p className="f07-badge">{BADGES['self-locking']}</p></div>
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

/** The free body of each worked example: the part taken alone, with the forces on it. The arrows show directions only. */
const FREE_BODIES: Readonly<Record<string, ReactNode>> = {
  'F07-P001': <Fig name="freeP001">{(['ccw', 'cw'] as const).map((s, i) => <div key={s}>
    <p className="f07-head">Free body ({'ab'[i]}): drum turning {SENSE_WORDS[s]}</p>
    <BlockDrawing input={blockInput(CASES.P001, CASES.P001.c, s) as BlockInput} forces="lever" directionsOnly turning="hidden" label={`Free body with the drum turning ${SENSE_WORDS[s]}. ${text('freeP001')}`} />
  </div>)}</Fig>,
  'F07-P002': <Fig name="freeP002"><p className="f07-head">Free body: the lever</p><BandLeverFree input={bandInput(CASES.P002, 'cw')} label={text('freeP002')} /></Fig>,
  'F07-P003': <Fig name="freeP003"><p className="f07-head">Free body: the rope</p><RopeFree weightN={CASES.P003.W} label={text('freeP003')} /></Fig>,
};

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
  {FREE_BODIES[p.id] ?? null}
  {TRY_IN_LAB[p.id] ? <LabLink problemId={p.id} /> : null}
  {HINTS[p.id] ? <Hints lines={HINTS[p.id]!} /> : null}
</div>]));
