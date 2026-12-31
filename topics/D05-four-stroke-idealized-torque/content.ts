// D05 written problems: six worked examples, six practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from the D05 model, and from D02 and D03 where the model itself
// uses them. tests/content.test.ts compares them with draft/fixtures.json, written by Python without the model. Wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { d02Run } from '../D02-turning-moment-energy/model';
import type { D02AreasRun } from '../D02-turning-moment-energy/model';
import { inertiaFor } from '../D03-flywheel-sizing-speed/model';
import { cyclesPerSecond, meanTorqueFromWork, powerFromWork, speedBand, strokeWorksFromLoads, workFromPower } from './model';
import type { D05Run } from './model';
import { dataOf, degOf, fig4, flywheelOf, params, radPerS, rpmOf, runOf, whole } from './view';

const run = (works: readonly number[], rpm = 1500): D05Run => runOf(params(works, rpm));
const net = (r: D05Run) => r.netWorkPerCycleJ;
const peaks = (r: D05Run) => r.strokePeakTorquesNm;

/** The cases of the problems and questions. Loads are toward the shaft. */
export const CASES = {
  W1: { loadsN: [-375, 2750, 13125, 625], strokeM: 0.08 },
  P1: { loadsN: [-300, 3000, 12000, 500], strokeM: 0.1 },
  T2: { loadsN: [-200, 2400, 9000, 400], strokeM: 0.09 },
  preset: [-30, -220, 1050, -50],
  second: [-40, -260, 1300, -60],
  motored: [-30, -220, 280, -50],
  turned: [-30, -220, 180, -50],
  items: [-25, -180, 950, -45],
  W2b: { powerW: 15000, rpm: 1800 },
  P3: { powerW: 22000, rpm: 2400 },
  W5: { areasMm2: [-120, 860, -310, 240, -670], nmPerMm: 50, degPerMm: 6, meanNm: 300, rpm: 1200, band: 0.03 },
  P6: { areasMm2: [90, -150, 720, -480, -180], nmPerMm: 40, degPerMm: 5, meanNm: 180, rpm: 1500, band: 0.02 },
  T5: { workJ: 780, rpm: 1800 },
  T6: { powerW: 18000, rpm: 3000 },
} as const;

/** A diagram given as areas: D02's running total, D05's power from the work, D03's flywheel. */
function ledger(c: (typeof CASES)['W5' | 'P6']) {
  const r = dataOf(d02Run({ curve: { kind: 'areas', signedAreasMm2: [...c.areasMm2], torqueScaleNmPerMm: c.nmPerMm, angleScaleRadPerMm: (c.degPerMm * Math.PI) / 180, meanTorqueNm: c.meanNm, cycleSpanRad: 4 * Math.PI } })) as D02AreasRun;
  const speed = radPerS(c.rpm), work = r.workPerCycleJ.valueSI!, dE = r.fluctuationOfEnergyJ.valueSI!, band = speedBand(c.rpm, c.band);
  return {
    totals: r.runningTotalsMm2, joulesPerMm2: r.joulesPerMm2, swingMm2: r.fluctuationMm2, dE, work, powerW: powerFromWork(work, speed), ce: r.coefficientOfFluctuationOfEnergy.valueSI!,
    inertia: dataOf(inertiaFor(dE, speed, c.band)).inertiaKgM2, speed, minRpm: band.min, maxRpm: band.max, degreesLeftIn: r.fluctuationMm2 * c.nmPerMm * c.degPerMm,
  };
}
function flywheel(works: readonly number[], rpm: number, band: number) {
  const r = run(works, rpm), f = flywheelOf(r, band);
  return { r, ratio: r.meanTorqueNm / peaks(r)[2]!, lowDeg: degOf(r.energy.crossingsRad[0]!), highDeg: degOf(r.energy.crossingsRad[1]!), dE: r.energy.fluctuationOfEnergyJ.valueSI!, inertia: f.inertiaKgM2, minRpm: rpmOf(f.speedMinRadS), maxRpm: rpmOf(f.speedMaxRadS) };
}

const loadWorks = (c: { loadsN: readonly number[]; strokeM: number }) => strokeWorksFromLoads(c.loadsN, c.strokeM);
const w1 = run(loadWorks(CASES.W1)), p1 = run(loadWorks(CASES.P1)), t2 = loadWorks(CASES.T2);
const w2 = run(CASES.preset), p2 = run(CASES.second), w4 = run(CASES.motored), p4 = run(CASES.turned), t = run(CASES.items);
const w3b = { work: workFromPower(CASES.W2b.powerW, radPerS(CASES.W2b.rpm)), perSecond: cyclesPerSecond(radPerS(CASES.W2b.rpm)) };
const p3 = { work: workFromPower(CASES.P3.powerW, radPerS(CASES.P3.rpm)), perSecond: cyclesPerSecond(radPerS(CASES.P3.rpm)) };
const t5 = { right: powerFromWork(CASES.T5.workJ, radPerS(CASES.T5.rpm)), wrong: powerFromWork(CASES.T5.workJ, 2 * radPerS(CASES.T5.rpm)), perSecond: cyclesPerSecond(radPerS(CASES.T5.rpm)) };
const t6 = { work: workFromPower(CASES.T6.powerW, radPerS(CASES.T6.rpm)), perSecond: cyclesPerSecond(radPerS(CASES.T6.rpm)) };
const w5 = ledger(CASES.W5), p6 = ledger(CASES.P6), w6 = flywheel(CASES.preset, 1500, 0.04), p5 = flywheel(CASES.second, 2000, 0.03), t8 = flywheel(CASES.items, 2400, 0.02);
export const numbers = { w1, p1, t2, w2, p2, w4, p4, t, w3b, p3, t5, t6, w5, p6, w6, p5, t8 };

// ── Fields and feedback ──────────────────────────────────────────────────────────────────────────────────────────────
/** Accepted: a fixed allowance for the quantity plus a share of it. */
const within = (value: number, atol: number, rtol = 0.005) => ({ abs: atol + rtol * Math.abs(value) });
const work = (id: string, label: string, value: number) => num(id, label, 'J', value, 0, within(value, 0.5));
const torque = (id: string, label: string, value: number, decimals: number) => num(id, label, 'N·m', value, decimals, within(value, 0.05));
const power = (id: string, label: string, value: number) => num(id, label, 'W', value, 0, within(value, 1));
const exact = (id: string, label: string, unit: string, value: number, decimals: number, abs: number) => num(id, label, unit, value, decimals, { abs });
const inertia = (value: number, decimals = 4) => num('I', 'Flywheel inertia', 'kg·m²', value, decimals, within(value, 0.0005));
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const method = (...steps: string[]) => [{ name: 'Solution', steps }];
const works4 = (w: readonly number[]) => [work('W1', 'Suction work', w[0]!), work('W2', 'Compression work', w[1]!), work('W3', 'Expansion work', w[2]!), work('W4', 'Exhaust work', w[3]!)];
/** A stroke's work: the crank radius taken for the stroke, and a lost sign. */
const strokeAdvice = (w: number, otherwise: string, half: string, sign: string): Advice => wrong(otherwise, [w / 2, half], [-w, sign]);
const signs = (w: number) => (w > 0 ? '+' : '') + whole(w);
const list = (w: readonly number[]) => `${signs(w[0]!)}, ${signs(w[1]!)}, ${signs(w[2]!)} and ${signs(w[3]!)} J`;
const sum = (w: readonly number[]) => w.map((x, i) => (i === 0 ? whole(x) : `${x < 0 ? '−' : '+'} ${whole(Math.abs(x))}`)).join(' ');
const f1 = (x: number) => x.toFixed(1);
/** A computed figure held to the four figures the pages print (topic SSOT 3.6). */
const four = (x: number) => Number(x.toPrecision(4));

export const solved: readonly GearProblem[] = [
  {
    id: 'D05-P001', kind: 'worked', figure: 'lab-D05-P001',
    prompt: 'A single-cylinder four-stroke engine has a stroke of 80 mm. Treat the gas load as steady in each stroke: 375 N away from the shaft in suction, and 2750 N, 13125 N and 625 N toward the shaft in compression, expansion and exhaust. Find the work done on the crank in each stroke, with its sign, and the net work per cycle.',
    fields: [...works4(w1.strokes.map((s) => s.workJ)), work('Wnet', 'Net work per cycle', net(w1))],
    methods: method(
      'In suction and expansion the piston moves toward the shaft. In compression and exhaust it moves away.',
      'Work on the crank = load toward the shaft × distance moved toward the shaft. A load away from the shaft counts as negative, and so does a movement away from the shaft.',
      `Suction: (−375 N) × (+0.080 m) = ${whole(w1.strokes[0]!.workJ)} J.`, `Compression: (+2750 N) × (−0.080 m) = ${whole(w1.strokes[1]!.workJ)} J.`,
      `Expansion: (+13125 N) × (+0.080 m) = +${whole(w1.strokes[2]!.workJ)} J.`, `Exhaust: (+625 N) × (−0.080 m) = ${whole(w1.strokes[3]!.workJ)} J.`,
      `Only expansion drives the crank. After the other three, ${whole(net(w1))} J is left in each cycle.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D05-P002', kind: 'practice', figure: 'hints-D05-P002',
    prompt: 'An engine has a crank of 50 mm, a rod of 200 mm and so a stroke of 100 mm. Treat each gas load as steady: 300 N away from the shaft in suction, and 3000, 12000 and 500 N toward the shaft in compression, expansion and exhaust. Find the work of each stroke, the net work and the mean torque.',
    fields: [...works4(p1.strokes.map((s) => s.workJ)), work('Wnet', 'Net work per cycle', net(p1)), torque('Tm', 'Mean torque', p1.meanTorqueNm, 2)],
    advice: {
      W1: strokeAdvice(p1.strokes[0]!.workJ, 'multiply the load by the whole stroke, 0.100 m, and give the sign.', 'the piston travels the whole stroke, 100 mm, not the crank radius.', 'the load is away from the shaft and the piston moves toward it, so the work is negative.'),
      W2: strokeAdvice(p1.strokes[1]!.workJ, 'multiply the load by the whole stroke, 0.100 m, and give the sign.', 'the piston travels the whole stroke, 100 mm, not the crank radius.', 'the piston moves away from the shaft while the gas pushes toward it. The work on the crank is negative.'),
      W3: strokeAdvice(p1.strokes[2]!.workJ, 'multiply the load by the whole stroke, 0.100 m, and give the sign.', 'the piston travels the whole stroke, 100 mm, not the crank radius.', 'the gas pushes the way the piston moves, so the work on the crank is positive.'),
      W4: strokeAdvice(p1.strokes[3]!.workJ, 'multiply the load by the whole stroke, 0.100 m, and give the sign.', 'the piston travels the whole stroke, 100 mm, not the crank radius.', 'the piston moves away from the shaft while the gas pushes toward it. The work on the crank is negative.'),
      Wnet: wrong('add the four works with their signs.', [net(p1) / 2, 'the piston travels the whole stroke, 100 mm, not the crank radius.'], [p1.strokes.reduce((a, s) => a + Math.abs(s.workJ), 0), 'keep the signs: the three losing strokes take work back.']),
      Tm: wrong('divide the net work by the angle of one cycle, 4π.', [2 * p1.meanTorqueNm, 'a cycle is two turns. Divide the net work by 4π.']),
    },
    methods: method(`The works are ${list(p1.strokes.map((s) => s.workJ))}, so the net work is ${whole(net(p1))} J.`, `The mean torque is ${whole(net(p1))} / 4π = ${fig4(p1.meanTorqueNm)} N·m.`),
    slip: '', explanation: 'Only expansion drives the crank; the other three strokes take work from it.',
  },
  {
    id: 'D05-P003', kind: 'worked', figure: 'lab-D05-P003',
    prompt: 'An engine’s stroke works are −30, −220, +1050 and −50 J. Each is drawn as a triangle on its half turn. Find the net work per cycle, the mean torque and the peak torque of each stroke.',
    fields: [work('Wnet', 'Net work per cycle', net(w2)), torque('Tm', 'Mean torque', w2.meanTorqueNm, 2), torque('T1', 'Suction peak', peaks(w2)[0]!, 2), torque('T2', 'Compression peak', peaks(w2)[1]!, 1), torque('T3', 'Expansion peak', peaks(w2)[2]!, 1), torque('T4', 'Exhaust peak', peaks(w2)[3]!, 2)],
    methods: method(
      `Net work = ${sum(CASES.preset)} = ${whole(net(w2))} J.`, 'The cycle is 720° = 4π rad = 12.57 rad.', `Mean torque = ${whole(net(w2))} / 12.57 = ${fig4(w2.meanTorqueNm)} N·m.`,
      `A triangle of base π and area W has height 2W/π: ${fig4(peaks(w2)[0]!)}, ${fig4(peaks(w2)[1]!)}, +${fig4(peaks(w2)[2]!)} and ${fig4(peaks(w2)[3]!)} N·m.`,
      `The mean is ${fig4(w2.meanTorqueNm / peaks(w2)[2]!)} of the expansion peak: one stroke in four drives, and the other three take back 300 J of its 1050 J.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D05-P004', kind: 'practice', figure: 'hints-D05-P004',
    prompt: 'The stroke works of an engine are −40, −260, +1300 and −60 J, each drawn as a triangle. Find the net work, the mean torque and the peak torque of the expansion stroke.',
    fields: [work('Wnet', 'Net work per cycle', net(p2)), torque('Tm', 'Mean torque', p2.meanTorqueNm, 2), torque('T3', 'Expansion peak', peaks(p2)[2]!, 1)],
    advice: {
      Wnet: wrong('add the four works with their signs.', [p2.strokes.reduce((a, s) => a + Math.abs(s.workJ), 0), 'keep the signs: the three losing strokes take work back.']),
      Tm: wrong('divide the net work by 4π.', [2 * p2.meanTorqueNm, 'this cycle is two turns. Divide the net work by 4π.']),
      T3: wrong('the height of a triangle is twice its area divided by its base, π rad.', [peaks(p2)[2]! / 2, 'the area of a triangle is half of base times height, so height = 2 × area ÷ base.']),
    },
    methods: method(`Net work = ${whole(net(p2))} J, mean torque = ${whole(net(p2))} / 4π = ${fig4(p2.meanTorqueNm)} N·m, expansion peak = 2 × 1300 / π = ${fig4(peaks(p2)[2]!)} N·m.`),
    slip: '', explanation: 'The mean is far below the expansion peak.',
  },
  {
    id: 'D05-P005', kind: 'worked', figure: 'lab-D05-P005',
    prompt: '(a) An engine gives 750 J of net work per cycle at 1500 rev/min. Find its power. (b) Another four-stroke engine gives 15 kW at 1800 rev/min. Find its work per cycle and its mean torque.',
    fields: [power('Pa', 'Power (a)', w2.powerW), work('Wb', 'Work per cycle (b)', w3b.work), torque('Tb', 'Mean torque (b)', meanTorqueFromWork(w3b.work), 2)],
    methods: method(
      `(a) A cycle takes two turns, so at 1500 rev/min there are 1500/120 = ${f1(w2.cyclesPerSecond)} cycles a second.`, `Power = ${whole(net(w2))} J × ${f1(w2.cyclesPerSecond)} per second = ${whole(w2.powerW)} W.`,
      `Check: ω = 1500π/30 = ${fig4(radPerS(1500))} rad/s and Tₘ ω = ${fig4(w2.meanTorqueNm)} × ${fig4(radPerS(1500))} = ${whole(w2.powerW)} W.`,
      `(b) 1800/120 = ${whole(w3b.perSecond)} cycles a second, so the work per cycle is 15000 / ${whole(w3b.perSecond)} = ${whole(w3b.work)} J.`,
      `Mean torque = ${whole(w3b.work)} / 4π = ${fig4(meanTorqueFromWork(w3b.work))} N·m, the same as P / ω.`,
      `Check: dividing by the turns per second, 30, would give ${whole(workFromPower(CASES.W2b.powerW, 2 * radPerS(CASES.W2b.rpm)))} J, half the true work.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D05-P006', kind: 'practice', figure: 'hints-D05-P006',
    prompt: 'A four-stroke engine gives 22 kW at 2400 rev/min. Find the number of cycles per second, the net work per cycle and the mean torque.',
    fields: [exact('f', 'Cycles per second', '1/s', p3.perSecond, 0, 0.01), work('Wnet', 'Net work per cycle', p3.work), torque('Tm', 'Mean torque', meanTorqueFromWork(p3.work), 2)],
    advice: {
      f: wrong('a cycle takes two turns.', [2 * p3.perSecond, 'count cycles, not turns.']),
      Wnet: wrong('divide the power by the cycles per second.', [p3.work / 2, 'that is the work per turn. A cycle is two turns.']),
      Tm: wrong('divide the work per cycle by 4π.', [meanTorqueFromWork(p3.work / 2), 'that uses the work per turn. A cycle is two turns.']),
    },
    methods: method(`2400/120 = ${whole(p3.perSecond)} cycles a second; 22000/${whole(p3.perSecond)} = ${whole(p3.work)} J; ${whole(p3.work)} / 4π = ${fig4(meanTorqueFromWork(p3.work))} N·m.`),
    slip: '', explanation: 'Four-stroke power counts cycles: one for every two turns.',
  },
  {
    id: 'D05-P007', kind: 'worked', figure: 'lab-D05-P007',
    prompt: 'An engine’s expansion stroke gives only 280 J, while suction, compression and exhaust take 30, 220 and 50 J. Find the net work, the mean torque and the power at 1500 rev/min. Can the engine run by itself?',
    fields: [work('Wnet', 'Net work per cycle', net(w4)), torque('Tm', 'Mean torque', w4.meanTorqueNm, 3), power('P', 'Power', w4.powerW), choice('run', 'Can it run by itself?', ['yes', 'no'], 1)],
    methods: method(
      `Net work = ${sum(CASES.motored)} = ${whole(net(w4))} J.`, `Mean torque = ${whole(net(w4))} / 4π = ${fig4(w4.meanTorqueNm)} N·m.`, `Power = ${whole(net(w4))} × ${f1(w4.cyclesPerSecond)} = ${whole(w4.powerW)} W. Check: Tₘ ω gives ${whole(w4.powerW)} W too.`,
      `The power is negative, so the engine takes in ${whole(-w4.powerW)} W. It cannot run by itself. An outside motor must drive it with ${whole(-w4.powerW)} W, as in a motoring test.`,
      `Report the power with its sign. Writing +${whole(-w4.powerW)} W would say that the engine gives power, which is the opposite of what happens.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D05-P012', kind: 'practice', figure: 'hints-D05-P012',
    prompt: 'An engine is turned with no fuel. Its expansion stroke gives back only 180 J, while suction, compression and exhaust take 30, 220 and 50 J. Find the net work per cycle, the mean torque and the power at 1500 rev/min, and the power an outside motor must supply.',
    fields: [work('Wnet', 'Net work per cycle', net(p4)), torque('Tm', 'Mean torque', p4.meanTorqueNm, 3), power('P', 'Power', p4.powerW), power('supply', 'Power the motor supplies', -p4.powerW)],
    advice: {
      Wnet: wrong('add the four works with their signs.', [-net(p4), 'keep the signs. The three losing strokes take more than expansion gives back.']),
      Tm: wrong('divide the net work by 4π.', [-p4.meanTorqueNm, 'keep the signs. The three losing strokes take more than expansion gives back.'], [2 * p4.meanTorqueNm, 'a cycle is two turns. Divide by 4π.']),
      P: wrong('multiply the net work by the cycles per second and keep the sign.', [-p4.powerW, 'keep the signs. The three losing strokes take more than expansion gives back.'], [2 * p4.powerW, 'count cycles, not turns: there are 1500/120 cycles a second.']),
      supply: wrong('the motor supplies what the engine takes in.', [p4.powerW, 'the motor supplies power, so give its size.'], [-2 * p4.powerW, 'count cycles, not turns: there are 1500/120 cycles a second.']),
    },
    methods: method(`Net work = ${sum(CASES.turned)} = ${whole(net(p4))} J. Mean torque = ${whole(net(p4))} / 4π = ${fig4(p4.meanTorqueNm)} N·m. Power = ${whole(net(p4))} × ${f1(p4.cyclesPerSecond)} = ${whole(p4.powerW)} W. The motor must supply ${whole(-p4.powerW)} W.`),
    slip: '', explanation: 'A negative power is power that must be supplied to the engine.',
  },
  {
    id: 'D05-P008', kind: 'worked', figure: 'lab-D05-P008',
    prompt: 'For the engine with stroke works −30, −220, +1050 and −50 J as triangles, find the fluctuation of energy against a steady load equal to the mean torque. Then find the flywheel that keeps the speed within 4 % in total at 1500 rev/min.',
    fields: [exact('th_lo', 'Angle of lowest energy', '°', w6.lowDeg, 1, 0.1), exact('th_hi', 'Angle of highest energy', '°', w6.highDeg, 1, 0.1), num('dE', 'Fluctuation of energy', 'J', w6.dE, 1, within(w6.dE, 0.5)), inertia(w6.inertia), exact('N1', 'Lowest speed', 'rev/min', w6.minRpm, 0, 1), exact('N2', 'Highest speed', 'rev/min', w6.maxRpm, 0, 1)],
    methods: method(
      `Only the expansion triangle rises above the mean line. The part above the line is a smaller triangle of the same shape. Its height is (1 − Tₘ / Tₚₑₐₖ) = 1 − ${fig4(w6.ratio)} of the whole.`,
      `The area of a similar shape goes with the square of that: ΔE = 1050 × ${fig4((1 - w6.ratio) ** 2)} = ${fig4(w6.dE)} J.`,
      `The energy is lowest where the torque first reaches the mean: 360° + 90° × ${fig4(w6.ratio)} = ${f1(w6.lowDeg)}°. It is highest where the torque falls back to the mean: ${f1(w6.highDeg)}°.`,
      `ω = 1500π/30 = ${fig4(radPerS(1500))} rad/s, so ω² = ${whole(radPerS(1500) ** 2)}.`, `I = ${fig4(w6.dE)} / (${whole(radPerS(1500) ** 2)} × 0.04) = ${fig4(w6.inertia)} kg·m².`,
      `The speed stays between ${whole(w6.minRpm)} and ${whole(w6.maxRpm)} rev/min.`,
      'This short way works only when the mean torque is positive and lies below the expansion peak, and the other three strokes do no positive work. In other cases, add up the areas stroke by stroke.',
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D05-P009', kind: 'practice', figure: 'hints-D05-P009',
    prompt: 'An engine’s stroke works are −40, −260, +1300 and −60 J, each drawn as a triangle on its half turn. It runs at 2000 rev/min. Find the angles of lowest and highest stored energy, the fluctuation of energy, and the flywheel for 3 % in total, with the lowest and highest speeds.',
    fields: [exact('th_lo', 'Angle of lowest energy', '°', p5.lowDeg, 1, 0.1), exact('th_hi', 'Angle of highest energy', '°', p5.highDeg, 1, 0.1), num('dE', 'Fluctuation of energy', 'J', p5.dE, 0, within(p5.dE, 0.5)), inertia(p5.inertia), exact('N1', 'Lowest speed', 'rev/min', p5.minRpm, 0, 1), exact('N2', 'Highest speed', 'rev/min', p5.maxRpm, 0, 1)],
    advice: {
      th_lo: wrong('find where the rising expansion torque reaches the mean: 360° + 90° × Tₘ / Tₚₑₐₖ.', [360, 'the energy keeps falling until the torque reaches the mean line, a little after 360°.']),
      th_hi: wrong('find where the falling expansion torque drops back to the mean: 540° − 90° × Tₘ / Tₚₑₐₖ.', [540, 'the energy starts to fall before the stroke ends, where the torque drops below the mean.']),
      dE: wrong('square (1 − Tₘ / Tₚₑₐₖ) and multiply by the expansion work.', [1300 * (1 - p5.ratio), 'the part above the mean line is a smaller triangle of the same shape, so its area goes with the square.']),
      I: wrong('use I = ΔE / (ω² Cₛ).', [p5.inertia / 2, '"3 % in total" is the whole band from slowest to fastest, so Cₛ = 0.03.']),
      N1: wrong('the band is 3 % in total, so 1.5 % below the middle speed.', [2000 * (1 - 0.03), '3 % is the whole band, not the part each way.']),
      N2: wrong('the band is 3 % in total, so 1.5 % above the middle speed.', [2000 * (1 + 0.03), '3 % is the whole band, not the part each way.']),
    },
    methods: method(`The lowest energy is at ${f1(p5.lowDeg)}° and the highest at ${f1(p5.highDeg)}°. ΔE = ${fig4(p5.dE)} J, I = ${fig4(p5.inertia)} kg·m², and the speed stays between ${whole(p5.minRpm)} and ${whole(p5.maxRpm)} rev/min.`),
    slip: '', explanation: 'The faster the middle speed, the smaller the flywheel for the same energy swing and band.',
  },
  {
    id: 'D05-P010', kind: 'worked',
    prompt: 'The turning-moment diagram of a four-stroke engine is drawn over 720°, with 1 mm = 50 N·m upright and 1 mm = 6° along. The mean torque line is at 300 N·m. The areas between the curve and the mean line, in order, are −120, +860, −310, +240 and −670 mm². The engine runs at 1200 rev/min. Find the power, the fluctuation of energy and the flywheel for 3 % in total.',
    fields: [num('dE', 'Fluctuation of energy', 'J', w5.dE, 0, within(w5.dE, 0.5)), power('P', 'Power', four(w5.powerW)), exact('CE', 'Coefficient of fluctuation of energy', '', w5.ce, 3, 0.005), inertia(w5.inertia, 3), exact('N1', 'Lowest speed', 'rev/min', w5.minRpm, 0, 1), exact('N2', 'Highest speed', 'rev/min', w5.maxRpm, 0, 1)],
    methods: method(
      'Keep a running total of the areas: 0, −120, +740, +430, +670, 0 mm². It returns to zero, so the diagram closes.', `The highest total is +740 (after the second area) and the lowest −120 (after the first). They are ${whole(w5.swingMm2)} mm² apart.`,
      `One mm² = 50 N·m × 6° × π/180 = ${fig4(w5.joulesPerMm2)} J. So ΔE = ${whole(w5.swingMm2)} × ${fig4(w5.joulesPerMm2)} = ${whole(w5.dE)} J.`,
      `Work per cycle = 300 × 4π = ${whole(w5.work)} J. Power = ${whole(w5.work)} × 1200/120 = ${fig4(w5.powerW)} W.`, `The coefficient of fluctuation of energy is ΔE ÷ work per cycle = ${fig4(w5.ce)}.`,
      `With ω = 1200π/30, I = ${whole(w5.dE)} / (ω² × 0.03) = ${fig4(w5.inertia)} kg·m². The speed stays between ${whole(w5.minRpm)} and ${whole(w5.maxRpm)} rev/min.`,
      `Check: the angle scale must be in radians. Leaving it in degrees gives ${whole(w5.degreesLeftIn)}, which is not an amount of work.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D05-P011', kind: 'practice', figure: 'hints-D05-P011',
    prompt: 'A four-stroke diagram has 1 mm = 40 N·m and 1 mm = 5°. The mean line is at 180 N·m, and the areas between curve and line, in order, are +90, −150, +720, −480 and −180 mm². The engine runs at 1500 rev/min. Find the fluctuation of energy, the power and the flywheel for 2 % in total.',
    fields: [num('dE', 'Fluctuation of energy', 'J', p6.dE, 0, within(p6.dE, 0.5)), power('P', 'Power', four(p6.powerW)), inertia(p6.inertia), exact('N1', 'Lowest speed', 'rev/min', p6.minRpm, 0, 1), exact('N2', 'Highest speed', 'rev/min', p6.maxRpm, 0, 1)],
    advice: {
      dE: wrong('take the gap between the highest and lowest running totals, times the joules of 1 mm².', [(90 + 720) * p6.joulesPerMm2, 'the energy swing is the gap between the highest and lowest running totals, not the sum of the areas above the line.'], [p6.degreesLeftIn, 'the angle scale is still in degrees. Change it to radians before finding the energy of 1 mm².']),
      P: wrong('the work per cycle is the mean torque times 4π; multiply by the cycles per second.', [2 * p6.powerW, 'a cycle takes two turns, so there are 1500/120 cycles a second.']),
      I: wrong('use I = ΔE / (ω² Cₛ).', [p6.inertia / 2, '"2 % in total" is the whole band from slowest to fastest.']),
      N1: wrong('the band is 2 % in total, so 1 % below the middle speed.', [1500 * (1 - 0.02), '2 % is the whole band, not the part each way.']),
      N2: wrong('the band is 2 % in total, so 1 % above the middle speed.', [1500 * (1 + 0.02), '2 % is the whole band, not the part each way.']),
    },
    methods: method(`The running totals are 0, +90, −60, +660, +180 and 0 mm², so ΔE = ${whole(p6.swingMm2)} mm² = ${whole(p6.dE)} J. The power is ${fig4(p6.powerW)} W, and I = ${fig4(p6.inertia)} kg·m² with speeds from ${whole(p6.minRpm)} to ${whole(p6.maxRpm)} rev/min.`),
    slip: '', explanation: 'A diagram closes when the running total returns to zero.',
  },
];

const ORDERS = ['suction, compression, expansion, exhaust', 'suction, expansion, compression, exhaust', 'compression, suction, expansion, exhaust', 'suction, compression, exhaust, expansion'];
const SIGNS = ['+', '−'];
const signField = (id: string, label: string, workJ: number) => choice(id, label, SIGNS, workJ > 0 ? 0 : 1);
const WHY = ['A. Because the peak is a short spike.', 'B. Because only one stroke in four drives the crank, and the other three take back part of its work.', 'C. Because the flywheel absorbs most of the torque.', 'D. Because the mean torque is measured over one turn only.'];
const t2Advice = (w: number): Advice => wrong('work = load × 90 mm, written in metres, with its sign.', [w / 2, 'the piston travels the whole stroke, 90 mm, not the crank radius.'], [-w, 'compare the direction of the load with the way the piston moves.']);

export const items: readonly GearProblem[] = [
  {
    id: 'D05-P101', kind: 'item', lo: 'LO1', figure: 'hints-D05-P101', prompt: 'Put the four strokes of a four-stroke engine in order over the 720° cycle, starting at 0° with suction. For an engine at full load, mark each stroke + if the gas drives the crank in it, or − if the crank must work on the gas.',
    fields: [choice('order', 'Order of the strokes', ORDERS, 0), signField('s1', 'Suction sign', w2.strokes[0]!.workJ), signField('s2', 'Compression sign', w2.strokes[1]!.workJ), signField('s3', 'Expansion sign', w2.strokes[2]!.workJ), signField('s4', 'Exhaust sign', w2.strokes[3]!.workJ)],
    advice: {
      order: ['', 'compression comes straight after suction: the fresh charge is squeezed before it burns.', 'the cycle here starts by drawing in the charge, so suction comes first.', 'the working stroke follows compression, and exhaust comes last.'],
      s1: ['the piston has to draw the charge in against the low pressure in the cylinder. The crank does that work.', ''], s2: ['in compression the piston moves away from the shaft, against the gas. The crank does the work.', ''],
      s3: ['', 'in expansion the piston moves toward the shaft, the way the gas pushes. The gas drives the crank.'], s4: ['the piston moves away from the shaft and pushes the gas out. The crank does that work.', ''],
    },
    slip: '', explanation: 'Suction 0° to 180° (−), compression 180° to 360° (−), expansion 360° to 540° (+), exhaust 540° to 720° (−).',
  },
  {
    id: 'D05-P102', kind: 'item', lo: 'LO1', figure: 'hints-D05-P102', prompt: 'The stroke is 90 mm. The steady gas loads are 200 N away from the shaft in suction, and 2400, 9000 and 400 N toward the shaft in compression, expansion and exhaust. Give the work done on the crank in each stroke, with its sign.',
    fields: works4(t2), advice: { W1: t2Advice(t2[0]!), W2: t2Advice(t2[1]!), W3: t2Advice(t2[2]!), W4: t2Advice(t2[3]!) },
    slip: '', explanation: `${list(t2)}.`,
  },
  {
    id: 'D05-P103', kind: 'item', lo: 'LO2', figure: 'hints-D05-P103', prompt: 'The stroke works of an engine are −25, −180, +950 and −45 J. Find the net work per cycle and the mean torque.',
    fields: [work('Wnet', 'Net work per cycle', net(t)), torque('Tm', 'Mean torque', t.meanTorqueNm, 2)],
    advice: {
      Wnet: wrong('add the four works with their signs.', [t.strokes.reduce((a, s) => a + Math.abs(s.workJ), 0), 'keep the signs: the three losing strokes take work back.']),
      Tm: wrong('divide the net work by the angle of one cycle.', [2 * t.meanTorqueNm, 'this cycle is two turns. Divide the work by 4π, not 2π.']),
    },
    slip: '', explanation: `${whole(net(t))} J and ${whole(net(t))} / 4π = ${fig4(t.meanTorqueNm)} N·m.`,
  },
  {
    id: 'D05-P104', kind: 'item', lo: 'LO2', figure: 'hints-D05-P104', prompt: 'An engine’s stroke works are −25, −180, +950 and −45 J, each drawn as a triangle on its half turn. The peak torque is about eleven times the mean torque. Pick the sentence that says why.',
    fields: [choice('why', 'The reason', WHY, 1)],
    advice: { why: ['the shape matters less than the count. Even a flat working stroke would give a mean far below it, because three strokes in four do not drive.', '', 'the mean torque is found from the engine’s work alone. The flywheel does not change it.', 'the mean is taken over the whole cycle, two turns.'] },
    slip: '',
    explanation: `The peak is ${fig4(peaks(t)[2]! / t.meanTorqueNm)} times the mean, and the three other strokes take back ${((t.strokes[2]!.workJ - net(t)) / t.strokes[2]!.workJ * 100).toFixed(1)} % of the expansion work.`,
  },
  {
    id: 'D05-P105', kind: 'item', lo: 'LO3', figure: 'hints-D05-P105', prompt: 'A four-stroke engine does 780 J of net work per cycle at 1800 rev/min. One student writes 23400 W for the power, another 11700 W. Which is right, and what did the other student do?',
    fields: [choice('right', 'Correct power', [`${whole(t5.wrong)} W`, `${whole(t5.right)} W`], 1), choice('error', 'What the other student did', ['counted one cycle in every turn', 'counted one cycle in every four turns', 'multiplied the work by the speed in rad/s'], 0)],
    advice: {
      right: [`each cycle takes two turns, so there are ${whole(t5.perSecond)} cycles a second, not 30.`, ''],
      error: ['', `one cycle in four turns would give half the right power, not twice it.`, 'multiplying by the speed in rad/s would give a number far larger than either answer.'],
    },
    slip: '', explanation: `1800/120 = ${whole(t5.perSecond)} cycles a second; 780 × ${whole(t5.perSecond)} = ${whole(t5.right)} W.`,
  },
  {
    id: 'D05-P106', kind: 'item', lo: 'LO3', figure: 'hints-D05-P106', prompt: 'A four-stroke engine gives 18 kW at 3000 rev/min. Find the net work per cycle and the mean torque.',
    fields: [work('Wnet', 'Net work per cycle', t6.work), torque('Tm', 'Mean torque', meanTorqueFromWork(t6.work), 2)],
    advice: {
      Wnet: wrong('divide the power by the cycles per second.', [t6.work / 2, 'that is the work per turn. A cycle is two turns.']),
      Tm: wrong('divide the work per cycle by 4π.', [meanTorqueFromWork(t6.work / 2), 'that uses the work per turn. A cycle is two turns.']),
    },
    slip: '', explanation: `3000/120 = ${whole(t6.perSecond)} cycles a second; 18000/${whole(t6.perSecond)} = ${whole(t6.work)} J; ${whole(t6.work)} / 4π = ${fig4(meanTorqueFromWork(t6.work))} N·m.`,
  },
  {
    id: 'D05-P107', kind: 'item', lo: 'LO4', figure: 'hints-D05-P107', prompt: 'An engine’s stroke works are −25, −180, +950 and −45 J, drawn as triangles. Its stored energy is reckoned against a steady load equal to its mean torque. At what crank angle is the stored energy lowest?',
    fields: [exact('th', 'Angle of lowest energy', '°', degOf(t.energy.crossingsRad[0]!), 1, 1)],
    advice: { th: wrong('the energy falls while the torque is below the mean. Find where the working-stroke torque climbs up to the mean line.', [360, 'the energy keeps falling until the rising working-stroke torque reaches the mean line, a little after 360°.'], [450, 'the energy keeps falling until the rising working-stroke torque reaches the mean line, a little after 360°.']) },
    slip: '',
    explanation: `The energy is lowest at ${f1(degOf(t.energy.crossingsRad[0]!))}° and highest at ${f1(degOf(t.energy.crossingsRad[1]!))}°.`,
  },
  {
    id: 'D05-P108', kind: 'item', lo: 'LO4', figure: 'hints-D05-P108', prompt: 'An engine’s stroke works are −25, −180, +950 and −45 J, each drawn as a triangle on its half turn. It runs at 2400 rev/min. Find the fluctuation of energy and the flywheel inertia that keeps the speed within 2 % in total.',
    fields: [num('dE', 'Fluctuation of energy', 'J', t8.dE, 1, within(t8.dE, 0.5)), inertia(t8.inertia)],
    advice: {
      dE: wrong('only the expansion triangle rises above the mean line: square (1 − Tₘ / Tₚₑₐₖ) and multiply by the expansion work.', [950 * (1 - t8.ratio), 'the part above the mean line is a smaller triangle of the same shape, so its area goes with the square.']),
      I: wrong('use I = ΔE / (ω² Cₛ) with the total spread Cₛ = 0.02.', [t8.inertia / 2, '"2 % in total" is the whole band from slowest to fastest, not 2 % each way.']),
    },
    slip: '',
    explanation: `ΔE = ${fig4(t8.dE)} J and I = ${fig4(t8.inertia)} kg·m², for speeds from ${whole(t8.minRpm)} to ${whole(t8.maxRpm)} rev/min.`,
  },
];

/** The hints of each practice problem and question, opened one at a time (topic SSOT 3.4 and 3.5; wording of the manuscript). */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D05-P002': ['The stroke is twice the crank radius.', 'Decide first which way the piston moves in each stroke.', 'A load against the piston’s movement takes work from the crank.'],
  'D05-P004': ['Add the four works with their signs.', 'Divide by 4π, not 2π.', 'The height of a triangle is twice its area divided by its base.'],
  'D05-P006': ['Count cycles, not turns.', 'Work per cycle = power ÷ cycles per second.', 'Check with P = Tₘ ω.'],
  'D05-P012': ['Add the four works with their signs.', 'A cycle is two turns.', 'A negative power is power that goes into the engine.'],
  'D05-P009': ['Divide the mean torque 74.80 by the expansion peak 827.6.', 'The angle of lowest energy is 360° plus 90° times that ratio.', 'Take (1 − that ratio), square it and multiply by 1300 J.', 'I = ΔE / (ω² Cₛ) with Cₛ = 0.03.'],
  'D05-P011': ['Start the running total at 0 and add the areas in order.', `One mm² is ${fig4(p6.joulesPerMm2)} J.`, 'The work per cycle is the mean torque times 4π.'],
  'D05-P101': ['Ask which way the piston moves in each stroke.', 'Then ask which way the gas pushes.'],
  'D05-P102': ['Work = load × 90 mm, written in metres.', 'Take the sign from the direction of the load compared with the movement.'],
  'D05-P103': ['Add the four works with their signs.', 'Ask how many radians one cycle covers.'],
  'D05-P104': ['Count how many strokes drive the crank.', 'Look at what the other strokes do with the expansion work.'],
  'D05-P105': ['Find the cycles per second.', 'Compare it with the turns per second.'],
  'D05-P106': ['Count cycles per second, not turns.', 'Divide the power by that number.'],
  'D05-P107': ['The energy falls while the torque is below the mean.', 'Find where the torque of the working stroke climbs up to the mean line.'],
  'D05-P108': ['Only the expansion triangle rises above the mean line.', 'The mean torque and the expansion peak give the height ratio.', 'Use I = ΔE / (ω² Cₛ) with the total spread Cₛ = 0.02.'],
};
