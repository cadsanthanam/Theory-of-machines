// K01 Experiment activity 3, "Build the triangle" (task K01-A003): the topic's part of the shared construction activity.
// The kit (src/shared/construction/BuildActivity.tsx) draws the stage, the tool form, Compare, the hint ladder, Undo, Redo and Reset;
// this file supplies the rig, the steps, the target and the sentences, all from build.ts and model.ts. The crank is fixed at 90 degrees.
// The scale is this activity's own (KV2): its longest arrow, the 0.30 m/s of v_A, is 30 percent of the stage's shorter side.
import { BuildActivity } from '../../src/shared/construction/BuildActivity';
import type { BuildSpec } from '../../src/shared/construction/BuildActivity';
import { Arrow } from '../../src/shared/kinematics/ArrowKit';
import { fixedScale } from '../../src/shared/kinematics/arrows';
import { Rig } from './Rig';
import type { LinkId } from './Rig';
import { BUILD_DEG, DONE_CAPTION, LINKS, REFUSAL, STEPS, compare, describeItems, hintFor, hintStep, readOmegas, solved, target } from './build';
import { badge, OMEGA, PRESET, poseAt, POLE, SCALE_BAR_AT, SPEED_NOTE, STAGE, shorterSide, toStage, at as velocitiesAtDeg } from './view';

const make = (): BuildSpec => {
  const t = target(), pose = poseAt(BUILD_DEG)!, scale = fixedScale(t.largest, shorterSide), AsRig = toStage(pose.A), vA = velocitiesAtDeg(BUILD_DEG).vA!, exact = solved(t);
  const signed = (x: number) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2), turn = (x: number) => (x >= 0 ? 'counter-clockwise' : 'clockwise');
  return {
    stage: STAGE, pole: POLE, scale, scaleBarAt: SCALE_BAR_AT, unit: 'm/s', links: LINKS, steps: STEPS, startPoints: { o: t.o }, exact,
    hintStep: (c) => hintStep(c, t), compare: (c) => compare(c, t), hintFor: (s, l) => hintFor(s, l),
    rig: ({ u, px, highlight }) => <>
      <Rig pose={pose} u={u} highlight={highlight as LinkId | undefined} />
      <Arrow at={AsRig} vec={vA} scale={scale} kind="v" base="v" sub="A" pxPerUnit={px} labelAt="mid" />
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
      const w = readOmegas(c);
      return w ? [
        { key: 'build-w3', label: 'Coupler, from your triangle', text: `${signed(w.omega3)} rad/s, ${turn(w.omega3)}` },
        { key: 'build-w4', label: 'Rocker, from your triangle', text: `${signed(w.omega4)} rad/s, ${turn(w.omega4)}` }
      ] : null;
    },
    equations: <>ω<sub>3</sub> = v<sub>BA</sub> / AB and ω<sub>4</sub> = v<sub>B</sub> / O<sub>4</sub>B.</>,
    facts: <>Links: crank {PRESET[0]} mm, coupler {PRESET[1]} mm, rocker {PRESET[2]} mm, frame {PRESET[3]} mm. Crank speed {OMEGA} rad/s counter-clockwise, crank at {BUILD_DEG}°. Open assembly, rocker above the frame line.</>,
    stepLabel: 'Activity 3 of 3', badge: badge(false), note: SPEED_NOTE, diagramTitle: 'Velocity diagram',
    ariaStage: (items) => `Four-bar linkage with the crank at ${BUILD_DEG} degrees, and the velocity diagram you are building at the right. ${items}`,
    doneCaption: DONE_CAPTION, refusal: REFUSAL, farSentence: 'Point b is off the page, so this triangle is far from the model.', letterPx: 80
  };
};

let spec: BuildSpec | null = null;
export function TryBuild() {
  spec ??= make();
  return <BuildActivity spec={spec} />;
}
