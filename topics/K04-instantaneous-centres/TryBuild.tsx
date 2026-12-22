// K04 Experiment activity 2, "Construct the rod's still point" (task K04-A002): the topic's part of the shared construction activity.
// The crank is fixed at 60 degrees, or at 90 degrees where the two lines are parallel (the rod is not turning). The diagram is the rig itself,
// in millimetres from the crank shaft, so the learner's lines lie over the drawing. Everything comes from build.ts and model.ts.
import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { BuildActivity } from '../../src/shared/construction/BuildActivity';
import type { BuildSpec } from '../../src/shared/construction/BuildActivity';
import { Arrow } from '../../src/shared/kinematics/ArrowKit';
import { fixedScale } from '../../src/shared/kinematics/arrows';
import { SliderRig } from '../../src/shared/kinematics/SliderRig';
import { DONE_CAPTION, compare, describeItems, hintFor, hintStep, kit, readings, refusalFor, solved, START_POINTS } from './build';
import { BUILD_DEGS, ENGINE, SCALE_BAR_E, STAGE_E, badge, speedNote, toStage } from './view';
import '../../src/shared/kinematics/choice.css';
import type { Kit } from './build';

const make = (k: Kit): BuildSpec => {
  const exact = solved(k), arrowScale = fixedScale(4, 160); // the velocity arrows of the rig: 4.00 m/s is 48 mm long
  return {
    stage: STAGE_E, pole: [0, 0], scale: { unitsPer: 1, barValue: 100, barUnits: 100 }, scaleBarAt: SCALE_BAR_E, unit: 'mm', links: k.links, steps: k.steps, startPoints: START_POINTS(k), exact,
    hintStep: (c) => hintStep(c, k), compare: (c) => compare(c, k), hintFor: (s, l) => hintFor(k, s, l),
    rig: ({ u, px, highlight }) => <>
      <SliderRig pose={{ A: k.target.A, B: k.target.B }} rMm={ENGINE.r} lMm={ENGINE.l} u={u} highlight={highlight === 'vA' ? 'crank' : highlight === 'vB' ? 'guide' : undefined} />
      <Arrow at={toStage(k.target.A)} vec={k.target.vAVec} scale={arrowScale} kind="v" base="v" sub="A" pxPerUnit={px} labelAt="mid" labelMinPx={40} />
      <Arrow at={toStage(k.target.B)} vec={k.target.vBVec} scale={arrowScale} kind="v" base="v" sub="B" pxPerUnit={px} labelAt="mid" labelMinPx={40} />
    </>,
    arrows: () => [],
    describe: (c) => describeItems(c, k),
    readouts: (c) => { const w = readings(c, k); return w ? [{ key: 'build-w3', label: 'Rod, from your point', text: `${w.omega3.toFixed(2)} rad/s, ${w.sense === 'clockwise' ? 'clockwise' : 'anticlockwise'}` }] : null; },
    equations: <>ω<sub>3</sub> = v<sub>A</sub> / AI, where I is the rod's still point (its instantaneous centre).</>,
    facts: <>Links: crank {ENGINE.r} mm, rod {ENGINE.l} mm, in line. Crank speed {ENGINE.omega} rad/s anticlockwise, crank at {k.deg}°. At 90° the lines are parallel and the rod is not turning.</>,
    stepLabel: 'Activity 2 of 3', badge: badge(ENGINE.omega), note: speedNote(ENGINE.omega), diagramTitle: 'Construction on the rig',
    ariaStage: (items) => `Slider-crank with the crank at ${k.deg} degrees, and the lines you are drawing over it. ${items}`,
    doneCaption: DONE_CAPTION, refusal: refusalFor(k), farSentence: 'The crossing point is off the page, so this point is far from the model.', letterPx: 80
  };
};

export function TryBuild({ onNext }: { onNext: () => void }) {
  const [deg, setDeg] = useState<number>(BUILD_DEGS[0]);
  const spec = useMemo(() => make(kit(deg)), [deg]);
  return <>
    <fieldset className="vel-rods" data-testid="k04-angles" style={{ maxWidth: 900, margin: '0 auto 8px' }}><legend>Crank angle</legend>
      {BUILD_DEGS.map((d) => <label key={d} className="vel-rod-opt kin-choice"><input type="radio" name="k04-angle" value={d} checked={deg === d} data-testid={`k04-angle-${d}`} onChange={() => setDeg(d)} /><span className="kin-choice-dot" aria-hidden="true" />{d}°</label>)}
    </fieldset>
    <BuildActivity key={deg} spec={spec} />
    <div className="try-velocity"><div className="vel-controls"><Button className="vel-next" onClick={onNext} data-testid="vel-next">Next: three centres in a line<ArrowRight size={16} aria-hidden="true" /></Button></div></div>
  </>;
}
