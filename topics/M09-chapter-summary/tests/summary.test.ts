// The Chapter 1 summary states no fact of its own (chapter SSOT CS4). These tests tie every sentence in summary.ts to the station,
// model, catalogue or chapter SSOT it restates, so a change in a topic breaks the summary here instead of silently contradicting it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { plantStations } from '../../../src/app/plant-visit';
import { checkOrder, checkPrompt, checkRight, has, rowById, rows, stationHref, topicHref } from '../summary';
import { arrive as arriveM01, equation as eqM01, START_JOINT } from '../../M01-links-joints/station';
import { arrive as arriveM02, equation as eqM02 } from '../../M02-mobility-mechanisms/station';
import { arrive as arriveM03, equation as eqM03, START_CRANK } from '../../M03-four-bar/station';
import { arrive as arriveM04, equation as eqM04, learned as learnedM04, startSnapshot as startM04 } from '../../M04-single-slider-crank-inversions/station';
import { arrive as arriveM06, equation as eqM06, OFFSETS } from '../../M06-double-slider-inversions/station';
import { arrive as arriveM07, equation as eqM07, learned as learnedM07, OPEN, startSnapshot as startM07, WINDOWS } from '../../M07-special-linkages/station';
import { arrive as arriveM08, learned as learnedM08, startSnapshot as startM08 } from '../../M08-mechanism-synthesis/station';
import { arrive as arriveM05 } from '../../M05-quick-return-mechanisms/Plant';
import { cslRun } from '../../M05-quick-return-mechanisms/model';
import { START_CASE } from '../../M05-quick-return-mechanisms/plantStore';
import { metadata } from '../topic';

const seen = { guess: null, out: true, in: true };
// TOPICS.md rows: "| M01 Title | ... |". The generator's own parser is covered by tests/bootstrap/catalogue.test.mjs.
const catalogue = [...readFileSync('TOPICS.md', 'utf8').matchAll(/^\| ([MKGCFDV]\d\d) ([^|]+?) \|/gm)].map(m => ({ id: m[1]!, title: m[2]!, family: m[1]!.startsWith('M') ? 'Mechanisms' : 'other' }));
const row = (id: string) => rowById(id)!;
const labSource = (dir: string) => readFileSync(`topics/${dir}/Lab.tsx`, 'utf8');
const dirs: Record<string, string> = { M01: 'M01-links-joints', M02: 'M02-mobility-mechanisms', M03: 'M03-four-bar', M04: 'M04-single-slider-crank-inversions', M05: 'M05-quick-return-mechanisms', M06: 'M06-double-slider-inversions', M07: 'M07-special-linkages', M08: 'M08-mechanism-synthesis' };

describe('identity', () => {
  it('has the eight topics in order, with the catalogue titles and the plant map stations', () => {
    expect(rows.map(r => r.id)).toEqual(['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08']);
    for (const r of rows) expect(r.title).toBe(catalogue.find(c => c.id === r.id)!.title);
    expect(rows.map(r => [r.station, r.stationName])).toEqual(plantStations.map(s => [s.number, s.title]));
    expect(plantStations.map(s => s.topicId)).toEqual(rows.map(r => r.id));
  });
  it('is registered as M09 in the catalogue and its manifest', () => {
    const m09 = catalogue.find(c => c.id === 'M09')!;
    expect(catalogue[catalogue.indexOf(m09) - 1]!.id).toBe('M08');
    expect(metadata.id).toBe('M09');
    expect(metadata.title).toBe(m09.title);
    expect(m09.family).toBe(metadata.family);
    expect(metadata.prerequisites).toEqual(rows.map(r => r.id));
    expect(metadata.sections).toEqual(['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary']);
  });
  it('builds routes the app accepts', () => {
    expect(topicHref('M03')).toBe('/lab/M03/intro');
    expect(stationHref('M05')).toBe('/lab/M05/experiment?sub=plant');
  });
});

describe('every sentence comes from its topic', () => {
  it('looks for what the station says to look for', () => {
    const said = [arriveM01, arriveM02, arriveM03, arriveM04, arriveM05, arriveM06, arriveM07, arriveM08];
    expect(rows.map(r => r.lookFor)).toEqual(said);
  });
  it('quotes each station rule from the station or model that computes it', () => {
    expect(eqM01(START_JOINT)).toContain('6 − freedoms');
    expect(row('M01').rule).toContain('6 − freedoms');
    expect(eqM02('fourbar')).toMatch(/^3 × \(\d+ − 1\) − 2 ×/);
    expect(row('M02').rule).toContain('3 × (n − 1) − 2 × j₁');
    expect(eqM03(START_CRANK)).toContain('shortest + longest');
    expect(row('M03').rule).toContain('shortest + longest');
    expect(eqM04(40)).toContain('= 2 × 40 mm');
    expect(row('M04').rule).toContain('2 × crank length');
    expect(eqM06(OFFSETS[1])).toContain('circle of diameter e');
    expect(eqM06(OFFSETS[1])).toContain('twice per turn');
    expect(row('M06').rule).toContain('circle of diameter e');
    expect(row('M06').rule).toContain('twice per turn');
    expect(eqM07(60)).toContain('a sin β / (r sin ζ)');
    expect(eqM07(60)).toContain('the arm does not turn');
    expect(row('M07').rule).toContain('a sin β ÷ (r sin ζ)');
  });
  it('states the M05 time ratio as the ratio of crank angles at constant speed, from the model', () => {
    const run = cslRun({ d: START_CASE.d / 1000, r: START_CASE.r / 1000, L: START_CASE.L / 1000, rodLength: START_CASE.rod / 1000, omega: Math.PI });
    if (!('ratio' in run.timing)) throw new Error('no strokes');
    expect(run.timing.ratio).toBeCloseTo(run.timing.cutAngle / run.timing.returnAngle, 12);
    expect(run.timing.ratio).toBeGreaterThan(1);
    expect(run.timing.cutTime).toBeGreaterThan(run.timing.returnTime);
    expect(row('M05').rule).toContain('cutting crank angle ÷ return crank angle');
  });
  it('quotes what each finished station shows from its "What did you learn" line', () => {
    const all = { opening: { from: true, to: true }, middle: { from: true, to: true }, last: { from: true, to: true } };
    expect(learnedM04({ ...startM04, records: { 30: seen, 40: seen, 50: seen } })).toContain('twice the crank length');
    expect(row('M04').shows).toContain('twice the crank length');
    expect(learnedM07({ ...startM07, records: all })).toContain('The nearer the links come to a straight line, the less the jaw moves for the same turn of the handle');
    expect(row('M07').shows).toContain('the less the jaw moves for the same turn of the handle');
    expect(learnedM08({ ...startM08, found: { source: true, tilt: false }, tried: { source: ['1,2', '3,4'], tilt: [] } })).toContain('allow exactly one pivot');
    expect(row('M08').shows).toContain('allow exactly one pivot');
    expect(WINDOWS.length).toBe(3);
    expect(OPEN).toBeGreaterThan(0);
  });
});


describe('written tabs match the topic labs', () => {
  it('lists a tab as written only where the topic Lab.tsx writes it', () => {
    for (const r of rows) {
      const unwritten = /not written yet/.test(labSource(dirs[r.id]!));
      expect(r.written.length > 0, r.id).toBe(!unwritten);
      expect(has(r, 'summary')).toBe(!unwritten);
    }
  });
  it('reads the M01 Concepts, Solved problems and Assessment it summarises from M01 itself', async () => {
    const lesson = await import('../../M01-links-joints/lesson');
    expect(Object.keys(lesson.gists).length).toBe(8);
    expect(lesson.worked.length).toBeGreaterThan(0);
    expect(lesson.practice.length).toBeGreaterThan(0);
    expect(lesson.questions.length).toBe(8);
  });
});

describe('which stations share a case with their experiment', () => {
  it('matches the Try screens: a station shares its case only where the experiment reads the station session', () => {
    const tries: Record<string, string> = { M01: 'TryJoint', M02: 'TryMobility', M03: 'TryFourBar', M04: 'TrySliderCrank', M05: 'TryShaper', M06: 'TryDoubleSlider', M07: 'TryToggle', M08: 'TryPivot' };
    const stationSession = /\b(fixture|engine|shaper|clamp|pivot)Session\b/;
    for (const r of rows) {
      const text = readFileSync(`topics/${dirs[r.id]}/${tries[r.id]}.tsx`, 'utf8');
      expect(r.sharesCase, r.id).toBe(stationSession.test(text));
    }
    expect(rows.filter(r => r.sharesCase).map(r => r.id)).toEqual(['M02', 'M04', 'M05', 'M07', 'M08']);
  });
});

describe('the end check', () => {
  it('shows each topic once, in an order that differs from the chapter order, with one distinct answer each', () => {
    expect([...checkOrder].sort()).toEqual(rows.map(r => r.id));
    expect(checkOrder).not.toEqual(rows.map(r => r.id));
    expect(new Set(rows.map(r => r.shows)).size).toBe(8);
    expect(new Set(rows.map(r => r.machine)).size).toBe(8);
  });
  it('asks about the machine and says why an answer is right, from the rule', () => {
    for (const r of rows) {
      expect(checkPrompt(r)).toContain(r.machine);
      expect(checkPrompt(r)).toContain(r.lookFor);
      expect(checkRight(r)).toContain(r.rule);
    }
  });
});
