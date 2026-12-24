// F04 view: what the lab prints, words and draws. Printed numbers are compared with the fixtures of the independent reference; the
// rest checks the rules of the view.
import { describe, expect, it } from 'vitest';
import * as view from '../view';
import { inputOfCase, out, pool, strangers, strings } from './reference';

const { DEG } = view;
const UW = 'capacityNm.uniformWear', UP = 'capacityNm.uniformPressure';

describe('rounding', () => {
  it('follows the rules of the topic', () => {
    expect([view.fig(-0.004, 2), view.fig(-0.4, 1), view.fig(33750, 0), view.trim('2.000'), view.trim('150')]).toEqual(['0.00', '−0.4', '33750', '2', '150']);
    expect([view.force(375), view.force(129.904), view.force(999.96), view.force(4166.67), view.torque(96), view.torque(99.996), view.torque(120.637), view.power(999.4), view.power(48254.86)])
      .toEqual(['375', '129.9', '1000', '4167', '96.00', '100.0', '120.6', '999 W', '48.25 kW']);
    expect([view.pressure(159154.9), view.mm(0.07985891), view.mmFine(0.1013333), view.size(0.08), view.time(0.46875), view.speed(37.5), view.energy(4218.75), view.angle(0.2181662)])
      .toEqual(['0.159', '79.9', '101.33', '80', '0.469', '37.5', '4219', '12.5']);
  });
});

describe('the sentences of the lab', () => {
  const slips = `Slips. The engine asks for 250 N·m, but this clutch can carry only ${out('F1', UW).toFixed(1)} N·m (uniform wear). It needs ${out('F1', 'springForceForDemandN.uniformWear').toFixed(0)} N of spring force to hold.`;

  it('say the state of the clutch for its faces', () => {
    expect(view.stateSentences()).toEqual([slips]);
    expect(view.stateSentences(view.inputOf({ engaged: false }))).toEqual([view.DISENGAGED_SENTENCE]);
    expect(view.stateSentences(view.packInput(2))).toEqual(['Holds. The engine asks for 250 N·m; with run-in faces (uniform wear) this clutch can carry 288.0 N·m.']);
    expect(view.stateSentences(view.inputOf({ demandedTorqueNm: inputOfCase('F7', 'demandedTorqueNm') }))[0]).toBe('On the point of slipping: the engine asks for exactly what the clutch can carry, 192.0 N·m (uniform wear).');
    expect(view.stateSentences(view.inputOf({ faceCondition: 'new' }))[0]).toBe(`Slips. The engine asks for 250 N·m, but this clutch can carry only ${out('F4', UP).toFixed(1)} N·m (uniform pressure). It needs ${out('F4', 'springForceForDemandN.uniformPressure').toFixed(0)} N of spring force to hold.`);
  });

  it('add the other assumption only when its state differs', () => {
    // 193 N·m lies between the two capacities of the fixtures
    expect(out('F1', UW)).toBeLessThan(193);
    expect(out('F1', UP)).toBeGreaterThan(193);
    expect(view.stateSentences(view.inputOf({ demandedTorqueNm: 193 }))[1]).toBe('With new faces (uniform pressure) it would hold.');
    expect(view.stateSentences(view.inputOf({ demandedTorqueNm: 193, faceCondition: 'new' }))[1]).toBe('With run-in faces (uniform wear) it would slip.');
  });

  it('say what a cone does, and when it may not let go', () => {
    expect(view.stateSentences(view.coneInput(30 * DEG))).toEqual(['The cone presses its faces with 6400 N, 2.00 times the 3200 N force along the shaft.']);
    expect(view.stateSentences(view.coneInput(12.5 * DEG))[1]).toBe('Its half-angle (12.5°) is smaller than the friction angle (16.7°). Whether it lets go by itself is not worked out here.');
    expect(view.stateSentences(view.inputOf({ mu: 0 }))).toEqual([view.SMOOTH_SENTENCE]);
  });

  it('follow a slip to the meeting point', () => {
    const p = view.slipInput(), held = view.slipInput('held');
    expect(view.slipSentences(p, 0.1)).toEqual([`Slipping. The engine side slows from 150.0 rad/s, the gearbox side speeds up from 0.0 rad/s. Heat so far: ${out('F12', 'heatSoFarJ', 0, 0.1).toFixed(0)} J.`]);
    expect(view.slipSentences(p, out('F12', 'slipTimeS'))).toEqual(['The speeds have met at 37.5 rad/s after 0.469 s. 4219 J, 75.0 % of the starting energy, became heat.']);
    expect(view.slipSentences(held, 1)).toEqual([`Slipping. The engine holds 150.0 rad/s. The gearbox side speeds up from 0.0 rad/s. Heat so far: ${out('F17', 'heatSoFarJ', 0, 1).toFixed(0)} J.`]);
    expect(view.slipSentences(held, out('F17', 'slipTimeS'))).toEqual(['The engine put in 33750 J; the load gained 16875 J and 16875 J became heat.']);
    expect(view.slipSentences({ ...p, slip: { ...p.slip!, speedDrivingRadPerS: 100, speedDrivenRadPerS: 100 } }, 0)).toEqual([view.EQUAL_SPEEDS_SENTENCE]);
    expect(view.slipSentences({ ...p, mu: 0 }, 0)).toEqual([view.NEVER_LOCKS_SENTENCE]);
  });

  it('describe the stage in words, and give both capacities', () => {
    expect(view.stageText()).toBe('Single-plate clutch: two pairs of rubbing faces, each pressed with 3200 N. Run in (uniform wear) it can carry 192.0 N·m. The engine asks for 250 N·m: it slips.');
    expect(view.stageText(view.coneInput(12.5 * DEG))).toBe(`Cone clutch: one pair of rubbing faces at a half-angle of 12.5°, pressed with ${out('F9', 'normalForcePerPairN', 5).toFixed(0)} N. Run in (uniform wear) it can carry ${out('F9', UW, 5).toFixed(1)} N·m.`);
    expect(view.stageText(view.inputOf({ engaged: false }))).toContain('The pedal is down');
    expect(view.metrics()).toEqual([['State', 'Slips'], ['Uniform wear (run-in faces)', '192.0 N·m'], ['Uniform pressure (new faces)', '194.6 N·m']]);
  });
});

describe('the activities', () => {
  it('print the fixture numbers in what to observe, what was found and More', () => {
    expect(view.foundSentence('A001')).toBe('Each pair of rubbing faces carries the full spring force. Two pairs: 192.0 N·m (uniform wear).');
    expect(view.addedPlateSentence()).toBe('Three pairs of faces, each with the full spring force: 288.0 N·m (uniform wear). Now it holds.');
    expect(view.observeLines('A001')[2]).toBe(`One pair: ${out('F2', UW).toFixed(2)} N·m (uniform wear), and it slips.`);
    expect(view.observeLines('A002')).toEqual(['At 30° the faces press with 6400 N, twice W.', `At 12.5° they press with ${out('F9', 'normalForcePerPairN', 5).toFixed(0)} N.`]);
    expect(view.foundSentence('A003')).toBe('The speeds meet at 37.5 rad/s after 0.469 s. Three quarters of the starting energy became heat.');
    expect(view.observeLines('A003')[0]).toBe('At 0.1 s the engine side turns at 126.0 rad/s, the gearbox side at 8.0 rad/s, and 1608 J have become heat.');
    const texts = (['A001', 'A002', 'A003'] as const).flatMap((id) => [...view.observeLines(id), ...view.moreLines(id), ...view.rigLines(id), ...strings(view.ACTIVITIES[id]), view.foundSentence(id)]);
    // given data of the rig and of the steps of the activities
    const given = [1, 2, 3, 4, 10, 12.5, 16.7, 20, 30, 45, 60, 90, 2400, 0.1, 0.25];
    expect(strangers(texts, [...given, ...pool(['F1', 'F2', 'F6', 'F9', 'F12', 'F17'], ['p001'])])).toEqual([]);
  });

  it('fill the table of the stacks from the fixtures', () => {
    const fixtureOf = [['F2', 0], ['F6', 1], ['F6', 2], ['F6', 3], ['F6', 4], ['F6', 5]] as const;
    const rows = view.packRows();
    expect(rows).toHaveLength(view.PACKS.length);
    fixtureOf.forEach(([id, v], i) => {
      expect(rows[i]![2]).toBe(`${view.torque(out(id, UW, v))} N·m`);
      expect(rows[i]![3]).toBe(`${view.torque(out(id, UP, v))} N·m`);
    });
    expect(rows.map((r) => r[4])).toEqual(['slips', 'slips', 'holds', 'holds', 'holds', 'holds']);
  });

  it('fill the table of the half-angles from the fixtures', () => {
    view.coneRows().forEach((row, v) => {
      expect(row.slice(1)).toEqual([`${view.force(out('F9', 'normalForcePerPairN', v))} N`, out('F9', 'coneGain', v).toFixed(2), `${view.torque(out('F9', UW, v))} N·m`, `${view.torque(out('F9', UP, v))} N·m`]);
    });
    expect(view.coneRows().map((r) => r[0])).toEqual(['90° (flat)', '60°', '45°', '30°', '20°', '12.5°', '10°']);
  });

  it('are explored by the rule of the topic, and speak only then', () => {
    expect(view.explored('A001', [{ pack: 1 }])).toBe(false);
    expect(view.explored('A001', [{ pack: 0 }, { pack: 1 }])).toBe(false);
    expect(view.explored('A001', [{ pack: 1 }, { pack: 2 }])).toBe(true);
    expect(view.observation('A001', [{ pack: 1 }])).toBe('');
    expect(view.observation('A001', [{ pack: 0 }, { pack: 1 }])).toBe(view.foundSentence('A001'));
    expect(view.explored('A002', [{ halfAngleDeg: 90 }, { halfAngleDeg: 60 }])).toBe(false);
    expect(view.explored('A002', [{ halfAngleDeg: 30 }, { halfAngleDeg: 60 }])).toBe(true);
    expect(view.explored('A003', [{}])).toBe(false);
    expect(view.observation('A003', [{ met: true }])).toBe(view.foundSentence('A003'));
  });
});

describe('the drawings', () => {
  it('number the pairs, and draw every force of the stack to one scale', () => {
    const s = view.clutchScene();
    expect(s.discs.map((d) => d.label)).toEqual(['flywheel', 'friction plate', 'pressure plate']);
    expect(s.pairs.map((p) => p.number)).toEqual([1, 2]);
    const length = (a: view.Arrow) => Math.hypot(a.to[0] - a.from[0], a.to[1] - a.from[1]);
    const scale = view.FORCE_SCALES.A001.length / view.FORCE_SCALES.A001.forceN;
    for (const a of [...s.pairForces, s.springForce]) expect(length(a)).toBeCloseTo(3200 * scale, 9);
    expect(view.clutchScene(view.inputOf({ engaged: false })).pairs).toEqual([]);
    expect(view.clutchScene(view.packInput(5)).pairs).toHaveLength(out('F6', 'pairs', 5));
    for (const i of view.PACKS.keys()) for (const engaged of [true, false]) {
      const long = view.clutchScene(view.packInput(i, { engaged }));
      expect(long.springForce.from[0]).toBeLessThanOrEqual(view.CLUTCH_STAGE.width);
      expect(long.axisY + long.outer).toBeLessThanOrEqual(view.CLUTCH_STAGE.height);
    }
  });

  it('draw the normal force of a cone as two halves at right angles to the faces', () => {
    const s = view.coneScene(30 * DEG), scale = view.FORCE_SCALES.A002.length / view.FORCE_SCALES.A002.forceN;
    expect(s.normals).toHaveLength(2);
    s.normals.forEach((a, i) => {
      const n = [a.to[0] - a.from[0], a.to[1] - a.from[1]] as const, face = s.faces[i]!, along = [face.to[0] - face.from[0], face.to[1] - face.from[1]] as const;
      expect(Math.hypot(...n)).toBeCloseTo((out('F9', 'normalForcePerPairN', 3) / 2) * scale, 9);
      expect(n[0] * along[0] + n[1] * along[1]).toBeCloseTo(0, 9);
    });
    // the normal forces on the inner part oppose the push along the shaft and point toward the axis
    expect(s.load.to[0] - s.load.from[0]).toBeGreaterThan(0);
    expect(s.normals.every((a) => a.to[0] < a.from[0])).toBe(true);
    expect(s.normals.map((a) => Math.sign(a.to[1] - a.from[1]))).toEqual([1, -1]);
    for (const deg of view.HALF_ANGLES_DEG) {
      const c = view.coneScene(deg * DEG);
      for (const [x, y] of [c.load, ...c.normals, ...c.faces].flatMap((a) => [a.from, a.to])) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(view.CONE_STAGE.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(view.CONE_STAGE.height);
      }
    }
    expect(view.coneScene().normals).toEqual([]);
    expect(view.coneScene().faces[0]!.from[0]).toBeCloseTo(view.coneScene().faces[0]!.to[0], 9);
  });

  it('run the two speed lines to 1.5 slip times and fill the energy bar', () => {
    const s = view.slipSeries();
    expect(s.meetS).toBeCloseTo(out('F12', 'slipTimeS'), 12);
    expect(s.endS).toBeCloseTo(1.5 * out('F12', 'slipTimeS'), 12);
    expect(s.points).toHaveLength(view.EXPORT_INTERVALS + 1);
    expect(s.points[0]!.speedDrivingRadPerS).toBe(150);
    expect(s.points.at(-1)!.speedDrivenRadPerS).toBeCloseTo(out('F12', 'commonSpeedRadPerS'), 9);
    expect(view.slipRows()).toHaveLength(7);
    for (const driving of ['free', 'held'] as const) for (const tSI of [0, 0.25, view.slipSeries(driving).meetS]) {
      const bar = view.energyBar(driving, tSI);
      if (tSI > 0) expect(bar.parts.reduce((sum, p) => sum + p.share, 0)).toBeLessThanOrEqual(1 + 1e-12);
      expect(bar.parts.every((p) => p.share >= -1e-12)).toBe(true);
    }
    expect(view.energyBar('free', 0.1).parts[0]!.joules).toBeNull();
    expect(view.energyBar('free', s.meetS).parts.map((p) => p.joules)).toEqual([out('F12', 'kineticEnergyAfterJ'), out('F12', 'heatJ')]);
    expect(view.energyBar('held', view.slipSeries('held').meetS).parts.map((p) => p.joules)).toEqual([out('F17', 'energyToDrivenJ'), out('F17', 'heatJ')]);
  });

  it('give the pressure across a run-in face at the limit', () => {
    expect(view.sizedLoad()).toBeCloseTo(inputOfCase('F10', 'springForceN'), 6);
    const curve = view.pressureCurve(0.08, 0.12, view.sizedLoad());
    expect(curve[0]!.pressureMPa).toBeCloseTo(out('F10', 'innerEdgePressurePa.uniformWear') / 1e6, 12);
    expect(curve.at(-1)!.pressureMPa).toBeCloseTo(out('F10', 'outerEdgePressurePa.uniformWear') / 1e6, 12);
  });

  it('link the two worked problems to the lab, and give every figure a text alternative', () => {
    expect(view.LAB_LINKS.map((l) => [l.problemId, l.to, l.activity])).toEqual([['F04-P001', '/lab/F04/experiment', 'A001'], ['F04-P003', '/lab/F04/experiment', 'A003']]);
    for (const [key, f] of Object.entries(view.figureTexts())) expect(f.alt.length, key).toBeGreaterThan(40);
  });
});
