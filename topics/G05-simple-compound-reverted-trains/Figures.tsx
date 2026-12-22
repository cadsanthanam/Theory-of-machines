// Still figures of the G05 written sections, drawn with the same rig as the Experiment. Sizes and directions come from the model through view.ts.
import type { ReactNode } from 'react';
import { StageBadge } from '../../src/shared/gears/GearStage';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { CASES } from './content';
import { Rig, boxOf } from './Rig';
import { dataOf, describe, layout, solvedOf, way } from './view';
import type { Settings } from './view';

function TrainFigure({ s, caption, arrows = false }: { s: Settings; caption: string; arrows?: boolean }) {
  const at = layout(solvedOf(s)), width = at.needMm * 1.04, box = boxOf(at, width), { svg, u } = useStageScale(width), speeds = dataOf(s).shaftSpeeds_rad_s;
  return <figure className="gear-figure"><svg ref={svg} className="g05-still" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img"
    aria-label={`${describe(solvedOf(s))} End view above, side view below.${arrows ? ' ' + speeds.map((w, k) => `Shaft ${k + 1} turns ${way(w)}.`).join(' ') : ''}`}>
    <Rig at={at} width={width} u={u} {...(arrows ? { senses: speeds } : {})} />
  </svg><figcaption>{caption}</figcaption></figure>;
}

/** Three pitch circles that touch each other. Two of the gears can turn; the third gets two orders that contradict. */
function LoopFigure() {
  const r = [20, 26, 32] as const, a = r[0] + r[1], b = r[0] + r[2], c = r[1] + r[2], x = (a * a + b * b - c * c) / (2 * a), width = 130, height = 116, { svg, u } = useStageScale(width);
  const centres: readonly Vec[] = [[0, 0], [a, 0], [x, -Math.sqrt(b * b - x * x)]], gear3 = centres[2]!;
  return <figure className="gear-figure gear-small"><svg ref={svg} viewBox={`-38 -30 ${width} ${height}`} role="img" aria-label="Three gears, each in mesh with the other two. Gear 1 turns anticlockwise and gear 2 clockwise. Gear 2 asks gear 3 to turn anticlockwise, but gear 1 asks it to turn clockwise.">
    {centres.map((p, i) => <circle key={i} cx={p[0]} cy={-p[1]} r={r[i]} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2 * u} strokeDasharray={`${7 * u} ${4 * u}`} />)}
    <TurnArrow centreMm={centres[0]!} radiusMm={13} sense={1} u={u} middleRad={Math.PI / 2} />
    <TurnArrow centreMm={centres[1]!} radiusMm={17} sense={-1} u={u} middleRad={Math.PI / 2} colour="var(--output)" />
    <TurnArrow centreMm={gear3} radiusMm={24} sense={1} u={u} middleRad={0} colour="var(--output)" />
    <TurnArrow centreMm={gear3} radiusMm={24} sense={-1} u={u} middleRad={Math.PI} />
    {centres.map((p, i) => <StageBadge key={i} atMm={p} text={String(i + 1)} u={u} />)}
    <text x={gear3[0]} y={-gear3[1] + 47 * u} fontSize={14 * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>which way?</text>
  </svg><figcaption>The dashed circles are pitch circles. On gear 3, each arrow shows the direction that one of its neighbours asks for.</figcaption></figure>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  simple: <TrainFigure s={CASES.W1} caption="A simple train: one gear on every shaft. The middle gear is an idler." />,
  idler: <TrainFigure s={CASES.W1} arrows caption="The idler on shaft 2 reverses the motion, and the next mesh reverses it again." />,
  compound: <TrainFigure s={CASES.W2} caption="A compound train. In the side view you can see that shaft 2 carries two gears." />,
  reverted: <TrainFigure s={CASES.W3} caption="A reverted train. In the side view shafts 1 and 3 lie on one line." />,
  loop: <LoopFigure />,
};
