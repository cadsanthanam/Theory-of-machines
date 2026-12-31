// The drawings of the lesson and of the worked examples, and the two-step hints. All drawings are original, in the style of the Experiment rig.
// Positions and curves come from model.ts through view.ts and content.ts; nothing here computes a motion.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, HINTS, HUNG_M } from './content';
import { BARS_H, BARS_W, EnergyBars, RIG_H, RIG_W, Rig, coil } from './Rig';
import type { RigProps } from './Rig';
import { PUSHED, RIG, at, curve, fig, massText, sig, solved, stiffnessText } from './view';

const MASS = massText(RIG.massKg), SPRING = stiffnessText(RIG.stiffnessNPerM);
const rigOut = solved(RIG), Tn = rigOut.naturalPeriodS, SINK = 1000 * rigOut.staticDeflectionIfHungM!;

export function RigPicture({ label, ...rig }: Omit<RigProps, 'u'> & { label: string }) {
  const { svg, u } = useStageScale(RIG_W);
  return <svg ref={svg} viewBox={`0 0 ${RIG_W} ${RIG_H}`} role="img" aria-label={label}><Rig {...rig} u={u} /></svg>;
}
function Fig({ caption, children }: { caption: string; children: ReactNode }) {
  return <figure className="gear-figure v01-figure">{children}<figcaption>{caption}</figcaption></figure>;
}
const rigFigure = <Fig caption="The rig: a block on a smooth guide, joined to a wall by a spring. The position x is measured from the rest position, positive to the right.">
  <RigPicture label="A block of 2.50 kg on a smooth horizontal guide, joined to a wall on the left by a spring of 1000 N/m. The position x is measured from the rest position, positive to the right." xMm={0} mass={MASS} spring={SPRING} />
</Fig>;

const force = fig(Math.abs(at(RIG, 0).restoringForce), 0);
const pullBack = <Fig caption="The spring force always points back to the rest position.">
  <RigPicture label={`Pulled 20 mm right, the spring pulls the block ${force} N to the left.`} xMm={20} mass={MASS} spring={SPRING} arrow={{ way: -1, label: `${force} N` }} />
  <RigPicture label={`Pushed 20 mm left, the spring pushes the block ${force} N to the right.`} xMm={-20} mass={MASS} spring={SPRING} arrow={{ way: 1, label: `${force} N` }} />
</Fig>;

const axes = (limit: number, end: number) => ({ x: { name: 'Time', unit: 's', min: 0, max: end }, y: { name: 'Position', unit: 'mm', min: -limit, max: limit, step: 10 } });
const END = 2 * Tn;
/** The times of a drawing's table: every quarter period from the release to two periods. */
const QUARTERS = Array.from({ length: 9 }, (_, i) => (i * Tn) / 4);
const valuesOf = (caption: string, cases: readonly (readonly [string, typeof RIG])[], times: readonly number[] = QUARTERS) => ({
  caption, columns: ['Time (s)', ...cases.map(([name]) => `${name} (mm)`)], rows: times.map((t) => [fig(t, 3), ...cases.map(([, c]) => fig(1000 * at(c, t).displacement, 1))]),
});
const oneSwing = <Fig caption={`One swing, out and back, takes one period: ${sig(Tn)} s.`}>
  <LinePlot {...axes(25, END)} height={200} series={[{ name: 'Released from 20 mm', points: curve(RIG, END), dots: [[0, 20], [Tn, 20], [END, 20]] }]}
    lines={[{ axis: 'x', at: Tn, label: `one period, ${sig(Tn)} s` }]} table={valuesOf('Position every quarter of a period', [['Position', RIG]])} summary={`One swing of the rig takes ${sig(Tn)} s: released from 20 mm it is back at 20 mm after ${sig(Tn)} s.`} />
</Fig>;
const small = { ...RIG, x0M: 0.01 }, big = { ...RIG, x0M: 0.03 };
const pulls = <Fig caption="A bigger pull gives a taller line. The peaks fall at the same times.">
  <LinePlot {...axes(37.5, END)} height={220} series={[{ name: 'Pull 10 mm', points: curve(small, END), dots: [[0, 10], [Tn, 10], [END, 10]] }, { name: 'Pull 30 mm', points: curve(big, END), dots: [[0, 30], [Tn, 30], [END, 30]] }]}
    lines={[{ axis: 'x', at: Tn, label: `${sig(Tn)} s` }]} table={valuesOf('Position every quarter of a period', [['Pull 10 mm', small], ['Pull 30 mm', big]])} summary="Released from 10 mm and from 30 mm, the rig reaches its peaks at the same times; only the height differs." />
</Fig>;
const pushed = solved(PUSHED), first = pushed.firstPeakTimeS.valueSI!, peak: PlotPoint = [first, 1000 * at(PUSHED, first).displacement];
const push = <Fig caption={`Pulled 12 mm and pushed outward, the block goes on to ${fig(peak[1], 0)} mm.`}>
  <LinePlot {...axes(25, END)} height={200} series={[{ name: 'Pull and push', points: curve(PUSHED, END), dots: [peak] }]}
    lines={[{ axis: 'y', at: 12, label: '12 mm' }, { axis: 'x', at: first, label: `${sig(first)} s` }]}
    table={valuesOf('Position every quarter of a period, and at the first peak', [['Position', PUSHED]], [...QUARTERS, first].sort((a, b) => a - b))}
    summary={`Started at 12 mm with a push, the rig first reaches ${fig(peak[1], 0)} mm at ${sig(first)} s.`} />
</Fig>;

const jouleText = (j: number) => `${sig(j)} J`;
function EnergyPanel({ timeS, label }: { timeS: number; label: string }) {
  const q = at(RIG, timeS), bars = useStageScale(BARS_W);
  return <div className="v01-panel">
    <RigPicture label={label} xMm={1000 * q.displacement} mass={MASS} spring={SPRING} />
    <svg ref={bars.svg} viewBox={`0 0 ${BARS_W} ${BARS_H}`} role="img" aria-label={label}><EnergyBars energies={{ spring: q.springEnergyJ, motion: q.motionEnergyJ, total: q.totalEnergyJ }} scaleJ={0.25} u={bars.u} text={jouleText} /></svg>
  </div>;
}
const E = sig(rigOut.totalEnergyJ);
const energy = <Fig caption="The energy passes between the spring and the block. The total stays the same.">
  <EnergyPanel timeS={0} label={`At the end of the swing all ${E} J is in the spring.`} />
  <EnergyPanel timeS={Tn / 8} label={`At ${sig(1000 * rigOut.equalShareDisplacement)} mm from the centre the spring and the moving block each hold ${sig(rigOut.equalShareEnergyJ)} J.`} />
  <EnergyPanel timeS={Tn / 4} label={`At the centre all ${E} J is in the moving block.`} />
</Fig>;

function Hanging({ label }: { label: string }) {
  const { svg, u } = useStageScale(360), size = 14 * u, rest = 130 + SINK;
  const block = (x: number, top: number, dash?: string) => <g>
    <path d={coil(24, top, 0, 6, 9)} transform={`translate(${x} 0) rotate(90)`} fill="none" stroke="var(--coupler)" strokeWidth={2} />
    <rect x={x - 30} y={top} width={60} height={36} rx={3} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2} strokeDasharray={dash} />
  </g>;
  return <svg ref={svg} viewBox="0 0 360 250" role="img" aria-label={label}>
    <line x1={20} x2={340} y1={24} y2={24} stroke="var(--ground)" strokeWidth={3} />
    {block(60, 130, '5 4')}{block(170, rest)}{block(280, rest - 30)}
    <line x1={24} x2={340} y1={130} y2={130} stroke="var(--muted)" strokeDasharray="5 4" />
    <line x1={120} x2={340} y1={rest} y2={rest} stroke="var(--muted)" strokeDasharray="5 4" />
    <path d={`M115 130V${rest}M110 137L115 130L120 137M110 ${rest - 7}L115 ${rest}L120 ${rest - 7}`} stroke="var(--text)" strokeWidth={1.8} fill="none" />
    <text x={110} y={130 + SINK / 2 + size * 0.35} fontSize={size} textAnchor="end">δst</text>
    <path d={`M170 ${rest + 36}v26M165 ${rest + 55}L170 ${rest + 62}L175 ${rest + 55}`} stroke="var(--output)" strokeWidth={2.5} fill="none" />
    <text x={180} y={rest + 62} fontSize={size}>m g</text>
    <path d={`M325 ${rest}V${rest - 30}M320 ${rest - 23}L325 ${rest - 30}L330 ${rest - 23}`} stroke="var(--text)" strokeWidth={1.8} fill="none" />
    <text x={334} y={rest - 12} fontSize={size}>x</text>
    <text x={60} y={244} fontSize={size} textAnchor="middle">no stretch</text>
    <text x={170} y={244} fontSize={size} textAnchor="middle">at rest</text>
    <text x={280} y={244} fontSize={size} textAnchor="middle">moved up x</text>
  </svg>;
}
const hanging = <Fig caption={`Hung up, the block rests ${sig(SINK)} mm lower and swings about that position at the same rate.`}>
  <Hanging label={`Hung on the spring, the block sinks by the static deflection δst, ${sig(SINK)} mm for this rig, and swings about that lower rest position. Up is positive.`} />
</Fig>;
/** The machine of worked example V01-P002 as a block on a hanging spring. A picture: the sinking is not drawn to scale. */
const sunk = sig(1000 * HUNG_M);
const caseP002 = <Fig caption={`The machine as a block on a spring: lowered onto its springs it sinks by δst, ${sunk} mm here. The drawing is not to scale.`}>
  <Hanging label={`A block on a spring, standing for the machine. Lowered onto the spring it sinks by the static deflection δst, ${sunk} mm. Up is positive.`} />
</Fig>;
const caseP004 = <Fig caption="The test rig: a block on a spring. Its mass and stiffness are not given.">
  <RigPicture label="A block of mass m on a smooth horizontal guide, joined to a wall by a spring of stiffness k. Neither number is given." xMm={0} mass="m" spring="k" />
</Fig>;

function Disc() {
  const { svg, u } = useStageScale(360), size = 14 * u;
  return <svg ref={svg} viewBox="0 0 360 200" role="img" aria-label="A disc on the free end of a round shaft whose other end is clamped. The disc twists by an angle θ; seen from the free end, counter-clockwise is positive.">
    <rect x={20} y={60} width={26} height={90} fill="var(--stage)" stroke="var(--ground)" strokeWidth={3} />
    {[66, 80, 94, 108, 122, 136].map((y) => <line key={y} x1={20} x2={46} y1={y + 12} y2={y} stroke="var(--ground)" />)}
    <rect x={46} y={94} width={200} height={22} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={2} />
    <ellipse cx={262} cy={105} rx={22} ry={66} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    <path d="M298 140C316 120 316 90 298 70M298 70l12 3M298 70l3 12" fill="none" stroke="var(--output)" strokeWidth={2.5} />
    <text x={316} y={109} fontSize={size}>θ</text>
    <path d="M46 160H246M46 154v12M246 154v12" stroke="var(--text)" strokeWidth={1.5} fill="none" />
    <text x={146} y={164 + size} fontSize={size} textAnchor="middle">length L</text>
    <path d="M146 94V116" stroke="var(--text)" strokeWidth={1.5} />
    <text x={146} y={86} fontSize={size} textAnchor="middle">diameter d</text>
    <text x={262} y={30} fontSize={size} textAnchor="middle">disc, J</text>
  </svg>;
}
const disc = <Fig caption="A disc on a shaft. Seen from the free end, a twist counter-clockwise is positive."><Disc /></Fig>;

const c = CASES.P001;
const caseP001 = <Fig caption="The start of the worked example: right of rest, moving left.">
  <RigPicture label="A block of 5 kg on a spring of 4500 N/m, 8 mm right of rest and moving left at 0.45 m/s." xMm={1000 * c.x0M} mass="5 kg" spring={stiffnessText(c.stiffnessNPerM)} arrow={{ way: -1, label: `${fig(-c.v0MPerS, 2)} m/s` }} />
</Fig>;

/** Two hints, each opened by the learner, the second only worth reading after the first. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="v01-hints">{lines.map((line, i) => <details key={line} data-testid="v01-hint"><summary>{i ? 'Second hint' : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}

const inLab = (id: 'P001' | 'P004' | 'P005') => <p className="v01-try-link"><Link className="gear-link" to={`/lab/V01/experiment?case=${id}`} data-testid={'v01-open-' + id}>Try it in the lab</Link></p>;
/** The way into the lab of practice problem 1, whose block shows marked answers: only after a right answer, or once the solution is shown. */
function LabAfter({ id }: { id: 'P005' }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false);
  // The shared card gives its figure no news of the answer, so this reads what the card prints.
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card) return;
    const look = () => setOpen(!!card.querySelector('[data-testid=gear-solution]') || !!card.querySelector('[data-testid=gear-result]')?.textContent?.startsWith('Right.'));
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true, characterData: true });
    return () => seen.disconnect();
  }, []);
  return <div ref={box}>{open ? inLab(id) : null}</div>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  rig: rigFigure, 'pull-back': pullBack, 'one-swing': oneSwing, pulls, push, energy, hanging, disc, 'case-P001': <>{caseP001}{inLab('P001')}</>, 'case-P002': caseP002, 'case-P004': <>{caseP004}{inLab('P004')}</>,
  ...Object.fromEntries(Object.entries(HINTS).map(([id, lines]) => ['hints-' + id, <Hints key={id} lines={lines} />])),
  'hints-V01-P005': <><Hints lines={HINTS['V01-P005']!} /><LabAfter id="P005" /></>,
};
