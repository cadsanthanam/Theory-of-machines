// The drawings of the lesson and the problem cards, and the hints opened one at a time. Each drawing is the view's layout; its caption and
// text alternative are lesson.ts's FIGURES. A drawing of a problem writes no number that the problem asks for.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { FIGURE_CASES, HINTS, TRY_IN_LAB, items, practice, worked } from './content';
import { askFor } from './labCase';
import type { ActivityId } from './labCase';
import { FIGURES } from './lesson';
import { DriveDrawing, SprocketDrawing } from './Rig';
import { EXPERIMENT, centresCase, driveCase, speedTrace, stageText, toothRad } from './view';
import { LinePlot } from '../../src/shared/charts/LinePlot';

/** The "Predict first" line of each idea, from the manuscript. */
export const PREDICTIONS: Readonly<Record<string, string>> = {
  pitch: 'Is the circumference of the pitch circle more or less than 17 pitches?',
  ratio: 'Would the two diameters give the same driven speed as the two tooth numbers?',
  corners: 'Where is the carrying pin when the chain moves fastest?',
  teeth: 'If you keep the number of teeth and double the pitch, does the ripple change?',
  mean: 'How many ripples are there in one turn of the sprocket?',
  links: 'Why not use 91 links?',
};

const text = (key: string): string => FIGURES[key]!.text;
function Fig({ name, children }: { name: string; children: ReactNode }) {
  return <figure className="gear-figure f08-figure" data-figure={name}>{children}<figcaption>{text(name)}</figcaption></figure>;
}
const both = { driver: true, driven: true } as const;
const half = () => toothRad(EXPERIMENT.driverTeeth) / 2;

/** The speed of 9, 17 and 25 teeth over three teeth, on one axis. */
function Traces() {
  return <LinePlot height={220} summary={text('three')}
    x={{ name: 'Teeth turned', unit: '', min: 0, max: EXPERIMENT.plotTeeth }} y={{ name: 'Share of greatest', unit: '%', min: 100 * EXPERIMENT.plotShareAxis[0], max: 100 * EXPERIMENT.plotShareAxis[1] }}
    series={EXPERIMENT.teethChoices.map((z1) => ({ name: `${z1} teeth`, points: speedTrace(driveCase({ z1 })).map((t, i) => [i / EXPERIMENT.plotPointsPerTooth, 100 * t.share] as const) }))} />;
}

/** The drawings of the six ideas and of the Overview. */
export const lessonFigures: Readonly<Record<string, ReactNode>> = {
  drive: <Fig name="drive"><DriveDrawing input={driveCase()} counted={both} distance="none" whole label={text('drive')} /></Fig>,
  pins: <Fig name="pins"><SprocketDrawing input={driveCase()} chiRad={0} values={false} label={text('pins')} /></Fig>,
  counted: <Fig name="counted"><DriveDrawing input={driveCase()} counted={both} distance="letter" label={text('counted')} /></Fig>,
  carrying: <Fig name="carrying"><div className="f08-two">{[0, half()].map((chi) =>
    <SprocketDrawing key={chi} input={driveCase()} chiRad={chi} values label={stageText(driveCase(), chi)} />)}</div></Fig>,
  three: <Fig name="three"><Traces /></Fig>,
  whole: <Fig name="whole"><DriveDrawing input={centresCase(EXPERIMENT.centreChoicesMm[1])} counted={both} distance="value" whole label={text('whole')} /></Fig>,
};

function problemDrawing(name: string): ReactNode {
  const { input, teeth, distance } = FIGURE_CASES[name]!;
  const shown = teeth === 'shown';
  return <Fig name={name}><DriveDrawing input={input} counted={{ driver: shown, driven: shown }} distance={distance} label={text(name)} /></Fig>;
}

/** Hints, each opened by the learner, in order. */
function Hints({ lines }: { lines: readonly string[] }) {
  return <div className="f08-hints">{lines.map((line, i) => <details key={line} data-testid="f08-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}
/** The words under a worked example that take the learner to its activity. */
function LabLink({ problemId }: { problemId: string }) {
  const activity: ActivityId = problemId === 'F08-P001' ? 'A001' : 'A003';
  return <Link className="gear-link" to="/lab/F08/experiment" onClick={() => askFor(activity)} data-testid="f08-lab-link">{TRY_IN_LAB[problemId]}</Link>;
}

// The shared cards show one hint, and only on practice. All the hints go in with the card's drawing so that they open one at a time,
// and the lab link of a worked example goes in with its drawing. A card looks its drawing up in this list only.
const drawn = (p: GearProblem): string | undefined => (p.figure && FIGURE_CASES[p.figure] ? p.figure : undefined);
const onCard = (p: GearProblem): boolean => Boolean(drawn(p) || HINTS[p.id] || TRY_IN_LAB[p.id]);
const withCard = (p: GearProblem): GearProblem => {
  const { hint: _joined, ...rest } = p; void _joined;
  return onCard(p) ? { ...rest, figure: 'card-' + p.id } : rest;
};
export const solveProblems = [...worked, ...practice].map(withCard), questions = items.map(withCard);
export const cardFigures: Readonly<Record<string, ReactNode>> = Object.fromEntries([...worked, ...practice, ...items].filter(onCard).map((p) => ['card-' + p.id, <div key={p.id}>
  {drawn(p) ? problemDrawing(drawn(p)!) : null}
  {TRY_IN_LAB[p.id] ? <LabLink problemId={p.id} /> : null}
  {HINTS[p.id] ? <Hints lines={HINTS[p.id]!} /> : null}
</div>]));
