// Still figures of the G03 written sections, drawn with the same rigs as the Experiment. Sizes come from the model through view.ts and content.ts.
import type { ReactNode } from 'react';
import { DEG } from '../../src/shared/learning/authoring';
import { CASES } from './content';
import { MeshRig, PairStrip, SlidePlot, Stage } from './Rig';
import { START, boxOf, contactOf, drawAngles, fullOf, inputOf, instantOf, layout, pointsMm, slideCurve, stripOf, stripText } from './view';
import type { Settings } from './view';

const Figure = ({ caption, children }: { caption: string; children: ReactNode }) => <figure className="gear-figure">{children}<figcaption>{caption}</figcaption></figure>;
function MeshFigure({ s, turn, base = false, caption, says }: { s: Settings; turn: number | 'first' | 'last'; base?: boolean; caption: string; says: string }) {
  const i = inputOf(s), d = contactOf(s), l = layout(i, d), box = boxOf(l, 'close'), [from, to] = d.validTurnInterval_rad, q = instantOf(i, turn === 'first' ? from : turn === 'last' ? to : turn * DEG);
  return <Figure caption={caption}><Stage box={box} label={says}>{(u) => <MeshRig at={l} box={box} u={u} angles={drawAngles(s.z1, s.z2, d.drivingSense, q)} contactsMm={pointsMm(q)} followed={q.positionsInContact_m.indexOf(q.positionAlongLine_m)} base={base} tip />}</Stage></Figure>;
}
const REPEATS = 'The share of the time is counted from one first contact to the next. Then the pattern repeats.';
function StripFigure({ s }: { s: Settings }) {
  const strip = stripOf(fullOf(contactOf(s))!);
  return <Figure caption={`${s.z1} teeth drive ${s.z2}. How many pairs touch while the driver turns from the first contact of one pair to its last contact. ${REPEATS}`}><PairStrip strip={strip} label={stripText(strip)} /></Figure>;
}
export const figures: Readonly<Record<string, ReactNode>> = {
  path: <MeshFigure s={START} turn={13} caption="The driver, on the left, pushes upwards. The thick line is the path of contact. Each dot is a pair of teeth in contact." says="Close view of two gears in mesh. The contact points lie on a sloping line. Its thick part runs from the first contact below, through the pitch point P, up to the last contact." />,
  ends: <div className="gear-figures">
    <MeshFigure s={START} turn="first" caption="First contact: the tip of the driven tooth touches the side of the driver’s tooth." says="Close view at the first contact. The ringed contact point is where the tip circle of the driven gear cuts the line of action, before the pitch point P." />
    <MeshFigure s={START} turn="last" caption="Last contact: the tip of the driver’s tooth leaves the side of the driven tooth." says="Close view at the last contact. The ringed contact point is where the tip circle of the driver cuts the line of action, after the pitch point P." />
  </div>,
  strip: <StripFigure s={CASES.W1} />,
  stripShort: <StripFigure s={CASES.W2} />,
  slide: <Figure caption="18 teeth drive 45 at 750 rev/min. Minus means before P, plus means after P."><SlidePlot curve={slideCurve(inputOf(CASES.W1))} label="Sliding speed against the distance of the contact point from P. The line falls straight to zero at P and rises straight again. It is highest at the first contact." /></Figure>,
  cut: <MeshFigure s={{ ...START, z1: 12, z2: 30 }} turn="first" base caption="12 teeth drive 30. The tip circle of the driven gear reaches past N1, so contact on the involute starts only at N1. Dotted: base circles." says="Close view of a pair in which the tip circle of the driven gear cuts the line of action beyond N1, the point where the line touches the base circle of the driver. The thick part of the line starts at N1." />,
};
