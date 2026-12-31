// F08 view data: rounding, the sentences of the manuscript, the values of the activities against draft/fixtures.json (written by the
// Python reference) and the geometry of the drawings.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as v from '../view';
import type { Point } from '../view';

type Case = { inputs: Record<string, unknown>; query?: { chiRad: number }; expected: Record<string, unknown> };
const casesOf = (id: string): Case[] => { const f = (file.fixtures as unknown as (Case & { id: string; cases?: Case[] })[]).find((x) => x.id === 'F08-' + id)!; return f.cases ?? [f]; };
const manuscript = readFileSync(new URL('../draft/content.md', import.meta.url), 'utf8').replace(/\*\*/g, '').replace(/’/g, "'");
const printed = (s: string) => expect(manuscript).toContain(s.replace(/’/g, "'"));
const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const preset = v.driveCase(), tooth = v.toothRad(17);

describe('numbers on the page', () => {
  it('rounds a half up, keeps a true minus sign and never shows minus zero', () => {
    expect([v.fig(222.65, 1), v.fig(-0.004, 2), v.fig(-0.005, 3), v.trimmed(85, 1), v.trimmed(27.5, 1)]).toEqual(['222.7', '0.00', '−0.005', '85', '27.5']);
    expect([v.pitchText(0.015875), v.pitchText(0.0127), v.riseNumber(0.000735517692046111), v.riseNumber(0.0123)]).toEqual(['15.875 mm', '12.7 mm', '0.74', '12.3']);
  });
  it('the preset is that of the Experiment', () => {
    const want = casesOf('F1')[0]!.inputs;
    expect([preset.pitchM, preset.driverTeeth, preset.drivenTeeth, preset.lengthMode]).toEqual([want.pitchM, want.driverTeeth, want.drivenTeeth, 'none']);
    expect(preset.driverSpeedRadS).toBeCloseTo(want.driverSpeedRadS as number, 12);
    expect(v.driveCase({ sense: 'cw' }).driverSpeedRadS).toBeCloseTo(-(want.driverSpeedRadS as number), 12);
  });
  it('the states on screen are the reference queries', () => {
    for (const c of casesOf('F2')) {
      const q = v.poseOf(preset, c.query!.chiRad);
      expect(q.chainSpeedMPerS).toBeCloseTo(c.expected.chainSpeedMPerS as number, 9);
      expect(q.carryingPinHeightM).toBeCloseTo(c.expected.carryingPinHeightM as number, 9);
      expect(q.strandDisplacementM).toBeCloseTo(c.expected.strandDisplacementM as number, 9);
    }
  });
});

describe('sentences and tables are those of the manuscript', () => {
  it('the observations', () => {
    printed(v.motionSentence(preset));
    printed(v.compareSentence());
    printed(v.countedSentence());
    printed(v.lengthSentence(v.centresCase(500)));
    printed(v.TEETH_LIMIT_MESSAGE); printed(v.CENTRES_LIMIT_MESSAGE); printed(v.PLOT_AXIS_WORDS);
    printed(v.stageText(preset, 0.75 * tooth));
    for (const s of [...v.INSTRUCTIONS, ...v.REMEMBER, ...v.ACTIVITY_TITLES]) printed(s);
    for (const g of v.GUESSES) { printed(g.task); printed(g.options.join(' / ')); }
  });
  it('says the rest, the too short chain and the odd number of links', () => {
    expect(v.motionSentence(v.driveCase({ rpm: 0 }))).toBe('The sprocket is not turning, so the chain is still. Its pitch circle is 86.4 mm across.');
    expect(v.lengthSentence(v.linksCase(46))).toBe('46 links will not go round both sprockets. Even with the sprockets touching, the chain needs more than 46.32 pitches.');
    expect(v.lengthSentence(v.linksCase(92))).toBe('92 links: set the shafts 509.2 mm apart.');
    expect(v.lengthSentence(v.linksCase(91))).toContain('An odd number of links needs one special cranked link.');
    expect(v.lengthSentence(v.centresCase(100))).toBe('The sprockets would touch. Move the shafts apart.');
    expect(v.stageText(v.driveCase({ sense: 'cw' }), 0)).toContain('Driver turning clockwise. The carrying pin is 10.6° before the bottom.');
    expect(v.stageText(v.driveCase({ rpm: 0 }), v.toothRad(17) / 2)).toBe('Driver at rest. The carrying pin is at the top. The chain is still.');
  });
  it('the table of one tooth', () => {
    for (const row of v.toothTable()) printed(`| ${row.turned} | ${row.pin} | ${row.moved} | ${row.speed} | ${row.height} |`);
  });
  it('the table of the three distances', () => {
    for (const row of v.centresTable()) printed(`| ${row.wanted} | ${row.pitches} | ${row.links} | ${row.apart} |`);
    expect(v.centresTable()).toHaveLength(v.EXPERIMENT.centreChoicesMm.length);
  });
  it('the comparison of 9, 17 and 25 teeth, and the ripple table', () => {
    const [a, b, c] = v.compareTable();
    for (const [label, key] of [['Pitch-circle diameter', 'diameter'], ['Greatest chain speed', 'greatest'], ['Least chain speed', 'least'], ['Ripple', 'ripple'], ['Rise and fall', 'rise'], ['Ripples a second', 'rate']] as const)
      printed(`| ${label} | ${a![key]} | ${b![key]} | ${c![key]} |`);
    printed(`${a!.mean.replace(' m/s', '')}, ${b!.mean.replace(' m/s', '')} and ${c!.mean}`);
    printed(`| Teeth | ${v.rippleTable().map(([z]) => z).join(' | ')} |`);
    printed(`| Ripple (%) | ${v.rippleTable().map(([, r]) => r).join(' | ')} |`);
  });
  it('the given pitch and speed, and the lines said while results wait', () => {
    expect(v.givenRows()).toEqual([['Chain pitch', '15.875 mm'], ['Driver speed', '300 rev/min, counter-clockwise']]);
    printed(v.startSentence());
    for (const s of v.WAITING_WORDS) printed(s);
  });
  it('More', () => {
    const polygon = v.polygonMore();
    expect(polygon.map(([, value]) => value).slice(1)).toEqual(['1.349 m/s', '0.0118 s', '1.18 s']);
    expect(v.polygonMore(v.driveCase({ rpm: 0 }))).toHaveLength(2);
    expect(v.countMore().map(([, value]) => value)).toEqual(['86.4 and 192.2 mm', '2.225', '2.235', '134.2 rev/min', '134.8 rev/min', '1270.0 mm', '1460.5 mm', '1651.0 mm', '139.3 mm', '46.32']);
    const touching = casesOf('F6')[0]!.expected;
    expect(v.countMore().slice(-2).map(([, value]) => value)).toEqual([(1000 * (touching.touchingCentreDistanceM as number)).toFixed(1), (touching.touchingPitches as number).toFixed(2)].map((n, i) => (i ? n : `${n} mm`)));
    expect(v.readout(preset, tooth / 2)).toEqual([['Carrying pin', 'at the top'], ['Chain has moved', '7.94 mm'], ['Chain speed', '1.357 m/s'], ['Pin height above the centre', '43.20 mm']]);
  });
});

describe('traces', () => {
  it('runs over three teeth as a share of the greatest speed, one dip for each tooth', () => {
    const trace = v.speedTrace(preset), per = v.EXPERIMENT.plotPointsPerTooth;
    expect(trace).toHaveLength(v.EXPERIMENT.plotTeeth * per + 1);
    expect(trace.at(-1)!.chiRad).toBeCloseTo(3 * tooth, 12);
    for (let k = 0; k <= 3; k++) expect(trace[k * per]!.share).toBeCloseTo(Math.cos(Math.PI / 17), 12);
    for (let k = 0; k < 3; k++) expect(trace[k * per + per / 2]!.share).toBeCloseTo(1, 12);
    for (const t of trace) expect(t.share).toBeGreaterThanOrEqual(v.EXPERIMENT.plotShareAxis[0]);
  });
  it('stays on the fixed axis for every offered number of teeth', () => {
    for (const z1 of v.EXPERIMENT.teethChoices) for (const t of v.speedTrace(v.driveCase({ z1 }))) expect(t.share).toBeGreaterThan(v.EXPERIMENT.plotShareAxis[0]);
  });
});

describe('the speed plot so far, and its table', () => {
  const trace = v.speedTrace(preset), nine = v.speedTrace(v.driveCase({ z1: 9 }));
  it('goes only as far as the sprocket has been turned, 20 points a tooth', () => {
    expect(v.traceUpTo(trace, 0)).toHaveLength(1);
    expect(v.traceUpTo(trace, 0.1)).toHaveLength(3);
    expect(v.traceUpTo(trace, 1)).toHaveLength(21);
    expect(v.traceUpTo(trace, 3)).toHaveLength(61);
  });
  it('says the dip only of a whole trace, and names the earlier trace', () => {
    const part = v.traceSummary({ teeth: 17, points: v.traceUpTo(trace, 0.1) }, false, null);
    expect(part).not.toMatch(/dips|1\.70|98\.30/);
    expect(v.traceSummary({ teeth: 17, points: trace }, true, null)).toContain('With 17 teeth it dips to 98.30 %.');
    expect(v.traceSummary({ teeth: 17, points: trace }, true, { teeth: 9, points: nine })).toContain('The earlier trace, with 9 teeth, dips to 93.97 %.');
  });
  it('has the reference speeds at the quarters of the first tooth, and empty cells for what is not drawn', () => {
    const table = v.traceTable({ teeth: 17, points: trace }, null);
    expect(table.columns).toEqual(['Teeth turned', 'Speed, 17 teeth', 'Share, 17 teeth']);
    expect(table.rows).toHaveLength(61);
    for (const [i, c] of casesOf('F2').slice(0, 5).entries())
      expect(table.rows[5 * i]).toEqual([['0', '0.25', '0.5', '0.75', '1'][i], `${(c.expected.chainSpeedMPerS as number).toFixed(3)} m/s`, expect.stringMatching(/ %$/)]);
    const both = v.traceTable({ teeth: 9, points: v.traceUpTo(nine, 0) }, { teeth: 17, points: trace });
    expect(both.rows).toHaveLength(61);
    expect([both.rows[0]!.length, both.rows[60]!.slice(1, 3)]).toEqual([5, ['', '']]);
  });
});

describe('export tables', () => {
  const col = <T>(columns: readonly string[], row: readonly T[], name: string): T => row[columns.indexOf(name)]!;
  it('have the columns of the specification', () => {
    const spec = readFileSync(new URL('../SSOT.md', import.meta.url), 'utf8');
    for (const columns of [v.RUN_COLUMNS, v.QUERY_COLUMNS]) expect(spec).toContain('`' + columns.join(',') + '`');
  });
  it('the query table: one tooth in 100 intervals, then the cursor, with the reference values', () => {
    const rows = v.exportRows(preset, 0.75 * tooth);
    expect(rows).toHaveLength(v.EXPERIMENT.exportIntervals + 2);
    for (const row of rows) expect(row).toHaveLength(v.QUERY_COLUMNS.length);
    expect([rows[0]![0], rows[100]![0], rows.at(-1)![0]]).toEqual([0, 100, 'cursor']);
    // rows 0, 25, 50, 75 and 100 are the reference queries at the quarters of a tooth
    for (const [i, c] of casesOf('F2').slice(0, 5).entries()) {
      const row = rows[25 * i]!;
      for (const [name, key] of [['psi_rad', 'psiRad'], ['strand_displacement_m', 'strandDisplacementM'], ['chain_speed_m_s', 'chainSpeedMPerS'], ['carrying_pin_height_m', 'carryingPinHeightM']] as const)
        expect(col(v.QUERY_COLUMNS, row, name), `${name} ${i}`).toBeCloseTo(c.expected[key] as number, 9);
      expect(col(v.QUERY_COLUMNS, row, 'status')).toBe('valid');
    }
    expect([col(v.QUERY_COLUMNS, rows[100]!, 'teeth_turned'), col(v.QUERY_COLUMNS, rows.at(-1)!, 'chi_rad')]).toEqual([1, 0.75 * tooth]);
  });
  it('the query table of a drive that is not solved has empty cells and the reason, never a number', () => {
    const [row] = v.exportRows(v.driveCase({ z1: 6 }), 0);
    expect(row!.slice(2, 7)).toEqual(['', '', '', '', '']);
    expect([col(v.QUERY_COLUMNS, row!, 'status'), col(v.QUERY_COLUMNS, row!, 'reason')]).toEqual(['unsupported', expect.stringContaining('no drive to turn')]);
  });
  it('the run table: the reference values, and empty length cells with the reason', () => {
    const want = casesOf('F6')[0]!.expected, ok = v.runRow(1, 'abc', v.centresCase(500)), short = v.runRow(2, 'def', v.linksCase(46));
    for (const row of [ok, short]) expect(row).toHaveLength(v.RUN_COLUMNS.length);
    expect(col(v.RUN_COLUMNS, ok, 'centre_distance_m')).toBe(0.5);
    expect(col(v.RUN_COLUMNS, ok, 'links')).toBe('');
    expect(col(v.RUN_COLUMNS, ok, 'pitches_short_formula')).toBeCloseTo(want.pitchesShortFormula as number, 9);
    expect(col(v.RUN_COLUMNS, ok, 'links_chosen')).toBe(want.linksChosen);
    expect(col(v.RUN_COLUMNS, ok, 'centre_distance_for_links_m')).toBeCloseTo(want.centreDistanceForLinksM as number, 9);
    expect([col(v.RUN_COLUMNS, ok, 'status'), col(v.RUN_COLUMNS, ok, 'reason')]).toEqual(['valid', '']);
    expect([col(v.RUN_COLUMNS, short, 'links'), col(v.RUN_COLUMNS, short, 'links_chosen'), col(v.RUN_COLUMNS, short, 'chain_length_m'), col(v.RUN_COLUMNS, short, 'centre_distance_for_links_m')]).toEqual([46, '', '', '']);
    expect([col(v.RUN_COLUMNS, short, 'status'), col(v.RUN_COLUMNS, short, 'reason')]).toEqual(['infeasible', expect.stringContaining('46 links will not go round')]);
    expect(col(v.RUN_COLUMNS, short, 'chain_speed_max_m_s')).toBeCloseTo(casesOf('F1')[0]!.expected.chainSpeedMaxMPerS as number, 9);
  });
  it('gives the sampling of one tooth', () => {
    expect(v.samplingOf(preset)).toEqual({ coordinate: 'chi', unit: 'rad', start: 0, end: tooth, intervals: 100, endpointsIncluded: true });
  });
});

describe('drawings', () => {
  it.each([['ccw'], ['cw']] as const)('the driver turning %s: pins one pitch apart on the pitch circle, the carrying pin at the start of the strand', (sense) => {
    const p = v.driveCase({ sense });
    for (const chi of [0, 0.4 * tooth, 2.3 * tooth, 2 * Math.PI]) {
      const s = v.sprocketLayout(p, chi);
      expect(s.pinsMm).toHaveLength(17);
      for (const pin of s.pinsMm) expect(Math.hypot(...pin)).toBeCloseTo(s.pitchRadiusMm, 9);
      expect(gap(s.pinsMm[0]!, s.pinsMm[1]!)).toBeCloseTo(15.875, 9);
      expect(gap(s.carrierMm, s.strandMm[0]!)).toBeCloseTo(15.875, 9);
      expect(s.carrierMm[1]).toBeCloseTo(s.strandMm[0]![1], 9);
      expect(Math.sign(s.carrierMm[1])).toBe(sense === 'ccw' ? 1 : -1);
      const [pinArrow, along] = s.arrows;
      // the velocity is at right angles to the radius, and its part along the chain is the model's chain speed, moving toward the driver
      const vx = pinArrow!.toMm[0] - pinArrow!.fromMm[0], vy = pinArrow!.toMm[1] - pinArrow!.fromMm[1];
      expect(vx * s.carrierMm[0] + vy * s.carrierMm[1]).toBeCloseTo(0, 8);
      expect(along!.toMm[0] - along!.fromMm[0]).toBeCloseTo(vx, 9);
      expect(vx).toBeLessThan(0);
      // counter-clockwise turns the top to the left; clockwise turns the bottom to the left
      expect(Math.sign(s.carrierMm[0] * vy - s.carrierMm[1] * vx)).toBe(sense === 'ccw' ? 1 : -1);
      expect(s.gauge.heightMm).toBeGreaterThanOrEqual(-1e-9);
      expect(s.gauge.heightMm).toBeLessThanOrEqual(s.gauge.fullMm + 1e-9);
    }
  });
  it('the gauge is at the bottom at a change of pin and full at the top, twenty times the rise', () => {
    expect(v.sprocketLayout(preset, 0).gauge.heightMm).toBeCloseTo(0, 9);
    const top = v.sprocketLayout(preset, tooth / 2).gauge;
    expect(top.heightMm).toBeCloseTo(top.fullMm, 9);
    expect(top.fullMm / v.EXPERIMENT.gaugeMagnification).toBeCloseTo(1000 * (casesOf('F1')[0]!.expected.strandRiseM as number), 9);
    expect(v.sprocketLayout(v.driveCase({ rpm: 0 }), 0).arrows).toEqual([]);
  });
  it('the two sprockets stand at the distance for whole links, or unmarked before a distance is chosen', () => {
    const open = v.driveLayout(preset), chosen = v.driveLayout(v.centresCase(600));
    expect([open.centres.label, chosen.centres.label]).toEqual(['C', '604.9 mm']);
    expect(open.centres.distanceMm).toBeCloseTo(1000 * (casesOf('F6')[0]!.expected.centreDistanceForLinksM as number), 9);
    for (const s of [chosen.driver, chosen.driven]) {
      expect(s.pinsMm).toHaveLength(s.teeth);
      for (const pin of s.pinsMm) expect(gap(pin, s.centreMm)).toBeCloseTo(s.pitchRadiusMm, 9);
      expect(s.chainPinsMm.length).toBeGreaterThan(s.teeth / 2 - 1);
      expect(s.chainPinsMm.length).toBeLessThan(s.teeth / 2 + 2);
    }
    expect(Math.max(...chosen.driver.chainPinsMm.map((q) => q[0]))).toBeLessThan(1e-5);
    expect(Math.min(...chosen.driven.chainPinsMm.map((q) => q[0]))).toBeGreaterThan(chosen.centres.distanceMm - 1e-5);
  });
  it('still draws a chain that cannot be had, with no distance written', () => {
    for (const p of [v.linksCase(40), v.centresCase(100)]) expect(v.driveLayout(p).centres.label).toBe('C');
  });
  it('tells the teeth only of a counted sprocket', () => {
    expect(v.countStageText({ driver: false, driven: false })).not.toMatch(/17|38/);
    expect(v.countStageText({ driver: true, driven: false })).toContain('The driver has 17 teeth.');
  });
});

describe('the strip beside the stage, and the change of number of teeth', () => {
  const of = (id: string, at: number, key: string) => casesOf(id)[at]!.expected[key] as number;
  it('says the chain speed once turned, and the greatest, least and ripple only when they may be said', () => {
    expect(v.stripRows(preset, 0, false, false)).toEqual([]);
    expect(v.stripRows(preset, 0, false, true)).toEqual([['Greatest speed', `${of('F1', 0, 'chainSpeedMaxMPerS').toFixed(3)} m/s`], ['Least speed', `${of('F1', 0, 'chainSpeedMinMPerS').toFixed(3)} m/s`], ['Ripple', `${(100 * of('F1', 0, 'rippleShare')).toFixed(2)} %`]]);
    expect(v.stripRows(preset, 0, true, false).map(([name]) => name)).toEqual(['Chain speed now', 'Carrying pin', 'Chain has moved', 'Pin height above the centre']);
    expect(v.stripRows(preset, 0, true, true)).toHaveLength(7);
  });
  it('says each count as it is made, the driven speed after both and the links of the distance chosen', () => {
    expect(v.countRows({ driver: false, driven: false }, null)).toEqual([]);
    expect(v.countRows({ driver: false, driven: true }, null)).toEqual([['Driven teeth', '38']]);
    expect(v.countRows({ driver: true, driven: true }, 500)).toEqual([['Driver teeth', '17'], ['Driven teeth', '38'], ['Driven speed', `${(of('F1', 0, 'drivenSpeedRadS') * 30 / Math.PI).toFixed(1)} rev/min`], ['Links', String(of('F6', 0, 'linksChosen'))]]);
  });
  it('names the change, with the ripples only when asked for', () => {
    const pc = (id: string, at = 0) => (100 * of(id, at, 'rippleShare')).toFixed(2);
    expect(v.changeSentence(17, 9, false)).toBe('Compared with 17 teeth, you now have 9.');
    expect(v.changeSentence(17, 9, true)).toBe(`Compared with 17 teeth, you now have 9. The ripple was ${pc('F1')} % and is now ${pc('F3')} %.`);
    printed(v.changeSentence(17, 9, false));
    printed('The ripple was 1.70 % and is now 6.03 %.');
  });
  it('has the steps, equations and notes of More in the manuscript', () => {
    for (let i = 0; i < 3; i++) for (const step of v.stepsFor(i, 'Play')) printed(step);
    for (const list of v.EQUATIONS) for (const e of list) printed(e);
    for (const s of [v.TOOTH_FORM_NOTE, v.RIPPLE_NOTE, v.MEAN_NOTE, v.ROOM_NOTE, v.EXPLORED_LINE]) printed(s);
    expect(v.stepsFor(0, 'Step a whole tooth')[3]).toContain('Press Step a whole tooth');
    // the steps of the first activity end where they say: five steps bring the pin to the top
    expect(v.poseOf(preset, 5 * v.stepRad(17)).psiRad).toBeCloseTo(0, 12);
  });
});

describe('the sketched teeth and the drawings of the lesson', () => {
  const radiusOf = (q: Point, centre: Point = [0, 0]) => gap(q, centre);
  it.each([['ccw'], ['cw']] as const)('one tooth between two pins, clear of the pins, the driver turning %s', (sense) => {
    const s = v.sprocketLayout(v.driveCase({ sense }), 0.4 * tooth), R = s.pitchRadiusMm, pitch = 15.875;
    expect(s.teethMm).toHaveLength(4 * 17);
    expect(s.teethMm.filter((q) => radiusOf(q) > R)).toHaveLength(2 * 17);
    // no corner of the outline lies within a drawn pin
    for (const pin of s.pinsMm) for (const q of s.teethMm) expect(gap(pin, q)).toBeGreaterThan(0.16 * pitch);
    const { middlesRad } = v.toothSketch([0, 0], R, s.pinsMm, pitch);
    for (const a of middlesRad) for (const pin of s.pinsMm) expect(gap(pin, [R * Math.cos(a), R * Math.sin(a)])).toBeGreaterThan(0.45 * pitch);
  });
  it('marks one side one pitch long, sets the crossed arc outside it and halves the angle of one tooth', () => {
    const l = v.pitchLayout(), [a, b] = l.sideMm;
    expect(gap(a, b)).toBeCloseTo(15.875, 9);
    expect(l.halfAngleRad).toBeCloseTo(Math.PI / 17, 12);
    expect(gap(l.middleMm, [0, 0])).toBeCloseTo(l.pitchRadiusMm * Math.cos(Math.PI / 17), 9);
    for (const q of l.arcMm) expect(radiusOf(q)).toBeGreaterThan(Math.max(...l.teethMm.map((t) => radiusOf(t))));
    expect(radiusOf(l.arcMm[0]!) * 2 * Math.PI / 17).toBeGreaterThan(gap(a, b));
    expect(Math.atan2(l.arcMm[0]![1], l.arcMm[0]![0])).toBeCloseTo(Math.atan2(a[1], a[0]), 9);
    for (const q of l.pitchMark.lineMm) expect(radiusOf(q)).toBeLessThan(l.pitchRadiusMm);
  });
  it('stands the three sprockets apart at one pitch, and numbers every tooth of one sprocket from the top', () => {
    const three = v.threeLayout();
    expect(three.map((w) => w.teeth)).toEqual([9, 17, 25]);
    for (const [i, w] of three.entries()) {
      expect(2 * w.pitchRadiusMm).toBeCloseTo(1000 * [casesOf('F3')[0]!, casesOf('F1')[0]!, casesOf('F3')[1]!].map((c) => (c.expected.pitchDiameterM as number[])[0]!)[i]!, 6);
      if (i) expect(w.centreMm[0] - three[i - 1]!.centreMm[0]).toBeGreaterThan(w.pitchRadiusMm + three[i - 1]!.pitchRadiusMm + 2 * 0.32 * 15.875);
    }
    for (const [which, z] of [['driver', 17], ['driven', 38]] as const) {
      const l = v.numberedLayout(which);
      expect(l.numbers.map((x) => x.n)).toEqual(Array.from({ length: z }, (_, i) => i + 1));
      // counter-clockwise from the first tooth past the top, one tooth apart
      const turn = l.numbers.map((x) => ((x.angleRad - Math.PI / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI));
      expect(turn[0]).toBeLessThan((2 * Math.PI) / z);
      for (let i = 1; i < z; i++) expect(turn[i]! - turn[i - 1]!).toBeCloseTo((2 * Math.PI) / z, 9);
    }
  });
  it('puts one pin of the driver at its top for the drawing of the carrying pin', () => {
    const l = v.driveLayout(preset, tooth / 2);
    expect(l.driver.carrierMm[0]).toBeCloseTo(0, 9);
    expect(l.driver.carrierMm[1]).toBeCloseTo(l.driver.pitchRadiusMm, 9);
  });
});
