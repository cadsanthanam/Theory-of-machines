// K05 Experiment activity 3, "Build the acceleration diagram" (task K05-A003): the topic's part of the shared construction activity.
// The kit draws the stage, the tool form, Compare, the hint ladder, Undo, Redo and Reset; this file supplies the rig, the steps, the target
// and the sentences, all from build.ts and model.ts. The crank is fixed at 90 degrees. The scale is this activity's own (KV2): its longest
// arrow, the pin's 3.00 m/s², is 30 percent of the stage's shorter side.
import { BuildActivity } from '../../src/shared/construction/BuildActivity';
import type { BuildSpec } from '../../src/shared/construction/BuildActivity';
import { Arrow } from '../../src/shared/kinematics/ArrowKit';
import { fixedScale } from '../../src/shared/kinematics/arrows';
import { Rig } from '../K01-relative-velocity-four-bar/Rig';
import type { LinkId } from '../K01-relative-velocity-four-bar/Rig';
import { DONE_CAPTION, LINKS, REFUSAL, STEPS, compare, describeItems, hintFor, hintStep, readings, solved, target } from './build';
import { BUILD_DEG, OMEGA, PRESET, POLE, SCALE_BAR_AT, STAGE, at, badge, poseAt, shorterSide, speedNote, toStage } from './view';

const make = (): BuildSpec => {
  const t = target(), pose = poseAt(BUILD_DEG)!, scale = fixedScale(t.largest, shorterSide), AsRig = toStage(pose.A), aA = at(BUILD_DEG).aA!, exact = solved(t);
  const signed = (x: number) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1), turn = (x: number) => (x >= 0 ? 'counter-clockwise' : 'clockwise');
  return {
    stage: STAGE, pole: POLE, scale, scaleBarAt: SCALE_BAR_AT, unit: 'm/s²', arrowKind: 'an', links: LINKS, steps: STEPS, startPoints: { o: t.o }, exact,
    hintStep: (c) => hintStep(c, t), compare: (c) => compare(c, t), hintFor: (s, l) => hintFor(s, l),
    rig: ({ u, px, highlight }) => <>
      <Rig pose={pose} u={u} highlight={highlight as LinkId | undefined} />
      <Arrow at={AsRig} vec={aA} scale={scale} kind="an" base="a" sub="A" pxPerUnit={px} labelAt="mid" />
    </>,
    arrows: (c) => {
      const a = c.points['a'], cc = c.points['c'], d = c.points['d'], b = c.points['b'];
      return [
        ...(a ? [{ at: t.o, vec: a, base: 'a', sub: 'A', labelAt: 'mid' as const, kind: 'an' as const }] : []),
        ...(a && cc ? [{ at: a, vec: [cc[0] - a[0], cc[1] - a[1]] as const, base: 'a', sub: 'BAn', labelAt: 'mid' as const, kind: 'an' as const }] : []),
        ...(d ? [{ at: t.o, vec: d, base: 'a', sub: 'Bn', labelAt: 'mid' as const, kind: 'an' as const }] : []),
        ...(cc && b ? [{ at: cc, vec: [b[0] - cc[0], b[1] - cc[1]] as const, base: 'a', sub: 'BAt', labelAt: 'mid' as const, kind: 'at' as const }] : []),
        ...(d && b ? [{ at: d, vec: [b[0] - d[0], b[1] - d[1]] as const, base: 'a', sub: 'Bt', labelAt: 'mid' as const, kind: 'at' as const }] : []),
        ...(b ? [{ at: t.o, vec: b, base: 'a', sub: 'B', labelAt: 'mid' as const, kind: 'a' as const }] : [])
      ];
    },
    describe: describeItems,
    readouts: (c) => {
      const w = readings(c);
      return w ? [
        { key: 'build-alpha3', label: 'Coupler, from your diagram', text: `${signed(w.alpha3)} rad/s², ${turn(w.alpha3)}` },
        { key: 'build-alpha4', label: 'Rocker, from your diagram', text: `${signed(w.alpha4)} rad/s², ${turn(w.alpha4)}` }
      ] : null;
    },
    equations: <>α<sub>3</sub> = a<sub>BA</sub><sup>t</sup> / AB and α<sub>4</sub> = a<sub>B</sub><sup>t</sup> / O<sub>4</sub>B. The parts toward a pivot are ω<sub>3</sub>² × AB and ω<sub>4</sub>² × O<sub>4</sub>B.</>,
    facts: <>Links: crank {PRESET[0]} mm, coupler {PRESET[1]} mm, rocker {PRESET[2]} mm, frame {PRESET[3]} mm. Crank speed {OMEGA} rad/s counter-clockwise, steady, crank at {BUILD_DEG}°. Open assembly, rocker above the frame line.</>,
    stepLabel: 'Activity 3 of 3', badge: badge(false, OMEGA), note: speedNote(OMEGA), diagramTitle: 'Acceleration diagram',
    ariaStage: (items) => `Four-bar linkage with the crank at ${BUILD_DEG} degrees, and the acceleration diagram you are building at the right. ${items}`,
    doneCaption: DONE_CAPTION, refusal: REFUSAL, farSentence: 'Point b is off the page, so this diagram is far from the model.', letterPx: 80
  };
};

let spec: BuildSpec | null = null;
export function TryBuild() {
  spec ??= make();
  return <BuildActivity spec={spec} />;
}
