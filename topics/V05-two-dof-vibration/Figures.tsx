// The drawings of the lesson and of the worked and practice problems. All drawings are original, in the style of the Experiment stage.
// Displacements, traces, shapes and nodes come from model.ts through view.ts; nothing here computes a motion.
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HINTS } from './content';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { RIG_H, RIG_W, Rig } from './Rig';
import type { RigProps } from './Rig';
import {
  AMPLITUDE_RANGE, AXIS_S, CURVE_SCALE_MM, DISPLACEMENT_SCALE_MM, MACHINE, NODE_FRACTION, PRESET_PAIR, RESPONSE_COLUMNS, TUNED_SPRING, bothRows, fixed, freeOf, mm,
  partRows, pulled, responsePoints, responseRows, sig3, speeds, trace, tunedDesign,
} from './view';

/** A drawing measured on its own, so that its labels keep their size. */
function Scaled({ w, h, label, children }: { w: number; h: number; label: string; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(w);
  return <svg ref={svg} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>{children(u)}</svg>;
}
export function RigPicture({ label, ...rig }: Omit<RigProps, 'u'> & { label: string }) {
  return <Scaled w={RIG_W} h={RIG_H} label={label}>{(u) => <Rig {...rig} u={u} />}</Scaled>;
}
function Fig({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure v05-figure">{children}<figcaption>{caption}</figcaption></figure>;
}

// ── A machine on its mounts with a small mass on top ─────────────────────────────────────────────────────────────────
function upCoil(x: number, a: number, b: number): string {
  const lead = 3, turns = 4, step = (b - a - 2 * lead) / (2 * turns);
  let d = `M${x} ${a}V${a + lead}`;
  for (let i = 0; i < 2 * turns; i++) d += `L${x + (i % 2 ? 8 : -8)} ${(a + lead + step * (i + 0.5)).toFixed(2)}`;
  return d + `L${x} ${(b - lead).toFixed(2)}V${b}`;
}
const setup = <Fig caption="A machine on its mounts, a small mass on a spring fixed on top of it, and the shaking force on the machine.">
  <Scaled w={320} h={196} label="A machine on its mounts with a small mass on a spring bolted to its top and a shaking force pushing the machine.">{(u) => {
    const size = 14 * u, mid = { fontSize: size, textAnchor: 'middle' } as const;
    return <g>
      <line x1={50} x2={270} y1={172} y2={172} stroke="var(--ground)" strokeWidth={3} />
      {[100, 220].map((x) => <path key={x} d={upCoil(x, 130, 172)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} />)}
      <rect x={70} y={92} width={180} height={38} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
      <path d={upCoil(160, 58, 92)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} />
      <rect x={128} y={30} width={64} height={28} rx={4} fill="var(--stage)" stroke="var(--output)" strokeWidth={2.5} />
      <g stroke="var(--marker)" strokeWidth={3} fill="none"><path d="M24 111H66M57 105L66 111L57 117" /></g>
      <text x={160} y={116} {...mid}>machine</text>
      <text x={160} y={20} {...mid}>small mass on a spring</text>
      <text x={62} y={190} fontSize={size} data-label="force">shaking force</text>
    </g>;
  }}</Scaled>
</Fig>;

// ── Two masses: both ways, and their shapes ──────────────────────────────────────────────────────────────────────────
const SPRING_NAMES = { left: 'kA', middle: 'kc', right: 'kB' } as const;
const pair = <Fig caption="Two stills of two masses joined by springs. Together, the middle spring keeps its length. Opposite, it is stretched or squeezed by x₂ − x₁.">
  <RigPicture label="Both masses moved to the right by the same amount: the middle spring keeps its length." x1Mm={10} x2Mm={10} springs={SPRING_NAMES} named />
  <RigPicture label="Mass 1 moved to the right and mass 2 to the left: the middle spring is squeezed." x1Mm={10} x2Mm={-10} springs={SPRING_NAMES} named />
</Fig>;
const [w1, w2] = speeds(PRESET_PAIR);
/** The shaft with its two rotors, and the node, where it is given, as a fraction of the shaft from rotor 1. */
export function ShaftPicture({ label, j1, j2, stiffness, node }: { label: string; j1: string; j2: string; stiffness: string; node?: number }) {
  return <Scaled w={320} h={150} label={label}>{(u) => {
    const size = 14 * u, mid = { fontSize: size, textAnchor: 'middle' } as const, a = 80, b = 240, at = node === undefined ? null : a + node * (b - a);
    return <g>
      <line x1={36} x2={284} y1={72} y2={72} stroke="var(--coupler)" strokeWidth={4} />
      {[40, 280].map((x) => <path key={x} d={`M${x} 76L${x - 9} 94H${x + 9}Z`} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2} />)}
      <rect x={a - 8} y={52} width={16} height={40} rx={3} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
      <rect x={b - 10} y={38} width={20} height={68} rx={3} fill="var(--stage)" stroke="var(--output)" strokeWidth={2.5} />
      {/* The two rotors twist opposite ways. */}
      <g fill="none" stroke="var(--marker)" strokeWidth={2.5}>
        <path d={`M${a - 18} 56Q${a - 30} 72 ${a - 18} 88M${a - 26} 84L${a - 18} 88L${a - 17} 79`} />
        <path d={`M${b + 20} 88Q${b + 32} 72 ${b + 20} 56M${b + 28} 60L${b + 20} 56L${b + 19} 65`} />
      </g>
      {at !== null ? <circle cx={at} cy={72} r={5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} data-node="true" /> : null}
      <text x={a} y={30} {...mid}>rotor 1</text>
      <text x={b} y={30} {...mid}>rotor 2</text>
      <text x={160} y={58} {...mid}>{stiffness}</text>
      {at !== null ? <text x={at} y={98} {...mid}>node</text> : null}
      <text x={a} y={128} {...mid}>{j1}</text>
      <text x={b} y={128} {...mid}>{j2}</text>
    </g>;
  }}</Scaled>;
}
const shapes = <Fig caption={`The two shapes of the preset pair: together at ${fixed(w1, 1)} rad/s, and opposite at ${fixed(w2, 1)} rad/s with a node at the middle of the middle spring. Below, two rotors on a shaft that can turn freely: the node is at J₂/(J₁ + J₂) of the shaft from rotor 1, near the heavier rotor.`}>
  <RigPicture label="Equal arrows pointing the same way: the masses swing together." x1Mm={10} x2Mm={10} />
  <RigPicture label="Equal arrows pointing opposite ways, with a dot at the middle of the middle spring that stays still." x1Mm={10} x2Mm={-10} node={NODE_FRACTION} />
  <ShaftPicture label="A sketch, not to scale: two rotors on a shaft twist opposite ways, and a point of the shaft near the heavier rotor does not turn." j1="J₁" j2="J₂" stiffness="kt" node={0.75} />
</Fig>;

// ── A line with marks on it ──────────────────────────────────────────────────────────────────────────────────────────
function NumberLine({ label, from, to, name, marks }: { label: string; from: number; to: number; name: string; marks: readonly (readonly [value: number, text: string, note: string])[] }) {
  return <Scaled w={320} h={96} label={label}>{(u) => {
    const size = 14 * u, mid = { fontSize: size, textAnchor: 'middle' } as const, at = (v: number) => 30 + ((v - from) / (to - from)) * 260;
    return <g>
      <line x1={20} x2={300} y1={50} y2={50} stroke="var(--muted)" strokeWidth={2} />
      {marks.map(([v, text, note]) => <g key={v}>
        <circle cx={at(v)} cy={50} r={5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} />
        <text x={at(v)} y={34} {...mid}>{text}</text>
        {note ? <text x={at(v)} y={68} {...mid}>{note}</text> : null}
      </g>)}
      <text x={160} y={90} {...mid}>{name}</text>
    </g>;
  }}</Scaled>;
}
const [s1, s2] = [PRESET_PAIR.modes[0].naturalFrequencySquared, PRESET_PAIR.modes[1].naturalFrequencySquared];
const roots = <Fig caption="For the preset pair the determinant is zero at two values of ω²: the two roots on a line. Their square roots are the natural frequencies.">
  <NumberLine label={`A line of values of ω squared with two marks, at ${fixed(s1, 0)} and ${fixed(s2, 0)}.`} from={0} to={1200} name="ω² (rad²/s²)" marks={[[s1, fixed(s1, 0), 'lower'], [s2, fixed(s2, 0), 'higher']]} />
</Fig>;
const tuned = tunedDesign(), [low, high] = tuned.newNaturalFrequenciesRevPerMin, running = (MACHINE.forcingRadPerS * 30) / Math.PI;
const speedline = <Fig caption={`The two new resonances lie one on each side of the running speed: ${fixed(low, 0)} and ${fixed(high, 0)} rev/min around ${fixed(running, 0)} rev/min.`}>
  <NumberLine label={`A line of running speeds with marks at ${fixed(low, 0)}, ${fixed(running, 0)} and ${fixed(high, 0)} rev/min.`} from={120} to={270} name="Speed (rev/min)" marks={[[low, fixed(low, 0), 'resonance'], [running, fixed(running, 0), 'still'], [high, fixed(high, 0), 'resonance']]} />
</Fig>;

// ── Traces and the steady swing ──────────────────────────────────────────────────────────────────────────────────────
const TIME = { name: 'Time', unit: 's', min: 0, max: AXIS_S, step: 0.2 } as const;
const MOVE = { name: 'Displacement', unit: 'mm', min: -DISPLACEMENT_SCALE_MM, max: DISPLACEMENT_SCALE_MM, step: 5 } as const;
const pull = trace(pulled(10));
const line = (of: (q: (typeof pull)[number]) => number): PlotPoint[] => pull.map((q) => [q.timeS, mm(of(q))]);
const parts = <Fig caption="Mass 1 pulled 10 mm and released (solid) is the sum of two equal parts, one for the way together and one for the way opposite.">
  <LinePlot x={TIME} y={MOVE} height={240} series={[{ name: 'Mass 1', points: line((q) => q.x1) }, { name: 'Together part', points: line((q) => q.modeParts![0][0]) }, { name: 'Opposite part', points: line((q) => q.modeParts![1][0]) }]}
    summary="The motion of mass 1 is the sum of two cosine curves of different frequencies."
    table={{ caption: 'Mass 1 and its two parts', columns: ['t (s)', 'Mass 1 (mm)', 'Together part (mm)', 'Opposite part (mm)'], rows: partRows(pull) }} />
</Fig>;
const handover = <Fig caption="Mass 1 pulled 10 mm: its swing dies down as the swing of mass 2 grows, and then comes back.">
  <LinePlot x={TIME} y={MOVE} height={240} series={[{ name: 'Mass 1', points: line((q) => q.x1) }, { name: 'Mass 2', points: line((q) => q.x2) }]}
    summary={`At ${sig3(freeOf(pulled(10)).handOverTimeS!)} s mass 1 is still and mass 2 swings the full 10 mm; at twice that time the swing is back on mass 1.`}
    table={{ caption: 'Both masses after the pull', columns: ['t (s)', 'x₁ (mm)', 'x₂ (mm)'], rows: bothRows(pull) }} />
</Fig>;
const [lowW, highW] = tunedDesign().newNaturalFrequenciesRadPerS;
const response = <Fig caption={`The machine with the ${TUNED_SPRING} N/m absorber: the size of its steady swing against the forcing speed. It is zero at ${MACHINE.forcingRadPerS} rad/s and has no steady value at the two new resonances.`}>
  <LinePlot x={{ name: 'Forcing speed', unit: 'rad/s', min: AMPLITUDE_RANGE.from, max: AMPLITUDE_RANGE.to, step: 2 }} y={{ name: 'Machine swing', unit: 'mm', min: 0, max: CURVE_SCALE_MM, step: 5 }} height={240}
    series={[{ name: 'Machine swing', points: responsePoints() }]} lines={[{ axis: 'x', at: MACHINE.forcingRadPerS, label: 'machine still' }]}
    summary={`The curve rises without limit towards ${fixed(lowW, 1)} and ${fixed(highW, 1)} rad/s and touches zero at ${MACHINE.forcingRadPerS} rad/s between them.`}
    table={{ caption: 'The swing at chosen forcing speeds', columns: RESPONSE_COLUMNS, rows: responseRows() }} />
</Fig>;

// ── The cases of the problems ────────────────────────────────────────────────────────────────────────────────────────
const chain = (m1: string, m2: string, k1: string, k2: string) => <Fig caption="The chain of the problem at rest: a wall, a spring, mass 1, a spring and mass 2.">
  <RigPicture label={`A wall, a spring of ${k1}, a mass of ${m1}, a spring of ${k2} and a mass of ${m2} on a straight line.`} x1Mm={0} x2Mm={0} walls={1} springs={{ left: k1, middle: k2 }} masses={[m1, m2]} named />
</Fig>;
const machine = (m1: string, k1: string, m2: string, k2: string) => <Fig caption="The machine of the problem, drawn sideways: its mounts, the machine, the absorber’s spring and the small mass.">
  <RigPicture label={`A machine of ${m1} on mounts of ${k1}, with a small mass of ${m2} on a spring ${k2} fixed to it, and a shaking force on the machine.`} x1Mm={0} x2Mm={0} walls={1} small force={1} springs={{ left: k1, middle: k2 }} masses={[m1, m2]} named />
</Fig>;
const rotors = (j1: string, j2: string, stiffness: string) => <Fig caption="The shaft of the problem with its two rotors, free to turn in two bearings. The two rotors twist opposite ways.">
  <ShaftPicture label={`Two rotors, ${j1} and ${j2}, on a shaft that can turn freely in two bearings.`} j1={j1} j2={j2} stiffness={stiffness} />
</Fig>;

const inLab = (id: string) => <p className="v05-try-link"><Link className="gear-link" to={`/lab/V05/experiment?case=${id}`} data-testid={'v05-open-' + id}>Try it in the lab</Link></p>;
/** Two hints, each opened on its own. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="v05-hints">{lines.map((line, i) => <details key={line} data-testid="v05-hint"><summary>Hint {i + 1}</summary><p>{line}</p></details>)}</div>;
}

const drawn: Readonly<Record<string, ReactNode>> = {
  setup, pair, shapes, roots, parts, handover, response, speedline,
  'case-W1': chain('3 kg', '1.5 kg', '2400 N/m', '1200 N/m'),
  'case-W3': rotors('2 kg·m²', '6 kg·m²', '50 mm, 1.2 m'),
  'case-W4': machine('150 kg', '540 kN/m', 'm₂', 'k₂'),
  'case-P1': chain('5 kg', '2 kg', '4000 N/m', '1500 N/m'),
  'case-P2': rotors('0.4 kg·m²', '0.6 kg·m²', '2160 N·m/rad'),
  'case-P3': machine('60 kg', '96 kN/m', '6 kg', 'k₂'),
};
/** The figure of each question: its drawing where it has one, the way into the lab or the two hints. */
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawn,
  'lab-V05-P002': <>{drawn['case-W1']}{inLab('P002')}</>,
  'case-W4': <>{drawn['case-W4']}{inLab('P004')}</>,
  ...Object.fromEntries(Object.entries(HINTS).map(([id, lines], i) => ['hints-' + id, <Fragment key={id}>{i < 3 ? drawn[`case-P${i + 1}`] : null}<Hints lines={lines} /></Fragment>])),
};
