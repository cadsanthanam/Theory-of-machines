// F03 text of the Overview, Concepts and Recap sections. Every computed number comes from model.ts through view.ts, and every figure
// name is one of view.ts's figureTexts(). All cases are newly authored; wording is draft.
import type { LessonData } from '../../src/shared/gears/lesson';
import { metadata } from './topic';
import { DEG, NARROW_INNER_M, RIG, dataOf, fig, force, inputOf, percent, power, pressure, radiusFine, size, thinRing, torque, valueOf } from './view';

const collar = dataOf(), solid = dataOf({ innerRadiusM: 0 }), narrow = dataOf({ innerRadiusM: NARROW_INNER_M });
const cone = dataOf({ halfAngleRad: 60 * DEG }), two = dataOf({ ...inputOf(), collars: 2 });

const loadKN = fig(RIG.loadN / 1000, 0), loadN = fig(RIG.loadN, 0), eachN = fig(RIG.loadN / 2, 0), eachTorque = torque(two.frictionTorqueNm.uniformPressure / 2);
const inner = size(RIG.innerRadiusM), outer = size(RIG.outerRadiusM), mu = fig(RIG.mu, 2), rev = fig(RIG.speedRevPerMin, 0);
const Mup = torque(collar.frictionTorqueNm.uniformPressure), Muw = torque(collar.frictionTorqueNm.uniformWear);
const up = pressure(collar.pressurePa.uniformPressure), wearIn = pressure(valueOf(collar.innerEdgePressurePa.uniformWear)), wearOut = pressure(collar.outerEdgePressurePa.uniformWear);
const rfUp = radiusFine(collar.frictionRadiusM.uniformPressure), rfUw = radiusFine(collar.frictionRadiusM.uniformWear);
const near = thinRing(RIG.innerRadiusM), far = thinRing(RIG.outerRadiusM);
const perMm = (radiusM: number): string => {
  const t = thinRing(radiusM);
  return `at ${size(radiusM)} mm, new faces ${force(t.uniformPressure.loadPerMm_N)} N and ${torque(t.uniformPressure.torquePerMm_Nm)} N·m, run-in faces ${force(t.uniformWear.loadPerMm_N)} N and ${torque(t.uniformWear.torquePerMm_Nm)} N·m`;
};
const [turnNearUp, turnFarUp, turnNearUw, turnFarUw] = [near.uniformPressure, far.uniformPressure, near.uniformWear, far.uniformWear].map((t) => torque(t.torquePerMm_Nm)) as [string, string, string, string];
const moreCollar = percent(valueOf(collar.percentMore)), moreSolid = percent(valueOf(solid.percentMore)), moreNarrow = percent(valueOf(narrow.percentMore));

export const lesson: LessonData = {
  topicId: 'F03',
  overview: {
    question: 'A shaft presses on a ring and turns. Why do two engineers get two friction torques from the same dimensions?',
    paragraphs: [
      "A ship's propeller pushes its shaft along its own length. A ring on the shaft, the thrust collar, presses on a fixed ring and takes that push. The foot of a vertical shaft, the pivot, does the same job. So does the collar under the load cup of a screw jack.",
      'The two rings are pressed together and one of them turns. So they rub, and friction resists the turning. You need the size of that resisting torque to know what the drive must supply and how much power is lost.',
      'The torque depends on where on the ring the load presses hardest. Nobody can see that from outside. So engineers assume it, and there are two usual assumptions. In this topic you work out both.',
      'One assumption is meant for new faces, which are fresh and fit each other well. The other is meant for run-in faces, which have been used until they have worn to fit each other.',
      `You will follow one collar through the lesson: we call it the lesson's collar. It carries ${loadKN} kN on a ring from ${inner} mm to ${outer} mm radius. The coefficient of friction is ${mu} and the shaft turns at ${rev} rev/min.`,
      'By the end of this topic you can:',
      'Say what uniform pressure and uniform wear each assume, and when each is used. Find the pressure on the face under each. Explain why uniform wear gives a pressure without limit at the centre of a face with no hole.',
      'Calculate the friction radius, the friction torque and the power lost in a flat pivot, one or several collars, and a conical pivot, under a named assumption.',
      'Compare the two assumptions for one bearing. Say which gives more torque and by how much, and why they nearly agree for a narrow ring.',
      'Skills you will use: torque as force times radius; the area of a circle and of a ring; pressure as force divided by area (1 MPa is 1 N on each square millimetre); power as torque times angular speed; rev/min to rad/s; the sine of an angle.',
      `About ${metadata.estimatedMinutes} minutes (an estimate).`,
    ],
    guess: 'Two engineers use the same collar, the same load and the same coefficient of friction. What could still make their torques different? The choices: How they take the load to be spread over the face / How fast they take the shaft to turn / Nothing: the two torques must be equal.',
    guessNote: `They assume different ways for the load to press on the face. For the lesson's collar one gets ${Mup} N·m, by taking the load to press evenly (uniform pressure). The other gets ${Muw} N·m, by taking the face to have worn evenly (uniform wear).`,
    figure: 'collarRing',
    figureTitle: 'A collar on a fixed ring',
    prior: [
      { to: '/lab/F01/concepts', label: 'Friction and inclined plane', text: 'The rule for friction. In that lesson you met the rule that friction is at most μ times the normal force and acts against the sliding. Here that rule is used on every small piece of a turning face.' },
      { to: '/lab/F02/concepts', label: 'Power screws and screw jack', text: "The collar of the jack. There the collar's friction radius was given. Here you find where such a number comes from." },
    ],
  },
  scope: 'Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Uniform pressure and uniform wear are two ideal assumptions, not measurements. Nothing here says whether a real bearing is strong, cool or long-lived. Draft content, faculty review pending.',
  symbols: [
    ['W', 'load along the shaft that presses the faces together', 'N'],
    ['r_i, r_o', 'inner and outer radius of the rubbing ring', 'mm'],
    ['r', 'radius of a point or a thin ring on the face', 'mm'],
    ['k', 'inner radius divided by outer radius, r_i / r_o', '—'],
    ['μ', 'coefficient of friction of the faces', '—'],
    ['p', 'pressure on the face', 'MPa'],
    ['R_f', 'friction radius', 'mm'],
    ['M', 'friction torque', 'N·m'],
    ['n', 'shaft speed', 'rev/min'],
    ['ω', 'angular speed of the shaft', 'rad/s'],
    ['P', 'power lost to friction', 'W'],
    ['β', 'half-angle between a conical face and the axis', '°'],
    ['N', 'normal force: the total push at right angles to the face', 'N'],
    ['n_c', 'number of equal collars sharing the load', '—'],
  ],
  concepts: [
    {
      id: 'rubbing', title: 'A face that rubs as it turns', figure: 'frictionArrows',
      gist: 'Every piece of the face rubs, and the friction farther from the axis has a longer arm.',
      body: [
        'A shaft presses its collar on a fixed ring and turns. So every piece of the face slides over the piece below it.',
        'On each piece the friction is μ times the force pressing that piece. It acts along the face, round the axis, against the turning.',
        'Each small friction force has a torque about the axis: the force times its radius. The same rubbing force gives more torque the farther it acts from the axis.',
        'So a thin ring near the outside gives more torque than a ring of the same width near the hole. The whole friction torque is the sum over all the rings.',
        'A common mistake: "All the friction acts at the mean radius, halfway between the inner and outer radius, so the torque is always μ × W × the mean radius." Friction acts over the whole face. The mean radius gives the right torque under only one of the two assumptions about the face, uniform wear, which you meet next.',
      ],
      equations: ['friction on a piece = μ × force pressing the piece', 'its torque = friction × radius r'],
      example: `Take a thin ring of the lesson's collar near the hole, at ${inner} mm, and one near the outside, at ${outer} mm. With new faces, taken to press evenly, the ring at ${inner} mm gives ${turnNearUp} N·m for each millimetre of its width. The ring at ${outer} mm gives ${turnFarUp} N·m for each millimetre.`,
      check: {
        task: 'Take two thin rings of the collar, of the same width: one at the inner edge and one at the outer edge. Which gives more friction torque?',
        options: ['The one at the inner edge', 'The one at the outer edge', 'They give the same'], answer: 1,
        replies: [
          'The inner ring is smaller and its arm is shorter. It gives the smaller torque.',
          `Right. For each millimetre of width the rings give ${turnNearUp} and ${turnFarUp} N·m with new faces, and ${turnNearUw} and ${turnFarUw} N·m with run-in faces.`,
          `The arm at ${outer} mm is twice the arm at ${inner} mm, and the outer ring is also longer round.`,
        ],
      },
    },
    {
      id: 'spread', title: 'Two ways the pressure can spread', figure: 'pressureStrip',
      gist: 'New faces are taken to press evenly. Run-in faces are taken to wear at the same rate everywhere, so they press harder near the hole.',
      body: [
        'The load W is spread over the face. How it is spread is not measured here. It is assumed.',
        'Uniform pressure is for new, well-fitted faces. The pressure p is the same everywhere: the load divided by the area of the ring.',
        'Uniform wear is for run-in faces. The outer part of the face rubs faster than the inner part. A face wears faster where it presses harder and where it rubs faster.',
        'Once run in, every part of the face wears at the same rate. If one part wore faster for long, the faces would stop touching there, and the load would move to the parts still touching. So where a face rubs faster, it must press less. The pressure times the radius is the same everywhere.',
        'So under uniform wear the pressure is highest at the inner edge and lowest at the outer edge.',
        'A real face lies between these two ideals.',
        'Why p × r = W / (2π (r_o − r_i)): at radius r each millimetre of radius carries p × 2π r of load. With p × r the same everywhere, every millimetre carries the same load, and the r_o − r_i millimetres together carry W. With r in mm, p × r comes out in N/mm, and p in MPa.',
        'A common mistake: "The pressure on a rubbing face is the same everywhere." That is one assumption, for new faces. A run-in face is taken to press harder near the hole.',
        'Another: "Uniform wear means uniform pressure." It means every part wears at the same rate. To do that, the pressure has to change with the radius.',
      ],
      equations: ['Uniform pressure: p = W / (π (r_o² − r_i²)), the load divided by the area of the ring', 'Uniform wear: p × r = W / (2π (r_o − r_i))'],
      example: `For the lesson's collar, uniform pressure gives ${up} MPa everywhere. Uniform wear gives ${wearIn} MPa at the inner edge and ${wearOut} MPa at the outer edge.`,
      check: {
        task: 'Under uniform wear, is the pressure higher at the inner edge or at the outer edge?',
        options: ['At the inner edge', 'At the outer edge', 'It is the same at both'], answer: 0,
        replies: [
          `Right. p × r is fixed, so the smallest radius has the largest pressure: ${wearIn} MPa against ${wearOut} MPa.`,
          'The outer edge rubs fastest. To wear no faster than the rest, it must press least.',
          'Equal pressure is the other assumption, uniform pressure. Here p × r is equal, not p.',
        ],
      },
    },
    {
      id: 'rings', title: 'Add up the rings', figure: 'thinRing',
      gist: 'Cut the face into thin rings. Each carries a share of the load and gives a share of the torque.',
      body: [
        'Think of the face as many thin rings, one inside the next.',
        "The pressure is the same all round a thin ring at radius r, and hardly changes across its small width. The ring's area is its circumference, 2π r, times its width.",
        'The pressure times that area is the load the ring carries. μ times that load is its friction, and the friction times r is its torque.',
        'Add the loads of all the rings and you must get back W. Add their torques and you get the friction torque of the bearing.',
        'Under uniform wear every ring of the same width carries the same load. The outer rings are longer, but they press less.',
        'A common mistake: "You can put the whole load on the ring halfway across and be done." The rings do not all count equally. How they count depends on the pressure assumption.',
      ],
      equations: ['load on a thin ring = p × 2π r × width', 'torque of a thin ring = μ × load on the ring × r'],
      example: `For each millimetre of ring width: ${[0.03, 0.04, 0.05, 0.06].map(perMm).join('; ')}.`,
      check: {
        task: 'Under uniform wear every thin ring of the same width carries the same load. Does every such ring give the same torque?',
        options: ['Yes', 'No'], answer: 1,
        replies: [
          'The loads are equal but the arms are not. Torque is friction times radius.',
          `Right. Each millimetre of width carries ${fig(near.uniformWear.loadPerMm_N, 0)} N, but it gives ${turnNearUw} N·m at ${inner} mm and ${turnFarUw} N·m at ${outer} mm.`,
        ],
      },
    },
    {
      id: 'frictionRadius', title: 'The friction radius', figure: 'frictionRadii',
      gist: 'The whole friction torque is μ × W × the friction radius.',
      body: [
        'All the rings together give one torque. There is one radius at which the force μ W would give that same torque. It is called the friction radius, R_f.',
        'R_f depends on the assumption, because the assumption decides which rings carry the load.',
        'Under uniform wear every millimetre of radius carries the same load. So R_f is the mean radius, halfway between the two edges.',
        'Under uniform pressure the longer outer rings carry more. So R_f is farther out than the mean radius.',
        'The friction torque resists the turning. The power lost is that torque times the angular speed. It all becomes heat at the face.',
        'Why, with new faces: add the rings. The load of a thin ring grows with its radius, and its torque grows with radius × radius. Added from r_i to r_o they give π p (r_o² − r_i²) for the load and (2/3) π μ p (r_o³ − r_i³) for the torque. Divide the torque by μ W to get R_f.',
        'Why, with run-in faces: every millimetre of radius carries the same load, so on average the load sits halfway between the two edges.',
        `A common mistake: "The friction torque is always μ × W × the mean radius." That is the uniform-wear result. With new faces (uniform pressure) it gives too little: ${Muw} N·m instead of ${Mup} N·m.`,
      ],
      equations: ['M = μ W R_f, for one pair of flat faces', 'Uniform pressure: R_f = (2/3)(r_o³ − r_i³) / (r_o² − r_i²)', 'Uniform wear: R_f = (r_o + r_i) / 2', 'P = M ω, with ω = 2π n / 60'],
      example: `For the lesson's collar R_f is ${rfUp} mm with new faces (uniform pressure) and ${rfUw} mm with run-in faces (uniform wear). The torques are ${Mup} N·m (uniform pressure) and ${Muw} N·m (uniform wear). At ${rev} rev/min the friction turns ${power(collar.powerLostW.uniformPressure)} (uniform pressure) or ${power(collar.powerLostW.uniformWear)} (uniform wear) into heat.`,
      check: {
        task: 'Compared with the mean radius, is the friction radius under uniform pressure larger or smaller?',
        options: ['Larger', 'Smaller', 'Equal'], answer: 0,
        replies: [
          `Right. The outer rings are longer and carry more load: ${rfUp} mm against ${rfUw} mm.`,
          'Under uniform pressure the load goes with area, and there is more area far out.',
          'It equals the mean radius under uniform wear, not under uniform pressure.',
        ],
      },
    },
    {
      id: 'collars', title: 'Several collars, and the size of the face', figure: 'collars',
      gist: 'More collars lower the pressure. They do not change the total friction torque.',
      body: [
        'One collar may have to press too hard. Then a shaft can have several equal collars that share the load.',
        'With two collars each carries half of the load. So each presses half as hard. Each gives half the torque, and the two together give the same torque as one.',
        'This takes the load to be shared equally.',
        'A wider face also lowers the pressure. The torque still follows the load, μ and the friction radius, not the area itself.',
        'A common mistake: "More collars give more friction torque." They share one load; they do not add loads.',
        'Another: "A larger bearing area means more friction." Area changes the pressure. Making a face wider can move the friction radius, but that is a change of radius, not of area as such.',
      ],
      equations: ['load on each of n_c collars = W / n_c', 'total torque = μ W R_f, the same for any number of collars', 'with an allowed pressure p (uniform pressure): n_c = W / (p × area of one collar), rounded up'],
      example: `Put the ${loadKN} kN on two collars. With new faces (uniform pressure) each carries ${eachN} N at ${pressure(two.pressurePa.uniformPressure)} MPa and gives ${eachTorque} N·m. Together they give ${torque(two.frictionTorqueNm.uniformPressure)} N·m, as one collar did.`,
      check: {
        task: 'You double the number of collars that share the same load. What happens to the total friction torque?',
        options: ['It doubles', 'It halves', 'It stays the same'], answer: 2,
        replies: [
          'Each collar now carries only half of the load, so each gives only half the torque.',
          'Each collar gives half, but there are twice as many of them.',
          'Right. The pressure halves; the total torque does not change.',
        ],
      },
    },
    {
      id: 'solidAndCone', title: 'A solid face, and a cone', figure: 'solidFace',
      gist: 'With no hole, uniform wear gives no limit to the pressure at the centre. A cone multiplies the torque by 1 / sin β.',
      body: [
        'A solid face has r_i = 0. Under uniform wear p × r is still fixed, so the pressure grows without limit as r goes to 0.',
        'The centre hardly moves, so it can only wear as fast as the rest if it presses very hard. No real material does this. It shows where the assumption stops being real.',
        'The load and the torque stay finite, because the very small area near the centre carries very little load.',
        'A conical face is a ring that is tilted. Its half-angle β is the angle between the face and the axis. At β = 90° the face is flat. When the face has a hole, the cone has its tip cut off: it is a truncated cone.',
        'The pressure acts at right angles to the face, so only part of it, the sine of β, holds the load. The faces must press with a total force N = W / sin β, more than W.',
        'Friction grows with that force, so every torque is divided by sin β. The radii are still measured at right angles to the axis.',
        'A common mistake: "Even with no hole the pressure is the same everywhere." Under uniform wear it is far higher near the centre than at the edge.',
      ],
      equations: ['Solid face: R_f = 2 r_o / 3 (uniform pressure), R_f = r_o / 2 (uniform wear)', 'Cone: N = W / sin β, and M = μ W R_f / sin β'],
      example: `With no hole the collar's torques are ${torque(solid.frictionTorqueNm.uniformPressure)} N·m (uniform pressure) and ${torque(solid.frictionTorqueNm.uniformWear)} N·m (uniform wear). Make the ring from ${inner} mm to ${outer} mm a cone with β = 60°: N = ${force(cone.normalForceN)} N, and the uniform-pressure torque rises from ${Mup} N·m to ${torque(cone.frictionTorqueNm.uniformPressure)} N·m.`,
      check: {
        task: 'Tilt the ring into a cone, with the same load and radii. What happens to the friction torque?',
        options: ['It goes up', 'It goes down', 'It stays the same'], answer: 0,
        replies: [
          'Right. The faces press with W / sin β, which is more than W.',
          'A tilted face holds only part of its push along the axis, so it must push harder, not less.',
          'The radii are the same, but the force pressing the faces together is larger.',
        ],
      },
    },
    {
      id: 'agree', title: 'Why two answers, and when they agree', figure: 'threeRings',
      gist: 'Uniform pressure never gives less torque than uniform wear. The two nearly agree for a narrow ring.',
      body: [
        'Uniform pressure puts more of the load far from the axis, where the arm is longest. So it gives more torque.',
        'How much more depends only on k = r_i / r_o, the inner radius divided by the outer radius. It does not depend on the load, on μ, on the speed or on the cone angle.',
        'A ring is narrow for its size when its inner radius is close to its outer radius. Then every part of the face is at almost the same radius, and where the load sits hardly matters.',
        'A face with no hole has the widest spread of radii, so the two answers are farthest apart there.',
        'Always say which assumption you used.',
        'A common mistake: "The mean radius is right for every bearing." It is the uniform-wear radius. For a solid face the uniform-pressure torque is a third more than the torque the mean radius gives.',
      ],
      equations: ['torque ratio, uniform pressure to uniform wear = 4 (1 + k + k²) / (3 (1 + k)²), with k = r_i / r_o', 'the ratio is 4/3 for a solid face and falls towards 1 as the ring narrows'],
      example: `Uniform pressure gives ${moreCollar} % more torque than uniform wear for the lesson's collar, ${moreSolid} % more with no hole, and only ${moreNarrow} % more for a narrow ring from ${size(NARROW_INNER_M)} mm to ${outer} mm.`,
      check: {
        task: 'Which ring gives the larger percentage difference between the two answers?',
        options: ['A ring whose hole is small compared with its outer radius', 'A ring whose hole is nearly as large as its outer radius'], answer: 0,
        replies: [
          'Right. Its face lies at very different radii, so where the load sits matters.',
          'In such a ring the radii are nearly equal, so the two answers nearly meet.',
        ],
      },
    },
  ],
  recap: {
    ideas: [
      'Take-away: friction torque is μ times the load times the friction radius. Say which assumption gave the radius.',
      'Every piece of a turning face rubs; friction farther from the axis has a longer arm.',
      'Uniform pressure is for new faces; uniform wear is for run-in faces. A real face lies between them.',
      'The friction radius gathers the whole face into one number.',
      'Several collars share the load: less pressure, the same torque.',
      'A cone presses its faces with more than the load, so it gives more torque.',
      'The two assumptions nearly agree for a narrow ring and differ most for a solid face.',
      'Uniform pressure gives the larger torque: 4/3 of the uniform-wear torque for a solid face, nearly the same for a narrow ring.',
    ],
    formulas: [
      ['Pressure, uniform pressure', 'p = W / (π (r_o² − r_i²))', 'new faces; the same everywhere'],
      ['Pressure, uniform wear', 'p × r = W / (2π (r_o − r_i))', 'run-in faces; in N/mm with radii in mm; highest at the inner edge; no limit at the centre of a solid face'],
      ['Friction radius, uniform pressure', 'R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²)', '2 r_o / 3 for a solid face'],
      ['Friction radius, uniform wear', 'R_f = (r_o + r_i)/2', 'r_o / 2 for a solid face'],
      ['Friction torque', 'M = μ W R_f', 'one pair of flat faces'],
      ['Cone of half-angle β', 'M = μ W R_f / sin β; normal force W / sin β', 'either assumption'],
      ['Power lost', 'P = M ω, ω = 2π n / 60', 'the shaft turning'],
      ['Several equal collars', 'each carries W / n_c; total torque unchanged', 'the load shared equally'],
    ],
    mistakes: [
      { wrong: 'The torque is always μ × W × the mean radius', right: 'That is uniform wear; uniform pressure uses a larger radius' },
      { wrong: 'The pressure is the same everywhere', right: 'Only if you assume uniform pressure' },
      { wrong: 'More collars give more friction torque', right: 'They share the load; the total torque is unchanged' },
      { wrong: 'A larger bearing area means more friction', right: 'Area changes the pressure; the torque follows the load, μ and the friction radius' },
      { wrong: 'Uniform wear means uniform pressure', right: 'It means every part wears at the same rate, so the faces stay in contact; p × r is what stays the same' },
    ],
    limits: 'The two pressure laws are ideals, and a real face lies between them. One coefficient of friction is used everywhere on the face, at rest and turning. There is no oil film, no heating and no rate of wear. Nothing is said about strength or life. The coefficients are teaching values.',
    recall: [
      { objective: 'LO1', prompt: 'Which assumption gives a pressure without limit at the centre of a face with no hole?', answer: 'Uniform wear, because p × r is fixed while r goes to 0.' },
      { objective: 'LO2', prompt: `The lesson's collar carries ${loadKN} kN with μ = ${mu}, and under uniform wear its friction radius is ${rfUw} mm. What is the friction torque?`, answer: `${mu} × ${loadN} × ${fig(collar.frictionRadiusM.uniformWear, 3)} = ${Muw} N·m (uniform wear).` },
      { objective: 'LO3', prompt: 'For which face do the two assumptions differ most, and by how much?', answer: `A solid face; uniform pressure gives ${moreSolid} % more torque than uniform wear.` },
    ],
  },
};

/** The words of the topic: plain words, the engineering word and its unit. The shared lesson shape has no glossary yet. */
export const glossary: readonly (readonly [plain: string, word: string, unit: string])[] = [
  ['push along the shaft that presses the faces', 'axial load, W', 'N'],
  ['push at right angles to a face', 'normal force, N', 'N'],
  ['turning effect', 'torque, M', 'N·m'],
  ['how much rubbing grips for each push', 'coefficient of friction, μ', '—'],
  ['push on each bit of area', 'pressure, p', 'MPa'],
  ['end of a shaft that rests on a face', 'pivot', '—'],
  ['ring on a shaft that presses on a fixed ring', 'collar (a thrust collar)', '—'],
  ['new faces pressing evenly', 'uniform pressure', '—'],
  ['faces worn in by use', 'run-in faces (uniform wear)', '—'],
  ['radius where all the friction can be taken to act', 'friction radius, R_f', 'mm'],
  ['halfway between the inner and outer radius', 'mean radius', 'mm'],
  ['face with no hole', 'solid face', '—'],
  ['cone with its tip cut off', 'truncated cone', '—'],
  ['tilt of a cone face from the shaft', 'half-angle, β', '°'],
  ['inner radius divided by outer radius', 'radius ratio, k', '—'],
  ['speed of turning', 'angular speed, ω', 'rad/s'],
];

/** The next topic and the earlier ones to go back to. The shared lesson shape has no such fields yet. */
export const neighbours = {
  next: { title: 'Friction clutches', note: 'A clutch is a set of these faces, chosen to grip instead of to slip. Coming soon.' },
  back: [
    { to: '/lab/F02/concepts', title: 'Power screws and screw jack', note: "Where the collar's friction radius was given." },
    { to: '/lab/F01/concepts', title: 'Friction and inclined plane', note: 'For the friction rule.' },
  ],
} as const;
