// D12 reading content: Overview, Concepts and Recap. Plain English for a second-year student. Numbers in the examples come from the model
// through view.ts and are checked by tests/content.test.ts. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { sig3, shipRun, wheel, wheelRunOf } from './view';

const turbine = shipRun('port'), disc = wheelRunOf(3000);

export const lesson: LessonData = {
  topicId: 'D12',
  overview: {
    question: 'A ship’s turbine spins clockwise when you look at it from the stern. Why does the bow rise when the ship turns to port?',
    paragraphs: [
      'The bow is the front of a ship and the stern is the back. Facing the bow, port is on your left and starboard is on your right.',
      'A ship’s turbine spins thousands of times a minute. When the ship turns, the turbine pushes on its bearings, and the bow lifts or dips. The same thing happens to an aircraft with a heavy propeller, and to a bicycle wheel you hold by one end of its axle.',
      'In this lesson you will find how big that push is, which way it acts, and what the ship or aircraft does because of it. You will also find the forces it puts on the bearings.',
      'You will also need: vectors with three components, and the right-hand rule for a cross product; angular speed, 1 rev/min = π/30 rad/s; and the moment of a force about a point.',
    ],
    guess: 'A ship’s turbine spins clockwise when you look at it from the stern. The ship turns to port. Will the bow rise, dip, swing sideways, or do nothing?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'setup', figureTitle: 'A ship with its turbine between two bearings',
    prior: [{ to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'There you met the revolute pair: a shaft that can only turn in its bearings. Here the shaft spins fast, and the bearings are carried round with the ship.' }],
  },
  scope: 'The spin axis is always along the turning axis or at right angles to it, never at a slant. Turns are steady, except that a pitching ship is looked at only at the moment it pitches fastest. The lesson gives the direction the vehicle is pushed, not how the vehicle then moves. Draft content, faculty review pending.',
  symbols: [
    ['x, y, z', 'Axes of the vehicle: x forward, y to port (left), z up', '—'], ['x̂, ŷ, ẑ', 'Arrows of length one along x, y and z', '—'], ['a', 'Radius of a plain disc', 'm'], ['m', 'Mass of the rotor', 'kg'], ['k', 'Radius of gyration of the rotor about its spin axis', 'm'],
    ['I', 'Moment of inertia of the rotor about its spin axis, I = m k²', 'kg·m²'], ['ω', 'Spin speed of the rotor', 'rad/s (rev/min beside it)'], ['H', 'Angular momentum of the spin, H = I ω, along the spin arrow', 'N·m·s'], ['Ω', 'Rate at which the spin axis is turned (precession)', 'rad/s'],
    ['M', 'Gyroscopic couple', 'N·m'], ['s', 'Distance between the two bearings', 'm'], ['d', 'Distance from the pivot to the wheel’s centre', 'm'], ['g', 'Standard gravity, 9.80665 (9.81 is accepted)', 'm/s²'], ['v, R', 'Speed of the vehicle and radius of its turn', 'm/s, m'],
  ],
  concepts: [
    { id: 'arrow', title: 'Spin as an arrow', gist: 'A spinning rotor can be drawn as one arrow along its axis.', figure: 'arrow',
      check: { task: 'The rotor turns anticlockwise seen from the stern. Which way does its arrow point?', options: ['Forward (+x).', 'Backward (−x).', 'Up (+z).'], answer: 1,
        replies: ['Look again from behind the rotor. Anticlockwise from there gives a thumb pointing back at you.', 'Right. Anticlockwise seen from behind points the arrow toward you, backward.', 'The arrow always lies along the spin axis. This rotor’s axis runs fore and aft.'] },
      body: ['Curl the fingers of your right hand the way the rotor turns. Your thumb points along the arrow. This is the right-hand rule.', 'A turbine that turns clockwise when you look at it from the stern has its arrow pointing forward, along +x. If it turns the other way, the arrow points backward, along −x.', 'Always say where you are looking from. “Clockwise” alone does not fix the arrow: the same rotor looks anticlockwise from the bow.'] },
    { id: 'momentum', title: 'Angular momentum', gist: 'A rotor’s angular momentum is H = I ω, along its spin arrow.', figure: 'arrow',
      check: { task: 'You double the spin speed. What happens to H?', options: ['It doubles.', 'It stays the same.', 'It goes up four times.'], answer: 0,
        replies: ['Right. H = I ω, so twice ω gives twice H.', 'H depends on how fast the rotor spins, not only on its size.', 'The speed is not squared in H. Only the radius of gyration is squared, inside I.'] },
      body: ['I = m k², where k is the radius of gyration. A heavier rotor, a bigger one or a faster one has more H. The unit is kg·m² × rad/s, which is N·m·s.', 'For a plain disc of radius a, k = a/√2, so I = ½ m a².'],
      equations: ['I = m k²', 'H = I ω, with ω in rad/s'],
      example: `The ship’s turbine has I = ${sig3(turbine.inertiaKgM2)} kg·m² and spins at 3600 rev/min, which is 377 rad/s. So H = ${sig3(turbine.angularMomentum.size)} N·m·s, pointing forward.` },
    { id: 'turn', title: 'Turning the axis needs a couple', gist: 'To turn a spinning rotor’s axis, you must apply a couple about a third axis, at right angles to both the spin and the turn.', figure: 'turn',
      check: { task: 'The ship turns about the vertical. The couple on the rotor is about which axis?', options: ['The vertical (z).', 'The shaft (x).', 'The side-to-side axis (y).'], answer: 2,
        replies: ['That is the axis of the turn. The couple is at right angles to the turn.', 'That is the spin axis. The couple is at right angles to the spin too.', 'Right. ẑ × x̂ = ŷ: the couple is about the side-to-side axis.'] },
      body: ['Look at the ship from above while it turns to port. H points along the ship. A moment later the ship has turned a little, so H points a little to port. The tip of the H arrow has moved sideways, to port.', 'A change of angular momentum needs a couple, just as a change of momentum needs a force. The couple on the rotor points the way the tip of H moves. Its size is I ω Ω when the spin and the turn are at right angles.', 'So the couple is not about the spin axis, and it is not about the turning axis. It is about the third axis.'],
      equations: ['M = Ω × H, in that order'] },
    { id: 'bodies', title: 'On the rotor and on the frame', gist: 'The bearings push the rotor with Ω × H. The rotor pushes back on the bearings, and so on the ship, with the opposite couple, −Ω × H.', figure: 'bodies',
      check: { task: 'Which couple decides what the ship does?', options: ['The couple on the rotor.', 'The couple on the frame.'], answer: 1,
        replies: ['That couple acts on the rotor, not on the ship. The ship is pushed by the rotor.', 'Right. The rotor pushes the frame with −Ω × H, and the frame is fixed to the ship.'] },
      body: ['This lesson calls the couple on the rotor the active couple and the couple on the frame the reactive couple. Some books use the words a little differently, so always say which body a couple acts on.', 'The ship feels the reactive couple. That is the one that decides what the bow does. Never draw both couples on the same body.'],
      equations: ['Active, on the rotor: M = Ω × H', 'Reactive, on the frame: −Ω × H'] },
    { id: 'wheel', title: 'The wheel that does not fall', gist: 'A spinning wheel held level by one end of its axle does not fall. Its axle swings round the stand instead.', figure: 'wheel',
      check: { task: 'You spin the wheel twice as fast. Does it go round the stand faster or slower?', options: ['Faster.', 'Slower.', 'At the same rate.'], answer: 1,
        replies: ['More spin means more H. The same weight couple then turns H more slowly.', 'Right. Ω = m g d / (I ω): twice ω gives half Ω.', 'The rate depends on ω. Look at where ω sits in the formula.'] },
      body: ['The weight of the wheel acts at its centre, a distance d from the pivot. It makes a couple m g d about a horizontal axis. Without spin, that couple tips the wheel down.', 'With spin, the couple turns H instead. The axle swings round the stand at a steady rate.', 'Spin the wheel faster and H is larger, so the same weight couple turns it more slowly. Twice the spin gives half the turning.'],
      equations: ['Ω = m g d / (I ω)', 'One turn round the stand takes T = 2π / Ω'],
      example: `A ${wheel(3000).wheelMassKg} kg disc with I = ${disc.inertiaKgM2.toFixed(5)} kg·m², its centre 0.1 m from the pivot, spins at 3000 rev/min. The weight couple is ${sig3(disc.weightCoupleNm)} N·m. The axle goes round the stand at ${sig3(disc.precessionRevPerMin)} rev/min, once every ${sig3(disc.turnPeriodS)} s.` },
    { id: 'ships', title: 'Ships: turning, pitching, rolling', gist: 'Turning makes the bow rise or fall. Pitching makes the bow swing sideways. Rolling makes nothing.', figure: 'ship',
      check: { task: 'The ship rolls. Which way will the rotor push the bow?', options: ['Up.', 'Sideways.', 'Nowhere: there is no gyroscopic couple.'], answer: 2,
        replies: ['Rolling turns the rotor about its own axis. Its arrow does not change direction.', 'Rolling turns the rotor about its own axis. Its arrow does not change direction.', 'Right. The spin axis keeps its direction, so H does not change.'] },
      body: ['Take a ship whose turbine spins clockwise seen from the stern, so H points forward.', 'Turning is a turn about the vertical. The couple is about the side-to-side axis, so the bow rises or falls. Turning to port, the bow rises. Turning to starboard, it falls.', 'Pitching is a turn about the side-to-side axis. The couple is about the vertical, so the bow swings sideways. As the bow rises, it swings to starboard. As it falls, it swings to port.', 'Rolling is a turn about the ship’s own length, which is the spin axis. The spin axis keeps its direction, so there is no couple.', 'Reverse the spin, or reverse the manoeuvre, and the effect reverses. Reverse both, and it is back as before.'] },
    { id: 'aircraft', title: 'Aircraft', gist: 'An aircraft’s engine and propeller are a rotor along the aircraft’s length, so the same rule applies.', figure: 'aircraft',
      check: { task: 'The aircraft turns left instead of right. Does the nose rise or drop?', options: ['Rise.', 'Drop.'], answer: 0,
        replies: ['Right. Reversing the turn reverses the effect.', 'That is the right turn. Reversing the turn reverses the effect.'] },
      body: ['Use the same axes: x toward the nose, y to the left wing, z up. With a propeller that turns clockwise seen from the cockpit, H points forward.', 'Turning right, the nose drops. Turning left, the nose rises. Pulling the nose up, the nose swings to the right.'] },
    { id: 'bearings', title: 'Forces on the bearings', gist: 'The couple on the rotor comes from its two bearings pushing opposite ways.', figure: 'bearings',
      check: { task: 'The turbine spins clockwise seen from the stern. The ship turns to port. Does the front bearing carry more or less than before?', options: ['More.', 'Less.', 'The same.'], answer: 1,
        replies: ['Turning to port, the bow rises: the rotor lifts on its front bearing.', 'Right. The rotor lifts on the front bearing and presses harder on the back one.', 'The couple needs one bearing to push down and the other up, so the loads change.'] },
      body: ['The bearings are a distance s apart, with the rotor midway. To make a couple M, each bearing pushes with a force M / s, one one way and the other the opposite way.', 'Each bearing already carries half the rotor’s weight. The gyroscopic forces add to that on one bearing and take from it on the other. So one bearing is pressed harder and the other less.', 'When the ship pitches, the couple is about the vertical. Then the bearing forces are sideways, not up and down.'],
      equations: ['Gyroscopic force on each bearing: M / s', 'Weight on each bearing: m g / 2'] },
  ],
  recap: {
    ideas: ['Turning a spinning rotor’s axis takes a couple about a third axis, at right angles to both. The rotor pushes its frame the other way.', 'For a ship whose turbine spins clockwise seen from the stern: turning to port the bow rises; turning to starboard it falls.', 'For the same ship: as the bow rises it swings to starboard, as it falls it swings to port, and rolling does nothing.', 'Reverse the spin or the manoeuvre and the effect reverses.'],
    formulas: [['Spin and angular momentum', 'H = I ω along the spin arrow (right-hand rule); I = m k²', 'ω in rad/s'], ['Couple on the rotor (active)', 'M = Ω × H; size I ω Ω', 'Spin axis at right angles to a steady turn'], ['Couple on the frame (reactive)', '−Ω × H', 'This is the one the vehicle feels'], ['Turn rate', 'Ω = v / R', 'A steady circle'], ['Wheel held level at one end', 'Ω = m g d / (I ω)', 'Steady turning; wheel spun fast'], ['Bearing forces', 'M / s on each, opposite ways, plus half the weight on each', 'Rotor midway between its bearings']],
    mistakes: [{ wrong: 'The couple is about the spin axis.', right: 'It is at right angles to the spin axis and to the turn.' }, { wrong: 'The couple is about the turning axis.', right: 'It is about the third axis.' }, { wrong: 'The frame feels the same couple as the rotor.', right: 'It feels the opposite couple.' }, { wrong: 'A faster wheel goes round its stand faster.', right: 'It goes round more slowly.' }, { wrong: 'Rolling gives a couple.', right: 'It gives none: the spin axis does not change direction.' }, { wrong: 'Bearing forces are always up and down.', right: 'When a ship pitches they are sideways.' }],
    limits: 'Steady turns only, and pitching only at its fastest moment. The spin axis is along the turn or across it, never at a slant. The lesson gives the push on the vehicle, not the vehicle’s motion. The force that carries the rotor round the turn is left out.',
    recall: [
      { objective: 'LO1', prompt: 'Why does a faster wheel go round its stand more slowly?', answer: 'It has more angular momentum, so the same weight couple turns it less quickly.' },
      { objective: 'LO2', prompt: 'What happens to the couple if both the spin and the turn are reversed?', answer: 'Nothing changes: two reversals cancel.' },
      { objective: 'LO3', prompt: 'Why does turning a ship to port lift the bow when the turbine spins clockwise seen from the stern?', answer: 'The couple on the rotor is about the port side axis, so the ship feels the opposite couple, which carries the bow upward.' },
      { objective: 'LO4', prompt: 'How big are the extra bearing forces, and which way do they act?', answer: 'M / s at each bearing, in opposite directions, and at right angles to both the shaft and the axis of the couple.' },
    ],
  },
};

// ---- The figures of the written pages: a title, an optional note, and the words that replace the drawing for a reader who cannot see it.
export const FIGURES: Readonly<Record<string, { readonly title: string; readonly text: string; readonly note?: string }>> = {
  setup: { title: 'A ship with its turbine between two bearings', note: 'x forward, y to port, z up.', text: 'A ship seen from above and from the side. Its turbine runs along its length between two bearings. The axes are x forward, y to port and z up. A curved arrow shows the ship turning to port.' },
  arrow: { title: 'The spin drawn as an arrow', note: 'Right hand: fingers with the spin, thumb along the arrow.', text: 'A right hand curls round a spinning rotor. The fingers follow the spin and the thumb points along the axis. For a rotor turning clockwise seen from behind, the thumb points forward. Turning the other way, it points back.' },
  turn: { title: 'The tip of H moves to port as the ship turns', note: 'Seen from above.', text: 'Seen from above, the arrow H points forward. As the ship turns to port, the arrow swings a little toward port. Its tip moves toward port, and that is the direction of the couple on the rotor.' },
  bodies: { title: 'The couple on the rotor and the couple on the ship', note: 'Two separate pictures, seen from above.', text: 'Two separate pictures. The first shows the rotor with the couple its bearings put on it. The second shows the ship’s hull with the equal and opposite couple that the rotor puts on it.' },
  wheel: { title: 'A spinning wheel held by one end of its axle', note: `Weight couple ${sig3(disc.weightCoupleNm)} N·m; the axle goes round at ${sig3(disc.precessionRevPerMin)} rev/min.`, text: 'A spinning wheel is held by one end of its level axle on a stand. Its weight acts at its centre, 100 mm from the pivot. Instead of falling, the axle swings round the stand, anticlockwise seen from above.' },
  ship: { title: 'Three motions of a ship', note: 'Turning, pitching and rolling.', text: 'Three small pictures show the three motions: turning (about the vertical), pitching (the bow moving up and down, about the side-to-side axis) and rolling (about the ship’s own length).' },
  aircraft: { title: 'An aircraft seen from above and from the side', note: 'x toward the nose, y to the left wing, z up.', text: 'An aircraft drawn from above and from the side, with its engine and propeller along its length. The axes are x toward the nose, y to the left wing and z up.' },
  bearings: { title: 'The forces at the two bearings', note: 'Each bearing carries half the weight, plus or minus M / s.', text: 'A rotor sits midway between two bearings a distance s apart. Each bearing carries half the weight. The gyroscopic couple adds an extra force M / s at each bearing, one up and one down when the ship turns, and sideways when the ship pitches.' },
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
  1: { title: 'The wheel that does not fall',
    start: 'A wheel is held level on a stand, its axle along x. It spins at 3000 rev/min but has not been let go.',
    act: 'Spin the wheel, hold it out on the stand and let it go. Then let it go again at another spin.',
    predict: 'Before the second release: will the wheel go round faster, slower or at the same rate?',
    options: ['Faster', 'Slower', 'The same'],
    lookFor: 'whether the axle drops, which way it goes round, and how long one turn takes.' },
  2: { title: 'Turn the ship',
    start: 'The ship goes straight ahead. Its turbine spins clockwise seen from the stern at 3600 rev/min, between two bearings.',
    act: 'Turn the ship to port, then to starboard, and watch the bow.',
    predict: 'Before the first turn: will the bow go up, go down, swing to port, swing to starboard, or do nothing?',
    options: ['Bow up', 'Bow down', 'Bow to port', 'Bow to starboard', 'Nothing'],
    lookFor: 'which way the bow is pushed in each turn, and how the loads on the two bearings change.' },
  3: { title: 'Reverse the spin',
    start: 'The ship turns to port with its turbine as built. The bow is pushed up.',
    act: 'Make the rotor spin the other way, then turn to port again.',
    predict: 'With the spin reversed, will the bow be pushed up or down?',
    options: ['Bow up', 'Bow down'],
    lookFor: 'what reversing one arrow does to the couple, and what reversing both does.' },
};
