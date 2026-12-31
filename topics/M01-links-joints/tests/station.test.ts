import { describe, expect, it } from 'vitest';
import { queryAt } from '../../M04-single-slider-crank-inversions/model';
import type { Pose as SliderPose } from '../../M04-single-slider-crank-inversions/model';
import { home, makeCase, pose } from '../model';
import { concepts } from '../lesson';
import { CONDITION, CRANK_MM, DEG, ENGINE_ROD_MM, GUESSES, INNER_MM, JOINTS, MM, MOTION, OUTER_MM, START_DEG, START_JOINT, allTested, allowedOf, chooseJoint, conditionOf, equation, foundText, guessLine, headline, infoOf, isTested, learned, modelLine, outcome, pairOf, poseMm, positionsSeen, progressText, question, rangeOf, readout, schematicAt, setGuess, slideOf, startSnapshot, testedCount, toggleRule, turnOf, turnTo } from '../station';
import type { JointId, StationSnapshot } from '../station';

const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** Turn the crank the way a learner does: steps of at most 60 degrees through a full circle. */
const fullTurn = (s: StationSnapshot): StationSnapshot => { let now = s; for (const a of [120, 180, 240, 300, 360, 60, 120]) now = apply(now, turnTo(now, a)); return now; };
const testJoint = (s: StationSnapshot, j: JointId): StationSnapshot => fullTurn(apply(s, chooseJoint(s, j)));
// The engine as the chapter gives it (crank 40 mm, rod 140 mm, in line), typed in here in metres so that the check does not lean on the station's own input.
const at = (deg: number) => queryAt({ r: 0.04, l: 0.14, e: 0, branch: 1 }, deg * DEG) as SliderPose;

describe('what each joint allows comes from the M01 model, and the motion from the M04 engine', () => {
  it('a revolute pair has one freedom (rotation about z) and five restraints, a prismatic pair one freedom (axial travel) and five restraints', () => {
    expect(pairOf('crankpin')).toEqual({ name: 'Revolute', motion: 'rotation about z', freedoms: 1, restraints: 5 });
    expect(pairOf('pistonpin').name).toBe('Revolute');
    expect(pairOf('cylinder')).toEqual({ name: 'Prismatic', motion: 'axial travel', freedoms: 1, restraints: 5 });
    expect(JOINTS.map(j => allowedOf(j.id))).toEqual(['turn', 'turn', 'slide']);
  });
  it('the crank pin turns the crank against the rod through one full turn, and nothing slides (independent vector check)', () => {
    for (let d = 0; d < 360; d += 9) {
      const p = at(d), A = p.A!, B = p.B!, u1 = [A[0], A[1]], u3 = [B[0] - A[0], B[1] - A[1]];
      const gamma = Math.atan2(u3[1]! , u3[0]!) - Math.atan2(u1[1]!, u1[0]!); // the rod relative to the crank, from the two directions
      const R = pose(makeCase('R', { gRad: gamma })).R; // the M01 revolute pair at that angle
      const turned = [R[0]![0]! * u1[0]! + R[0]![1]! * u1[1]!, R[1]![0]! * u1[0]! + R[1]![1]! * u1[1]!];
      const k = Math.hypot(...u3) / Math.hypot(...u1);
      expect(turned[0]! * k).toBeCloseTo(u3[0]!, 9); expect(turned[1]! * k).toBeCloseTo(u3[1]!, 9);
      expect(pose(makeCase('R', { gRad: gamma })).pM).toEqual([0, 0, 0]); // the pin is the same point in both parts: no relative translation
      expect(slideOf('crankpin', d)).toBe(0);
    }
    expect(rangeOf('crankpin').turn).toBeCloseTo(360, 9);
  });
  it('the piston pin rocks the rod against the piston by twice the rod angle limit, 2 asin(r / l), and nothing slides', () => {
    expect(rangeOf('pistonpin').turn).toBeCloseTo(2 * Math.asin(CRANK_MM / 140) / DEG, 2);
    for (let d = 0; d < 360; d += 9) { const p = at(d), t = Math.atan2(p.B![1] - p.A![1], p.B![0] - p.A![0]); expect(turnOf('pistonpin', d)).toBeCloseTo((t - Math.atan2(at(0).B![1] - at(0).A![1], at(0).B![0] - at(0).A![0])) / DEG, 9); expect(slideOf('pistonpin', d)).toBe(0); }
  });
  it('the piston slides 2r = 80 mm in its cylinder and does not turn; the M01 prismatic pair holds that travel inside its range (±40 mm about the middle)', () => {
    expect(rangeOf('cylinder').slide).toBeCloseTo(2 * CRANK_MM, 9);
    expect(rangeOf('cylinder').turn).toBe(0);
    const mid = (at(0).x! + at(180).x!) / 2;
    for (let d = 0; d <= 360; d += 9) {
      const s = at(d).x! - mid; // metres from the middle of the travel
      expect(Math.abs(s)).toBeLessThanOrEqual(0.04 + 1e-12);
      expect(pose(makeCase('P', { sM: Math.max(-0.04, Math.min(0.04, s)) })).pM[2]).toBeCloseTo(s, 12);
      expect(turnOf('cylinder', d)).toBe(0);
    }
  });
  it('the home pose of each pair is the one the station quotes', () => {
    expect(pose(home('R')).f).toBe(1); expect(pose(home('P')).c).toBe(5);
  });
});

describe('the teaching loop', () => {
  it('starts on the crank pin with nothing seen but the start position, no outcome and no guess', () => {
    expect(startSnapshot.joint).toBe(START_JOINT); expect(startSnapshot.deg).toBe(START_DEG);
    expect(foundText(startSnapshot.records.crankpin)).toBe('Positions seen: 1 of 12');
    expect(outcome(startSnapshot)).toBe(''); expect(learned(startSnapshot)).toBe('');
    expect(startSnapshot.records.crankpin.guess).toBeNull();
    expect(progressText(startSnapshot)).toBe('Joints tested: 0 of 3');
  });
  it('a joint is tested after a full turn of the crank, and part of a turn is not enough', () => {
    let s = apply(startSnapshot, turnTo(startSnapshot, 120));
    expect(isTested(s.records.crankpin)).toBe(false); expect(outcome(s)).toBe('');
    s = fullTurn(startSnapshot);
    expect(isTested(s.records.crankpin)).toBe(true); expect(positionsSeen(s.records.crankpin)).toBe(12);
  });
  it('a jump of more than a quarter turn counts only where it lands', () => {
    const s = apply(startSnapshot, turnTo(startSnapshot, 240));
    expect(positionsSeen(s.records.crankpin)).toBe(2);
  });
  it('the guess is optional, can be cleared, and is locked once the joint is tested', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 'both'));
    expect(s.records.crankpin.guess).toBe('both');
    s = apply(s, setGuess(s, 'both')); expect(s.records.crankpin.guess).toBeNull();
    s = apply(s, setGuess(s, 'slide')); s = fullTurn(s);
    expect(setGuess(s, 'turn')).toEqual({});
    expect(GUESSES).toEqual(['turn', 'slide', 'both']);
  });
  it('the outcome after the test names the motion, the model pair and the guess (neutral wording)', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 'both')); s = fullTurn(s);
    expect(outcome(s)).toBe('The crank pin only turned: the crank and the connecting rod turned through 360° relative to each other, and nothing slid. The joint model calls this a revolute pair: 1 freedom (rotation about z) and 5 restraints. You guessed turn and slide; it allows only turning. Show the joint type explains why.');
    s = testJoint(s, 'cylinder');
    expect(outcome(s)).toBe('The piston in its cylinder only slid: the piston travelled 80 mm along the cylinder, and did not turn. In the assembled engine it behaves as a prismatic (sliding) pair: 1 freedom (axial travel) and 5 restraints. The round bore alone would also let the piston turn. The piston pin and the connecting rod prevent that, so in the assembled engine the piston and cylinder behave as a sliding pair. By themselves the round piston and bore are a cylindrical pair with 2 freedoms.');
    expect(headline('pistonpin')).toBe('The piston pin only turned: the connecting rod and the piston turned through 33° relative to each other, and nothing slid.');
    expect(guessLine('cylinder', { guess: 'slide', seen: 0 })).toBe('You guessed only slide: that matches.');
    expect(modelLine('pistonpin')).toContain('revolute pair');
  });
  it('never calls the piston and its bore a sliding pair without the condition, and agrees with the lesson', () => {
    expect(CONDITION).toMatch(/bore alone would also let the piston turn/); expect(CONDITION).toMatch(/piston pin and the connecting rod prevent/);
    const done = testJoint(startSnapshot, 'cylinder');
    let all = testJoint(startSnapshot, 'crankpin'); all = testJoint(all, 'pistonpin'); all = testJoint(all, 'cylinder');
    for (const text of [conditionOf('cylinder'), modelLine('cylinder'), outcome(done), learned(all)]) expect(text).toContain(CONDITION);
    expect(question('cylinder')).toContain('in the assembled engine'); expect(equation('cylinder')).toContain('in the assembled engine');
    // the bore alone is the lesson's cylindrical pair: 2 freedoms (turn and slide)
    expect(conditionOf('cylinder')).toContain(`cylindrical pair with ${pose(home('C')).f} freedoms`); expect(pose(home('C')).f).toBe(2);
    expect(conditionOf('crankpin')).toBe(''); expect(conditionOf('pistonpin')).toBe('');
    const lesson = concepts.find(c => c[0] === 'Lower pairs')![1];
    expect(lesson).toMatch(/bore alone would let it slide and turn/); expect(lesson).toMatch(/piston pin and the connecting rod prevent the turning/); expect(lesson).toMatch(/in the assembled engine the piston and cylinder behave as a sliding pair/);
  });
  it('a guess of turn and slide for the piston is answered with what the bore alone would allow', () => {
    expect(guessLine('cylinder', { guess: 'both', seen: 0 })).toBe('You guessed turn and slide: the bore alone would allow that, but here the pin and the rod leave only sliding.');
    expect(guessLine('cylinder', { guess: 'turn', seen: 0 })).toContain('it allows only sliding');
  });
  it('what did you learn appears only when all three joints are tested', () => {
    let s = testJoint(startSnapshot, 'crankpin'); s = testJoint(s, 'pistonpin');
    expect(testedCount(s)).toBe(2); expect(allTested(s)).toBe(false); expect(learned(s)).toBe('');
    s = testJoint(s, 'cylinder');
    expect(allTested(s)).toBe(true);
    expect(learned(s)).toBe('You found: crank pin: only turns (360°); piston pin: only turns (33°); piston in its cylinder: only slides (80 mm). In this engine each of these three joints allows exactly one motion. The round bore alone would also let the piston turn. The piston pin and the connecting rod prevent that, so in the assembled engine the piston and cylinder behave as a sliding pair. A joint is defined by the motion it allows, so look at the whole machine and not only at the two surfaces.');
    expect(progressText(s)).toBe('Joints tested: 3 of 3');
  });
  it('the question, readout, equation and rule toggle', () => {
    expect(question('crankpin')).toBe('Crank pin: it joins the crank and the connecting rod. How can they move relative to each other?');
    expect(infoOf('cylinder').parts).toEqual(['piston', 'frame']);
    expect(readout('crankpin', 0)).toBe('Turned 0° · Slid 0.0 mm');
    expect(readout('cylinder', 90)).toBe(`Turned 0° · Slid ${Math.abs(slideOf('cylinder', 90)).toFixed(1)} mm`);
    expect(slideOf('cylinder', 180)).toBeCloseTo(-80, 9); // the piston is 2r further in at the inner dead centre
    expect(equation('cylinder')).toBe('restraints = 6 − freedoms = 6 − 1 = 5: a prismatic pair leaves only axial travel (in the assembled engine)');
    expect(toggleRule(startSnapshot)).toEqual({ rule: true });
    expect(MM).toBe(1000);
  });
});

describe('what the shared engine exhibit draws at this station', () => {
  it('is the M04 model\'s engine with a 40 mm crank and a 140 mm rod: pins, ends of travel and the flat drawing', () => {
    expect(CRANK_MM).toBe(40); expect(ENGINE_ROD_MM).toBe(140);
    for (let d = 0; d <= 360; d += 9) {
      const q = at(d), p = poseMm(d);
      expect(p.a[0]).toBe(q.A![0] * MM); expect(p.a[1]).toBe(q.A![1] * MM); expect(p.b[0]).toBe(q.B![0] * MM); expect(p.b[1]).toBe(q.B![1] * MM); expect(p.x).toBe(q.x! * MM);
      expect(Math.hypot(p.a[0], p.a[1])).toBeCloseTo(40, 9); expect(Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1])).toBeCloseTo(140, 9); // crank and rod keep their lengths
      expect(MOTION.pose(999, d)).toEqual(p); // one crank only: the exhibit is always given this station's engine
    }
    expect(INNER_MM).toBe(100); expect(OUTER_MM).toBe(180); // rod - crank and rod + crank
    expect(MOTION.rodMm).toBe(140); expect(MOTION.gauge).toBeUndefined();
    const flat = schematicAt(60);
    expect(flat.crankMm).toBe(40); expect(flat.rodMm).toBe(140); expect(flat.strokeMm).toBe(80);
    expect(flat.xMin).toBeCloseTo(100, 9); expect(flat.xMax).toBeCloseTo(180, 9);
    expect(flat.a).toEqual(poseMm(60).a); expect(flat.b).toEqual(poseMm(60).b);
  });
});
