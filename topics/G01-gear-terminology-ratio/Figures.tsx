// Still figures of the G01 written sections, drawn with the same rig as the Experiment. Sizes come from the model through view.ts.
import type { ReactNode } from 'react';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import { GearOutline } from '../../src/shared/gears/GearOutline';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { LETTERS, PAIRS } from './content';
import { NONE, Rig, boxOf } from './Rig';
import { drawAngles, fig, layout, pairOf } from './view';
import type { Settings } from './view';

function PairFigure({ s, caption, arrows = false, distance = false }: { s: Settings; caption: string; arrows?: boolean; distance?: boolean }) {
  const d = pairOf(s), at = layout(s, d), width = at.needMm * 1.04, box = boxOf(at, width), { svg, u } = useStageScale(width), a = fig(1000 * d.centreDistance_m, 2) + ' mm', ring = s.mesh === 'internal';
  return <figure className="gear-figure"><svg ref={svg} viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img"
    aria-label={`${ring ? `A gear with ${s.z1} teeth inside a ring with ${s.z2} teeth` : `A gear with ${s.z1} teeth beside a gear with ${s.z2} teeth`}. Their pitch circles touch at the pitch point P.${arrows ? ` The driver turns anticlockwise and the driven gear turns ${ring ? 'anticlockwise' : 'clockwise'}.` : ''}${distance ? ` The shafts are ${a} apart.` : ''}`}>
    <Rig at={at} width={width} u={u} show={{ ...NONE, pitchCircles: true, pitchPoint: true }} angles={drawAngles(s, 0, 0)} names={[[`Driver, ${s.z1}`], [`${ring ? 'Ring' : 'Driven'}, ${s.z2}`]]}
      {...(arrows ? { senses: [1, Math.sign(d.omega2OverOmega1)] as const } : {})} {...(distance ? { distance: a } : {})} />
  </svg><figcaption>{caption}</figcaption></figure>;
}

type CircleName = (typeof LETTERS)[keyof typeof LETTERS];
/** A few teeth of the 18-tooth gear with its four circles, each with a label on a leader line. */
function TeethFigure({ labels, caption }: { labels: readonly (readonly [text: string, circle: CircleName])[]; caption: string }) {
  const s = PAIRS.T1, { gear1 } = layout(s, pairOf(s)), width = 34, height = 22, { svg, u } = useStageScale(width);
  const r: Record<CircleName, number> = { 'Tip circle': gear1.tipMm, 'Pitch circle': gear1.pitchMm, 'Base circle': gear1.baseMm, 'Root circle': gear1.rootMm };
  const order = [...labels].sort((a, b) => r[a[1]] - r[b[1]]).map(([text]) => text).join(', ');
  return <figure className="gear-figure gear-small"><svg ref={svg} viewBox={`24 ${-height / 2} ${width} ${height}`} role="img" aria-label={`Three teeth of a gear, with four circles. From the centre outward the circles are labelled ${order}.`}>
    <GearOutline outlineMm={gear1.outlineMm} centreMm={[0, 0]} angleRad={0} u={u} />
    {labels.map(([text, circle], i) => { const y = -7.5 + 5 * i, x = Math.sqrt(r[circle] ** 2 - y * y); return <g key={text}>
      <circle cx={0} cy={0} r={r[circle]} fill="none" stroke="var(--accent)" strokeWidth={1.6 * u} strokeDasharray={`${6 * u} ${3 * u}`} />
      <line x1={x} x2={44} y1={y} y2={y} stroke="var(--text)" strokeWidth={1.2 * u} /><circle cx={x} cy={y} r={3.5 * u} fill="var(--text)" />
      <text x={44.6} y={y + 5 * u} fontSize={14 * u} fontWeight={600} fill="var(--text)" {...halo(u)}>{text}</text></g>; })}
  </svg><figcaption>{caption}</figcaption></figure>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  external: <PairFigure s={PAIRS.W1} caption="The dashed pitch circles touch at the pitch point P." />,
  first: <PairFigure s={PAIRS.W1} caption="The teeth of each gear fit into the spaces of the other. Two plain wheels as large as the dashed circles, touching at P, would move in the same way." />,
  internal: <PairFigure s={PAIRS.W2} caption="A gear inside a ring. Both shafts are on the same side of the pitch point P." />,
  circles: <TeethFigure labels={[['Tip circle', 'Tip circle'], ['Pitch circle', 'Pitch circle'], ['Base circle', 'Base circle'], ['Root circle', 'Root circle']]} caption="Four circles of an 18-tooth gear. The curve of a tooth side begins at the base circle." />,
  letters: <TeethFigure labels={(['A', 'B', 'C', 'D'] as const).map((l) => [l, LETTERS[l]] as const)} caption="The letters are in no special order." />,
  turning: <div className="gear-figures"><PairFigure s={PAIRS.W1} arrows caption="Outside teeth: the gears turn opposite ways." /><PairFigure s={PAIRS.W2} arrows caption="A gear inside a ring: both turn the same way." /></div>,
  distances: <div className="gear-figures"><PairFigure s={PAIRS.W1} distance caption="External pair: the centre distance is the sum of the pitch radii." /><PairFigure s={PAIRS.W2} distance caption="Internal pair: the centre distance is the difference of the pitch radii." /></div>,
};
