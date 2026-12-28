// F03 view: what the lab prints, words and draws. Printed numbers are compared with the fixtures of the independent reference; the
// rest checks the rules of the view.
import { describe, expect, it } from 'vitest';
import * as view from '../view';
import { casesOf, lessonValue, out, pool, strangers, strings } from './reference';

const L = lessonValue, { DEG } = view;
const t = (x: number) => x.toFixed(2);

describe('rounding', () => {
  it('follows the rules of the topic', () => {
    expect([view.fig(-0.004, 2), view.fig(-0.4, 1), view.fig(8482.3, 0), view.fig(12000, 0), view.fig(189000, 0), view.fig(13856.4, 0)]).toEqual(['0.00', '−0.4', '8482', '12 000', '189 000', '13 856']);
    expect([view.force(266.666), view.force(6000), view.torque(99.994), view.torque(112.57), view.power(999.4), view.power(1128.6), view.percent(3.7037), view.percent(0.0574)])
      .toEqual(['266.7', '6000', '99.99', '112.6', '999 W', '1.13 kW', '3.7', '0.06']);
  });
});

describe('the sentences of the lab', () => {
  it('give both torques with their names, from the fixtures', () => {
    const up = out('F1', 'frictionTorqueNm.uniformPressure'), uw = out('F1', 'frictionTorqueNm.uniformWear');
    expect(view.torquesSentence()).toBe(`Uniform pressure: ${t(up)} N·m. Uniform wear: ${t(uw)} N·m. Uniform pressure gives ${L('preset.percentMore').toFixed(1)} % more.`);
    expect(view.metrics()).toEqual([['Uniform pressure (new faces)', `${t(up)} N·m`], ['Uniform wear (run-in faces)', `${t(uw)} N·m`]]);
  });

  it('say how each assumption presses the face', () => {
    expect(view.pressureSentence({}, 'uniformPressure')).toBe('New faces press evenly: 1.415 MPa everywhere. The friction acts at 46.67 mm.');
    expect(view.pressureSentence({}, 'uniformWear')).toBe('Run-in faces press hardest at the inner edge: 2.122 MPa there, 1.061 MPa at the outer edge. The friction acts at 45.00 mm.');
    expect(view.pressureSentence({ innerRadiusM: 0 }, 'uniformWear')).toBe('With no hole, run-in faces would press without limit at the very centre. The load and the torque are still finite: 18.00 N·m (uniform wear).');
    expect(view.coneSentence({ halfAngleRad: 60 * DEG })).toBe('The cone presses its faces with 13 856 N, more than the 12 000 N load. Uniform pressure: 32.33 N·m. Uniform wear: 31.18 N·m.');
  });

  it('list the states that apply', () => {
    expect(view.stateSentences()).toEqual([view.torquesSentence()]);
    expect(view.stateSentences({}, 'uniformWear')).toEqual([view.pressureSentence({}, 'uniformWear')]);
    const solid = view.stateSentences({ innerRadiusM: 0 });
    expect(solid).toHaveLength(2);
    expect(solid[1]).toBe(view.pressureSentence({ innerRadiusM: 0 }, 'uniformWear'));
    expect(view.stateSentences({ innerRadiusM: 0.055 })[1]).toBe('The ring is narrow: the two answers differ by only 0.06 %.');
    // A flat face written as a cone of half-angle 90° takes the sentences of the flat face.
    expect(view.stateSentences({ halfAngleRad: Math.PI / 2 })).toEqual(view.stateSentences());
    const base = view.inputOf();
    expect(view.stateSentences({ ...base, speedRevPerMin: 0 })[1]).toBe(view.REST_SENTENCE);
    expect(view.stateSentences({ ...base, mu: 0 })).toEqual([view.SMOOTH_SENTENCE]);
    expect(view.stateSentences({ ...base, collars: 2 })[1]).toBe(`2 collars share the load: ${L('two.pressure').toFixed(3)} MPa on each. The total friction torque is the same as with one collar.`);
  });

  it('describe the stage in words', () => {
    expect(view.stageText()).toBe('Collar from 30 to 60 mm. Uniform pressure: 1.415 MPa everywhere, friction radius 46.7 mm, 28.00 N·m. Uniform wear: 2.122 MPa at the inner edge, 1.061 MPa at the outer edge, friction radius 45.0 mm, 27.00 N·m.');
    expect(view.stageText({ innerRadiusM: 0 })).toContain('Solid face of 60 mm radius.');
    expect(view.stageText({ innerRadiusM: 0 })).toContain('Uniform wear: no limit at the centre, 0.531 MPa at the outer edge');
    expect(view.stageText({ halfAngleRad: 30 * DEG })).toContain('Cone with a half-angle of 30°');
  });
});

describe('the tables of More', () => {
  it('the thin ring, against the fixtures', () => {
    expect(view.ringRows().map((r) => r[0])).toEqual(['30 mm', '40 mm', '46.67 mm', '50 mm', '60 mm']);
    ['r30', 'r40', 'friction', 'r50', 'r60'].forEach((tag, i) => {
      expect(view.ringRows()[i]!.slice(1)).toEqual([`${L(`ring.${tag}.upLoad`).toFixed(1)} N`, `${t(L(`ring.${tag}.upTorque`))} N·m`, `${L(`ring.${tag}.uwLoad`).toFixed(1)} N`, `${t(L(`ring.${tag}.uwTorque`))} N·m`]);
    });
  });

  it('the sweep of the hole, against the twelve fixture cases', () => {
    expect(casesOf('F5')).toHaveLength(12);
    view.sweepRows().forEach((row, i) => {
      const mm = 5 * i, up = out('F5', 'frictionTorqueNm.uniformPressure', i), uw = out('F5', 'frictionTorqueNm.uniformWear', i), more = L(`sweep.ri${mm}.percentMore`);
      expect(row).toEqual([`${mm} mm`, `${t(up)} N·m`, `${t(uw)} N·m`, `${more.toFixed(more < 1 ? 2 : 1)} %`]);
      expect(view.ratioPoints()[i]!.ratio).toBeCloseTo(out('F5', 'torqueRatio', i), 12);
      expect(view.ratioPoints()[i]!.k).toBeCloseTo(L(`sweep.ri${mm}.radiusRatio`), 12);
    });
  });

  it('the two cones', () => {
    expect(view.coneRows()).toEqual([
      { deg: 60, normal: '13 856 N', uniformPressure: '32.33 N·m', uniformWear: '31.18 N·m' },
      { deg: 30, normal: '24 000 N', uniformPressure: '56.00 N·m', uniformWear: '54.00 N·m' },
    ]);
  });

  it('every number of their lines is in the reference', () => {
    const allowed = [...pool(['F1', 'F2', 'F6', 'F7'], ['strip', 'preset', 'ring']), 30, 40, 45, 50, 60, 1];
    for (const id of ['A001', 'A002', 'A003'] as const) expect(strangers(view.moreLines(id), allowed)).toEqual([]);
    expect(strangers(view.rigLines(), pool(['F1']))).toEqual([]);
    expect(view.stripMarkLine()).toBe('2.122 MPa at 30 mm, 1.592 MPa at 40 mm, 1.415 MPa at 45 mm, 1.273 MPa at 50 mm, 1.061 MPa at 60 mm.');
  });
});

describe('the pressure strip', () => {
  it('runs from edge to edge and stays inside the scale of its activity', () => {
    const points = view.stripPoints();
    expect(points).toHaveLength(view.EXPORT_INTERVALS + 1);
    expect([points[0]!.radiusMm, points.at(-1)!.radiusMm]).toEqual([30, 60]);
    for (const p of points) expect(Math.max(p.uniformPressureMPa, p.uniformWearMPa!)).toBeLessThanOrEqual(view.STRIP_TOP_MPA.A001);
    for (const innerRadiusM of view.SWEEP_RADII_M.slice(1)) for (const p of view.stripPoints({ innerRadiusM })) expect(Math.max(p.uniformPressureMPa, p.uniformWearMPa!)).toBeLessThanOrEqual(view.STRIP_TOP_MPA.A003);
  });

  it('has no value at the centre of a face with no hole, and leaves the scale near it', () => {
    const points = view.stripPoints({ innerRadiusM: 0 });
    expect(points[0]!.uniformWearMPa).toBeNull();
    expect(points[1]!.uniformWearMPa!).toBeGreaterThan(view.STRIP_TOP_MPA.A003);
  });
});

describe('the activities', () => {
  const { uniformPressure: up, uniformWear: uw } = { uniformPressure: 'uniformPressure', uniformWear: 'uniformWear' } as const;

  it('start as the topic says', () => {
    expect(Object.values(view.ACTIVITIES).map((a) => [a.id, a.chooses, a.handle?.start ?? null, a.startShown])).toEqual([['A001', true, null, null], ['A002', true, 30, up], ['A003', false, 30, null]]);
  });

  it('the first is explored after both choices, and each choice has its sentence', () => {
    expect(view.explored('A001', [{ shown: up }])).toBe(false);
    expect(view.explored('A001', [{ shown: up }, { shown: uw }])).toBe(true);
    expect(view.observation('A001', [{ shown: up }])).toBe('New faces press evenly: 1.415 MPa everywhere.');
    expect(view.observation('A001', [{ shown: up }, { shown: uw }])).toBe('Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge: 2.122 MPa against 1.061 MPa.');
    expect(view.observation('A001', [])).toBe('');
  });

  it('the second is explored after the ring has been in both halves under one assumption', () => {
    const inHole = { shown: up, ringRadiusM: 0.035 }, outside = { shown: up, ringRadiusM: 0.055 };
    expect(view.explored('A002', [inHole, { shown: uw, ringRadiusM: 0.055 }])).toBe(false);
    expect(view.observation('A002', [inHole])).toBe('');
    expect(view.observation('A002', [inHole, outside])).toBe(view.RING_FOUND);
  });

  it('the third is explored after no hole and the largest hole', () => {
    expect(view.observation('A003', [{ innerRadiusM: 0.055 }])).toBe('');
    expect(view.observation('A003', [{ innerRadiusM: 0.055 }, { innerRadiusM: 0 }])).toBe(view.HOLE_FOUND);
  });
});

describe('the drawing', () => {
  it('draws the face to scale, with friction against the turning', () => {
    const scene = view.ringScene({}, 0.04), u = view.RING_STAGE.unitsPerMm, [cx, cy] = view.RING_STAGE.centre;
    expect([scene.inner, scene.outer, scene.thinRing!.radius]).toEqual([30 * u, 60 * u, 40 * u]);
    expect(scene.frictionRadii.map((r) => r.radius / u)).toEqual([expect.closeTo(1000 * out('F1', 'frictionRadiusM.uniformPressure'), 9), expect.closeTo(1000 * out('F1', 'frictionRadiusM.uniformWear'), 9)]);
    // The shaft turns anticlockwise on the screen (y downward), so each friction arrow has a clockwise moment about the centre.
    for (const a of scene.frictionArrows) expect((a.from[0] - cx) * (a.to[1] - a.from[1]) - (a.from[1] - cy) * (a.to[0] - a.from[0])).toBeGreaterThan(0);
    expect(view.ringScene({ innerRadiusM: 0 }).inner).toBe(0);
    expect(view.ringScene().thinRing).toBeNull();
  });

  it('makes the torque bars proportional to the torque for each millimetre', () => {
    const [up, uw] = view.torqueBars(0.06);
    expect(up!.length).toBeCloseTo(L('ring.r60.upTorque') * view.TORQUE_STRIP.unitsPerNm, 9);
    expect(uw!.length).toBeCloseTo(L('ring.r60.uwTorque') * view.TORQUE_STRIP.unitsPerNm, 9);
  });

  it('draws the cone with its half-angle and its arrows to one scale', () => {
    const scene = view.coneScene(60 * DEG), [face] = scene.faces, dx = face!.from[0] - face!.to[0], dy = face!.to[1] - face!.from[1];
    expect(Math.atan2(dx, dy) / DEG).toBeCloseTo(60, 9);
    expect(scene.load.to[1] - scene.load.from[1]).toBeCloseTo(12000 * view.UNITS_PER_N, 9);
    expect(scene.normals).toHaveLength(2);
    for (const a of scene.normals) {
      const nx = a.to[0] - a.from[0], ny = a.to[1] - a.from[1];
      expect(Math.hypot(nx, ny)).toBeCloseTo((out('F6', 'normalForceN') / 2) * view.UNITS_PER_N, 6);
      // At right angles to the face, and pointing up into the shaft.
      const side = Math.sign(a.to[0] - view.CONE_STAGE.centreX);
      expect(nx * side * dx - ny * dy).toBeCloseTo(0, 6);
      expect(ny).toBeLessThan(0);
    }
    expect(scene.labels.normal).toBe('normal force, 13 856 N in all');
    expect(view.coneScene().normals).toEqual([]);
    expect(view.coneScene().faces[0]!.from[1]).toBeCloseTo(view.coneScene().faces[0]!.to[1], 9);
    for (const deg of [30, 60, 90]) {
      const s = view.coneScene(deg * DEG);
      for (const [x, y] of [...s.shaft, s.load.from, ...s.normals.flatMap((a) => [a.from, a.to])]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(view.CONE_STAGE.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(view.CONE_STAGE.height);
      }
    }
  });
});

describe('the table under the pressure graph', () => {
  const lesson = (r: number, key: 'up' | 'uw') => L(`strip.r${r}.${key}`).toFixed(3);

  it('lists the curves that are drawn and no other, with the pressures of the reference', () => {
    const both = view.stripTable();
    expect(both.columns).toEqual(['Radius (mm)', 'Uniform pressure (MPa)', 'Uniform wear (MPa)']);
    expect(both.rows.map((r) => r[0])).toEqual(['30', '35', '40', '45', '50', '55', '60']);
    for (const r of [30, 40, 45, 50, 60]) expect(both.rows.find((row) => row[0] === String(r))).toEqual([String(r), lesson(r, 'up'), lesson(r, 'uw')]);
    const one = view.stripTable({}, ['uniformPressure']);
    expect(one.columns).toEqual(['Radius (mm)', 'Uniform pressure (MPa)']);
    expect(one.rows.every((row) => row.length === 2 && row[1] === lesson(30, 'up'))).toBe(true);
  });

  it('has a row for each edge and for the thin ring, and says where the pressure has no limit', () => {
    expect(view.stripTableRadiiMm({ innerRadiusM: 0.055 })).toEqual([55, 60]);
    expect(view.stripTableRadiiMm({ innerRadiusM: 0.03 }, 0.042)).toEqual([30, 35, 40, 42, 45, 50, 55, 60]);
    const solid = view.stripTable({ innerRadiusM: 0 });
    expect(solid.rows[0]).toEqual(['0', L('solid.up').toFixed(3), view.NO_LIMIT]);
    expect(solid.rows.at(-1)).toEqual(['60', L('solid.up').toFixed(3), L('solid.uwEdge').toFixed(3)]);
  });
});

describe('figures and links', () => {
  it('have a title and words in place of each picture, with no broken text', () => {
    for (const [key, figure] of Object.entries(view.figureTexts())) {
      expect(figure.title.length, key).toBeGreaterThan(0);
      expect(figure.alt.length, key).toBeGreaterThan(0);
      for (const text of strings(figure, [])) expect(text, key).not.toMatch(/undefined|NaN|Infinity/);
    }
  });

  it('open the lab only for the two worked problems it can show, and say when the numbers differ', () => {
    expect(view.LAB_LINKS.map((l) => [l.problemId, l.activity, l.innerRadiusM, l.note === ''])).toEqual([['F03-P001', 'A002', 0.03, true], ['F03-P002', 'A001', 0, false]]);
  });
});
