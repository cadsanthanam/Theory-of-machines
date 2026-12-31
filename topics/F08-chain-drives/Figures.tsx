// The drawings of the lesson and the problem cards, and the hints opened one at a time. Each drawing is the view's layout; its caption and
// text alternative are lesson.ts's FIGURES. A drawing of a problem writes no number that the problem asks for.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { FIGURE_CASES, HINTS, TRY_IN_LAB, items, practice, worked } from './content';
import { askFor } from './labCase';
import type { ActivityId } from './labCase';
import { FIGURES } from './lesson';
import { DriveDrawing, NumberedDrawing, PitchDrawing, SprocketDrawing, ThreeDrawing } from './Rig';
import { EXPERIMENT, PLOT_AXIS_WORDS, centresCase, driveCase, pitchText, rpmOf, speedTrace, stageText, toothRad, trimmed } from './view';
import type { Params } from './model';
import { LinePlot } from '../../src/shared/charts/LinePlot';

const text = (key: string): string => FIGURES[key]!.text;
function Fig({ name, children }: { name: string; children: ReactNode }) {
  return <figure className="gear-figure f08-figure" data-figure={name}>{children}<figcaption>{text(name)}</figcaption></figure>;
}
const both = { driver: true, driven: true } as const;
const half = () => toothRad(EXPERIMENT.driverTeeth) / 2;

/** The speed over three teeth for some numbers of teeth, on one axis that does not start at zero. */
function Traces({ teeth, summary }: { teeth: readonly number[]; summary: string }) {
  return <><LinePlot height={220} summary={summary}
    x={{ name: 'Teeth turned', unit: '', min: 0, max: EXPERIMENT.plotTeeth }} y={{ name: 'Share of greatest', unit: '%', min: 100 * EXPERIMENT.plotShareAxis[0], max: 100 * EXPERIMENT.plotShareAxis[1] }}
    series={teeth.map((z1) => ({ name: `${z1} teeth`, points: speedTrace(driveCase({ z1 })).map((t, i) => [i / EXPERIMENT.plotPointsPerTooth, 100 * t.share] as const) }))} />
  <p className="f08-under">{PLOT_AXIS_WORDS}.</p></>;
}
/** The carrying pin at a change of pin and half a tooth later. */
const carryingTwice = () => <div className="f08-two">{[0, half()].map((chi) => <SprocketDrawing key={chi} input={driveCase()} chiRad={chi} values label={stageText(driveCase(), chi)} />)}</div>;

/** The drawings of the six ideas and of the Overview. */
export const lessonFigures: Readonly<Record<string, ReactNode>> = {
  drive: <Fig name="drive"><DriveDrawing input={driveCase()} counted={both} distance="none" label={text('drive')} /></Fig>,
  pins: <Fig name="pins"><PitchDrawing label={text('pins')} /></Fig>,
  counted: <Fig name="counted"><DriveDrawing input={driveCase()} counted={both} distance="letter" label={text('counted')} />
    <div className="f08-numbers">{(['driver', 'driven'] as const).map((which) => <NumberedDrawing key={which} which={which}
      label={`The ${which === 'driver' ? 'driver' : 'driven sprocket'} with its teeth numbered from 1 to ${which === 'driver' ? driveCase().driverTeeth : driveCase().drivenTeeth}.`} />)}</div></Fig>,
  carrying: <Fig name="carrying">{carryingTwice()}</Fig>,
  rippling: <Fig name="rippling">{carryingTwice()}<Traces teeth={[EXPERIMENT.driverTeeth]} summary={text('rippling')} /></Fig>,
  three: <Fig name="three"><ThreeDrawing label="Sprockets of 9, 17 and 25 teeth at the same pitch, side by side, each with its polygon of pins and its pitch circle." /><Traces teeth={EXPERIMENT.teethChoices} summary={text('three')} /></Fig>,
  whole: <Fig name="whole"><DriveDrawing input={centresCase(EXPERIMENT.centreChoicesMm[1])} counted={both} distance="value" label={text('whole')} /></Fig>,
};

/** What is given and written on the drawing of a worked example. */
const givenWords = (p: Params): readonly string[] => [`Chain pitch p = ${pitchText(p.pitchM)}`, `Driver ${trimmed(Math.abs(rpmOf(p.driverSpeedRadS)), 1)} rev/min`];
const WRITES_GIVENS: readonly string[] = ['p001Drive', 'p005Drive'];

function problemDrawing(name: string): ReactNode {
  const { input, teeth, distance } = FIGURE_CASES[name]!;
  const shown = teeth === 'shown';
  // The sense of the driven sprocket is asked for, so no problem drawing marks it; unknown tooth numbers leave no pins to count.
  return <Fig name={name}><DriveDrawing input={input} counted={{ driver: shown, driven: shown }} distance={distance} drivenTurn={false} sketch={!shown}
    given={WRITES_GIVENS.includes(name) ? givenWords(input) : []} carrying={name === 'p001Drive'} label={text(name)} /></Fig>;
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
