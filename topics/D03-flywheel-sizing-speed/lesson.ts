// D03 reading text: Overview, Concepts (one quick check each), Recap, the figure captions and the words of the three activities.
// The wording is the audited lesson manuscript (draft/content.md). Every number is computed from model.ts (and D02's model) and
// compared with draft/fixtures.json by tests/content.test.ts. What each activity shows after its first action is worded in view.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { d02Query } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Query } from '../D02-turning-moment-energy/model';
import { CASES, ENERGY_OF, RIMS, STRESS_LIMIT_PA, W300, estimateTop, rimOf } from './content';
import { inertiaFor, largestEstimateGapRadS, largestNetTorque, rimSpeedAtStress } from './model';
import type { D03Params, D03Run } from './model';
import { metadata } from './topic';
import { ENGINE_RIG, FASTEST_DEG, PRESETS, SIZED_INERTIA, SLOW_REV_MIN, completed, curveOf, fig, rpm, sig, solve } from './view';
import type { Activity } from './view';

/**
 * Stated as data, since nobody is asked to work them out: two numbers of the usual method's small fault, quoted from the reference and not computed by this model, which does not
 * let the piston follow the changing speed (topic limits). tests/content.test.ts compares them with the reference.
 */
export const REFERENCE_WITH_MOVING_MASS = { coefficient: 0.05569, excessShare: 0.011 } as const;

const TWO_PI = 2 * Math.PI;
const one = (r: ReturnType<typeof solve>): D03Run => {
  if (!r.data) throw new Error('D03 lesson: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D03Run;
};
const value = (n: { status: string; valueSI: number | null }): number => {
  if (n.status !== 'valid') throw new Error('D03 lesson: no value');
  return n.valueSI!;
};
/** A curve with one wave of the given size about a level torque: its swing is twice the size. */
const wave = (sizeNm: number): D03Params['energy'] => ({ curve: { kind: 'harmonic', cycleSpanRad: TWO_PI, meanTorqueNm: 100, harmonics: sizeNm ? [{ order: 1, cosNm: 0, sinNm: sizeNm }] : [] }, load: { kind: 'mean' } });
const flywheel = (energy: D03Params['energy'], inertiaKgM2: number, speedRadS: number): D03Run => one(solve({ energy, inertiaKgM2, speed: { kind: 'midpoint', speedRadS } }));

const first = ENERGY_OF.first;
const sized = one(solve(CASES.P001)), light = one(solve(CASES.P003)), twenty = completed(PRESETS[1]), stalled = one(solve(CASES.P009));
const energyRun = sized.energyRun as D02CurveRun;
const dE = sized.fluctuationOfEnergyJ;
const at = (kind: 'high' | 'low') => {
  const m = kind === 'high' ? energyRun.energyMax : energyRun.energyMin;
  if (m.status !== 'valid') throw new Error('D03 lesson: no steady fluctuation');
  return { value: m.valueJ, degs: energyRun.crossingsRad.filter((_, i) => Math.abs(energyRun.energyAtCrossingsJ[i]! - m.valueJ) < 1e-6).map((a) => a / DEG) };
};
const high = at('high'), low = at('low');
const [h1, h2, l1, l2] = [...high.degs, ...low.degs].map((d) => sig(d)) as [string, string, string, string];
const eHigh = sig(high.value), eLow = sig(low.value);
const band = (run: D03Run) => ({ low: rpm(value(run.speedMinRadS)), high: rpm(value(run.speedMaxRadS)) });
const b20 = band(twenty), bSized = band(sized), bDouble = band(flywheel(first, 2 * SIZED_INERTIA, W300));
const one1 = (x: number) => fig(x, 1);
const gapShare = (run: D03Run) => (100 * value(largestEstimateGapRadS(run))) / value(run.speedMidRadS);
const belowShare = (run: D03Run) => (100 * (value(run.speedMidRadS) - value(run.timeMeanSpeedRadS))) / value(run.speedMidRadS);
const above = flywheel({ curve: { kind: 'harmonic', cycleSpanRad: TWO_PI, meanTorqueNm: 1000, harmonics: [{ order: 1, cosNm: 0, sinNm: -400 }, { order: 2, cosNm: 0, sinNm: 200 }] }, load: { kind: 'mean' } },
  (inertiaFor(800, W300, 0.4).data as { inertiaKgM2: number }).inertiaKgM2, W300);
const rig = flywheel({ curve: curveOf('engine'), load: { kind: 'mean' } }, 0.05, ENGINE_RIG.crankSpeedRadS);
const peak = largestNetTorque(energyRun).data as { angleRad: number };
const torqueAt = (angleRad: number) => (d02Query(energyRun, angleRad).data as D02Query);
const peakQuery = torqueAt(peak.angleRad);
const W60 = 60 * RPM;
const smallest60 = flywheel(first, 20, W60).smallestInertiaKgM2, short = 0.9 * smallest60;
const mostBetween = value(flywheel(wave(0), short, 2 * W60).flywheelEnergyAtMidJ);
const rim = rimOf(RIMS.P011), wide = rimOf({ ...RIMS.P011, meanRadiusM: 2 * RIMS.P011.meanRadiusM });
const q1 = flywheel(wave(0), 2, 10), e2 = flywheel(wave(20), 2, 10), q2 = flywheel(wave(60), 2, 30);
const speedsOf = (run: D03Run) => ({ low: value(run.speedMinRadS), high: value(run.speedMaxRadS), c: value(run.coefficientOfFluctuationOfSpeed), mid: value(run.speedMidRadS) });
const s2 = speedsOf(e2), sq = speedsOf(q2);
const coefficientE = energyRun.coefficientOfFluctuationOfEnergy.valueSI!, work = energyRun.workPerCycleJ;
const gapRad = value(largestEstimateGapRadS(light));
const stallDeg = (stalled.stallAngleRad!) / DEG;
const w = (x: number) => fig(x, 3);

export const lesson: LessonData = {
  topicId: metadata.id,
  overview: {
    question: 'The machine must stay within 2 % in total of 300 rev/min. How heavy must the flywheel be, and what happens if it is lighter?',
    paragraphs: [
      'The engine of the last topic now drives a machine that needs a steady speed. Think of a generator: if its speed wanders, its voltage wanders too. The 2 % in this lesson is a teaching figure, not a standard for any machine.',
      'The engine’s torque swings inside each turn. So the shaft speeds up and slows down. A flywheel is a heavy wheel on the shaft. It cannot remove the swing of energy, but it can make the change of speed small. The engineer must choose how heavy it is.',
      'Here is the one idea of this topic. A flywheel does not add power. It lends energy when the engine is weak and takes it back when the engine is strong. A heavier flywheel lends the same energy for a smaller change of speed. “Heavier” in this lesson means a larger moment of inertia I, not only more mass.',
      `Three things to remember before you begin. A turning flywheel holds the energy ½ I ω², where I is its moment of inertia and ω is its speed in rad/s. To turn rev/min into rad/s, multiply by 2π/60: 300 rev/min is ${fig(W300, 2)} rad/s. And the last topic gave you the fluctuation of energy: the most stored energy less the least, in one cycle. This lesson also calls it the swing of energy.`,
      `Time: about ${metadata.estimatedMinutes} minutes.`,
      'By the end you can: find the flywheel that keeps the speed within a stated change, and do it the other way round; find the highest and lowest speeds, and say where in the turn each happens; tell an exact speed from a straight-line estimate, and the middle speed from the average over time; and see when a flywheel is too light, and where the machine stops.',
      'Before you start, recall the kinetic energy of a turning body, ½ I ω², with ω in rad/s, and the moment of inertia I, in kg·m², taken as a given number.',
    ],
    guess: 'You fit a flywheel twice as heavy. What happens to the swing of energy? (a) It halves. (b) It stays the same. (c) It doubles.',
    guessNote: 'Write your guess down. The first experiment will test it.',
    figure: 'energy-speed', figureTitle: 'Figure 1. Energy above, speed below',
    prior: [
      { to: '/lab/D02/concepts', label: 'Turning moment and energy', text: 'How to get the stored energy and its swing from a torque curve.' },
    ],
  },
  scope: 'This topic takes the swing of energy from a torque curve and finds what a flywheel does with it. The shaft is stiff and turns one way, counter-clockwise. All the turning inertia is one constant number I. The torque curve does not change with the small change of speed inside a cycle, and there is no friction beyond what the load already includes. Left out: drawing the torque curve (the topic before), the four strokes of an engine, adding several cylinders, a punching press, a governor, and the strength of the flywheel itself beyond one simple rim check. Draft content, faculty review pending.',
  symbols: [
    ['θ', 'Crank angle, counter-clockwise from the start of the cycle', 'degree for reading, rad in work'],
    ['θ_ref', 'The angle at which a speed is known', 'degree'],
    ['T, T_L', 'Torque of the engine; torque of the load', 'N·m'],
    ['I', 'Moment of inertia of the flywheel and all turning parts', 'kg·m²'],
    ['ω', 'Speed of the shaft', 'rad/s'],
    ['N', 'Speed in revolutions per minute; ω = 2πN/60', 'rev/min'],
    ['ω_max, ω_min', 'Highest and lowest speeds in a cycle', 'rad/s'],
    ['ω_mid', 'Middle speed (textbooks call it the mean speed): half of ω_max + ω_min', 'rad/s'],
    ['C_s', 'Coefficient of fluctuation of speed: (ω_max − ω_min)/ω_mid', 'none'],
    ['E', 'Stored energy: energy taken in by the turning parts since θ = 0', 'J'],
    ['E_max, E_min', 'Highest and lowest stored energy in a cycle', 'J'],
    ['E_ref', 'Stored energy at θ_ref', 'J'],
    ['ΔE', 'Fluctuation of energy, or swing of energy: E_max − E_min', 'J'],
    ['W', 'Work done in one cycle', 'J'],
    ['C_E', 'Coefficient of fluctuation of energy: ΔE/W', 'none'],
    ['ω_ref', 'Speed known at θ_ref', 'rad/s'],
    ['t_c', 'Time for one cycle', 's'],
    ['R, m, A', 'Mean radius, mass and cross-section of a rim', 'm, kg, m²'],
    ['v, σ, ρ', 'Rim speed, hoop stress, density', 'm/s, Pa, kg/m³'],
  ],
  concepts: [
    { id: 'stores-energy', title: 'A flywheel stores energy', figure: 'energy-speed-labelled',
      gist: 'A flywheel holds energy ½ I ω²; it takes in the spare energy and gives it back.',
      body: [
        'Work from the engine that the machine does not use goes into the spinning parts. They speed up. When the engine falls short, they give the energy back and slow down.',
        'The flywheel makes no energy of its own. Over a whole cycle of steady running it ends at the same speed it began with, so it gives back exactly what it took in. It only moves energy from one part of the cycle to another.',
      ],
      equations: ['kinetic energy = ½ I ω²', '½ I ω(θ)² − ½ I ω(θ_ref)² = E(θ) − E(θ_ref)'],
      example: `A flywheel of ${fig(SIZED_INERTIA, 3)} kg·m² turning at ${w(W300)} rad/s holds about ${fig(10 * Math.round(value(sized.flywheelEnergyAtMidJ) / 10), 0)} J.`,
      check: { task: 'How much energy does a flywheel of 2 kg·m² hold at 10 rad/s?',
        options: [`${fig(2 * value(q1.speedMidRadS), 0)} J`, `${fig(value(q1.flywheelEnergyAtMidJ), 0)} J`, `${fig(2 * value(q1.flywheelEnergyAtMidJ), 0)} J`], answer: 1,
        replies: ['Not quite. That is I times ω, not ½ I ω².', `Right. ½ × 2 × 10 × 10 = ${fig(value(q1.flywheelEnergyAtMidJ), 0)} J.`, 'Not quite. The half is missing.'] } },
    { id: 'swing', title: 'The swing of energy fixes the change of speed', figure: 'band',
      gist: 'The swing of energy equals the change of the flywheel’s energy between the fastest and slowest points: ΔE = I ω_mid² C_s.',
      body: [
        'The energy held goes from ½ I ω_min² at the slowest point to ½ I ω_max² at the fastest. The difference is exactly the fluctuation of energy ΔE, the swing of energy.',
        'We measure the change of speed by C_s, the coefficient of fluctuation of speed. It is the whole spread, highest less lowest, divided by the middle speed. Textbooks call ω_mid the mean speed. Some books quote 1/C_s instead, the coefficient of steadiness. With the middle speed a short and exact formula follows.',
      ],
      equations: ['ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s', 'C_s = (ω_max − ω_min) / ω_mid', 'ω_max = ω_mid (1 + C_s/2), ω_min = ω_mid (1 − C_s/2)'],
      example: `A flywheel of 2 kg·m² runs between ${fig(s2.low, 0)} and ${fig(s2.high, 0)} rad/s. The swing of energy is ${fig(e2.fluctuationOfEnergyJ, 0)} J. The middle speed is ${fig(s2.mid, 0)} rad/s and C_s = ${fig(s2.c, 1)}.`,
      check: { task: `A flywheel of 2 kg·m² runs between ${fig(sq.low, 0)} and ${fig(sq.high, 0)} rad/s. What are ΔE and C_s?`,
        options: [`${fig(q2.fluctuationOfEnergyJ, 0)} J and ${sig(sq.c)}`, `${fig((sq.high - sq.low) ** 2, 0)} J and ${sig(sq.c)}`, `${fig(q2.fluctuationOfEnergyJ, 0)} J and ${fig(sq.high - sq.low, 0)}`], answer: 0,
        replies: [`Right. ½ × 2 × (${fig(sq.high, 0)}² − ${fig(sq.low, 0)}²) = ${fig(q2.fluctuationOfEnergyJ, 0)} J, and ${fig(sq.high - sq.low, 0)}/${fig(sq.mid, 0)} = ${sig(sq.c)}.`,
          'Not quite. Square the speeds before you take the difference.', 'Not quite. C_s is the spread divided by the middle speed, not the spread itself.'] } },
    { id: 'sizing', title: 'Sizing the flywheel', figure: 'band-two',
      gist: 'I = ΔE / (ω_mid² C_s), where C_s is the whole spread, not the half spread.',
      body: [
        'Turn the formula of the last idea round. You know ΔE from the torque curve, the middle speed from the machine, and how much change of speed you can allow.',
        'Read the words with care. “Within 2 % in total” means C_s = 0.02: the whole band from slowest to fastest is 2 % of the middle speed. “Within 2 % above and below” means C_s = 0.04, and needs only half the flywheel.',
        'A heavier flywheel does not change ΔE. ΔE belongs to the torque curve and the load. A heavier flywheel only changes speed less.',
        `The same with C_E. The curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load does the work W = 2π × 1000 = ${fig(work, 1)} J in one turn. So C_E = ${fig(dE, 2)} / ${fig(work, 1)} = ${sig(coefficientE, 5)}, and I = ${sig(coefficientE, 5)} × ${fig(work, 1)} / (${w(W300)}² × 0.02) = ${fig(SIZED_INERTIA, 2)} kg·m².`,
      ],
      equations: ['I = ΔE / (ω_mid² C_s)', 'flywheel inertia I (kg·m²) = swing of energy ΔE (J) ÷ [ middle speed ω_mid (rad/s), squared × whole spread C_s (no unit) ]', 'I = C_E W / (ω_mid² C_s), when you know the coefficient of fluctuation of energy C_E and the work per cycle W'],
      example: `ΔE = ${fig(dE, 2)} J and ω_mid = ${w(W300)} rad/s. For 2 % in total, I = ${fig(SIZED_INERTIA, 2)} kg·m². Read as 2 % above and below, the same numbers give ${fig((inertiaFor(dE, W300, 0.04).data as { inertiaKgM2: number }).inertiaKgM2, 2)} kg·m².`,
      check: { task: 'A machine must stay within 1 % above and below 300 rev/min. What is C_s?', options: ['0.01', '0.02', '0.005'], answer: 1,
        replies: ['Not quite. That is only one side of the band.', 'Right. 1 % up and 1 % down make a spread of 2 %.', 'Not quite. The spread is twice 1 %, not half of it.'] } },
    { id: 'fastest', title: 'Where the shaft is fastest and slowest', figure: 'markers',
      gist: 'The shaft is fastest where the stored energy is highest, and slowest where it is lowest.',
      body: [
        'The speed goes up exactly when the stored energy goes up. So look at the energy curve, not at the torque curve.',
        'The torque being greatest only means the energy is rising fastest. The energy goes on rising until the torque falls back to the load. If the torque falls back to the load more than once in a turn, the shaft is fastest at whichever of those points has the highest stored energy.',
      ],
      equations: ['ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I)'],
      example: `The curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m drives a steady load of 1000 N·m. The torque is greatest, ${fig(peakQuery.torqueNm!.valueSI!, 0)} N·m, at ${fig(peak.angleRad / DEG, 0)}°, where the stored energy is ${fig(peakQuery.storedEnergyJ!.valueSI!, 0)} J. The shaft is fastest later, at ${h1}° and again at ${h2}°. It is slowest at ${l1}° and again at ${l2}°.`,
      check: { task: 'A torque curve falls back to the load only once, at 90°, after being above it. Where is the shaft fastest?', options: ['Where the torque is greatest.', 'At 90°.', 'Where the torque is smallest.'], answer: 1,
        replies: ['Not quite. Energy is still coming in after the greatest torque.', 'Right. Energy stops rising where the torque comes down to the load.', 'Not quite. There the energy is falling fast, but has not yet reached its lowest.'] } },
    { id: 'estimate', title: 'The estimate, and two kinds of average', figure: 'estimate',
      gist: 'A straight-line estimate of the speed is good for a small change of speed, and poor for a large one.',
      body: [
        'The exact speed needs a square root. For a small change of speed there is a shortcut: the speed change is the energy change divided by I ω. It is only an estimate, and it grows worse as C_s grows.',
        'The shortcut can be written in two ways. If you know the speed at one angle, start from that angle and divide by I ω_ref. If the middle speed is stated, start from the slowest point and divide by I ω_mid. The second form meets the exact curve at the slowest and fastest points and lies a little below it in between.',
        'There are two kinds of average too. The middle speed ω_mid is halfway between the highest and lowest. The time-average speed is one cycle’s angle divided by one cycle’s time. The shaft spends longer at low speed, so the two differ. For one curve the time average lies below the middle speed, for another it lies above.',
        `The usual method also has a small fault. It works out the piston’s inertia as if the crank turned at a perfectly steady speed. To see how much that matters, take a small single-cylinder engine on a test bench, with its cylinder horizontal; we call it the engine rig. With a light flywheel of 0.05 kg·m² at ${fig(ENGINE_RIG.crankSpeedRadS, 0)} rad/s, the usual method gives C_s = ${sig(value(rig.coefficientOfFluctuationOfSpeed))}. Letting the piston follow the real, changing speed gives ${sig(REFERENCE_WITH_MOVING_MASS.coefficient)}, about ${fig(100 * REFERENCE_WITH_MOVING_MASS.excessShare, 1)} % less.`,
      ],
      equations: ['speed known at one angle: ω ≈ ω_ref + [E(θ) − E(θ_ref)] / (I ω_ref)', 'middle speed stated: ω ≈ ω_min + [E(θ) − E_min] / (I ω_mid)', 't_c = ∫ dθ / ω, time-average speed = cycle angle / t_c'],
      example: `Take the curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m, with the middle speed in the shortcut and the start at the slowest point. With the sized flywheel (C_s = 0.02) the estimate is never more than ${fig(gapShare(sized), 3)} % of the middle speed away, and the time average is ${fig(belowShare(sized), 4)} % below the middle speed. With a flywheel twenty times lighter (C_s = 0.4) the estimate is out by up to ${fig(gapShare(light), 1)} % of the middle speed, and the time average is ${fig(belowShare(light), 4)} % below. In this form the largest gap is ω_mid C_s² / 8. For the torque T − T_L = −400 sin θ + 200 sin 2θ N·m with C_s = 0.4 the time average is ${sig(-belowShare(above))} % above.`,
      check: { task: 'When is the straight-line estimate good?', options: ['When the flywheel is light.', 'When C_s is small.', 'Always.'], answer: 1,
        replies: ['Not quite. A light flywheel changes speed a lot, and the estimate is then poor.', 'Right. A small change of speed makes the shortcut close to the exact value.', `Not quite. With C_s = 0.4 even the middle-speed form is out by ${fig(gapShare(light), 0)} % at its worst.`] } },
    { id: 'too-light', title: 'A flywheel that is too light', figure: 'stall',
      gist: 'A flywheel that holds too little energy runs out before the cycle gives any back, and the machine stops.',
      body: [
        'There are two ways to say what speed you want. Each has its own test.',
        'If you state the middle speed, a running machine needs the lowest speed above zero. That means C_s below 2. The flywheel must be more than ΔE / (2 ω_mid²).',
        'If you know the speed at one moment, the flywheel holds ½ I ω_ref² at that moment. Going forward, the stored energy can fall by E(θ_ref) − E_min. If the flywheel holds less than that, the speed reaches zero part way round. That is a stall.',
      ],
      equations: ['middle speed stated: I > ΔE / (2 ω_mid²)', 'speed known at θ_ref: I > 2 [E(θ_ref) − E_min] / ω_ref²'],
      example: `For the curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m, the swing is ${fig(dE, 1)} J. At a middle speed of 300 rev/min the flywheel must be more than ${sig(sized.smallestInertiaKgM2)} kg·m². At 60 rev/min, a flywheel of ${sig(short)} kg·m² cannot run: between the two ends of its band its energy could change by at most ${fig(mostBetween, 1)} J. A flywheel of ${fig(CASES.P009.inertiaKgM2, 3)} kg·m² that turns at 60 rev/min at its fastest point stops at ${fig(stallDeg, 1)}°.`,
      check: { task: `A flywheel holds 400 J at the fastest point. The cycle takes out ${fig(dE, 1)} J before giving any back. What happens?`, options: ['It completes the cycle slowly.', 'It stops part way.', 'It runs, but only backwards.'], answer: 1,
        replies: ['Not quite. It cannot give more energy than it has.', 'Right. The speed reaches zero where the flywheel’s energy runs out.', 'Not quite. The shaft stops; this lesson does not follow it backwards.'] } },
    { id: 'rim', title: 'A rim-type flywheel (extra)', figure: 'rim',
      gist: 'Put the mass far out: the same inertia needs less mass, but the rim is stressed by its own speed.',
      body: [
        'In a rim-type flywheel most of the inertia is in the outer rim. Here we take all of it in a thin rim of mean radius R. Then the inertia is I = m R².',
        'The rim is pulled outward as it spins. The stress in the ring, called hoop stress, grows with the square of the rim speed. It limits how fast and how big the flywheel may be.',
      ],
      equations: ['m = I / R²', 'A = m / (ρ 2π R)', 'v = R ω', 'σ = ρ v²'],
      example: `For ${fig(SIZED_INERTIA, 3)} kg·m² at R = ${fig(RIMS.P011.meanRadiusM, 2)} m in cast iron (${fig(RIMS.P011.densityKgM3, 0)} kg/m³), at its highest speed of ${fig(RIMS.P011.speedRadS, 2)} rad/s: the mass is ${fig(rim.massKg, 1)} kg, the cross-section area ${fig(1e6 * rim.sectionM2, 0)} mm², the rim speed ${fig(rim.rimSpeedMS, 2)} m/s and the hoop stress ${fig(rim.hoopStressPa / 1e6, 3)} MPa.`,
      check: { task: 'The same inertia is put at twice the radius. What mass does it need?', options: ['Half.', 'A quarter.', 'The same.'], answer: 1,
        replies: ['Not quite. The radius enters squared.', `Right. At ${fig(2 * RIMS.P011.meanRadiusM, 1)} m the mass is ${fig(wide.massKg, 2)} kg instead of ${fig(rim.massKg, 1)} kg.`, 'Not quite. Mass far from the axis counts for more.'] } },
  ],
  recap: {
    ideas: [
      'The flywheel takes in and gives back the swing of energy of the engine.',
      'The heavier it is, the smaller the change of speed for the same swing.',
      'With the middle speed, I = ΔE / (ω² C_s) is exact.',
      'The shaft is fastest where the stored energy is highest.',
      'A flywheel too light runs out of energy and the machine stops.',
      'A flywheel smooths the speed inside one cycle. A governor is for a change of load that lasts.',
    ],
    formulas: [
      ['Energy of a flywheel', '½ I ω²', 'ω in rad/s'],
      ['Swing of energy', 'ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s', 'Exact, ω_mid halfway between the extremes'],
      ['Coefficient of fluctuation of speed', 'C_s = (ω_max − ω_min) / ω_mid', 'The whole spread'],
      ['Sizing', 'I = ΔE / (ω_mid² C_s) = C_E W / (ω_mid² C_s)', '0 < C_s < 2'],
      ['Speed at any angle', 'ω = √(ω_ref² + 2 [E − E_ref] / I)', 'Exact'],
      ['Speed, estimate from a known angle', 'ω ≈ ω_ref + [E − E_ref] / (I ω_ref)', 'Small change of speed only'],
      ['Speed, estimate with the middle speed', 'ω ≈ ω_min + [E − E_min] / (I ω_mid)', 'Small change of speed only'],
      ['Completes the cycle', 'I > 2 [E_ref − E_min] / ω_ref²', 'Speed known at one angle'],
    ],
    mistakes: [
      { wrong: 'A heavier flywheel lowers the swing of energy.', right: 'The swing belongs to the engine and the load.' },
      { wrong: '2 % means 2 % above and below.', right: '“In total” means the whole spread; check the words.' },
      { wrong: 'The shaft is fastest where the torque is greatest.', right: 'It is fastest where the stored energy is highest.' },
      { wrong: 'The average speed over time is always below the middle speed.', right: 'It can be below or above; it depends on the curve.' },
    ],
    limits: `The shaft is stiff. The inertia is one constant number. The usual method takes the torque curve at a steady speed; on the engine rig with a light flywheel, letting the piston follow the real speed changes C_s by about ${fig(100 * REFERENCE_WITH_MOVING_MASS.excessShare, 1)} %. There is no friction beyond the load. Next topic: the four-stroke engine, whose flywheel is sized with the same formula over two turns.`,
    recall: [
      { objective: 'LO1', prompt: 'Why does a flywheel not add power?', answer: 'It gives back over a cycle exactly what it takes in; it only moves energy in time.' },
      { objective: 'LO2', prompt: 'Where is the shaft fastest?', answer: 'Where the stored energy is highest, at one of the points where the torque comes back down to the load.' },
      { objective: 'LO3', prompt: 'When does the straight-line estimate fail?', answer: 'When the speed changes a lot, that is, when C_s is large.' },
      { objective: 'LO4', prompt: 'What does a machine need in order to finish a turn from a known speed?', answer: 'The flywheel must hold more energy than the turn takes out before giving any back.' },
    ],
  },
};

// ---- The figures of the written pages: a title and the words that replace the drawing for a reader who cannot see it.
const energyWords = `Two plots share one crank-angle axis from 0° to 360°. The stored energy runs from ${eLow} J, at ${l1}° and again at ${l2}°, to ${eHigh} J, at ${h1}° and again at ${h2}°.`;
const exact5 = value(one(solve(CASES.P005)).speedMaxRadS);
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string }>> = {
  'energy-speed': { title: 'Figure 1. Energy above, speed below', text: `${energyWords} The speed plot below is hidden until you have made your guess.` },
  'energy-speed-after': { title: 'Figure 1 with the speed', text: `${energyWords} The speed runs from ${one1(b20.low)} to ${one1(b20.high)} rev/min, and its highest and lowest points lie directly under those of the energy.` },
  'energy-speed-labelled': { title: 'Figure 1 with labels', text: `From ${l1}° to ${h1}° the upper curve climbs from ${eLow} J to ${eHigh} J, and the lower curve climbs with it, from ${one1(b20.low)} to ${one1(b20.high)} rev/min. The lower plot is labelled “speed rises when energy rises”.` },
  band: { title: 'Figure 2. The speed band', text: `The speed curve stays between a top line ω_max = ${one1(bSized.high)} rev/min and a bottom line ω_min = ${one1(bSized.low)} rev/min, with a middle line ω_mid = ${one1(rpm(W300))} rev/min halfway between them. The whole spread from the lower line to the upper, C_s × ω_mid, is ${one1(bSized.high - bSized.low)} rev/min.` },
  'band-two': { title: 'Figure 2 with a second band', text: `The wider band runs from ${one1(bSized.low)} to ${one1(bSized.high)} rev/min. The narrower band of the heavier flywheel runs from ${one1(bDouble.low)} to ${one1(bDouble.high)} rev/min about the same middle speed of ${one1(rpm(W300))} rev/min.` },
  markers: { title: 'Figure 1 with markers', text: `Markers at ${h1}° and ${h2}° run from the energy peaks of ${eHigh} J down to the speed curve, labelled “fastest”, ${one1(b20.high)} rev/min. Markers at ${l1}° and ${l2}° run from the energy lows of ${eLow} J to “slowest”, ${one1(b20.low)} rev/min.` },
  estimate: { title: 'Figure 3. Exact and estimate', text: `With C_s = 0.4 both curves run between ${fig(value(light.speedMinRadS), 2)} and ${fig(value(light.speedMaxRadS), 2)} rad/s. They meet at the slowest and fastest points. Between them the dashed estimate lies below the solid curve, by at most ${sig(gapRad)} rad/s, which is ${fig(gapShare(light), 1)} % of the middle speed of ${fig(W300, 2)} rad/s.` },
  stall: { title: 'Figure 4. The stall', text: `The speed curve starts at ${sig(FASTEST_DEG)}° at 60 rev/min, falls, and reaches zero at ${fig(stallDeg, 1)}°, well before the turn is complete.` },
  rim: { title: 'Figure 5. A rim', text: `A ring of mean radius R = ${fig(RIMS.P011.meanRadiusM, 2)} m on spokes, with a rectangle showing its cross-section: thickness ${fig(1000 * rim.thicknessM, 2)} mm measured along the radius, and width ${fig(1000 * rim.widthM, 1)} mm.` },
  'band-case': { title: 'Figure 2 for this case', text: `The speed stays between ${one1(bSized.low)} and ${one1(bSized.high)} rev/min about the middle speed of ${one1(rpm(W300))} rev/min.` },
  'speeds-light': { title: 'Figure 1 for this flywheel', text: `The speed follows the energy curve from ${fig(value(light.speedMinRadS), 2)} rad/s to ${fig(value(light.speedMaxRadS), 2)} rad/s. It is highest at ${h1}° and ${h2}° and lowest at ${l1}° and ${l2}°.` },
  'estimate-angle': { title: 'Figure 3 for this case', text: `Both curves start at ${fig(W300, 2)} rad/s at 0°. At ${h1}° the exact curve reaches ${fig(exact5, 2)} rad/s and the dashed estimate ${fig(estimateTop(CASES.P005), 2)} rad/s.` },
  average: { title: 'Figure 2 with the time average', text: `The speed runs between ${fig(value(light.speedMinRadS), 2)} and ${fig(value(light.speedMaxRadS), 2)} rad/s. The dashed middle line is at ${fig(W300, 2)} rad/s and the dotted time-average line is a little below it, at ${fig(value(light.timeMeanSpeedRadS), 2)} rad/s.` },
  'stall-case': { title: 'Figure 4 for this case', text: `The speed falls from 60 rev/min at ${sig(FASTEST_DEG)}° to zero at ${fig(stallDeg, 1)}°, marked “stops here”.` },
  'rim-case': { title: 'Figure 5 for this rim', text: `A ring of mean radius ${fig(RIMS.P011.meanRadiusM, 2)} m with a rectangular cross-section, ${fig(1000 * rim.thicknessM, 2)} mm thick along the radius and ${fig(1000 * rim.widthM, 1)} mm wide. A limit of ${fig(STRESS_LIMIT_PA / 1e6, 0)} MPa would allow ${fig(value(rimSpeedAtStress(STRESS_LIMIT_PA, RIMS.P011.densityKgM3)), 2)} m/s.` },
  mark: { title: 'The stored energy', text: 'The stored energy over one turn, E(θ) = 150 (1 − cos 2θ) + 200 sin θ J. Mark the angle of the fastest point on the curve, or type it.' },
};

// ---- The words of the three activities.
export interface ActivityText {
  readonly title: string; readonly mode: 'Guided' | 'Explore'; readonly start: string; readonly predict: string; readonly act: string; readonly lookFor: string; readonly why: string;
}
const curveText = 'T = 1000 + 400 sin 2θ − 150 cos 4θ';
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Size the flywheel', mode: 'Guided',
    start: `The machine is paused. The torque is ${curveText} N·m against a steady 1000 N·m load. The flywheel is ${PRESETS[1].inertiaKgM2} kg·m² at a middle speed of 300 rev/min. Read the four numbers: the swing of energy is ${fig(dE, 1)} J, C_s is ${sig(value(twenty.coefficientOfFluctuationOfSpeed))}, and the speed runs from ${one1(b20.low)} to ${one1(b20.high)} rev/min.`,
    predict: 'If the flywheel is made twice as heavy, what happens to the swing of energy? To the change of speed?',
    act: 'Set the flywheel to 2, then 5, 10, 20 and 40 kg·m². Then move the allowed change of speed to 1 % in total, then 4 %, and back to 2 %.',
    lookFor: 'The swing of energy, C_s at each step, and the flywheel needed for each allowed change.',
    why: 'The swing belongs to the engine and the load. A heavier flywheel takes in the same energy with a smaller change of speed.' },
  2: { title: 'Watch the speed', mode: 'Guided',
    start: `The same engine and load, with the sized flywheel of ${fig(SIZED_INERTIA, 2)} kg·m², paused at 300 rev/min. The energy curve is above and the speed curve below.`,
    predict: 'Where in the turn is the shaft fastest: where the torque is greatest, or where the stored energy is highest?',
    act: 'Move the cursor round the turn and watch the speed. Then show the straight-line estimate. Press the button for the light flywheel.',
    lookFor: 'The angles of the fastest and slowest points, and the gap between the two curves.',
    why: 'The speed follows the stored energy. The estimate drops the square root, which matters only when the speed changes a lot.' },
  3: { title: 'Too light', mode: 'Guided',
    start: `The same engine and load. Now the speed is known at one moment: ${SLOW_REV_MIN} rev/min at the fastest point, ${sig(FASTEST_DEG)}°. The flywheel is ${PRESETS[3].inertiaKgM2} kg·m².`,
    predict: 'How light can the flywheel be before the machine cannot finish a turn?',
    act: 'Make the flywheel lighter step by step: 10, then 9, then 8 kg·m².',
    lookFor: 'The lowest speed, and whether the curve reaches zero.',
    why: 'From the fastest point the stored energy only falls until it reaches its lowest. A flywheel that holds less than that fall runs out on the way.' },
};
