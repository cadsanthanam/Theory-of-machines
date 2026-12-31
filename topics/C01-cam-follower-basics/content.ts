// C01 written problems: three worked examples, three practice problems and six questions, two for each objective.
// The wording is that of draft/content.md. Every number a learner reads or is marked against is computed here from model.ts (through view.ts)
// from the given sizes. tests/content.test.ts compares each one with draft/fixtures.json, which the reference scripts write without the model.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { classifyFollower } from './model';
import type { ClassifyInput } from './model';
import { discOf, fig, plain, positionAt, START, toDeg, toMm } from './view';
import type { Settings } from './view';

/** A problem with its hints in order. The shared cards show `hint`, which holds them all; a screen may show them one at a time. */
export interface CamProblem extends GearProblem { readonly hints?: readonly string[] }
const withHint = (p: CamProblem): CamProblem => (p.hints ? { ...p, hint: p.hints.join(' ') } : p);

const disc = (discMm: number, offCentreMm: number, rollerMm: number, lineMm = 0): Settings => ({ tip: 'roller', discMm, offCentreMm, rollerMm, lineMm });
/** Every cam used in the text. The test compares each with its fixture. */
export const CASES = {
  preset: START,
  P003: disc(60, 15, 12),
  P004: { ...disc(50, 12, 10, 15), tip: 'knife' as const },
  P005: { ...START, lineMm: 10 },
  P103: disc(45, 12, 8),
  P104: disc(48, 9, 14),
  P105: disc(35, 8, 6),
  P106: disc(55, 10, 8, 12),
} as const;
export type CaseId = keyof typeof CASES;

/** The numbers of one case in the units of the page, all from the model. */
export function show(s: Settings) {
  const d = discOf(s), flat = discOf({ ...s, tip: 'flat' });
  const mm = (x: number | undefined) => toMm(x ?? NaN), deg = (x: number | undefined) => toDeg(x ?? NaN);
  return {
    R: s.discMm, q: s.offCentreMm, Rr: s.rollerMm, e: s.lineMm,
    base: mm(d.baseRadius), largest: mm(d.largestRadius), near: mm(d.traceDistance?.[0]), far: mm(d.traceDistance?.[1]), prime: mm(d.primeRadius), pitch: mm(d.pitchCurve?.radius), lift: mm(d.lift),
    low: mm(d.lowestHeight), high: mm(d.highestHeight), lowAt: deg(d.lowestAngle), highAt: deg(d.highestAngle), rise: deg(d.riseAngle), fall: deg(d.returnAngle),
    flatLift: mm(flat.lift), flatRise: deg(flat.riseAngle),
  };
}
/** Height above the lowest position, and the pieces a solution prints, at one cam angle. */
export function at(s: Settings, thetaDeg: number) {
  const p = positionAt(s, thetaDeg);
  return { s: toMm(p.displacement), y: toMm(p.traceHeight), centreX: toMm(p.discCentre[0]), centreY: toMm(p.discCentre[1]) };
}
const knife = (s: Settings): Settings => ({ ...s, tip: 'knife' });
const flat = (s: Settings): Settings => ({ ...s, tip: 'flat' });

const mm = (x: number) => plain(x) + ' mm', mm2 = (x: number) => fig(x, 2) + ' mm', d1 = (x: number) => fig(x, 1) + '°', d3 = (x: number) => fig(x, 3) + '°';
/** A calculated length is accepted within 0.5 percent or 0.02 mm, whichever is larger; an angle within 0.5 degrees. */
const length = (value: number) => ({ abs: Math.max(0.005 * Math.abs(value), 0.02) });
const ANGLE = { abs: 0.5 } as const;
const len = (id: string, label: string, value: number) => num(id, label, 'mm', value, 2, length(value));
const ang = (id: string, label: string, value: number) => num(id, label, '°', value, 1, ANGLE);
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

// Classification: the words come from the model's sorting of followers.
export const SAID = {
  'P002-1': { motion: 'slides', tip: 'roller', e: 0 }, 'P002-2': { motion: 'swings', tip: 'roller' }, 'P002-3': { motion: 'slides', tip: 'knife', e: 0.008 }, 'P002-4': { motion: 'slides', tip: 'flat', e: -0.005 },
  'P006-1': { motion: 'swings', tip: 'knife' }, 'P006-2': { motion: 'slides', tip: 'roller', e: -0.006 }, 'P006-3': { motion: 'swings', tip: 'flat' },
} as const satisfies Record<string, ClassifyInput>;
export function words(id: keyof typeof SAID) {
  const r = classifyFollower(SAID[id]);
  if (r.status !== 'valid') throw new Error('C01 content: ' + id);
  return r.data!;
}
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const MOVES = ['Slides', 'Swings'] as const, TOUCHES = ['Knife edge', 'Roller', 'Flat face'] as const;
const line = (id: keyof typeof SAID) => capital(words(id).line);
const LINES_P002 = ['In line', line('P002-3'), line('P002-4'), 'Not used'];
const LINES_P006 = ['In line', line('P006-2'), 'Offset 6 mm to the right', 'Not used'];
const pick = (options: readonly string[], value: string) => options.findIndex((o) => o.toLowerCase() === value.toLowerCase());
const ROMAN = ['(i)', '(ii)', '(iii)', '(iv)'] as const;
const describeFields = (group: 'P002' | 'P006', count: number, lines: readonly string[]) => Array.from({ length: count }, (_, i) => {
  const id = `${group}-${i + 1}` as keyof typeof SAID, w = words(id), who = `Follower ${ROMAN[i]!}`;
  return [
    choice(`moves${i + 1}`, `${who}: how it moves`, MOVES, pick(MOVES, w.moves)),
    choice(`touches${i + 1}`, `${who}: what touches the cam`, TOUCHES, pick(TOUCHES, w.touches)),
    choice(`line${i + 1}`, `${who}: where its line lies`, lines, pick(lines, w.line)),
  ];
}).flat();
/** One reply for each wrong option of each field: the slip behind it. */
const describeAdvice = (group: 'P006', count: number, lines: readonly string[]): Readonly<Record<string, Advice>> => Object.fromEntries(
  describeFields(group, count, lines).map((f) => {
    if (f.kind !== 'choice') throw new Error('C01 content: a description is a choice');
    const i = Number(f.id.slice(-1)), w = words(`${group}-${i}` as keyof typeof SAID);
    const says = f.options.map((option, k) => {
      if (k === f.answer) return '';
      if (f.id.startsWith('moves')) return 'look at how the follower is held. A guide means it slides; a pin means it swings.';
      if (f.id.startsWith('touches')) return 'look at the end of the follower: a sharp point, a small wheel or a flat plate.';
      if (w.moves === 'swings') return 'a follower that swings has no line of sliding, so the line is not used.';
      if (option === 'In line') return `in line means the line passes through the turning centre. This one misses it by ${plain(toMm(w.lineLabel?.kind === 'offset' ? w.lineLabel.size_m : 0))} mm.`;
      return option === 'Not used' ? 'the line is left out only for a follower that swings. This one slides in a guide.' : 'the size is right. Look again at which side of the turning centre the line passes.';
    });
    return [f.id, says] as const;
  }));

const pre = show(CASES.preset), p3 = show(CASES.P003), p4 = show(CASES.P004), p5k = show(knife(CASES.P005)), p5r = show(CASES.P005), p5f = show(flat(CASES.P005));
const pre60 = at(CASES.preset, 60), pre90 = at(CASES.preset, 90), pre120 = at(CASES.preset, 120);
const p3k90 = at(knife(CASES.P003), 90), p3r90 = at(CASES.P003, 90), p3f120 = at(flat(CASES.P003), 120);
const nearP4 = p4.near, farP4 = p4.far, sq = (x: number) => fig(x * x, 0);

export const solved: readonly CamProblem[] = ([
  { id: 'C01-P001', kind: 'worked', prompt: 'Circles and heights of a roller follower. Find the base circle, the prime circle, the pitch curve and the lift, and the roller’s displacement at three cam angles.',
    given: [`Disc radius R = ${mm(pre.R)}, turned about a point q = ${mm(pre.q)} from its centre`, `Roller radius Rr = ${mm(pre.Rr)}, in line`], figure: 'preset-curves',
    fields: [len('base', 'Base circle radius', pre.base), len('prime', 'Prime circle radius', pre.prime), len('pitch', 'Pitch circle radius, about the disc centre', pre.pitch), len('lift', 'Lift', pre.lift), len('s60', 's at 60°', pre60.s), len('s90', 's at 90°', pre90.s), len('s120', 's at 120°', pre120.s)],
    methods: [{ name: 'Solution', steps: [
      `Base circle. The nearest point of the disc to O is on the line from C through O, R − q from O. So Rb = ${pre.R} − ${pre.q} = ${mm(pre.base)}.`,
      `Prime circle. At its lowest, the roller’s centre is one roller radius farther out. So Rp = Rb + Rr = ${plain(pre.base)} + ${pre.Rr} = ${mm(pre.prime)}.`,
      `Pitch curve. The roller’s centre is always R + Rr = ${mm(pre.pitch)} from the disc centre. Seen from the cam, it moves on a circle of radius ${mm(pre.pitch)} about C, and C is ${mm(pre.q)} from O.`,
      `Lift. In line, the follower is lowest at 0° and highest at 180°, where it is 2q higher. So h = 2 × ${pre.q} = ${mm(pre.lift)}.`,
      `Height at an angle. After the cam turns θ anticlockwise, the disc centre is at (q sin θ, −q cos θ). The roller’s centre is on the line x = 0 and ${mm(pre.pitch)} from C, so y = −q cos θ + √(${plain(pre.pitch)}² − (q sin θ)²).`,
      `At 60°. q sin 60° = ${fig(pre60.centreX, 3)} mm and q cos 60° = ${mm(-pre60.centreY)}. So y = −${plain(-pre60.centreY)} + √(${sq(pre.pitch)} − ${plain(pre60.centreX ** 2, 0)}) = −${plain(-pre60.centreY)} + ${fig(pre60.y - pre60.centreY, 4)} = ${fig(pre60.y, 4)} mm, and s = ${fig(pre60.y, 4)} − ${plain(pre.low)} = ${mm2(pre60.s)}.`,
      `At 90°. y = 0 + √(${sq(pre.pitch)} − ${plain(pre90.centreX ** 2, 0)}) = ${fig(pre90.y, 4)} mm, so s = ${mm2(pre90.s)}.`,
      `At 120°. cos 120° = −0.5, so y = +${plain(-pre60.centreY)} + ${fig(pre120.y - pre120.centreY, 4)} = ${fig(pre120.y, 4)} mm, and s = ${mm2(pre120.s)}.`,
      `What it means. After a quarter turn the roller has risen less than half the lift (${mm2(pre90.s)}, not ${plain(pre.lift / 2)}). It rises ${mm2(pre60.s)} in the first 60° and ${mm2(pre120.s - pre60.s)} in the next 60°: slowly at first, then faster.`,
    ] }], slip: '', explanation: '' },
  { id: 'C01-P003', kind: 'practice', prompt: 'Circles and heights of three followers. Find the base circle, the prime circle, the pitch circle and the lift, the displacements of a knife edge and of the roller at 90°, and of a flat face at 120°.',
    given: [`Disc radius ${mm(p3.R)}, turned about a point ${mm(p3.q)} from its centre`, `Roller radius ${mm(p3.Rr)}, in line`],
    fields: [len('base', 'Base circle radius', p3.base), len('prime', 'Prime circle radius', p3.prime), len('pitch', 'Pitch circle radius, about the disc centre', p3.pitch), len('lift', 'Lift', p3.lift), len('knife90', 'Knife edge at 90°', p3k90.s), len('roller90', 'Roller at 90°', p3r90.s), len('flat120', 'Flat face at 120°', p3f120.s)],
    advice: {
      base: wrong('the base circle is the disc radius less the off-centre distance.'),
      prime: wrong('the prime circle is the base circle plus the roller radius.', [p3.R - p3.Rr, `the prime circle is the base circle plus the roller radius: ${plain(p3.base)} + ${p3.Rr}. It is not the disc radius less the roller.`]),
      pitch: wrong('the roller’s centre is one roller radius outside the disc, all the way round.'),
      lift: wrong('the lift is twice the off-centre distance.', [p3.largest, `${plain(p3.largest)} mm is the cam’s largest radius. The lift is the change in height, twice the off-centre distance.`], [p3.base, `${plain(p3.base)} mm is the base circle. The lift is twice the off-centre distance.`]),
      knife90: wrong('at 90° the disc centre is level with the turning centre, to one side. The tip stays one disc radius from it.'),
      roller90: wrong('at 90° the disc centre is level with the turning centre, to one side. The roller’s centre stays on the pitch circle.'),
      flat120: wrong('a flat face’s height is R − q cos θ.'),
    },
    hints: ['The base circle is the disc radius less the off-centre distance.', 'At 90° the disc centre is level with the turning centre, to one side.', 'A flat face’s height is R − q cos θ.'],
    methods: [{ name: 'Solution', steps: [
      `Rb = ${p3.R} − ${p3.q} = ${mm(p3.base)}; Rp = ${plain(p3.base)} + ${p3.Rr} = ${mm(p3.prime)}.`,
      `The pitch circle is ${p3.R} + ${p3.Rr} = ${mm(p3.pitch)} about the disc centre. The lift is 2 × ${p3.q} = ${mm(p3.lift)}.`,
      `Knife edge at 90°: y = √(${p3.R}² − ${p3.q}²) = √${plain(p3k90.y ** 2, 0)} = ${fig(p3k90.y, 4)} mm, so s = ${fig(p3k90.y, 4)} − ${plain(p3.base)} = ${mm2(p3k90.s)}.`,
      `Roller at 90°: y = √(${plain(p3.pitch)}² − ${p3.q}²) = √${plain(p3r90.y ** 2, 0)} = ${fig(p3r90.y, 4)} mm, so s = ${fig(p3r90.y, 4)} − ${plain(p3.prime)} = ${mm2(p3r90.s)}.`,
      `Flat face at 120°: s = q(1 − cos 120°) = ${p3.q} × 1.5 = ${mm2(p3f120.s)}.`,
    ] }], slip: '', explanation: 'The three followers share the lift but not the way up.' },
  { id: 'C01-P002', kind: 'worked', prompt: 'Describing four followers. Give the three words for each.',
    given: [
      '(i) A rod sliding in a guide that points at the cam’s turning centre, ending in a small wheel',
      '(ii) A lever on a fixed pin, with a small wheel at its end resting on the cam',
      '(iii) A rod sliding in a guide whose line misses the turning centre by 8 mm on the right, ending in a sharp point',
      '(iv) A rod sliding in a guide whose line passes 5 mm to the left of the turning centre, ending in a flat plate at right angles to the rod',
    ],
    fields: describeFields('P002', 4, LINES_P002),
    methods: [{ name: 'Solution', steps: [
      'Look at how the follower is held. A guide means it slides; a pin means it swings.',
      'Look at its end: a point, a wheel or a plate.',
      'For a sliding follower only, ask whether its line passes through the turning centre. If it does not, say by how much and on which side.',
      'What it means. In (iv), on a round disc cam the offset does not change how the flat face moves. It only changes where on the plate the disc touches.',
    ] }], slip: '', explanation: '' },
  { id: 'C01-P006', kind: 'practice', prompt: 'Describing three followers. Choose one answer for each word.',
    given: [
      '(i) A lever on a fixed pin, ending in a sharp point that rests on the cam',
      '(ii) A rod sliding in a guide whose line passes 6 mm to the left of the cam’s turning centre, ending in a small wheel',
      '(iii) A lever on a fixed pin, ending in a flat pad that rests on the cam',
    ],
    fields: describeFields('P006', 3, LINES_P006), advice: describeAdvice('P006', 3, LINES_P006),
    hints: ['First decide: guide or pin?'],
    methods: [{ name: 'Solution', steps: [
      'A pin means the follower swings, so (i) and (iii) swing and the line is not used for them.',
      'A guide means it slides, so (ii) slides; its line misses the centre by 6 mm on the left, so it is offset 6 mm to the left.',
      'The ends are a sharp point (knife edge), a small wheel (roller) and a flat pad (flat face).',
    ] }], slip: '', explanation: 'Each follower needs its three words, and a swinging follower needs only two.' },
  { id: 'C01-P005', kind: 'worked', prompt: 'The preset with the line moved to the right. Find the lowest and highest heights and their cam angles, the lift and the rise angle, for a knife edge and for a roller; and the flat face for comparison.',
    given: [`The preset disc: R = ${mm(p5k.R)}, q = ${mm(p5k.q)}`, `The follower’s line ${mm(p5k.e)} to the right of the turning centre`, `First a knife edge, then a roller of radius ${mm(p5r.Rr)}`], figure: 'offset',
    fields: [len('klow', 'Knife edge, lowest height', p5k.low), ang('klowat', 'Knife edge, cam angle of the lowest', p5k.lowAt), len('khigh', 'Knife edge, highest height', p5k.high), ang('khighat', 'Knife edge, cam angle of the highest', p5k.highAt),
      len('klift', 'Knife edge, lift', p5k.lift), ang('krise', 'Knife edge, rise angle', p5k.rise), ang('kfall', 'Knife edge, return angle', p5k.fall),
      len('rlow', 'Roller, lowest height', p5r.low), ang('rlowat', 'Roller, cam angle of the lowest', p5r.lowAt), len('rhigh', 'Roller, highest height', p5r.high), ang('rhighat', 'Roller, cam angle of the highest', p5r.highAt), len('rlift', 'Roller, lift', p5r.lift), ang('rrise', 'Roller, rise angle', p5r.rise),
      len('flift', 'Flat face, lift', p5f.lift), ang('frise', 'Flat face, rise angle', p5f.rise)],
    methods: [{ name: 'Solution', steps: [
      `Knife edge. The tip is always ${mm(p5k.R)} from C, and C is ${mm(p5k.q)} from O. So the tip is between ${mm(p5k.near)} and ${mm(p5k.far)} from O.`,
      `Lowest y = √(${plain(p5k.near)}² − ${p5k.e}²) = ${mm2(p5k.low)}. Highest y = √(${plain(p5k.far)}² − ${p5k.e}²) = ${mm2(p5k.high)}. Lift = ${mm2(p5k.lift)}, more than 2q.`,
      `The lowest point comes at θ = 360° − asin(${p5k.e}/${plain(p5k.near)}) = 360° − ${d3(360 - p5k.lowAt)} = ${d3(p5k.lowAt)}. The highest comes at θ = 180° − asin(${p5k.e}/${plain(p5k.far)}) = 180° − ${d3(180 - p5k.highAt)} = ${d3(p5k.highAt)}.`,
      `Rise = ${d3(p5k.highAt)} − ${d3(p5k.lowAt)} + 360° = ${d3(p5k.rise)}, about ${d1(p5k.rise)}. Return = ${d1(p5k.fall)}. The rise is slower than the return.`,
      `Roller. Now the trace point is ${mm(p5r.pitch)} from C, so between ${mm(p5r.near)} and ${mm(p5r.far)} from O.`,
      `Lowest √(${plain(p5r.near)}² − ${p5r.e}²) = ${mm2(p5r.low)}; highest √(${plain(p5r.far)}² − ${p5r.e}²) = ${mm2(p5r.high)}; lift ${mm2(p5r.lift)}.`,
      `The lowest point is at ${d3(p5r.lowAt)} and the highest at ${d3(p5r.highAt)}. The rise is ${d3(p5r.rise)}, about ${d1(p5r.rise)}.`,
      `Flat face. It lifts ${mm2(p5f.lift)}, lowest at 0° and highest at 180°, whatever the line.`,
      'What it means. The same offset changes the knife edge most, the roller less, and the flat face not at all. The roller acts like a knife edge on the larger pitch circle, so the offset is a smaller part of its distances.',
    ] }], slip: '', explanation: '' },
  { id: 'C01-P004', kind: 'practice', prompt: 'A knife edge on an offset line. The cam turns anticlockwise. Find the base circle, the lowest and highest heights, the lift, the rise and return angles, and the lift a flat face would have on the same line.',
    given: [`Disc radius ${mm(p4.R)}, turned about a point ${mm(p4.q)} from its centre`, `A knife-edge follower on a line ${mm(p4.e)} to the right of the turning centre`],
    fields: [len('base', 'Base circle radius', p4.base), len('low', 'Lowest height above the turning centre', p4.low), len('high', 'Highest height above the turning centre', p4.high), len('lift', 'Lift', p4.lift), ang('rise', 'Rise angle', p4.rise), ang('fall', 'Return angle', p4.fall), len('flatlift', 'Lift of a flat face on the same line', p4.flatLift)],
    advice: {
      base: wrong('the base circle is the disc radius less the off-centre distance.'),
      low: wrong('at the lowest, the turning centre lies between the tip and the disc centre. On a line to the side, height = √(distance² − e²).'),
      high: wrong('at the highest, the disc centre lies between the turning centre and the tip. On a line to the side, height = √(distance² − e²).'),
      lift: wrong('the lift is the highest height less the lowest height.', [p4.flatLift, 'on a line off the centre the knife edge rises more than twice the off-centre distance.']),
      rise: wrong('the rise runs from the cam angle of the lowest point to that of the highest.', [180, 'that is true only in line. With an offset, the lowest and highest points are not half a turn apart.'], [p4.fall, 'the rise and the return are swapped. With the line to the right, the rise is the longer one.']),
      fall: wrong('the return is what is left of the turn after the rise.', [180, 'that is true only in line. With an offset, the lowest and highest points are not half a turn apart.'], [p4.rise, 'the rise and the return are swapped. With the line to the right, the rise is the longer one.']),
      flatlift: wrong('a flat face rests on the top of the disc wherever its line is.', [p4.lift, 'that is the knife edge’s lift. A flat face does not notice where its line is.']),
    },
    hints: [`The tip is always ${mm(p4.R)} from the disc centre, and the disc centre is always ${mm(p4.q)} from the turning centre. How near and how far can the tip be from the turning centre?`, `On a line ${mm(p4.e)} to the side, height = √(distance² − ${p4.e}²).`, 'At the lowest, the turning centre lies between the tip and the disc centre.'],
    methods: [{ name: 'Solution', steps: [
      `Rb = ${p4.R} − ${p4.q} = ${mm(p4.base)}. The tip is at least ${mm(nearP4)} and at most ${mm(farP4)} from the turning centre.`,
      `Lowest: y = √(${plain(nearP4)}² − ${p4.e}²) = √${plain(p4.low ** 2, 0)} = ${mm2(p4.low)}. Highest: y = √(${plain(farP4)}² − ${p4.e}²) = √${plain(p4.high ** 2, 0)} = ${mm2(p4.high)}.`,
      `Lift = ${fig(p4.high, 3)} − ${fig(p4.low, 3)} = ${mm2(p4.lift)}. In line it would be ${mm2(p4.flatLift)}.`,
      `The lowest point comes at θ = 360° − asin(${p4.e}/${plain(nearP4)}) = 360° − ${d3(360 - p4.lowAt)} = ${d3(p4.lowAt)}. The highest comes at θ = 180° − asin(${p4.e}/${plain(farP4)}) = 180° − ${d3(180 - p4.highAt)} = ${d3(p4.highAt)}.`,
      `Rise = ${d3(p4.highAt)} − ${d3(p4.lowAt)} + 360° = ${d3(p4.rise)}, about ${d1(p4.rise)}. Return = 360° − ${d1(p4.rise)} = ${d1(p4.fall)}.`,
      `A flat face lifts 2 × ${p4.q} = ${mm2(p4.flatLift)} on any line.`,
    ] }], slip: '', explanation: 'With the line off centre the rise takes longer than the return.' },
] as readonly CamProblem[]).map(withHint);

const p103 = show(CASES.P103), p104 = show(CASES.P104), p105 = show(CASES.P105), p106 = show(CASES.P106), p106k = show(knife(CASES.P106)), p106f = show(flat(CASES.P106));
const p105k = at(knife(CASES.P105), 60), p105f = at(flat(CASES.P105), 60), p105r = at(CASES.P105, 60);
const P101 = [
  'A lever on a fixed pin, ending in a sharp point',
  'A rod in a guide whose line passes through the cam’s centre, ending in a sharp point',
  'A rod in a guide whose line passes 7 mm to the right of the cam’s centre, ending in a sharp point',
  'A rod in a guide whose line passes 7 mm to the right of the cam’s centre, ending in a small wheel',
] as const;
/** The four followers of the first question, as the model sorts them, so that the test can check which one is right. */
export const P101_SAID: readonly ClassifyInput[] = [{ motion: 'swings', tip: 'knife' }, { motion: 'slides', tip: 'knife', e: 0 }, { motion: 'slides', tip: 'knife', e: 0.007 }, { motion: 'slides', tip: 'roller', e: 0.007 }];
export const P102_SAID = { before: { motion: 'slides', tip: 'roller', e: 0 }, after: { motion: 'slides', tip: 'roller', e: -0.005 } } as const satisfies Record<string, ClassifyInput>;
const MOVED = (() => { const r = classifyFollower(P102_SAID.after); if (r.status !== 'valid') throw new Error('C01 content: P102'); return r.data!.line; })();
/** Letters of the four curves in the drawing of the fourth question. */
export const LETTERS = { A: 'profile', B: 'pitch', C: 'base', D: 'prime' } as const;

export const items: readonly CamProblem[] = [
  { id: 'C01-P101', kind: 'item', lo: 'LO1', prompt: 'Which of these is a sliding follower with a knife edge whose line is offset to the right?',
    given: P101.map((t, i) => `(${'ABCD'[i]}) ${t}.`),
    fields: [choice('which', 'The follower', ['(A)', '(B)', '(C)', '(D)'], 2)],
    advice: { which: ['a lever on a pin swings; it does not slide.', 'its line passes through the centre, so it is in line.', '', 'a small wheel is a roller, not a knife edge.'] },
    hints: ['Check the three words one at a time: guide or pin, end, line.', 'Only one sliding follower with a sharp point misses the centre.'],
    slip: '', explanation: 'It slides, ends in a knife edge and its line is offset to the right.' },
  { id: 'C01-P102', kind: 'item', lo: 'LO1', prompt: 'A sliding roller follower is in line. Its guide is moved 5 mm to the left; the rod, its wheel and its direction are unchanged. Which description changes?',
    fields: [choice('which', 'The description that changes', ['How it moves', 'What touches the cam', 'Where its line lies', 'None'], 2)],
    advice: { which: ['the three descriptions are separate. Moving the guide changes only the line.', 'the three descriptions are separate. Moving the guide changes only the line.', '', 'in line means the line passes through the turning centre. It now misses it by 5 mm.'] },
    hints: ['Which of the three words is about the line of the guide?', 'Moving the guide sideways does not change what is at the end of the rod.'],
    slip: '', explanation: `It becomes “${MOVED}”. It still slides and still has a roller.` },
  { id: 'C01-P103', kind: 'item', lo: 'LO2', prompt: `A disc of radius ${mm(p103.R)} turns about a point ${mm(p103.q)} from its centre. A roller of radius ${mm(p103.Rr)} rests on it, in line. Give the base circle radius, the prime circle radius, the radius of the pitch curve and the lift.`,
    fields: [len('base', 'Base circle radius', p103.base), len('prime', 'Prime circle radius', p103.prime), len('pitch', 'Radius of the pitch curve (a circle about the disc centre)', p103.pitch), len('lift', 'Lift', p103.lift)],
    advice: {
      base: wrong('the base circle is the disc’s nearest point to the turning centre.', [p103.R, 'the base circle is about the turning centre, not the disc centre.']),
      prime: wrong('the roller adds its radius to the base circle.', [p103.base, `that is the base circle. The roller’s centre is ${p103.Rr} mm farther out.`]),
      pitch: wrong('the roller’s centre is one roller radius outside the disc, all the way round.'),
      lift: wrong('the lift is twice the off-centre distance.', [p103.largest, `${plain(p103.largest)} mm is the cam’s largest radius. The lift is the change in height, 2 × ${p103.q}.`]),
    },
    hints: ['Base circle: the disc’s nearest point to the turning centre.', 'The roller adds its radius to the base circle. The lift is twice the off-centre distance.'],
    slip: '', explanation: 'Rb = R − q, Rp = Rb + Rr, the pitch curve has radius R + Rr about the disc centre, and the lift is 2q.' },
  { id: 'C01-P104', kind: 'item', lo: 'LO2', prompt: `The drawing shows a disc cam with a roller and four curves, A to D: A, the disc’s edge; B, a circle about the disc’s centre that the roller’s centre runs on; C, the smallest circle about the turning centre inside the disc; D, a circle about the turning centre through the roller’s lowest centre position. Which is the pitch curve? Curve B has radius ${mm(p104.pitch)}, the disc centre is ${mm(p104.q)} from the turning centre and the roller radius is ${mm(p104.Rr)}. Give the disc radius, the base circle radius and the prime circle radius.`,
    figure: 'letters',
    fields: [choice('curve', 'The pitch curve', ['A', 'B', 'C', 'D'], 1), len('disc', 'Disc radius', p104.R), len('base', 'Base circle radius', p104.base), len('prime', 'Prime circle radius', p104.prime)],
    advice: {
      curve: [`that is the cam’s edge, which the roller touches. Its centre runs ${p104.Rr} mm outside it.`, '', 'that is the base circle.', 'that is the prime circle. It touches the pitch curve only where the follower is at its lowest.'],
      disc: wrong('the disc’s edge is one roller radius inside the pitch curve.', [p104.pitch + p104.Rr, 'subtract the roller radius; do not add it.']),
      base: wrong('the base circle is the disc radius less the off-centre distance.'),
      prime: wrong('the prime circle is the base circle plus the roller radius.'),
    },
    hints: ['The pitch curve is the path of the trace point. For a roller, that is its centre.', 'The disc’s edge is one roller radius inside the pitch curve.'],
    slip: '', explanation: 'The roller’s centre runs on B. The disc’s edge is one roller radius inside it.' },
  { id: 'C01-P105', kind: 'item', lo: 'LO3', prompt: `A disc of radius ${mm(p105.R)} turns about a point ${mm(p105.q)} from its centre. With the follower in line, which is higher at 60° of cam turn, a knife edge or a flat face? Then give both displacements, and the displacement of a roller of radius ${mm(p105.Rr)}.`,
    fields: [choice('higher', 'Which is higher', ['The knife edge', 'The flat face'], p105f.s > p105k.s ? 1 : 0), len('knife', 'Knife edge at 60°', p105k.s), len('flat', 'Flat face at 60°', p105f.s), len('roller', 'Roller at 60°', p105r.s)],
    advice: {
      higher: ['a sharp point on a circle rises less at middle angles.', ''],
      knife: wrong('the tip stays one disc radius from the disc centre. Find its height, then subtract the lowest height.', [p105f.s, 'that is the flat face’s value. A sharp point on a circle rises less at middle angles.'], [p105k.y, `that is the height above the turning centre. Subtract the lowest height, ${plain(p105.base)} mm.`]),
      flat: wrong('a flat face’s displacement is q(1 − cos θ).'),
      roller: wrong('the roller’s centre stays one roller radius outside the disc.', [p105k.s, `the roller moves like a point on the ${plain(p105.pitch)} mm pitch circle, not on the ${p105.R} mm disc.`]),
    },
    hints: ['Flat face: s = q(1 − cos θ). Knife edge: the tip stays one disc radius from the disc centre.', `At 60° the disc centre is at (${p105.q} sin 60°, −${p105.q} cos 60°) = (${fig(p105f.centreX, 2)}, ${fig(p105f.centreY, 2)}) mm.`],
    slip: '', explanation: 'At middle angles the flat face is highest and the knife edge lowest.' },
  { id: 'C01-P106', kind: 'item', lo: 'LO3', prompt: 'A roller on an offset line. Give the lift and the cam angle of the rise. What would a flat face on the same line give?',
    given: [`A disc of radius ${mm(p106.R)}, turned about a point ${mm(p106.q)} from its centre`, `A roller of radius ${mm(p106.Rr)} on a line ${mm(p106.e)} to the right of the turning centre`, 'The cam turns anticlockwise'], figure: 'offset-case',
    fields: [len('lift', 'Roller lift', p106.lift), ang('rise', 'Roller rise angle', p106.rise), len('flatlift', 'Flat face lift', p106f.lift), ang('flatrise', 'Flat face rise angle', p106f.rise)],
    advice: {
      lift: wrong('the roller’s centre is always R + Rr from the disc centre. Find its lowest and highest heights.', [p106f.lift, 'that is true in line or for a flat face. On a line off the centre, the roller rises a little more.'], [p106k.lift, `that is the knife edge’s value. The roller uses ${p106.R} + ${p106.Rr} = ${plain(p106.pitch)} mm.`]),
      rise: wrong('rise = 180° + asin(e/(Re − q)) − asin(e/(Re + q)), with Re = R + Rr.', [180, 'with the line to the right and the cam turning anticlockwise, the rise takes longer than half a turn.']),
      flatlift: wrong('a flat face rests on the top of the disc wherever its line is.', [p106.lift, 'that is the roller’s lift. A flat face does not notice where its line is.']),
      flatrise: wrong('a flat face moves the same way wherever its line is.', [p106.rise, 'that is the roller’s rise. A flat face does not notice where its line is.']),
    },
    hints: [`The roller’s centre is always ${mm(p106.pitch)} from the disc centre. How near and how far from the turning centre can it be?`, `Lowest y = √(${plain(p106.near)}² − ${p106.e}²), highest y = √(${plain(p106.far)}² − ${p106.e}²); rise = 180° + asin(${p106.e}/${plain(p106.near)}) − asin(${p106.e}/${plain(p106.far)}).`],
    slip: '', explanation: 'On a line off the centre the roller lifts a little more than twice the off-centre distance, and takes more than half a turn to rise.' },
];
/** The problems that name a cam: each opens it in the Experiment (?case=). The followers of P002, P006, P101 and P102 are words only. */
export const LAB_CASES = ['P001', 'P003', 'P004', 'P005', 'P106'] as const;
export type LabId = (typeof LAB_CASES)[number];
/** What the Experiment shows first for a case. The offset worked example begins with its knife edge. */
export const labStart = (id: LabId): Settings => (id === 'P001' ? CASES.preset : id === 'P005' ? knife(CASES.P005) : CASES[id]);
const KIND_NAME = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
/** The name the shared pages give the card of a case: its kind and its place among the cards of that kind. */
export function cardName(id: LabId): string {
  const all = [...solved, ...items], p = all.find((x) => x.id === 'C01-' + id)!;
  return `${KIND_NAME[p.kind]} ${all.filter((x) => x.kind === p.kind).indexOf(p) + 1}`;
}

export const ASSESSMENT_NOTE = 'A calculated length is accepted within 0.5 percent or 0.02 mm of the answer, whichever is larger; an angle within 0.5°. These rules are tighter than 2 percent because here the answer for the wrong follower is often within 2 percent of the right one. Draft questions, faculty review pending.';
