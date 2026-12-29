// F07 view data: rounding, the sentences of the manuscript, the values of the activities against draft/fixtures.json (written by the
// Python reference) and the geometry of the drawings.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { F07_PRESETS } from '../model';
import type { BandInput, BlockInput, F07Input } from '../model';
import * as v from '../view';
import type { Point } from '../view';

type Case = { inputs: Record<string, unknown>; query?: { psiRad: number }; expected: Record<string, unknown> };
const casesOf = (id: string): Case[] => { const f = (file.fixtures as unknown as (Case & { id: string; cases?: Case[] })[]).find((x) => x.id === 'F07-' + id)!; return f.cases ?? [f]; };
const manuscript = readFileSync(new URL('../draft/content.md', import.meta.url), 'utf8').replace(/’/g, "'");
const printed = (s: string) => expect(manuscript).toContain(s.replace(/’/g, "'"));
const { block, band } = F07_PRESETS;
const faces = v.EXPERIMENT.faceStepsMm, senses = ['ccw', 'cw'] as const;
const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dot = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1]);

describe('numbers on the page', () => {
  it('rounds by the size of the rounded number, keeps a true minus sign and never shows minus zero', () => {
    expect([v.forceNumber(999.94), v.forceNumber(999.96), v.forceNumber(1601.47)]).toEqual(['999.9', '1000', '1601']);
    expect([v.torqueNumber(99.994), v.torqueNumber(99.996), v.torqueNumber(222.65)]).toEqual(['99.99', '100.0', '222.7']);
    expect([v.fig(-0.004, 2), v.fig(-0.005, 3), v.trimmed(2.4, 2), v.trimmed(225, 2)]).toEqual(['0.00', '−0.005', '2.4', '225']);
    expect([v.powerText(841.4), v.powerText(999.6), v.powerText(5828.9)]).toEqual(['841 W', '1.00 kW', '5.83 kW']);
    // a half that the machine holds a hair below still goes up
    expect(v.fig((400 - 35.00000000000001) * 0.61, 1)).toBe('222.7');
  });
});

describe('the sentences are those of the manuscript', () => {
  it('the block brake', () => {
    for (const s of [v.blockObservation(40, 'ccw', true), v.blockObservation(0, 'cw', false), v.blockObservation(600, 'ccw', true), v.blockObservation(700, 'ccw', true), v.FACE_LIMIT_MESSAGE]) printed(s);
    expect(v.blockObservation(40, 'cw', true)).toBe(v.blockObservation(40, 'ccw', true));
    // before both directions have been seen only the case on screen is spoken of
    expect(v.blockObservation(40, 'cw', false)).toBe(v.stateSentence(v.blockCase(40, 'cw')));
    expect(v.blockObservation(40, 'cw', false)).not.toContain('26.76');
  });
  it('the band and the rope', () => {
    printed(v.bandObservation('cw', true));
    expect(v.bandObservation('cw', false)).not.toContain('75.04');
    for (const t of [v.tensionAt(band, 0), v.tensionAt(band, v.EXPERIMENT.markerSteps)]) printed(v.markerSentence(t.tensionN).replace(/\.$/, ''));
    printed(v.stateSentence(v.ropeCase()));
    printed(v.weightsObservation());
    printed(v.WEIGHT_LIMIT_MESSAGE);
    for (const title of v.ACTIVITY_TITLES) printed(title);
  });
  it('one sentence for a state, and the first of the list where two hold', () => {
    const say = (p: F07Input) => v.stateSentence(p);
    expect(say({ ...v.blockCase(700), drumSpeedRadS: 0 })).toBe(v.blockObservation(700, 'ccw', true));
    expect(say({ ...block, mu: 0, pullN: 0 } as BlockInput)).toBe('With no friction the block only presses on the drum. There is no braking torque.');
    expect(say({ ...band, pullN: 0, drumSpeedRadS: 0 } as BandInput)).toBe('With no pull the brake is off: no braking torque.');
    expect(say({ ...band, drumSpeedRadS: 0 })).toBe('The drum is not turning. 200.3 N·m is the most this brake can hold before the drum slips. No heat is made.');
    expect(say(v.blockCase(0))).toContain('neither helps nor fights the pull. The brake works the same both ways: 25.20 N·m.');
    expect(say(v.bandCase('ccw'))).toContain('at the lever end, so the lever has to hold the tight end: 600.0 N. Braking torque only 75.04 N·m.');
    expect(say(v.bandCase('cw'))).toContain('at the pin end, so that end is tight: 1601 N against 600.0 N at the lever.');
    expect([v.frictionLabel(block), v.frictionLabel({ ...block, drumSpeedRadS: 0 })]).toEqual(['sliding', 'holding']);
  });
});

describe('the activities against the reference', () => {
  it('the block brake at every height, either way', () => {
    for (const c of casesOf('F4')) {
      const face = Math.round((c.inputs.faceHeightM as number) * 1000), sense = c.inputs.drumSense as 'ccw' | 'cw';
      expect(faces as readonly number[]).toContain(face);
      const want = c.expected.brakingTorqueNm as number | undefined;
      expect(v.blockMetrics(face, sense)).toEqual([['Braking torque', want === undefined ? v.NO_VALUE : v.torqueText(want)]]);
      if (want !== undefined) printed(`${v.forceText(c.expected.normalForceN as number)}, ${v.torqueText(want)}`);
    }
    expect(casesOf('F4')).toHaveLength(2 * faces.length);
  });
  it('the moments, pin and bearing forces and heat of More are those printed', () => {
    const more = Object.fromEntries(v.blockMore(40, 'ccw'));
    expect(more).toMatchObject({ 'Moment of the pull, F a': '108.00 N·m, clockwise', 'Moment of the push, N b': '114.69 N·m, counter-clockwise', 'Moment of friction, μ N c, with the pull': '6.69 N·m, clockwise',
      'Moment equation': 'N b − μ N c = F a: 114.69 − 6.69 = 108.00 N·m',
      'Arm of N with friction, b − μ c (b + μ c reversed)': '0.226 m (0.254 m reversed)', 'Force of the pivot pin on the lever': '341.6 N (286.8 N reversed)',
      'Force of the bearing on the drum': '506.3 N (450.5 N reversed)', 'Heat rate': '841 W (748 W reversed)' });
    expect(Object.fromEntries(v.blockMore(40, 'cw'))).toMatchObject({ 'Moment of friction, μ N c, against the pull': '5.95 N·m, counter-clockwise', 'Moment equation': 'N b + μ N c = F a: 102.05 + 5.95 = 108.00 N·m' });
    expect(Object.fromEntries(v.blockMore(0, 'ccw'))).toMatchObject({ 'Moment of friction, μ N c': '0.00 N·m', 'Moment equation': 'N b = F a: 108.00 N·m = 108.00 N·m' });
    expect(Object.fromEntries(v.blockMore(700, 'ccw'))).toHaveProperty(['Moment equation, F a = N (b − μ c)'], 'b − μ c is not above zero, so no pull is needed');
    expect(v.blockMore(700, 'ccw').map((r) => r[0])).not.toContain('Moment of the push, N b');
    expect(v.bandMore().map((r) => r[1])).toEqual(['2.669 with θ = 3.927 rad', 'F a = T b, with T the tension at the lever end', '60.00 N·m, clockwise', '60.00 N·m, counter-clockwise', '89.9 N', '239.9 N', '6.29 kW', '2.36 kW']);
    // the moments of the band's lever are those of the reference: 120 N at 0.5 m, and the reference's lever-end tension at 0.1 m
    const [f6] = casesOf('F6');
    expect((f6!.expected.slackTensionN as number) * (f6!.inputs.bandArmM as number)).toBeCloseTo(60, 9);
    expect((f6!.inputs.pullN as number) * (f6!.inputs.leverArmM as number)).toBeCloseTo(60, 9);
  });
  // The height is the reference's (F5: 685.7 mm), on the sense it is given for; the other way round there is no such height (SSOT 3.4).
  it('More gives the self-grip height only where friction helps, and names the arm that is used', () => {
    const height = 'Grips by itself with the face this far below the pivot';
    const rows = (face: number, sense: 'ccw' | 'cw') => Object.fromEntries(v.blockMore(face, sense));
    for (const face of faces) {
      expect(rows(face, 'cw'), `cw ${face}`).not.toHaveProperty([height]);
      if (face === 0) expect(rows(face, 'ccw')).not.toHaveProperty([height]);
      else expect(rows(face, 'ccw')[height], `ccw ${face}`).toBe('685.7 mm');
    }
    expect(Object.keys(rows(40, 'cw'))).toContain('Arm of N with friction, b + μ c (b − μ c reversed)');
    expect(rows(40, 'cw')['Arm of N with friction, b + μ c (b − μ c reversed)']).toBe('0.254 m (0.226 m reversed)');
    expect(rows(0, 'ccw')).toHaveProperty(['Arm of N with friction, b'], '0.240 m (0.240 m reversed)');
    expect(rows(700, 'ccw')).toHaveProperty(['Arm of N with friction, b − μ c'], '−0.005 m');
  });
  it('the tension round the band at the reference angles', () => {
    for (const c of casesOf('F9')) {
      const input = v.bandCase(c.inputs.drumSense as 'ccw' | 'cw'), psi = c.query!.psiRad;
      const got = v.tensionAt(input, (psi / input.wrapRad) * v.EXPERIMENT.markerSteps);
      expect(got.tensionN / (c.expected.tensionN as number)).toBeCloseTo(1, 9);
      expect(got.frictionPerRadianNPerRad / (c.expected.frictionPerRadianNPerRad as number)).toBeCloseTo(1, 9);
    }
    const series = v.tensionSeries(band);
    expect(series).toHaveLength(v.EXPERIMENT.exportIntervals + 1);
    [0, 56.25, 112.5, 168.75, 225].forEach((deg, k) => expect(series[25 * k]!.psiDeg).toBeCloseTo(deg, 9));
    expect(Math.max(...series.map((t) => t.tensionN))).toBeLessThan(v.EXPERIMENT.tensionPlotMaxN);
    // past the ends the marker stops at the ends
    expect([v.tensionAt(band, -3).psiRad, v.tensionAt(band, 500).psiRad]).toEqual([0, band.wrapRad]);
  });
  it('the three weights', () => {
    const rows = v.weightRows();
    for (const c of casesOf('F11')) {
      const row = rows.find((r) => r.weightN === c.inputs.deadWeightN)!;
      expect(row.springN / (c.expected.springReadingN as number)).toBeCloseTo(1, 9);
      expect(row.torqueNm / (c.expected.brakingTorqueNm as number)).toBeCloseTo(1, 9);
      expect(row.powerW / (c.expected.heatRateW as number)).toBeCloseTo(1, 9);
      printed(`| ${row.weightN} N | ${v.forceText(row.springN)} | ${v.forceText(row.netN)} | ${v.torqueText(row.torqueNm)} | ${v.kilowatts(row.powerW)} kW |`);
    }
    expect(rows.map((r) => r.weightN)).toEqual([...v.EXPERIMENT.weightsN]);
    expect(v.ropeMetrics(400)).toEqual({ readings: [['Dead weight, W', '400 N'], ['Spring balance, S', '35.0 N']], power: ['Power', '5.83 kW'] });
    expect(v.ropeMore(400).map((r) => r[1])).toEqual(['222.7 N·m', '5.83 kW', '5.73 kW, 1.6 % low', '0.258']);
  });
  it('lists the values in force for each device', () => {
    for (const device of ['block', 'band', 'rope'] as const) expect(v.valuesInForce(device).length).toBeGreaterThan(4);
    expect(Object.fromEntries(v.valuesInForce('band'))['Wrap, θ']).toBe('225°');
  });
});

describe('the drawings', () => {
  it('the block: friction arrows are a pair on the one scale, the pull on the block the way the model says', () => {
    for (const face of faces) for (const sense of senses) {
      const g = v.blockLayout(v.blockCase(face, sense)), arrow = (key: string) => g.arrows.find((a) => a.key === key);
      for (const a of [...g.arrows, ...g.pivotArrow]) expect(gap(a.fromMm, a.toMm)).toBeCloseTo((a.newtons / 200) * 40, 8);
      if (face === 700 && sense === 'ccw') { expect(g.arrows.map((a) => a.key)).toEqual(['pull']); expect(g.pivotArrow).toEqual([]); continue; }
      const on = arrow('frictionOnBlock')!, against = arrow('frictionOnDrum')!;
      expect(Math.sign(on.toMm[0] - on.fromMm[0])).toBe(sense === 'ccw' ? -1 : 1);
      expect(against.toMm[0] - against.fromMm[0]).toBeCloseTo(-(on.toMm[0] - on.fromMm[0]), 9);
      // the block rests on the top of the drum
      expect(g.drum.centreMm[1] + g.drum.radiusMm).toBeCloseTo(g.contactMm[1], 9);
      expect(g.drum.centreMm[0]).toBe(g.contactMm[0]);
      expect(g.leverMm[g.leverMm.length - 1]![1]).toBeGreaterThanOrEqual(g.contactMm[1] + 30 - 1e-9);
    }
  });
  it('one frame holds the first activity at every height', () => {
    const frame = v.blockFrame();
    for (const face of faces) for (const sense of senses) {
      const b = v.blockLayout(v.blockCase(face, sense)).bounds;
      expect(b.left >= frame.left && b.right <= frame.right && b.bottom >= frame.bottom && b.top <= frame.top).toBe(true);
    }
  });
  it('a pivot below the face has a lever cranked above the block', () => {
    const g = v.blockLayout(v.blockCase(-80, 'cw'));
    expect(g.leverMm).toEqual([[0, 0], [120, 110], [600, 110]]);
    expect(g.contactMm).toEqual([240, 80]);
  });
  it('the band: both runs are tangent to the drum, the wrap runs clockwise from the pin end, and the thickness follows the tension', () => {
    for (const sense of senses) {
      const input = v.bandCase(sense), g = v.bandLayout(input), c = g.drum.centreMm, r = g.drum.radiusMm;
      for (const run of [g.pinRun, g.leverRun]) {
        expect(gap(c, run.toMm)).toBeCloseTo(r, 8);
        expect(dot(run.toMm, c, run.fromMm)).toBeCloseTo(0, 6);
      }
      expect(g.leverRun.toMm[0]).toBeCloseTo(g.leverRun.fromMm[0], 8);
      expect(g.pinRun.fromMm).toEqual(g.pivotMm);
      for (const p of g.wrap) expect(gap(c, p.atMm)).toBeCloseTo(r, 8);
      const tight = sense === 'cw' ? g.pinRun : g.leverRun, slack = sense === 'cw' ? g.leverRun : g.pinRun;
      expect([tight.label, slack.label]).toEqual(['tight', 'slack']);
      expect(tight.widthMm / slack.widthMm).toBeCloseTo(2.6691170, 6);
      // ψ = 0 is the slack end of the drum
      expect(gap(g.markerMm(0), slack.toMm)).toBeCloseTo(0, 8);
      expect(gap(g.markerMm(input.wrapRad), tight.toMm)).toBeCloseTo(0, 8);
      // clockwise from the pin end: a small step of the wrap turns negatively about the centre
      const from = g.pinRun.toMm, next = g.markerMm(sense === 'cw' ? input.wrapRad - 0.01 : 0.01);
      expect((from[0] - c[0]) * (next[1] - c[1]) - (from[1] - c[1]) * (next[0] - c[0])).toBeLessThan(0);
    }
    expect(() => v.bandLayout({ ...v.bandCase(), wrapRad: 2 })).toThrow('cannot be drawn');
  });
  it('the rope: the weight and the balance hang on opposite sides at the middle of the rope', () => {
    const g = v.ropeLayout(400);
    expect(g.rope.radiusMm).toBeCloseTo(610, 9);
    expect([g.weight.fromMm[0], g.balance.fromMm[0]]).toEqual([g.rope.radiusMm, -g.rope.radiusMm]);
    expect(g.balance.toMm[1]).toBe(g.floorMm);
    expect([g.drum.sense, g.weight.label, g.balance.label]).toEqual(['ccw', 'W = 400 N', 'S = 35.0 N']);
  });
  it('says each drawing in words', () => {
    expect(v.stageText(v.blockCase(700))).toBe('Drum turning counter-clockwise. The brake grips by itself: no pull is needed, and no force or torque value is given.');
    expect(v.stageText(v.blockCase())).toContain('toward the pivot. Normal force 477.9 N; braking torque 26.76 N·m');
    expect(v.stageText(v.bandCase('ccw'))).toContain('tight at the lever end: 600.0 N there, 224.8 N at the pin end');
    expect(v.stageText(v.ropeCase())).toContain('Dead weight 400 N, spring balance 35.0 N.');
  });
});

/** The moment of an arrow about the pivot, counter-clockwise positive, from the drawing's own millimetres. */
const turning = (a: { fromMm: Point; toMm: Point }) => a.fromMm[0] * (a.toMm[1] - a.fromMm[1]) - a.fromMm[1] * (a.toMm[0] - a.fromMm[0]);
const senseOf = (moment: number) => (Math.abs(moment) < 1e-9 ? null : moment > 0 ? 'ccw' : 'cw');

describe('the moments and their senses', () => {
  it('each sense in words is the one the drawn force turns the lever', () => {
    for (const face of [...faces, -80]) for (const sense of senses) {
      const input = v.blockCase(face, sense), d = v.dataOf(input), g = v.blockLayout(input), arrow = (key: string) => g.arrows.find((a) => a.key === key);
      expect(senseOf(turning(arrow('pull')!))).toBe(v.PULL_SENSE);
      if (d.normalForceN === undefined) continue;
      expect(senseOf(turning(arrow('normal')!))).toBe(v.PUSH_SENSE);
      // the friction arrow is drawn 6 mm above the face, so that it can be told from its partner: the moment is taken at the face
      const friction = arrow('frictionOnBlock')!, atFace = { fromMm: [friction.fromMm[0], g.contactMm[1]] as Point, toMm: [friction.toMm[0], g.contactMm[1]] as Point };
      expect(senseOf(turning(atFace)), `${face} ${sense}`).toBe(v.frictionSense(d.frictionRole!));
    }
    // the band's lever end goes up from the lever to the drum, so the band turns the lever the other way from the pull
    const g = v.bandLayout(v.bandCase());
    expect(senseOf(turning({ fromMm: g.leverRun.fromMm, toMm: g.leverRun.toMm }))).toBe(v.PUSH_SENSE);
    expect(senseOf(turning(g.arrows[0]!))).toBe(v.PULL_SENSE);
  });
  it('the moment equation gives its right side from the figures it prints, at every height and either way', () => {
    for (const face of faces) for (const sense of senses) {
      const row = v.blockMore(face, sense).find((r) => r[0].startsWith('Moment equation'))![1];
      const sum = /: ([\d.]+) ([−+]) ([\d.]+) = ([\d.]+) N·m$/.exec(row);
      if (!sum) continue;
      const got = Number(sum[1]) + (sum[2] === '+' ? 1 : -1) * Number(sum[3]);
      expect(got.toFixed(2), row).toBe(sum[4]);
    }
  });
  it('says which way the pin pushes the lever, and every force on the lever taken alone', () => {
    expect([v.pinWords(v.blockCase()), v.pinWords(v.blockCase(40, 'cw')), v.pinWords(v.blockCase(700))]).toEqual(['down and to the right', 'down and to the left', '']);
    // the pin force of the reference (F1)
    const [f1] = casesOf('F1');
    expect(v.leverText(v.blockCase())).toContain(`to the right with ${v.forceText(f1!.expected.pivotForceSizeN as number)}.`);
    expect(v.leverText(v.blockCase())).toContain('Friction on the block, 167.3 N, acts toward the pivot.');
    expect(v.leverText(v.blockCase(700))).toBe('The lever with its block, taken alone. The pull F, 180 N, acts down at the right end. The brake grips by itself, so the model gives no other force.');
  });
});

describe('the change named beside the two torques', () => {
  const torque = (face: number, sense: 'ccw' | 'cw') => v.blockMetrics(face, sense)[0]![1];
  it('names it at every height, either way', () => {
    expect(v.blockChange(40, 'cw')).toBe('With the drum clockwise instead of counter-clockwise, the braking torque is smaller: 23.81 N·m against 26.76 N·m.');
    expect(v.blockChange(40, 'ccw')).toContain('is larger: 26.76 N·m against 23.81 N·m.');
    expect(v.blockChange(0, 'cw')).toBe('With the drum clockwise instead of counter-clockwise, the braking torque is the same: 25.20 N·m.');
    expect(v.blockChange(700, 'ccw')).toContain(`grips by itself: there is no torque value, where it was ${torque(700, 'cw')}.`);
    expect(v.blockChange(700, 'cw')).toContain(`no longer grips by itself: its torque is ${torque(700, 'cw')}.`);
    for (const s of [v.blockChange(40, 'cw'), v.blockChange(0, 'cw'), v.EXPLORED_LINE]) printed(s);
  });
});

describe('when an activity counts as explored', () => {
  const none = { block: [], band: [], tightEnd: false, weights: [] } as const;
  it('A001 asks for both directions at one height and for the 700 mm height', () => {
    const ex = (block: string[]) => v.explored('A001', { ...none, block });
    expect([ex([]), ex(['40:ccw', '40:cw']), ex(['700:ccw', '600:ccw']), ex(['40:ccw', '200:cw', '700:cw'])]).toEqual([false, false, false, false]);
    expect(ex(['40:ccw', '40:cw', '700:ccw'])).toBe(true);
  });
  it('A002 asks for both directions and the marker at both ends; A003 for two weights', () => {
    expect([v.explored('A002', { ...none, band: ['cw', 'ccw'] }), v.explored('A002', { ...none, band: ['cw'], tightEnd: true })]).toEqual([false, false]);
    expect(v.explored('A002', { ...none, band: ['cw', 'ccw'], tightEnd: true })).toBe(true);
    expect([v.explored('A003', { ...none, weights: [400, 400] }), v.explored('A003', { ...none, weights: [400, 600] })]).toEqual([false, true]);
  });
});
