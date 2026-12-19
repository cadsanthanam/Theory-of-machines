// K02 Experiment activity 3, "Build the triangle" (task K02-A003): the topic's part of the shared construction activity.
// The kit draws the stage, the tool form, Compare, the hint ladder, Undo, Redo and Reset; this file supplies the rig, the steps, the
// target and the sentences, all from build.ts and model.ts. The crank is fixed at 75 degrees (the fastest point of station 2.2).
// The scale is this activity's own (KV2): its longest arrow, the piston's 4.16 m/s, is 30 percent of the stage's shorter side.
import { BuildActivity } from '../../src/shared/construction/BuildActivity';
import type { BuildSpec } from '../../src/shared/construction/BuildActivity';
import { Arrow } from '../../src/shared/kinematics/ArrowKit';
import { fixedScale } from '../../src/shared/kinematics/arrows';
import { Rig } from './Rig';
import type { LinkId } from './Rig';
import { BUILD_DEG, DONE_CAPTION, LINKS, REFUSAL, STEPS, compare, describeItems, hintFor, hintStep, readings, solved, target } from './build';
import { badge, L_MM, OMEGA, POLE, R_MM, SCALE_BAR_AT, SPEED_NOTE, STAGE, at, poseAt, shorterSide, toStage } from './view';

const make = (): BuildSpec => {
  const t = target(), pose = poseAt(BUILD_DEG)!, scale = fixedScale(t.largest, shorterSide), As = toStage(pose.A), vA = at(BUILD_DEG).vA!, exact = solved(t);
  const signed = (x: number) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2);
  return {
    stage: STAGE, pole: POLE, scale, scaleBarAt: SCALE_BAR_AT, unit: 'm/s', links: LINKS, steps: STEPS, startPoints: { o: t.o }, exact,
    hintStep: (c) => hintStep(c, t), compare: (c) => compare(c, t), hintFor: (s, l) => hintFor(s, l),
    rig: ({ u, px, highlight }) => <>
      <Rig pose={pose} u={u} highlight={highlight as LinkId | undefined} />
      <Arrow at={As} vec={vA} scale={scale} kind="v" base="v" sub="A" pxPerUnit={px} labelAt="mid" />
    </>,
    arrows: (c) => {
      const a = c.points['a'], b = c.points['b'];
      return [
        ...(a ? [{ at: t.o, vec: a, base: 'v', sub: 'A', labelAt: 'mid' as const }] : []),
        ...(a && b ? [{ at: a, vec: [b[0] - a[0], b[1] - a[1]] as const, base: 'v', sub: 'BA', labelAt: 'mid' as const }] : []),
        ...(b ? [{ at: t.o, vec: b, base: 'v', sub: 'B', labelAt: 'mid' as const }] : [])
      ];
    },
    describe: describeItems,
    readouts: (c) => {
      const w = readings(c);
      return w ? [
        { key: 'build-piston', label: 'Piston, from your triangle', text: `${Math.abs(w.piston).toFixed(2)} m/s ${w.piston < 0 ? 'toward the crank shaft' : 'away from the crank shaft'}` },
        { key: 'build-w3', label: 'Rod, from your triangle', text: `${signed(w.omega3)} rad/s, ${w.omega3 >= 0 ? 'counter-clockwise' : 'clockwise'}` }
      ] : null;
    },
    equations: <>ω<sub>3</sub> = v<sub>BA</sub> / AB, and the piston speed is the side o to b.</>,
    facts: <>Links: crank {R_MM} mm, rod {L_MM} mm, in line. Crank speed {OMEGA} rad/s counter-clockwise, crank at {BUILD_DEG}° from the extended stop.</>,
    stepLabel: 'Activity 3 of 3', badge: badge(false), note: SPEED_NOTE, diagramTitle: 'Velocity diagram',
    ariaStage: (items) => `Slider-crank with the crank at ${BUILD_DEG} degrees, and the velocity diagram you are building at the right. ${items}`,
    doneCaption: DONE_CAPTION, refusal: REFUSAL, farSentence: 'Point b is off the page, so this triangle is far from the model.', letterPx: 80
  };
};

let spec: BuildSpec | null = null;
export function TryBuild() {
  spec ??= make();
  return <BuildActivity spec={spec} />;
}
