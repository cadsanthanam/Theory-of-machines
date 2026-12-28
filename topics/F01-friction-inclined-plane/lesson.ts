// F01 text of the Overview, Concepts and Recap sections. Every computed number comes from model.ts through view.ts, and every label and
// option set of the lab comes from view.ts, so that the words and the rig agree. All cases are newly authored; wording is draft.
import type { LessonData } from '../../src/shared/gears/lesson';
import { metadata } from './topic';
import { DEG, RIG, angle, dataOf, effortsOf, fig, force, newtons, rigFrictionAngle, two, valueOf } from './view';

const size = (x: number): number => Math.abs(x);
const g = RIG.gravityMPerS2;
const mus = fig(RIG.muStatic, 2), muk = fig(RIG.muKinetic, 2);
const s15 = dataOf({ slopeDeg: 15 }), s10 = dataOf({ slopeDeg: 10 }), s20 = dataOf({ slopeDeg: 20 }), s25 = dataOf({ slopeDeg: 25 });
const roped = dataOf({ slopeDeg: 20, pushN: 240, ropeDeg: 30 }), pushed = dataOf({ slopeDeg: 20, pushN: 200 });
const holding = valueOf(effortsOf({ slopeDeg: 20 }).effortLimitDownN), start = effortsOf({ slopeDeg: 20 });
const phi = angle(rigFrictionAngle()), pull20 = force(size(s20.frictionNeededN!)), slide20 = force(size(s20.frictionN!)), limit20 = force(s20.frictionLimitN!);
const along = newtons(valueOf(start.effortStartUpN)), easiest = newtons(valueOf(start.leastEffortStartUpN)), level = newtons(valueOf(start.horizontalStartUpN));

export const lesson: LessonData = {
  topicId: 'F01',
  overview: {
    question: 'Will the crate stay on the ramp, and which way does friction act on it?',
    paragraphs: [
      'A crate sits on a loading ramp. Will it stay where it is? If it starts to slide, how hard must you push to hold it? And how hard must you push to move it up the ramp?',
      `You will follow one crate through this topic. Its mass is ${RIG.massKg} kg. A coefficient of friction says how much grip each newton of push between two surfaces can give. Between this crate and the ramp it is ${mus} while the crate is at rest (μs) and ${muk} while it slides (μk).`,
      'The answer depends on friction, the grip between the crate and the ramp. Friction is not a fixed force. It gives only what is needed to stop the crate slipping, up to a limit. In this topic you find that limit, see when it is reached, and work out which way friction acts.',
      'The same ramp comes back later in this chapter. A screw thread is a ramp wrapped round a cylinder, so the screw jack in the next topic uses what you learn here.',
      'By the end of this topic you can:',
      'Say whether a block on a ramp is held, about to slip or sliding. Give the size and direction of the friction force, and the acceleration if it slides.',
      'Find the force that starts a block up a ramp and the force that just holds it. Do this for a push along the ramp, a rope at an angle, and a horizontal push.',
      'Use the friction angle to give the steepest slope a block stays on, and the direction of pull that needs the least force.',
      'Skills you will use: weight W = m g; splitting a force into two parts at right angles; sine, cosine and tangent of an angle in degrees and their inverses; Newton\'s second law along a line; v² = 2 a s for a body that starts from rest.',
      `About ${metadata.estimatedMinutes} minutes (an estimate).`,
    ],
    guess: 'The crate rests on a gentle ramp and does not move. Is there a friction force on it at all?',
    guessNote: `Yes. Without friction the crate would slide down, so friction must act up the slope. It is exactly as large as the pull of the weight down the slope. On the 15° ramp that is ${newtons(s15.frictionN!)}, less than the ${newtons(s15.frictionLimitN!)} friction could give.`,
    figure: 'loadingRamp',
    figureTitle: 'The crate on the loading ramp',
    prior: [{ to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'The sliding pair. In Links, joints and constrained motion you met the sliding pair: a block on a guide can move along it but not into it. Here the guide is a ramp, and we ask what holds the block still.' }],
  },
  scope: 'The crate is treated as a small block that never tips over. The ramp is flat and does not move. Friction has one coefficient at rest, μs, and one while sliding, μk; neither depends on speed or on the size of the touching faces. Every run starts with the crate at rest. Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Nothing here is a statement about safety or strength. Draft content, faculty review pending.',
  symbols: [
    ['m', 'mass of the crate or block', 'kg'],
    ['g', `gravitational acceleration, ${g} in this topic`, 'm/s²'],
    ['W', 'weight, W = m g, straight down', 'N'],
    ['α', 'slope of the ramp, measured from the horizontal', '°'],
    ['F', 'your push or pull', 'N'],
    ['θ', 'angle of your push or pull above the ramp: 0 means along the ramp, a negative angle means it is aimed into the ramp, and a horizontal push towards the ramp has θ = −α', '°'],
    ['N', "normal force: the ramp's push on the crate, at right angles to the ramp", 'N'],
    ['F_f', 'friction force of the ramp on the crate, along the ramp', 'N'],
    ['F_need', 'the friction that balance needs if the crate is not to slip', 'N'],
    ['μs', 'coefficient of friction at rest (static)', '—'],
    ['μk', 'coefficient of friction while sliding (kinetic)', '—'],
    ['φs', 'friction angle, tan φs = μs; also the steepest slope the crate stays on', '°'],
    ['μ', 'one coefficient used both at rest and while sliding, μs = μk = μ', '—'],
    ['φ', 'friction angle when there is one coefficient, tan φ = μ', '°'],
    ['F_min', 'the least force that can start the block up the ramp', 'N'],
    ['R', 'total push of the ramp: N and F_f together', 'N'],
    ['F_u, F_d', 'the force that just starts the crate up; the force that just holds it', 'N'],
    ['a', 'acceleration along the ramp', 'm/s²'],
    ['s, v, t', 'distance slid, speed, time since release', 'm, m/s, s'],
  ],
  concepts: [
    {
      id: 'forces', title: 'One body, four forces', figure: 'fourForces',
      gist: 'Draw the crate on its own and show the four forces on it. Nothing moves across the ramp, and that fixes the normal force.',
      body: [
        'Draw the crate on its own, away from the ramp. Four forces act on it. Its weight W acts straight down. Your push or pull F acts along its rope or handle. The ramp pushes on the crate at right angles to its surface: this is the normal force N. The ramp also grips the crate along its surface: this is the friction force F_f.',
        'We measure along the ramp and across it. Up the slope counts as positive along the ramp. Away from the surface counts as positive across it.',
        'Across the ramp, nothing moves. So the forces across the ramp balance. The weight presses the crate in with W cos α. A rope tilted above the ramp lifts part of the crate with F sin θ. The ramp pushes back with whatever is left. A rope that lifts makes N smaller. A push into the ramp makes N larger.',
        'A ramp can push but it cannot pull. If a pull would need a negative N, the crate leaves the ramp.',
        'A common mistake: "The normal force is always the weight, or always W cos α." The normal force is whatever the ramp must push so that nothing moves across it. A rope that lifts reduces it; a push into the ramp increases it.',
      ],
      equations: ['W = m g', 'N = W cos α − F sin θ, while the crate touches the ramp (N greater than zero)'],
      example: `With no push on the 15° ramp: W = ${RIG.massKg} × ${g} = ${newtons(s15.weightN)} and N = ${force(s15.weightN)} × cos 15° = ${newtons(s15.normalForceN!)}. On the 20° ramp, a rope pulling 240 N at 30° above the ramp leaves N = ${newtons(roped.normalForceN!)}, much less than the ${newtons(s20.normalForceN!)} with no rope.`,
      check: {
        task: 'A rope pulls the crate a little upward, away from the ramp. Does the ramp press on the crate more, less or the same?',
        options: ['More', 'Less', 'The same'], answer: 1,
        replies: [
          'The rope pulls the crate away from the ramp, not into it. The ramp has less weight to hold up.',
          'Right. The rope carries part of the weight across the ramp, so N = W cos α − F sin θ is smaller.',
          'That is true only for a rope along the ramp. A tilted rope has a part across the ramp too.',
        ],
      },
    },
    {
      id: 'needed', title: 'Friction gives only what is needed', figure: 'neededAndAvailable',
      gist: 'At rest, friction is only as large as it must be to stop the crate slipping, up to a limit of μs N.',
      body: [
        'Along the ramp, the weight pulls the crate down the slope with W sin α. Your push along the ramp, F cos θ, pulls it up. If the crate is not to slip, friction must make up the difference. This is the friction needed, F_need.',
        'Friction at rest is not a fixed force. It adjusts itself to what balance needs. But it has a limit: the most it can give is μs N. This limit is called limiting friction.',
        'So compare two numbers: the friction needed and the most friction available. If the need is smaller, the crate stays, and friction equals the need. It is not μs N.',
        'A common mistake: "The friction force is always μN." Only at the limit, or while sliding, is friction a coefficient times N. While the crate is held, friction is only what balance needs.',
      ],
      equations: ['Friction needed: F_need = W sin α − F cos θ, crate at rest', 'Most friction available: μs N', 'Held when the size of F_need is less than μs N; then friction = F_need'],
      example: `On the 15° ramp with no push, friction needs to be ${newtons(s15.frictionNeededN!)}. The most it could give is ${mus} × ${force(s15.normalForceN!)} = ${newtons(s15.frictionLimitN!)}. The crate stays, and the friction force is ${newtons(s15.frictionN!)}, not ${newtons(s15.frictionLimitN!)}.`,
      check: {
        task: 'The crate stays on the 15° ramp. You make the ramp gentler, at 10°. It still stays. Does the friction force get bigger, smaller or stay the same?',
        options: ['Bigger', 'Smaller', 'The same'], answer: 1,
        replies: [
          'The limit μs N does grow a little, but friction is not the limit. It is only what balance needs, and a gentler slope needs less.',
          `Right. The weight pulls down a gentler slope less, so friction need only be ${newtons(s10.frictionN!)} instead of ${newtons(s15.frictionN!)}.`,
          'That would be true only if friction were always μs N. At rest it gives only what is needed.',
        ],
      },
    },
    {
      id: 'direction', title: 'Which way friction acts', figure: 'frictionTurnsRound',
      gist: 'First say which way the crate would slip. Friction acts the other way, along the ramp.',
      body: [
        'Friction acts on a body along the surface of contact, against the way that body slips, or is about to slip, over the other surface.',
        'Use three steps, in this order, every time. One: say which body you are drawing, here the crate. Two: say which way it would slip if there were no friction. Three: friction on it acts the other way. Only then work out how much.',
        'With no push the crate would slip down, so friction acts up the slope. Push it up hard enough and it would slip up, so friction acts down the slope. In between there is a push at which no friction is needed at all.',
        'The crate grips the ramp too. The friction on the ramp is the same size and acts the other way.',
        'A common mistake: "Friction always acts down the slope." Friction acts against the slipping, and the crate may be about to slip either way. With a small push it acts up the slope; with a large push, down.',
      ],
      equations: ['F_need positive: friction acts up the slope', 'F_need negative: friction acts down the slope', 'Friction on the ramp = the same size, the opposite way'],
      example: `On the 20° ramp you push up along the ramp with 200 N. The weight pulls down the slope with ${pull20} N, so without friction the crate would move up. Friction acts down the slope, with 200 − ${pull20} = ${newtons(size(pushed.frictionN!))}.`,
      check: {
        task: 'You push the crate up the 20° ramp with 200 N, along the ramp. It does not move. Which way does friction act on the crate?',
        options: ['Up the slope', 'Down the slope', 'There is no friction'], answer: 1,
        replies: [
          `That is true for a small push, such as 50 N. Here your 200 N is more than the ${pull20} N pull of the weight, so the crate would slip up.`,
          `Right. Without friction your push would move the crate up, so friction acts down the slope, ${newtons(size(pushed.frictionN!))}.`,
          `No friction is needed only when your push equals the weight's pull down the slope, ${pull20} N.`,
        ],
      },
    },
    {
      id: 'states', title: 'Three states, two coefficients', figure: 'stateBadges',
      gist: 'Held, about to slip, or sliding: each state has its own rule for friction.',
      body: [
        'Held. Friction is what balance needs, less than μs N.',
        'About to slip (on the point of slipping, limiting friction). Friction has reached its limit, μs N. A small change the wrong way, such as a slightly steeper ramp, makes the crate move.',
        'Sliding. Friction is μk N, against the sliding. In this topic the coefficient while sliding, μk, is never larger than the coefficient at rest, μs.',
        'Contact lost. If a pull would need the ramp to pull back, the crate leaves the ramp. Then there is no friction at all.',
        'In the lab a badge names the state in words and by shape: Held, About to slip, Sliding, Contact lost.',
        'A common mistake: "Once it slides, friction stays at μs N." While sliding, friction is μk N, which here is smaller than the limit at rest.',
      ],
      equations: ['Held: size of F_need less than μs N; friction = F_need', 'About to slip: size of F_need equal to μs N; friction = μs N', 'Sliding: size of F_need more than μs N; friction = μk N against the sliding', 'Contact lost: N would be zero or less; no friction'],
      example: `On the 20° ramp with no push, balance needs ${pull20} N but the most is ${limit20} N. The crate slides, and friction drops to μk N = ${muk} × ${force(s20.normalForceN!)} = ${slide20} N, up the slope.`,
      check: {
        task: `On the 20° ramp, a push of ${newtons(holding)} up the ramp just holds the crate. Friction is at its limit, ${limit20} N up the slope. Now take the push away. The crate slides. Is friction now larger, smaller or the same?`,
        options: ['Larger', 'Smaller', 'The same'], answer: 1,
        replies: [
          `The crate needs more friction than the ramp can give, so it slides. Once sliding, friction is μk N, and μk is ${muk}, less than μs.`,
          `Right. Sliding friction is μk N = ${slide20} N, less than the ${limit20} N limit at rest.`,
          'At rest the limit is μs N. While sliding the rule changes to μk N, which is smaller here.',
        ],
      },
    },
    {
      id: 'friction-angle', title: 'The friction angle and the steepest slope', figure: 'frictionAngleWedge',
      gist: "The ramp's total push leans from the normal by at most the friction angle φs, where tan φs = μs.",
      body: [
        'The normal force and friction both come from the ramp. Together they make one total push R. While friction is small, R stands almost at right angles to the ramp. As friction grows, R leans over.',
        'R can lean at most by an angle φs, the friction angle, where tan φs = μs. At that lean the crate is about to slip.',
        'With no push, the crate rests on the ramp with only its weight and R. So R must point straight up, and it leans from the normal by exactly the slope α. The crate stays on any slope up to φs. This is the steepest slope it stays on (the angle of repose).',
        'With no push, the crate is about to slip when W sin α = μs W cos α. The weight W is on both sides, so it cancels and leaves tan α = μs. A heavier crate stays on exactly the same slopes.',
        'A common mistake: "A heavier block slides sooner." A heavier crate is pulled down the slope harder, but it is also pressed onto the ramp harder, by the same factor. The steepest slope it stays on does not change.',
      ],
      equations: ['tan φs = μs', 'Steepest slope with no push = φs, for any mass', 'With no push: held when α is less than φs; about to slip when α = φs; slides when α is more than φs'],
      example: `For μs = ${mus}, φs = ${phi}. On the 15° ramp, R is ${newtons(s15.reactionN!)} and leans ${fig(s15.reactionTiltRad! / DEG, 0)}° from the normal, less than ${phi}, so the crate is held.`,
      check: {
        task: 'A crate twice as heavy, with the same μs, sits on the same ramp. You tilt the ramp up slowly. Does it start to slide at a steeper slope, a gentler slope, or the same slope?',
        options: ['A steeper slope', 'A gentler slope', 'The same slope'], answer: 2,
        replies: [
          'A heavier crate presses harder, but it is also pulled down the slope harder. The two grow together.',
          'The pull down the slope grows, but so does the limit μs N. The mass cancels from W sin α = μs W cos α.',
          `Right. The crate starts to slide when tan α = μs, and the mass does not appear: ${phi} for μs = ${mus}.`,
        ],
      },
    },
    {
      id: 'angled-forces', title: 'Pushing and pulling at an angle', figure: 'threeWays',
      gist: 'A rope tilted above the ramp lifts part of the crate, so friction is smaller. The least pull comes when the rope is tilted by the friction angle.',
      body: [
        "To start the crate up the ramp, your force must beat the weight's pull down the slope and friction at its limit, μs N, which now acts down the slope. A rope tilted above the ramp does two things. Only part of it pulls along the ramp. But it also lifts the crate a little, so N and the limit μs N get smaller.",
        'Balancing both directions gives one formula for the force that just starts the crate up, F_u. It is least when cos(θ − φs) = 1, that is, when the rope is tilted above the ramp by the friction angle.',
        'A horizontal push is the worst of the three usual choices. It pushes the crate into the ramp, so N and friction grow. A horizontal push towards the ramp is aimed into the ramp by the slope angle, so θ = −α.',
        'The force that just holds the crate, F_d, has the same form with the signs turned round. A negative F_d means the crate stays by itself. A push of that size the other way would start it down.',
        'Two limits. A rope pulled so steeply that it is vertical, or steeper, lifts the crate off before it starts up. A push aimed too steeply into the ramp adds more friction than push, so no push in that direction can start it.',
        'A common mistake: "Pulling along the ramp is the easiest way to move the block." A rope tilted up by the friction angle needs less force, because it reduces friction more than it loses along the ramp.',
        'Another common mistake: "The normal force is W cos α whatever the pull." A tilted rope lowers N, a horizontal push raises it; that is why the three forces differ.',
      ],
      equations: ['Start up: F_u = W sin(α + φs) / cos(θ − φs)', 'Just hold: F_d = W sin(α − φs) / cos(θ + φs); negative means it stays by itself', 'Along the ramp (θ = 0): F_u = W (sin α + μs cos α), F_d = W (sin α − μs cos α)', 'Horizontal push: W tan(α + φs) to start it up, W tan(α − φs) to hold it', 'Least pull: F_min = W sin(α + φs), with the rope at θ = φs above the ramp'],
      example: `On the 20° ramp, a push along the ramp needs ${along} to start the crate up. A rope at ${phi} above the ramp needs only ${easiest}. A horizontal push needs ${level}, because it presses the crate onto the ramp.`,
      check: {
        task: 'Which needs the least force to start the crate up the 20° ramp?',
        options: ['A push along the ramp', 'A rope tilted a little upward', 'A horizontal push'], answer: 1,
        replies: [
          `Along the ramp needs ${along}. Tilting the rope up lifts the crate a little and cuts friction.`,
          `Right. With the rope tilted up by the friction angle, ${phi}, it needs only ${easiest}.`,
          `A horizontal push presses the crate onto the ramp, so friction grows: ${level}, the most of the three.`,
        ],
      },
    },
    {
      id: 'sliding', title: 'When it slides',
      gist: 'Once the crate slides, the net force along the ramp makes it speed up steadily.',
      body: [
        'When the need is more than the limit, the crate slides the way the unbalanced force points. Friction becomes μk N, against the sliding. Now the forces along the ramp do not balance, and the difference accelerates the crate.',
        'Because μk is no larger than μs here, the net force never drops to zero once sliding starts. The crate keeps speeding up and does not turn back. With constant forces it gains the same speed every second.',
        'A common mistake: "While sliding, friction is μs N." The rule changes once the crate moves: friction is μk N.',
      ],
      equations: ['a = (F cos θ − W sin α ∓ μk N) / m, up the slope positive: − μk N when the crate slides up, + μk N when it slides down', 'From rest, with a and s as sizes: v = √(2 a s), and the time to slide s is t = √(2 s / a)'],
      example: `Released on the 20° ramp, the net force down the slope is ${pull20} − ${slide20} = ${newtons(size(s20.frictionNeededN!) - size(s20.frictionN!))}. So a = ${force(size(s20.frictionNeededN!) - size(s20.frictionN!))} / ${RIG.massKg} = ${two(size(s20.accelerationMPerS2!))} m/s². The crate picks up ${two(size(s20.accelerationMPerS2!))} m/s every second, and after ${RIG.runLengthM} m, reached in ${two(s20.timeToRunEndS!)} s, it is moving at ${two(size(s20.speedAtRunEndMPerS!))} m/s.`,
      check: {
        task: 'The same crate is released on a steeper ramp, at 25°. Will it pick up speed faster, slower, or at the same rate as on 20°?',
        options: ['Faster', 'Slower', 'The same rate'], answer: 0,
        replies: [
          `Right. A steeper slope pulls harder down the slope and presses less on the ramp, so the net force is larger: ${two(size(s25.accelerationMPerS2!))} m/s² instead of ${two(size(s20.accelerationMPerS2!))} m/s².`,
          "A steeper slope increases the weight's pull down the slope and reduces friction, so the net force grows.",
          'The acceleration depends on the slope through W sin α and N = W cos α. It is not the same.',
        ],
      },
    },
  ],
  recap: {
    ideas: [
      'Take-away: friction gives only what is needed, up to μN. Find which way the block would slip, then which way friction acts, then how much.',
      'Draw the body on its own. Across the ramp nothing moves, so N = W cos α − F sin θ.',
      'At rest, friction is what balance needs, up to the limit μs N. It is μs N only when the block is about to slip.',
      'Friction acts against the way the block would slip, so it can act up or down the slope.',
      'Sliding friction is μk N, against the sliding. In this topic μk is no larger than μs.',
      'The steepest slope a block stays on is the friction angle, tan φs = μs, for any mass.',
      'A rope tilted above the ramp by the friction angle needs the least force to start the block up.',
    ],
    formulas: [
      ['Normal force', 'N = W cos α − F sin θ', 'block touching the ramp (N greater than zero)'],
      ['Friction needed', 'F_need = W sin α − F cos θ, up the slope if positive', 'block at rest'],
      ['States', 'held if the size of F_need is less than μs N; about to slip if equal; sliding if more, then friction μk N against the sliding', 'μk no larger than μs'],
      ['Sliding', 'a = (F cos θ − W sin α ∓ μk N) / m; v = √(2 a s) from rest', 'constant forces; − μk N sliding up, + μk N sliding down; a and s as sizes in v'],
      ['Friction angle', 'tan φs = μs; steepest slope with no push = φs', 'any mass'],
      ['Starting it up', 'F = W sin(α + φs) / cos(θ − φs); along the ramp W (sin α + μs cos α); horizontal W tan(α + φs)', 'θ above φs − 90° and below the vertical'],
      ['Holding it', 'F = W sin(α − φs) / cos(θ + φs); along the ramp W (sin α − μs cos α); horizontal W tan(α − φs)', 'θ below 90° − φs and below the vertical; a negative value means it stays by itself'],
      ['Least pull', 'W sin(α + φs) at θ = φs', 'α + φs below 90°'],
    ],
    mistakes: [
      { wrong: 'The friction force is always μN', right: 'At rest friction is only what balance needs; it is μs N only when about to slip, and μk N while sliding' },
      { wrong: 'Friction always acts down the slope', right: 'Friction acts against the way the block would slip, up or down the slope' },
      { wrong: 'A heavier block slides sooner', right: 'The mass cancels: every block of the same pair starts to slide at the friction angle' },
      { wrong: 'The normal force is always the weight, or always W cos α', right: 'N = W cos α − F sin θ: a rope that lifts lowers it, a push into the ramp raises it' },
      { wrong: 'Pulling along the plane is the easiest way', right: 'A rope tilted up by the friction angle needs the least force' },
    ],
    limits: 'This topic uses one coefficient at rest and one while sliding, and neither depends on speed or on the size of the faces. The block is rigid and never tips. Every run starts at rest, so a block that is already moving is not shown. The coefficients are teaching values. Nothing here is a statement about safety, strength or wear.',
    recall: [
      { objective: 'LO1', prompt: 'A block is held on a ramp. Is the friction force on it equal to μs N?', answer: 'No. It equals what balance needs, W sin α − F cos θ, which is less than μs N. It reaches μs N only when the block is about to slip.' },
      { objective: 'LO2', prompt: 'Which is larger for the same block: the push along the ramp that starts it up, or the push that just holds it, and why?', answer: 'The push that starts it up. Starting up, friction acts down the slope against you; holding, it acts up the slope and helps you.' },
      { objective: 'LO3', prompt: `μs = ${mus}. What is the steepest slope a crate stays on, and does it depend on the crate's mass?`, answer: `tan⁻¹ ${mus} = ${phi}, the same for any mass.` },
    ],
  },
};

/** The words of the topic. The shared lesson shape has no place for a word list, so it is kept beside it. */
export const glossary: readonly (readonly [plain: string, engineering: string, unit: string])[] = [
  ['pull of the Earth', 'weight, W', 'N'],
  ['push of the ramp at right angles to it', 'normal force, N', 'N'],
  ['grip along the surfaces', 'friction force, F_f', 'N'],
  ['the most grip at rest', 'limiting friction, μs N', 'N'],
  ['how much grip each newton of push can give', 'coefficient of friction, μs at rest and μk sliding', '—'],
  ['stays put', 'held (static friction)', '—'],
  ['on the edge of moving', 'about to slip (impending motion)', '—'],
  ['moving over the surface', 'sliding (kinetic friction)', '—'],
  ["the ramp's whole push", 'total reaction, R', 'N'],
  ['how far that push can lean from the normal', 'friction angle, φs', '°'],
  ['steepest slope it stays on', 'angle of repose', '°'],
  ['splitting a force into two parts at right angles', 'resolving a force', '—'],
  ['how fast the speed changes', 'acceleration, a', 'm/s²'],
];

/** Where the topic leads and what it follows. The next topic is not ready, so it has no link. */
export const neighbours = {
  next: { title: 'Power screws and screw jack', note: 'Coming soon. One turn of a screw thread, unwrapped, is this ramp with a horizontal push.' },
  back: { to: '/lab/M01/concepts', title: 'Links, joints and constrained motion', note: 'For the sliding pair.' },
} as const;
