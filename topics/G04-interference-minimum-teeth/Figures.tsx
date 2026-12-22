// Still figures and tables of the G04 written sections, drawn with the same rig as the Experiment. Sizes come from the model through view.ts and content.ts.
import type { ReactNode } from 'react';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { CASES, RACKS, show } from './content';
import { TABLE } from './lesson';
import { Dot, Letter, MeshRig, Stage } from './Rig';
import { boxOf, fig, layout, rackLayout, telling } from './view';
import type { Layout, Settings } from './view';

const Figure = ({ caption, children }: { caption: string; children: ReactNode }) => <figure className="gear-figure">{children}<figcaption>{caption}</figcaption></figure>;
function DrawnFigure({ at, caption, says }: { at: Layout; caption: string; says: string }) {
  const box = boxOf(at, 'close');
  return <Figure caption={caption}><Stage box={box} label={says}>{(u) => <MeshRig at={at} box={box} u={u} />}</Stage></Figure>;
}
const mesh = (s: Settings) => layout(s, telling(s));
/** The wheel's shaft, N2 and N1. The box leaves room for labels of fixed size on a phone. */
function TriangleFigure() {
  const s = CASES.W1, l = layout(s, 2), O2 = l.gear2!.centreMm, { n1Mm: N1, n2Mm: N2 } = l, box = { x: -8, y: -48, width: 124, height: 74 }, mid = (a: Vec, b: Vec): Vec => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], P = (p: Vec) => `${p[0]} ${-p[1]}`;
  const d1: Vec = [(O2[0] - N2[0]) / 65, (O2[1] - N2[1]) / 65], d2: Vec = [(N1[0] - N2[0]) / 34, (N1[1] - N2[1]) / 34], corner = (a: number, b: number): Vec => [N2[0] + 4 * (a * d1[0] + b * d2[0]), N2[1] + 4 * (a * d1[1] + b * d2[1])];
  return <Figure caption="The wheel’s shaft O2, N2 and N1. The long side is the largest tip radius of the wheel. Dotted: base circles."><Stage box={box} label="A triangle with its corners at the shaft O2 of the wheel, at N2 and at N1. The angle at N2 is a right angle. The side from O2 to N2 is the base radius of the wheel. The side from N2 to N1 is the line of action. The long side from O2 to N1 is the largest tip radius of the wheel.">{(u) => <>
    <circle cx={0} cy={0} r={l.gear1.baseMm} fill="none" stroke="var(--marker)" strokeWidth={1.8 * u} strokeDasharray={`${2 * u} ${3 * u}`} /><circle cx={O2[0]} cy={0} r={l.gear2!.baseMm} fill="none" stroke="var(--marker)" strokeWidth={1.8 * u} strokeDasharray={`${2 * u} ${3 * u}`} />
    <path d={`M${P(O2)}L${P(N2)}L${P(N1)}Z`} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={2.6 * u} strokeLinejoin="round" /><path d={`M${P(corner(1, 0))}L${P(corner(1, 1))}L${P(corner(0, 1))}`} fill="none" stroke="var(--text)" strokeWidth={1.4 * u} />
    <Dot at={O2} u={u} /><Dot at={N1} u={u} /><Dot at={N2} u={u} />
    <Letter at={[O2[0] + 2 * u, O2[1] - 20 * u]} u={u}>O2</Letter><Letter at={[N1[0] - 4 * u, N1[1] - 20 * u]} u={u}>N1</Letter><Letter at={[N2[0], N2[1] + 12 * u]} u={u}>N2</Letter>
    <Letter at={[mid(O2, N2)[0] + 14 * u, mid(O2, N2)[1] + 10 * u]} u={u}>rb</Letter><Letter at={[mid(N1, N2)[0] - 28 * u, mid(N1, N2)[1] + 8 * u]} u={u}>a sin φ</Letter><Letter at={[mid(N1, O2)[0], mid(N1, O2)[1] - 18 * u]} u={u}>largest ra</Letter>
  </>}</Stage></Figure>;
}
const Table = ({ label, head, rows, caption }: { label: string; head: readonly string[]; rows: readonly (readonly string[])[]; caption: string }) => <figure className="gear-figure"><div className="gear-scroll" role="region" aria-label={label} tabIndex={0}><table className="gear-table"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
  <tbody>{rows.map(([first, ...rest]) => <tr key={first}><th scope="row">{first}</th>{rest.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div><figcaption>{caption}</figcaption></figure>;
const ratio = (id: 'fixTeeth' | 'fixAngle' | 'fixShort') => fig(show(id).ratio!, 3);

const cut = <DrawnFigure at={mesh(CASES.cut)} caption="12 and 30 teeth. The tip circle of the wheel cuts the line of action at the red ring, beyond N1. That is too far. Below the dotted base circle the drawn tooth sides are only a sketch. A real pinion with 12 teeth can also lose a part of its tooth side when it is cut, and that is not drawn." says="Close view of a pinion with 12 teeth on the left and a wheel with 30 teeth. The tip circle of the wheel cuts the line of action below N1, beyond its end." />;
export const figures: Readonly<Record<string, ReactNode>> = {
  cut,
  ends: <div className="gear-figures">
    <DrawnFigure at={mesh(CASES.start)} caption="18 and 45 teeth. The tip circle of the wheel cuts the line of action between N1 and P. No interference." says="Close view of a pinion with 18 teeth on the left and a wheel with 45 teeth. The tip circle of the wheel cuts the line of action above N1, inside the line." />
    {cut}
  </div>,
  triangle: <TriangleFigure />,
  counts: <Table label="Table of the fewest pinion teeth" head={['Gear ratio G', ...TABLE.angles.map((a) => `φ = ${a}°`)]} rows={TABLE.rows.map((r) => [r.name, ...r.least.map(String)])} caption="Fewest pinion teeth that avoid interference in mesh, with an addendum of 1 module on both gears. The wheel must still be a whole number." />,
  rack: <DrawnFigure at={rackLayout(...RACKS.fourteen)} caption="A pinion with 14 teeth and a rack, 20°, full depth. The tip line of the rack lies past N1. A cutter of this shape would cut into the tooth there. The cut itself is not drawn." says="Close view of a pinion with 14 teeth on the left and a rack with straight-sided teeth on the right. The upright tip line of the rack cuts the line of action beyond N1." />,
  rackW3: <DrawnFigure at={rackLayout(...RACKS.W3)} caption="The pinion with 16 teeth and a rack-shaped cutter. The tip line of the straight part lies a little past N1, so the cutter would cut into the tooth there. The cut itself is not drawn." says="Close view of a pinion with 16 teeth on the left and a rack with straight-sided teeth on the right. The upright tip line of the rack cuts the line of action a little beyond N1." />,
  remedies: <Table label="Table of remedies" head={['Change to the pair with 12 and 30 teeth', 'Price', 'Contact ratio']} rows={[
    ['16 and 40 teeth', `Larger gears: the shafts are ${show('fixTeeth').a} mm apart, not ${show('cut').a} mm`, ratio('fixTeeth')],
    ['Pressure angle 25°', 'Smaller contact ratio than with more teeth, more force that pushes the shafts apart', ratio('fixAngle')],
    ['Addendum 0.8 module (stub teeth)', 'Smaller contact ratio than with more teeth', ratio('fixShort')],
    ['Profile shift (not calculated here)', 'Thinner tips on the pinion, often another centre distance', 'not calculated'],
  ]} caption="Module 4 mm, and 20° with an addendum of 1 module unless the table says something else. Each change removes the interference." />,
};
