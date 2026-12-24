// D06 reading text: Overview, Concepts (one quick check each), Recap, the figure captions and the words of the three activities.
// The wording is the audited lesson manuscript (draft/content.md). Every number is computed from model.ts and compared with
// draft/fixtures.json by tests/content.test.ts. What each activity shows after its first action is worded in view.ts.
import type { LessonData } from '../../src/shared/gears/lesson';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { CASES } from './content';
import { D06_PRESET, d06During, d06FallingForceExtraShare, d06Punch } from './model';
import type { D06Params, D06Run, PunchOperation } from './model';
import { metadata } from './topic';
import { PRESETS, STALL_SPEED_REV_MIN, fig, paramsOf, rpm, sig, slowdownRows, solved, solve, stallInertia, stallParams, tenPercentInertia, WEAK_MOTOR_W } from './view';
import type { Activity } from './view';

/**
 * Stated as data, since nobody is asked to work them out: numbers about two assumptions, quoted from the reference and not computed by this model, which does not drive the ram with
 * a crank and draws the punch load as a flat pulse (topic limits). tests/content.test.ts compares them with the reference.
 */
export const REFERENCE_ASSUMPTIONS = {
  crankShareAtBottom: 0.113, crankShareAtMidStroke: 0.038, flywheelShareLessAtBottom: 0.056, flywheelShareMoreAtMidStroke: 0.023, fallingForceStallDeg: 94,
} as const;

const numberOf = (n: { status: string; valueSI: number | null }): number => {
  if (n.status !== 'valid') throw new Error('D06 lesson: no value');
  return n.valueSI!;
};
const run = (p: D06Params): D06Run => {
  const r = solve(p);
  if (!r.data) throw new Error('D06 lesson: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D06Run;
};
const punch = D06_PRESET.operation as PunchOperation;
const punchOf = (change: Partial<PunchOperation>) => {
  const r = d06Punch({ ...punch, ...change });
  if (r.status !== 'valid') throw new Error('D06 lesson: ' + r.diagnostics[0]!.message);
  return r.data;
};

const press = solved(D06_PRESET);
const energy = press.energyPerOperationJ, force = numberOf(press.largestForceN), share = press.dutyFraction;
const E8 = punchOf({ plateThicknessM: 0.008 }).energyPerOperationJ, E16 = punchOf({ plateThicknessM: 0.016 }).energyPerOperationJ;
const area = Math.PI * punch.holeDiameterM * punch.plateThicknessM;
const motor = press.motorPowerW, fromMotor = press.motorEnergyDuringOperationJ, flywheel = press.flywheelEnergyJ;
const punchTime = numberOf(press.operationTimeS), cycle = numberOf(press.cycleTimeS);
const punchPower = numberOf(d06During(press).operationPowerW);
const sizedRevMin = { before: rpm(numberOf(press.speedBeforeRadS)), after: rpm(numberOf(press.speedAfterRadS)) };
const punchDeg = numberOf(press.operationAngleRad) / DEG, cycleDeg = numberOf(press.cycleAngleRad) / DEG;
const turns = D06_PRESET.flywheelTurnsPerCycle!;
const weak = run(CASES.P011b), short = -weak.netEnergyPerCycleJ, weakRate = 60 * numberOf(weak.fastestSteadyRatePerS);
const stall = run(stallParams()), stallDeg = numberOf(stall.stallAngleRad) / DEG;
const sizedInertia = D06_PRESET.inertiaKgM2!;
const tenPercent = tenPercentInertia();
const speeds10 = run({ ...D06_PRESET, inertiaKgM2: tenPercent });
const before10 = rpm(numberOf(speeds10.speedBeforeRadS)), after10 = rpm(numberOf(speeds10.speedAfterRadS));
const small = run({ operation: { kind: 'energy', energyPerOperationJ: 1000, share: 0.1 }, cycleTimeS: 2, flywheelTurnsPerCycle: 9 });
const checkPower = run({ operation: { kind: 'energy', energyPerOperationJ: 600, share: 0.1 }, cycleTimeS: 2, flywheelTurnsPerCycle: 9 }).motorPowerW;
const w270 = STALL_SPEED_REV_MIN * RPM;
const slow = slowdownRows(paramsOf({ ...PRESETS[1], motorW: WEAK_MOTOR_W }))!;
const fallingShare = d06FallingForceExtraShare({ ...D06_PRESET, inertiaKgM2: tenPercent });
if (fallingShare.status !== 'valid') throw new Error('D06 lesson: no falling-force share');
const fallingExcess = 100 * fallingShare.data!.extraShare;

export const lesson: LessonData = {
  topicId: metadata.id,
  overview: {
    question: 'This press must punch 30 holes a minute. How large a motor does it need, and how heavy must its flywheel be so that it does not slow down by more than 10 %?',
    paragraphs: [
      `A workshop press punches a hole in a steel plate once every ${fig(cycle, 0)} s. The punching needs a very large force for a small part of that time. Then nothing happens until the next hole.`,
      'A motor big enough to punch the hole by itself would stand almost idle most of the time. A small motor and a flywheel do the job better. The motor turns all the time. The flywheel stores its work and gives it out when the punch goes through.',
      'Here is the one idea of this topic. In a press, the motor works all the time at a small steady power and stores its work in the flywheel. The flywheel does the punching.',
      'The same idea works for any machine whose load comes in short pulses: a shearing machine, a riveter, a forging hammer or a stone crusher.',
      `Three things to remember before you begin. Work is force times distance. Power is energy each second. A turning speed of ${STALL_SPEED_REV_MIN} rev/min is ${fig(w270, 2)} rad/s.`,
      `Time: about ${metadata.estimatedMinutes} minutes.`,
      'By the end you can: find the energy of one hole from the force and the distance; find the motor power from the energy and the time of one cycle; find how much energy the flywheel gives, and how heavy it must be; and find the speed after the punch, and see when a motor or a flywheel is too small.',
      'Before you start, also recall work, power and the area of a circle.',
    ],
    guess: 'During the punch, how much of the work comes from the motor? (a) Nearly all. (b) About half. (c) Very little.',
    guessNote: 'Write your guess down. The first experiment will test it.',
    figure: 'cycle', figureTitle: 'Figure 1. One cycle of the press',
    prior: [
      { to: '/lab/D02/concepts', label: 'Turning moment and energy', text: 'The work a torque does, and the swing of stored energy in a cycle.' },
      { to: '/lab/D03/concepts', label: 'Flywheel sizing and speed', text: 'The energy ½ I ω² of a flywheel, and the inertia for a stated change of speed.' },
    ],
  },
  scope: 'One operation happens in each cycle: a hole, a cut or a rivet. Four simple rules are used. The punch force falls in a straight line to zero as the punch goes through the plate. The ram moves at a steady speed, so the share of time spent punching is the plate thickness divided by twice the stroke. The motor gives a steady torque in the press, or a steady power in the riveter. On the flywheel shaft the load of the punch is drawn as a flat pulse: a steady torque for the whole punch, with the same energy as the falling force. A motor with more power than needed only refills the flywheel and then runs light. The shaft is stiff, turns one way, and has no other friction. '
    + `Take care with the flat pulse. It changes the flywheel’s share of the energy very little, by about ${fig(fallingExcess, 1)} %. It changes a great deal where a too-light flywheel stops: with a force that falls, it stops much earlier in the punch. `
    + 'Left out: the forces in the press linkage, the clutch, the brake and the frame, how an electric motor starts or slips, and the shear of real metals beyond one strength value. The crank drawn with the press shows its angle only. Draft content, faculty review pending.',
  symbols: [
    ['d', 'Diameter of the hole', 'm'],
    ['t', 'Thickness of the plate', 'm'],
    ['τ', 'Shear strength of the plate', 'Pa'],
    ['s', 'Stroke of the ram (one way)', 'm'],
    ['F_max', 'Largest punch force', 'N'],
    ['E', 'Energy of one operation', 'J'],
    ['f', 'Share of the cycle taken by the operation', 'none'],
    ['t_c', 'Time of one cycle', 's'],
    ['t_op', 'Time of the operation, when it is given in seconds', 's'],
    ['P', 'Motor power: the average over one cycle', 'W'],
    ['T_m, T_p', 'Motor torque and punch torque on the flywheel shaft', 'N·m'],
    ['G', 'Flywheel turns for each operation', 'none'],
    ['ΔE', 'Energy the flywheel gives during the operation', 'J'],
    ['I', 'Moment of inertia of the flywheel', 'kg·m²'],
    ['ω', 'Speed of the flywheel', 'rad/s'],
    ['ω₁, ω₂', 'Speed before and after the operation', 'rad/s'],
    ['ω_mid', 'Middle speed: half of the highest plus lowest', 'rad/s'],
    ['C_s', 'Coefficient of fluctuation of speed: (ω_max − ω_min)/ω_mid', 'none'],
    ['θ', 'Angle of the flywheel shaft in the cycle', 'degree for reading, rad in work'],
  ],
  concepts: [
    { id: 'force', title: 'The punch force', figure: 'punch',
      gist: 'The largest force is the shear strength times the area that is sheared.',
      body: [
        'The punch cuts a round slug out of the plate. The metal is cut all round the edge of the hole, through the whole thickness.',
        'The area cut is the edge of the hole, π d, times the thickness t. It is not the flat face of the hole. The metal gives way when the stress on this area reaches its shear strength τ.',
      ],
      equations: ['sheared area = π d t', 'F_max = τ π d t'],
      example: `A hole of 20 mm in a plate of 12 mm, with τ = 300 MPa. The sheared area is ${fig(area, 7)} m², and the largest force is ${sig(force / 1000)} kN.`,
      check: { task: 'The hole is made twice as wide in the same plate. What happens to the largest force?', options: ['It doubles.', 'It is four times as large.', 'It stays the same.'], answer: 0,
        replies: ['Right. The edge of the hole is twice as long.', 'Not quite. The force follows the edge, π d, not the flat face.', 'Not quite. A wider hole has a longer edge to cut.'] } },
    { id: 'energy', title: 'The energy of one hole', figure: 'force-travel',
      gist: 'The energy of one hole is half the largest force times the thickness.',
      body: [
        'The force is largest at the start and falls to zero as the punch goes through the plate. We take it as a straight line. The work done is the area under that line, which is a triangle.',
        'The force grows with t, and the distance is also t. So the energy grows with t squared. Twice the plate takes four times the energy, not twice.',
      ],
      equations: ['E = ½ F_max t = ½ τ π d t²'],
      example: `The same hole takes ${sig(energy)} J in the 12 mm plate. In 8 mm plate it takes ${sig(E8)} J, and in 16 mm plate ${sig(E16)} J.`,
      check: { task: 'The plate is half as thick, and the hole is the same. What happens to the energy?', options: ['It is halved.', 'It is a quarter.', 'It stays the same.'], answer: 1,
        replies: ['Not quite. The force is halved and the distance is halved too.', 'Right. Half the force over half the distance is a quarter of the energy.', 'Not quite. Both the force and the distance have changed.'] } },
    { id: 'motor', title: 'The motor supplies the energy over the whole cycle', figure: 'cycle-again',
      gist: 'The motor only has to give the energy of one hole once in every cycle, so P = E / t_c.',
      body: [
        'The motor turns all the time. In each cycle it must put back exactly the energy that one hole takes. So its power is the energy divided by the time of the cycle. Motor power here means the average over one cycle.',
        'That is far less than the power during the punch. The punch itself lasts only a small share of the cycle. With a steady ram speed, the share is f = t / (2s), because the ram goes down and up, a distance 2s, and punches over t of it.',
        'During the punch the motor is still working, but only for a short time. A motor just big enough, giving a steady torque, gives f E in that time.',
        'A motor bigger than needed does not make the press much faster. It refills the flywheel early and then runs light until the next hole. The holes a minute still follow the speed of the flywheel.',
      ],
      equations: ['P = E / t_c', 'f = t / (2s)', 'energy from the motor during the punch = f E (motor just big enough, steady torque)'],
      example: `With the 12 mm plate, a 100 mm stroke and 30 holes a minute, t_c = ${fig(cycle, 0)} s and f = ${fig(share, 2)}. The motor power is ${sig(motor)} W. During the punch the motor gives only ${sig(fromMotor)} J. While it lasts, the punch uses energy at ${sig(punchPower / 1000)} kW on average.`,
      check: { task: 'A machine takes 600 J once every 2 s. What motor power does it need?', options: [`${fig(checkPower, 0)} W`, `${fig(600 * 2, 0)} W`, `${fig(600, 0)} W`], answer: 0,
        replies: ['Right. 600 J every 2 s is 300 J each second.', 'Not quite. Divide by the time, do not multiply.', 'Not quite. The motor has 2 s to give the energy.'] } },
    { id: 'flywheel', title: 'The flywheel gives the rest', figure: 'press-plots',
      gist: 'With a motor just big enough, the flywheel gives ΔE = E (1 − f) during the punch, and the motor puts it back between holes.',
      body: [
        'During the punch the motor gives a small part. The flywheel must give all the rest, and it slows down while it does so. Between holes the motor speeds it up again.',
        'So ΔE is the fluctuation of energy of this machine. Size the flywheel with the formula of the flywheel topic. ΔE is not the whole energy of a hole.',
      ],
      equations: ['ΔE = E (1 − f) (motor just big enough, steady torque)', 'I = ΔE / (ω_mid² C_s)'],
      example: `For the 12 mm plate, ΔE = ${sig(flywheel)} J. At a middle speed of ${STALL_SPEED_REV_MIN} rev/min, a change of 10 % in total needs I = ${sig(tenPercent)} kg·m². The speed falls from ${fig(before10, 1)} to ${fig(after10, 1)} rev/min during the punch.`,
      check: { task: 'A press has a motor just big enough, with a steady torque. A hole takes 1000 J and the punch takes 10 % of the cycle. How much does the flywheel give?', options: ['1000 J', `${fig(small.flywheelEnergyJ, 0)} J`, `${fig(small.motorEnergyDuringOperationJ, 0)} J`], answer: 1,
        replies: ['Not quite. The motor works during the punch too.', `Right. The motor gives ${fig(small.motorEnergyDuringOperationJ, 0)} J and the flywheel the other ${fig(small.flywheelEnergyJ, 0)} J.`, 'Not quite. That is the motor’s part.'] } },
    { id: 'time-angle', title: 'Time and angle, and a machine that works in seconds', figure: 'cycle-share',
      gist: 'In this press the share of the time spent punching equals the share of the flywheel angle.',
      body: [
        'With a motor just big enough, giving a steady torque, and a flat punch pulse, the flywheel loses speed and then gains it between the same two speeds. So the average speed is the same in both parts. A share of the angle is then the same share of the time.',
        `Always measure both angles on the same shaft. The crank and the flywheel turn at different rates. In this press the punch covers ${sig(punchDeg)}° of the flywheel’s ${sig(cycleDeg)}°. The flywheel turns nine times for each turn of the crank, so that is ${fig(punchDeg / turns, 1)}° of the crank’s 360°. Both are a share of ${fig(share, 2)}. Dividing a crank angle by a flywheel angle is wrong.`,
        'A riveter is described in seconds instead. Its motor gives a steady power. Each rivet takes its energy in a stated time t_op. The motor gives P t_op during that time, and the flywheel gives the rest.',
      ],
      equations: ['press: punch time / cycle time = punch angle / cycle angle', 'riveter: ΔE = E − P t_op, and ½ I ω₂² = ½ I ω₁² − ΔE',
        'time to refill the flywheel: ΔE / P (motor that gives a steady power)', 'most operations each second: P / E (motor that keeps giving P at a lower speed)'],
      example: `In the press the punch lasts ${fig(punchTime, 2)} s of the ${fig(cycle, 0)} s cycle, and covers ${sig(punchDeg)}° of ${sig(cycleDeg)}°.`,
      check: { task: 'A punch covers 27° of a crank’s turn, and the crank turns once in each cycle. What share of the cycle is that?', options: [`${fig(27 / 360, 3)}`, '0.27', '27'], answer: 0,
        replies: [`Right. 27 divided by 360 is ${fig(27 / 360, 3)}.`, 'Not quite. Divide by a full turn, 360°, not by 100.', 'Not quite. A share is less than 1.'] } },
    { id: 'fails', title: 'When the press fails', figure: 'two-failures',
      gist: 'A motor too small slows the press a little at every hole; a flywheel too light stops it inside one hole.',
      body: [
        'A motor is too small when it gives less energy in a cycle than a hole takes. The flywheel is never fully refilled. With a motor that gives a steady torque, as in this press, it is slower before every new hole, until it stops. No flywheel cures this. A bigger flywheel only makes it take longer.',
        'A flywheel is too light when it holds less energy than the punch takes from it. Then it stops part way through a hole, even with a good motor.',
        'A motor that keeps giving its power at a lower speed would instead let the press run on more slowly. Its power then sets the most holes a minute, P / E. The flywheel only stores the energy.',
      ],
      equations: ['motor: P t_c ≥ E', 'flywheel, speed before the punch known: ½ I ω₁² > ΔE'],
      example: `A ${WEAK_MOTOR_W} W motor gives ${fig(WEAK_MOTOR_W * cycle, 0)} J in each ${fig(cycle, 0)} s cycle, but a hole takes ${sig(energy)} J: short by ${sig(short)} J every time. If it keeps giving ${WEAK_MOTOR_W} W at a lower speed, the press can keep up with at most ${sig(weakRate)} holes a minute. Now take the motor that is just big enough, with its steady torque, and a flywheel of only ${sig(stallInertia())} kg·m². If it is at ${STALL_SPEED_REV_MIN} rev/min when the punch starts, it stops after ${sig(stallDeg)}° of the punch’s ${sig(punchDeg)}°.`,
      check: { task: 'A motor with a steady torque gives 900 J in a cycle and each operation takes 1000 J. What happens?', options: ['The machine runs, a little slower, for ever.', 'It slows at every operation until it stops.', 'Nothing, the flywheel makes up the difference.'], answer: 1,
        replies: ['Not quite. The shortfall adds up cycle after cycle.', 'Right. The flywheel loses a little more each cycle.', 'Not quite. A flywheel stores energy but makes none.'] } },
  ],
  recap: {
    ideas: [
      'The motor of a press supplies the energy of one hole over the whole cycle.',
      'The flywheel stores it and gives it out during the hole.',
      'Size the motor from the energy per cycle, and the flywheel from its share of the energy.',
      'A motor too small, giving a steady torque, slows the press at every hole; a flywheel too light stops it inside a hole.',
      'A flywheel smooths the speed inside one cycle. A governor keeps the middle speed nearly the same when the load changes for good, by changing the energy supplied.',
    ],
    formulas: [
      ['Largest punch force', 'F_max = τ π d t', 'Shear all round the hole'],
      ['Energy of one hole', 'E = ½ F_max t', 'Force falls in a straight line to zero'],
      ['Share of the cycle', 'f = t / (2s)', 'Steady ram speed'],
      ['Motor power', 'P = E / t_c', 'Motor just big enough; P is the average over one cycle'],
      ['Flywheel’s share', 'ΔE = E − f E (press) or E − P t_op (riveter)', 'f E: motor just big enough, steady torque. P t_op: motor of steady power'],
      ['Flywheel size', 'I = ΔE / (ω_mid² C_s) = 2 ΔE / (ω₁² − ω₂²)', 'ω in rad/s'],
      ['Time to refill; most operations each second', 'ΔE / P; P / E', 'Motor that keeps giving P'],
      ['Gets through the operation', '½ I ω₁² > ΔE', 'Speed known just before a flat pulse'],
    ],
    mistakes: [
      { wrong: 'The motor must be strong enough to punch the hole.', right: 'The flywheel gives almost all of it.' },
      { wrong: 'Twice the plate, twice the energy.', right: 'Four times the energy.' },
      { wrong: 'A bigger flywheel lets the press punch more holes a minute.', right: 'The motor’s power limits the rate; a flywheel only stores energy.' },
      { wrong: 'The flywheel is sized for the whole energy of a hole.', right: 'Only for its own share.' },
      { wrong: 'A crank angle over a flywheel angle gives the share.', right: 'Use angles on one shaft, or the times.' },
    ],
    limits: `The force falls in a straight line and the ram speed is steady. On the flywheel shaft the load is drawn as a flat pulse. With the falling force instead, the flywheel’s share is only about ${fig(fallingExcess, 1)} % more, but the too-light flywheel of the worked example stops at about ${REFERENCE_ASSUMPTIONS.fallingForceStallDeg}° of flywheel angle instead of ${fig(stallDeg, 0)}°. A real crank drives the ram unevenly. With a very long connecting rod and a crank radius of half the stroke, a punch at the bottom of the stroke, where a press works, would take a share of ${fig(REFERENCE_ASSUMPTIONS.crankShareAtBottom, 3)} instead of ${fig(share, 2)}, and the flywheel’s share would be ${fig(100 * REFERENCE_ASSUMPTIONS.flywheelShareLessAtBottom, 1)} % less. Only a punch at mid-stroke, where the ram is fastest, would take as little as ${fig(REFERENCE_ASSUMPTIONS.crankShareAtMidStroke, 3)}, with a flywheel share ${fig(100 * REFERENCE_ASSUMPTIONS.flywheelShareMoreAtMidStroke, 1)} % more. The motor gives a steady torque or power, the machine is stiff, and there is no friction. Next: this is the last topic on engines and flywheels. The next topic is Rotating mass balance: one plane.`,
    recall: [
      { objective: 'LO1', prompt: 'Why does twice the plate take four times the energy?', answer: 'The force and the distance both double.' },
      { objective: 'LO2', prompt: 'Why can a press use a motor far smaller than the power of the punch?', answer: 'It has the whole cycle to give the energy, and the flywheel stores it.' },
      { objective: 'LO3', prompt: 'Which energy sizes the flywheel?', answer: 'Its own share: the energy of the hole less what the motor gives during the punch.' },
      { objective: 'LO4', prompt: 'What sets the most holes a minute a press can make?', answer: 'The motor’s power divided by the energy of one hole.' },
    ],
  },
};

// ---- The figures of the written pages: a title and the words that replace the drawing for a reader who cannot see it.
const cycleBefore = `A time line of one cycle of ${fig(cycle, 0)} s. The first ${fig(punchTime, 2)} s is shaded and labelled “punching”; the other ${fig(numberOf(press.rechargeTimeS), 2)} s is the motor refilling the flywheel. One bar shows the energy for one hole, ${sig(energy)} J.`;
const cycleAfter = `Two more bars appear: ${sig(fromMotor)} J from the motor during the punch and ${sig(flywheel)} J from the flywheel.`;
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string }>> = {
  cycle: { title: 'Figure 1. One cycle of the press', text: cycleBefore },
  'cycle-after': { title: 'Figure 1 after the first guess', text: cycleAfter },
  punch: { title: 'Figure 2. A punch through a plate', text: `A round punch 20 mm across goes down through a flat plate 12 mm thick. The surface that is cut is the thin wall of the hole, ${fig(1e6 * area, 1)} mm² in area, not the flat face of the hole.` },
  'force-travel': { title: 'Figure 3. Force against travel', text: `A straight line falls from ${sig(force / 1000)} kN at the start of the travel to zero at 12 mm. The shaded right-angled triangle under it has an area of ${sig(energy)} J, the energy of one hole.` },
  'cycle-again': { title: 'Figure 1 again. One cycle of the press', text: `The punch fills ${fig(punchTime, 2)} s of the time line of ${fig(cycle, 0)} s. The three bars read ${sig(energy)} J for one hole, ${sig(fromMotor)} J from the motor during the punch and ${sig(flywheel)} J from the flywheel.` },
  'press-plots': { title: 'Figure 4. The press on the flywheel shaft', text: `The load is a short flat pulse of ${fig(numberOf(press.pulseTorqueNm), 0)} N·m over the first ${sig(punchDeg)}° of ${sig(cycleDeg)}°; the motor gives a steady ${fig(numberOf(press.motorTorqueNm), 0)} N·m. The stored energy drops by ${sig(flywheel)} J during the pulse and climbs slowly back to zero. The speed falls from ${fig(before10, 1)} to ${fig(after10, 1)} rev/min in ${fig(punchTime, 2)} s and recovers over the other ${fig(numberOf(press.rechargeTimeS), 2)} s.` },
  'cycle-share': { title: 'Figures 1 and 4 again', text: `The shaded punch takes ${fig(punchTime, 2)} s of the time line of ${fig(cycle, 0)} s and ${sig(punchDeg)}° of the angle axis of ${sig(cycleDeg)}°: a share of ${fig(share, 2)} on each.` },
  'two-failures': { title: 'Figure 5. Two failures', text: `On the left, with a ${WEAK_MOTOR_W} W motor of steady torque and a flywheel of ${fig(sizedInertia, 0)} kg·m², the speed at the start of each hole steps down from ${fig(sizedRevMin.before, 1)} rev/min like a staircase: the press punches ${slow.holes} holes and stops in the next one. On the right, a flywheel of ${sig(stallInertia())} kg·m² that starts a punch at ${STALL_SPEED_REV_MIN} rev/min drops to zero speed after ${sig(stallDeg)}° of the punch’s ${sig(punchDeg)}°.` },
};

// ---- The words of the three activities.
export interface ActivityText {
  readonly title: string; readonly mode: 'Guided' | 'Explore'; readonly start: string; readonly predict: string; readonly act: string; readonly lookFor: string; readonly why: string;
}
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Who does the work?', mode: 'Guided',
    start: `The press is paused at the start of a cycle. The flywheel is ${fig(sizedInertia, 0)} kg·m². The speed will fall from ${fig(sizedRevMin.before, 1)} to ${fig(sizedRevMin.after, 1)} rev/min while the punch goes through.`,
    predict: 'During the punch, how much of the work comes from the motor: nearly all, about half, or very little?',
    act: 'Move the cursor through one cycle. Watch where the energy of the hole comes from.',
    lookFor: 'The three bars: energy per hole, from the motor during the punch, from the flywheel. Then the time the punch takes.',
    why: `The motor works all the time, so over ${fig(punchTime, 2)} s it can give only a small part. The flywheel gives the rest and slows down.` },
  2: { title: 'A thicker plate', mode: 'Guided',
    start: `The same press, paused, with a 12 mm plate and a flywheel of ${fig(sizedInertia, 0)} kg·m².`,
    predict: 'The plate is twice as thick. Twice the energy, or more?',
    act: `Set the plate to 8, then 12, 16 and 20 mm. Keep the flywheel at ${fig(sizedInertia, 0)} kg·m².`,
    lookFor: 'The energy of one hole, the largest force, and the change of speed.',
    why: 'The force grows with the thickness, and the punch travels further too. The energy grows with the thickness squared. A motor just big enough grows with it as well.' },
  3: { title: 'A lighter flywheel', mode: 'Guided',
    start: `The press with a 12 mm plate. The flywheel is ${fig(sizedInertia, 0)} kg·m², at a middle speed of ${STALL_SPEED_REV_MIN} rev/min.`,
    predict: 'How light can the flywheel be before the press cannot punch at this speed?',
    act: 'Make the flywheel lighter: 16, 8, 4, 2 and then 1 kg·m².',
    lookFor: 'The highest and lowest speeds, and C_s.',
    why: `The flywheel must give the same ${sig(flywheel)} J every time. A lighter wheel can only do it with a much larger change of speed.` },
};
