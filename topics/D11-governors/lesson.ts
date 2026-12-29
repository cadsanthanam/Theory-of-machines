// D11 reading content: Overview, Concepts and Recap. Plain English for a second-year student. Numbers in the examples come from the model
// through view.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { PORTER, WATT_SAME_ARMS, fig, pointOf, rpmOf, runOf } from './view';

const p = runOf(PORTER), low = fig(rpmOf(p.speedLow), 1), high = fig(rpmOf(p.speedHigh), 1), watt = fig(rpmOf(pointOf(WATT_SAME_ARMS, PORTER.radiusLowM).equilibriumSpeed), 1);
const range = fig(rpmOf(p.speedRange), 1);

export const lesson: LessonData = {
  topicId: 'D11',
  overview: {
    question: 'The load drops and the engine speeds up. What brings the speed back?',
    paragraphs: [
      'A small generator set must keep its speed when the lights in a hostel are switched off. If the engine speeds up, the lamps flicker and clocks run fast.',
      'A governor is the part that notices. It is a small linkage that spins with the engine. Its balls move out when the speed rises and move in when it falls. That movement slides a sleeve, and the sleeve moves the throttle.',
      'You will also need: the pull toward the centre for a body going round, m ω² r; resolving a force, and moments about a point; angular speed, 1 rev/min = π/30 rad/s; and a spring, where force = starting force + stiffness × extra squeeze.',
    ],
    guess: 'The lights go off and the engine starts to speed up. Will a heavier flywheel bring the speed back down?',
    guessNote: 'Write your guess down. The first idea in Concepts answers it.',
    figure: 'setup', figureTitle: 'An engine, a generator and a governor',
    prior: [
      { to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'There you met pinned links and a sleeve that slides on a shaft.' },
      { to: '/lab/F01/concepts', label: 'Friction and inclined plane', text: 'There you met friction that acts against the way a body slips, or is about to slip.' },
    ],
  },
  scope: 'These are the speeds at which the governor balances. The lesson does not show how the engine gets there. The arms have no mass, and the engine’s torque is not modelled. Draft content, faculty review pending.',
  symbols: [
    ['m', 'Mass of one ball', 'kg'], ['mₛ', 'Mass of the sleeve and what it carries', 'kg'], ['L', 'Length of each arm', 'mm'], ['r', 'Distance of a ball from the spindle', 'mm'],
    ['h', 'Height of the top pivot above the balls, h = √(L² − r²), when the arms are pinned on the spindle axis', 'mm'], ['r_low', 'Distance of the balls from the spindle at the inner stop', 'mm'],
    ['a, b', 'Ball arm and sleeve arm of a bell crank', 'mm'], ['r_f', 'Distance of a bell crank’s fulcrum from the spindle', 'mm'], ['ω, N', 'Spindle speed', 'rad/s, rev/min'],
    ['S', 'Spring force on the sleeve', 'N'], ['k', 'Spring stiffness', 'N/m'], ['F', 'Friction force at the sleeve', 'N'], ['g', 'Standard gravity, 9.80665', 'm/s²'],
  ],
  concepts: [
    { id: 'flywheel', title: 'Governor or flywheel', gist: 'A flywheel evens out the speed inside each engine cycle; a governor deals with a lasting change of load.', figure: 'speed',
      check: { task: 'The lights go off and the engine speeds up and stays fast. What brings the speed back?', options: ['A heavier flywheel.', 'A governor.', 'Nothing is needed.'], answer: 1,
        replies: ['A flywheel only lends energy and takes it back inside a cycle. It cannot change the average speed.', 'Right. The governor feels the higher speed and closes the throttle a little.', 'With less load the engine gets more fuel than it needs, so the speed stays high.'] },
      body: ['An engine’s speed can change in two ways.', 'Inside each engine cycle it speeds up and slows down as the power strokes come and go. A flywheel evens that out: it stores energy when the engine pushes and gives it back between pushes. One cycle is one turn for a two-stroke engine and two turns for a four-stroke engine.', 'When the load changes, the average speed itself drifts and stays changed. A governor notices and moves the throttle.', 'A flywheel cannot change the average speed. A governor does not smooth the speed inside a cycle.'] },
    { id: 'pull', title: 'The balls are pulled in, not pushed out', gist: 'Each ball needs a pull toward the spindle, and the arms give it.', figure: 'ball',
      check: { task: 'The speed doubles and the balls stay at the same place. How much harder must the arms pull?', options: ['Twice as hard.', 'Four times as hard.', 'The same.'], answer: 1,
        replies: ['The pull goes with the square of the speed.', 'Right. In m ω² r, twice ω gives four times the pull.', 'The pull needed depends on the speed.'] },
      body: ['Each ball goes round in a circle. To do that it must be pulled toward the spindle with m ω² r. The arms give that pull. This pull is called the controlling force.', 'Go faster and the arms must pull harder. So the balls ride out until the arms can give that much pull. Nothing pushes the balls outward.'],
      equations: ['Controlling force = m ω² r, toward the spindle'] },
    { id: 'porter', title: 'Watt and Porter governors', gist: 'A heavy sleeve makes the same governor run faster.', figure: 'pair',
      check: { task: 'You make the sleeve heavier. With the balls at the same place, does the governor run slower or faster?', options: ['Slower.', 'Faster.', 'The same.'], answer: 1,
        replies: ['The arms have more weight to hold up, so they need more pull, and that means more speed.', 'Right. In ω² = (m + mₛ) g / (m h), a bigger mₛ gives a bigger ω.', 'Only the Watt governor ignores mass. The Porter governor has the sleeve to hold up.'] },
      body: ['In a Watt governor there are only arms and balls. Its speed depends on the height h alone. The mass of the balls cancels.', 'A Porter governor hangs a heavy sleeve on a second pair of arms. Now the arms must also hold the sleeve up. So at the same height it needs more speed.', 'The Porter formula holds when all four arms are the same length and their top and bottom pivots are on the spindle axis. Here h = √(L² − r²), in metres in these formulas.'],
      equations: ['Watt: ω² = g/h', 'Porter: ω² = (m + mₛ) g / (m h)'],
      example: `A governor with 1.5 kg balls, a 12 kg sleeve and 250 mm arms runs at ${low} rev/min with its balls 150 mm out. A Watt governor with the same arms runs at only ${watt} rev/min there: three times slower.` },
    { id: 'range', title: 'Travel, range and sensitiveness', gist: 'The range is the change of speed from one stop to the other; dividing it by the average speed gives the sensitiveness.', figure: 'range',
      check: { task: 'Which would you rather have on a generator: a range of 31 rev/min or a range of 3 rev/min?', options: ['31 rev/min.', '3 rev/min.'], answer: 1,
        replies: ['A bigger range means the speed differs more between light and full load.', 'Right. For a generator the speed should change very little. Too little has its own problem, which you meet with the spring.'] },
      body: ['The balls can only move between two stops. The speeds at the two stops differ by the range. The range divided by the average of the two speeds is the sensitiveness. A smaller number means the governor holds the speed more closely.'],
      equations: ['Range = speed at the outer stop − speed at the inner stop', 'Sensitiveness = range / average speed'],
      example: `The governor above runs at ${low} rev/min at its inner stop and ${high} rev/min at its outer stop. The range is ${range} rev/min and the sensitiveness is ${fig(p.sensitiveness!, 3)}.` },
    { id: 'friction', title: 'Friction at the sleeve', gist: 'Friction gives two speeds, one for rising and one for falling, with a gap between them where nothing moves.', figure: 'friction',
      check: { task: 'The governor is balanced and friction at the sleeve is 20 N. You raise the speed very slightly. Does the sleeve move?', options: ['Yes, at once.', 'No, not until the speed reaches the rising speed.'], answer: 1,
        replies: ['Friction holds it until the speed passes the rising speed.', 'Right. Inside the dead band the sleeve stays where it is.'] },
      body: ['Friction at the sleeve acts against the way the sleeve moves, or is about to move.', 'Speeding up, friction holds the sleeve down. The speed must rise a little more before the sleeve moves.', 'Slowing down, friction holds the sleeve up. The speed must fall a little more before it moves.', 'So there are two speeds, and between them nothing moves. This gap is the dead band. In the formula, + is for rising and − for falling; h is in metres, and all four arms are equal and pinned on the spindle axis.'],
      equations: ['Porter: ω² = (m g + mₛ g ± F) / (m h)'] },
    { id: 'hartnell', title: 'A spring instead of weight: Hartnell', gist: 'A Hartnell governor balances the balls with a spring through two bell cranks.', figure: 'hartnell',
      check: { task: 'You squeeze the spring harder at the start. With the balls at the same place, is the speed higher or lower?', options: ['Higher.', 'Lower.'], answer: 0,
        replies: ['Right. A bigger S needs a bigger pull from the balls, so more speed.', 'The balls must push against more spring force, so they need more speed.'] },
      body: ['A bell crank is a lever bent at a right angle. The ball arm a stands upright and the sleeve arm b lies level. A stiff spring pushes the sleeve down.', 'Take moments about the crank’s fulcrum: the ball’s pull m ω² r, acting through a, balances half the sleeve’s load, acting through b. Each of the two cranks carries half the load.', 'As the balls go out, the sleeve rises and squeezes the spring harder. S₁ is the spring force with the balls at the inner stop.', 'The balls’ own weight is left out. For the governor of the third activity it changes the speeds by less than half a percent.'],
      equations: ['m ω² r a = ½ (mₛ g + S) b', 'S = S₁ + k (b/a)(r − r_low)'] },
    { id: 'classes', title: 'Stable, isochronous, unstable', gist: 'A governor is stable only if it needs more speed to push its balls further out.', figure: 'classes',
      check: { task: 'Which setting would you fit to a generator?', options: ['Isochronous.', 'Stable, close to isochronous.', 'Unstable.'], answer: 1,
        replies: ['It cannot choose a sleeve position, so it hunts from stop to stop.', 'Right. It holds the speed closely and still has a definite position for each speed.', 'An unstable governor cannot hold any speed.'] },
      body: ['Stable: a higher speed is needed further out. Each speed has one place for the balls.', 'Isochronous: one speed holds the balls anywhere. It sounds perfect, but the governor cannot choose a place, so the sleeve swings from stop to stop.', 'Unstable: a lower speed is needed further out. It cannot hold a speed at all.', 'For a Hartnell governor the spring setting decides. Below S₁* it is stable, at S₁* isochronous, above it unstable.', 'Plot the controlling force m ω² r against r. For a Hartnell governor it is a straight line. If the line meets the r axis to the right of the origin, the setting is stable; through the origin, isochronous; to the left, unstable.'],
      equations: ['S₁* = k (b/a) r_low − mₛ g'] },
    { id: 'limits', title: 'What the model leaves out', gist: 'Balance speeds say where the balls end up, not how they get there.',
      check: { task: 'What is hunting?', options: ['The speed rising and falling again and again.', 'Friction holding the sleeve.'], answer: 0,
        replies: ['Right. A governor that is too sensitive overshoots each time.', 'That is the dead band.'] },
      body: ['A real governor and engine take time to settle. If the governor is too sensitive, it overshoots: the throttle swings open and shut and the speed rises and falls again and again. This is called hunting.', 'Two more words describe how strongly a governor can move a stiff throttle. The effort is the force it can give the throttle for a small change of speed. The power is that force times the distance the sleeve moves. This lesson names them and does not work them out.'] },
  ],
  recap: {
    ideas: ['A flywheel evens out the speed within a cycle. A governor moves the throttle when the load changes, and settles at a new average speed.', 'The arms pull each ball toward the spindle with m ω² r.', 'A heavy sleeve or a spring makes the governor run faster.', 'Friction at the sleeve gives a rising speed and a falling speed with a dead band between them.', 'Words to know: balance speed, range, sensitiveness, stable, isochronous, unstable, dead band, controlling force, hunting, effort, power.'],
    formulas: [['Height', 'h = √(L² − r²)', 'Arms pinned on the axis'], ['Watt', 'ω² = g/h', 'Arms and balls only'], ['Porter', 'ω² = (m g + mₛ g ± F)/(m h)', 'Equal arms, pinned on the axis; + rising, − falling'], ['Hartnell', 'm ω² r a = ½ (mₛ g + S ± F) b; S = S₁ + k (b/a)(r − r_low)', 'Balls’ weight left out'], ['Range, sensitiveness', 'N_top − N_bottom; range / average', 'Over the travel'], ['Stable spring', 'S₁ < k (b/a) r_low − mₛ g', 'Isochronous when equal'], ['Spring design', 'S = 2 a m ω² r/b − mₛ g; k = change of S / ((b/a) × change of r)', 'Two stated speeds']],
    mistakes: [{ wrong: 'A governor smooths the speed inside a cycle.', right: 'It does not. That is the flywheel’s job.' }, { wrong: 'A heavier sleeve makes the governor run slower.', right: 'It makes it run faster: the arms have more weight to hold up.' }, { wrong: 'Isochronous is best.', right: 'It hunts, because it cannot choose a sleeve position.' }, { wrong: 'Friction just makes the governor slower.', right: 'It gives two speeds, one rising and one falling.' }, { wrong: 'Something pushes the balls out.', right: 'Nothing does. The arms pull them in.' }],
    limits: 'Balance speeds only. Arms without mass. No engine model. The Hartnell balls’ weight is left out.',
    recall: [
      { objective: 'LO1', prompt: 'Why does a Porter governor run faster than a Watt governor at the same height?', answer: 'Its arms must hold up the heavy sleeve as well as the balls, so they need more pull, and that takes more speed.' },
      { objective: 'LO2', prompt: 'What is the dead band?', answer: 'The gap between the falling speed and the rising speed. Inside it, friction holds the sleeve where it is.' },
      { objective: 'LO3', prompt: 'Why can an isochronous governor not be used on its own?', answer: 'One speed holds the balls anywhere, so it cannot choose a sleeve position and it hunts from stop to stop.' },
      { objective: 'LO4', prompt: 'The load on an engine rises and stays up. Which device brings the speed back?', answer: 'The governor. A flywheel only lends energy inside a cycle and cannot change the average speed.' },
    ],
  },
};

// ---- The figures of the written pages: a title, an optional note, and the words that replace the drawing for a reader who cannot see it.
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string; readonly note?: string }>> = {
  setup: { title: 'An engine, a generator and a governor', text: 'An engine drives a generator that lights some lamps. A governor spins on top of the engine. Its sleeve moves a lever that opens or closes the throttle.' },
  speed: { title: 'Two kinds of speed change', note: 'A sketch.', text: 'A graph of speed against time. The speed wobbles a little in every cycle. When the load drops, the whole level moves up, and then comes back down.' },
  'speed-rises': { title: 'Two kinds of speed change, for a load that rises', note: 'A sketch.', text: 'A graph of speed against time. The speed wobbles a little in every cycle. When the load rises, the whole level moves down, and then comes back up.' },
  ball: { title: 'The forces on one ball', note: 'For a Watt governor.', text: 'A ball on an arm. Its weight pulls down and the arm pulls up and inward. Together they make one level pull toward the spindle.' },
  pair: { title: 'A Watt governor and a Porter governor at the same place', text: 'Two governors drawn from the front. The first has only two arms with balls. The second also has a heavy sleeve joined to the balls by two lower arms.' },
  'watt-half': { title: 'Watt governor', text: 'A Watt governor from the front: a spindle, two arms of length L from a pivot at the top, and a ball at the end of each. The balls are r from the spindle and h below the pivot.' },
  'porter-half': { title: 'Porter governor', text: 'A Porter governor from the front: the same two arms and balls, with two lower arms down to a heavy sleeve on the spindle.' },
  friction: { title: 'Friction at the sleeve', text: 'When the sleeve tries to rise, friction pushes down on it. When it tries to fall, friction pushes up. So there are two speed curves with a gap between them.' },
  'rising-half': { title: 'Sleeve rising', text: 'The sleeve rising: its weight pulls down and the friction force also points down.' },
  'falling-half': { title: 'Sleeve falling', text: 'The sleeve falling: its weight pulls down and the friction force points up.' },
  'band-plot': { title: 'Rising and falling speeds', text: 'Speed against ball radius for the governor with friction. The rising speed is above the falling speed at every radius, and the gap between them is shaded as the dead band.' },
  hartnell: { title: 'A Hartnell governor', text: 'A Hartnell governor. Two bent levers turn about pivots near the spindle. A ball sits on top of each upright arm, and the level arms push the sleeve against a spring.' },
  range: { title: 'The speed from one stop to the other', text: 'Speed against ball radius for the governor of the first two activities: one line that rises from the inner stop to the outer stop.' },
  classes: { title: 'Speed against ball radius for three spring settings', text: 'Speed against ball radius for three spring settings on one scale: the line of 1000 N rises, the isochronous line is level and the line of 1500 N falls.' },
  controlling: { title: 'Controlling force for three spring settings', note: 'The lines are carried on past the inner stop to show where they cross the axis.', text: 'Controlling force against ball radius: three straight lines. The line of the weakest spring setting meets the radius axis to the right of the spindle, so it is stable. The middle one passes through the origin, so it is isochronous. The line of the strongest setting meets the axis to the left of the spindle, so it is unstable.' },
};

// ---- The words of the three activities. What the learner sees is worded from the model in view.ts.
export type Activity = 1 | 2 | 3;
export interface ActivityText {
  readonly title: string; readonly start: string; readonly act: string; readonly predict: string;
  /** The answers offered for the guess; none is marked. */
  readonly options: readonly string[];
  readonly lookFor: string;
}
export const ACTIVITIES: Readonly<Record<Activity, ActivityText>> = {
  1: { title: 'Change the load',
    start: 'The engine drives the generator at full load. The throttle is wide open and the sleeve rests on its bottom stop.',
    act: 'Switch the load from full to half to none and watch the balls.',
    predict: 'Before you switch to no load: will the engine run faster, slower or at the same speed?',
    options: ['Faster', 'Slower', 'The same'],
    lookFor: 'where the balls go, how far the sleeve rises and what speed the engine settles at.' },
  2: { title: 'The sticky sleeve',
    start: 'There is friction at the sleeve.',
    act: 'Change the speed slowly, up and then down, with the slider or the − and + buttons.',
    predict: 'Before your first step up: will the sleeve move at once, or only after a bit more speed?',
    options: ['Moves at once', 'Needs a bit more speed'],
    lookFor: 'the speed at which the sleeve first moves, going up and coming down.' },
  3: { title: 'Set the spring',
    start: 'This is a Hartnell governor: a spring replaces the heavy sleeve.',
    act: 'Choose a spring setting, then run it through the travel. Do all three settings.',
    predict: 'Before the strongest setting: will the governor be stable, hold one speed, or fail to hold a speed?',
    options: ['Stable', 'One speed', 'Cannot hold a speed'],
    lookFor: 'whether the speed rises, stays the same or falls as the balls go out.' },
};
