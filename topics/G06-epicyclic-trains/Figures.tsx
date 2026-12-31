// Still figures of the G06 written sections, drawn with the same rig as the Experiment. Sizes, speeds and directions come from the model through view.ts.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { DOUBLES, FITS, SIMPLE, TORQUES, showTorque } from './content';
import { Rig, SideView, SpeedLine, boxOf } from './Rig';
import type { Senses } from './Rig';
import { cap, dataOf, describe, describeDouble, layoutDouble, layoutOf, solveTrain, speedsOf, way } from './view';
import type { Layout } from './view';

function Still({ at, label, caption, senses = {} }: { at: Layout; label: string; caption: string; senses?: Senses }) {
  const { svg, u } = useStageScale(at.needMm);
  return <figure className="gear-figure"><svg ref={svg} className="g06-still" viewBox={boxOf(at.needMm)} role="img" aria-label={label}><Rig at={at} width={at.needMm} u={u} senses={senses} /></svg><figcaption>{caption}</figcaption></figure>;
}
const chapter = SIMPLE.W1.train, w = (id: 'W1' | 'H1' | 'H2') => dataOf(solveTrain(SIMPLE[id].train, SIMPLE[id].given)), KEY = 'S is the sun, P a planet, R the ring. The arm carries the planets round.';
function Moving({ id, caption }: { id: 'W1' | 'H2'; caption: string }) {
  const s = speedsOf(w(id)), told = ([['sun', s.first], ['planet', s.planet], ['ring', s.last], ['arm', s.arm]] as const).map(([n, v]) => `The ${n} ${v === 0 ? 'is' : 'turns'} ${way(v)}.`).join(' ');
  return <Still at={layoutOf(SIMPLE[id].train)} label={`${describe(SIMPLE[id].train)} ${told}`} caption={caption} senses={s} />;
}
function TorqueFigure() {
  const s = showTorque('W5'), told = (['sun', 'ring', 'arm'] as const).map((m) => `Torque on the ${m} is ${way(s.T[m])}.`).join(' ');
  return <Still at={layoutOf(TORQUES.W5.train)} label={`${describe(TORQUES.W5.train)} ${told}`} caption="The arrows are torques from outside, not speeds. Sun and ring are pushed one way and the arm the other way." senses={{ first: s.T.sun, last: s.T.ring, arm: s.T.arm }} />;
}
export const figures: Readonly<Record<string, ReactNode>> = {
  parts: <Still at={layoutOf(chapter)} label={describe(chapter)} caption={KEY} />,
  held: <Moving id="H2" caption="The arm is held. The planets stay in place, and the ring turns opposite to the sun." />,
  rolling: <Moving id="W1" caption="The ring is held. The planets roll inside it and take the arm round, the same way as the sun." />,
  fit: <Still at={layoutOf({ ...FITS.W3, planets: 6 })} label={describe({ ...FITS.W3, planets: 6 })} caption="Six planets just fit round this sun. A gap is left between neighbours." />,
  double: <figure className="gear-figure"><SideView at={layoutDouble(DOUBLES.W4.train)} /><figcaption>Side view. {cap(describeDouble(DOUBLES.W4.train).split(': ')[1]!)}</figcaption></figure>,
  line: <div className="gear-figures">{([['W1', 'Ring held: the ring end is at zero.'], ['H1', 'Sun held: the sun end is at zero.'], ['H2', 'Arm held: the middle is at zero, so the ends move opposite ways.']] as const).map(([id, caption]) => <figure key={id} className="gear-figure"><SpeedLine points={w(id).speedLine} /><figcaption>{caption}</figcaption></figure>)}</div>,
  torque: <TorqueFigure />,
};
