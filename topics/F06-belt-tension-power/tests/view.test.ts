// F06 view: rounding, the sentences, the lab's steps and tables and the drawing geometry, compared with ../draft/fixtures.json
// (the independent reference).
import { describe, expect, it } from 'vitest';
import {
  ACTIVITIES, DEG, DRIVE, KEY_FORCE_N, LAB_LINKS, LOAD_STEPS_W, MARKER_STOP_DEG, NO_GRIP_SENTENCE, NO_TENSION_SENTENCE, PRESET, PRESET_BELT,
  PULLEY_STAGE, SPEED_HEADERS, V_BELT, degrees, driveScene, explored, fig, figureTexts, force, foundSentence, grooveScene, limitInput,
  arcParts, keptLine, labSentences, loadHeaders, loadInput, loadRows, marker, markerEntry, massLeftOutSentence, metrics, moreLines, observation, observeLines, overLimitSentence, pairInput,
  pieceScene, power, powerPlot, presetInitialN, pulleyScene, rangeLine, requiredInput, revealed, speedPoints, speedRows, speedSteps, splitBars, stageText, startLines,
  stateSentences, thickness, wrapLabels, wrapRows,
} from '../view';
import { solved } from '../content';
import { casesOf, inputOfCase, lessonValue as L, out, pool, strangers } from './reference';

const n1 = (x: number) => x.toFixed(1);
const n3 = (x: number) => x.toFixed(3);
const kw = (w: number) => (w / 1000).toFixed(2) + ' kW';
/** A power as the page writes it: whole watts below 1000 W. */
const watts = (w: number) => (w < 999.5 ? `${w.toFixed(0)} W` : kw(w));
const deg = (rad: number) => n1(rad / DEG);
const T1 = 'tightTensionN', T2 = 'slackTensionN', R = 'limitingRatio', P = 'powerW', VB = 'bestSpeedMPerS', PB = 'bestPowerW', V0 = 'noPowerSpeedMPerS';
const T0_PRESET = out('F1', 'initialTensionN');
/** A sample of a queried fixture case: the angle and the tension there. */
const samples = (variant: number) => casesOf('F32')[variant]!.expected.filter((e) => e.output === 'tensionN') as { atPsiRad?: number; value?: unknown }[];

describe('rounding', () => {
  it('writes a true minus sign and never a negative zero', () => {
    expect(fig(-0.4, 3)).toBe('−0.400');
    expect(fig(-0.00001, 2)).toBe('0.00');
  });
  it('gives forces one decimal below 1000 N and powers in watts below 1000 W', () => {
    expect(force(999.94)).toBe('999.9');
    expect(force(999.95)).toBe('1000');
    expect(power(999.4)).toBe('999 W');
    expect(power(999.5)).toBe('1.00 kW');
  });
});

describe('the cases', () => {
  it('the preset is the reference’s drive', () => {
    for (const key of ['frictionCoefficient', 'wrapDriverRad', 'wrapDrivenRad', 'beltMassPerMetre', 'beltSpeedMPerS'] as const)
      expect(PRESET_BELT[key]).toBeCloseTo(inputOfCase('F1', key) as number, 12);
    expect(PRESET).toMatchObject({ section: 'flat', given: 'tension-limit', tensionLimitN: inputOfCase('F1', 'tensionLimitN') });
    expect(presetInitialN()).toBeCloseTo(T0_PRESET, 9);
  });
  it('the speed steps are the reference’s, with the preset speed and 55 m/s', () => {
    expect(speedSteps()).toEqual([5, inputOfCase('F1', 'beltSpeedMPerS'), ...casesOf('F3').slice(1).map((c) => c.inputs['beltSpeedMPerS']), inputOfCase('F28', 'beltSpeedMPerS')]);
  });
});

describe('the state sentences', () => {
  const first = (v: number, t2: number, p: number) => `With the tight side at ${v} N the belt is on the point of slipping. The slack side is ${n1(t2)} N and the belt carries ${kw(p)}.`;
  it('at the limit: below, at and above the best speed', () => {
    expect(stateSentences()).toEqual([first(900, out('F1', T2), out('F1', P))]);
    const best = stateSentences(limitInput({ beltSpeedMPerS: out('F2', VB) }));
    expect(best[1]).toBe(`This is the best speed: the belt carries the most, ${kw(out('F2', PB))}, when a third of the tension limit goes into carrying its own mass.`);
    expect(stateSentences(limitInput({ beltSpeedMPerS: 40 }))[1]).toBe(`Faster than ${out('F2', VB).toFixed(2)} m/s the belt carries less: its own mass uses up more of the tension.`);
  });
  it('no power, over the limit and no grip', () => {
    expect(stateSentences(limitInput({ beltSpeedMPerS: inputOfCase('F25', 'beltSpeedMPerS') as number })))
      .toEqual([`At ${out('F2', V0).toFixed(2)} m/s the belt's own mass takes all 900 N. It can carry nothing.`]);
    const fast = limitInput({ beltSpeedMPerS: 55 });
    expect(stateSentences(fast)).toEqual([`At 55 m/s the belt's own mass would need ${out('F28', 'centrifugalTensionN').toFixed(0)} N, more than the 900 N allowed. Run it slower.`]);
    expect(overLimitSentence(fast)).toBe(stateSentences(fast)[0]);
    expect(() => overLimitSentence(PRESET)).toThrow();
    expect(stateSentences(limitInput({ frictionCoefficient: 0 }))).toEqual([NO_GRIP_SENTENCE]);
    expect(stateSentences(loadInput(0, 0, { beltSpeedMPerS: 0 }))).toEqual([NO_TENSION_SENTENCE]);
    expect(stateSentences(loadInput(30, 0))[0]).toContain(`takes ${n1(out('F1', 'centrifugalTensionN'))} N of tension, more than the 30.0 N`);
  });
  it('a given load, a given initial tension and a given pair', () => {
    const lo = n1(out('F13', 'leastInitialTensionN')), hi = n1(out('F13', 'mostInitialTensionN'));
    expect(stateSentences(requiredInput(3000, {}, 900))).toEqual([`A 3.00 kW load holds for any initial tension from ${lo} N to ${hi} N.`]);
    expect(stateSentences(requiredInput(5000, {}, 900))[0]).toMatch(new RegExp(`^No initial tension works: below ${n1(out('F13', 'leastInitialTensionN', 2))} N`));
    expect(stateSentences(loadInput(400, 3000))).toEqual([`The belt slips. At this initial tension it can carry only ${kw(out('F11', 'slipPowerW'))}.`]);
    expect(stateSentences(loadInput(T0_PRESET, 3000))).toEqual([`The belt holds. The gripping tensions are in the ratio ${n3(out('F10', 'grippingRatio', 4))}; this wrap allows up to ${n3(out('F1', R))}.`]);
    expect(stateSentences(loadInput(850, 3000, {}, 900))[1]).toBe(`The belt holds, but its tight side carries ${out('F36', T1, 1).toFixed(0)} N, more than the 900 N allowed.`);
    expect(stateSentences(pairInput(900, out('F1', T2)))[0]).toBe(`The belt is on the point of slipping: the ratio ${n3(out('F1', R))} has reached its limit.`);
    expect(stateSentences(pairInput(900, 300))[0]).toMatch(/^These tensions cannot happen on this wrap: they need a ratio of /);
    expect(stateSentences(pairInput(900, 20))[0]).toBe(`These tensions cannot happen: the slack side is not above the ${n1(out('F1', 'centrifugalTensionN'))} N that carries the belt round the curve. The belt would slip first.`);
  });
  it('the belt’s mass left out', () => {
    expect(massLeftOutSentence()).toBe(`With the belt's mass left out you would get ${kw(out('F1', 'powerMassIgnoredW'))}, ${n1(out('F1', 'massErrorPercent'))} % too much.`);
  });
});

describe('the text alternative and the numbers beside the stage', () => {
  it('describes the preset drive and a belt that slips', () => {
    expect(stageText()).toBe(`The belt wraps ${deg(out('F1', 'governingWrapRad'))}° of the small pulley. Its tight side carries 900.0 N and its slack side ${n1(out('F1', T2))} N. It is on the point of slipping and carries ${kw(out('F1', P))}.`);
    expect(stageText(loadInput(400, 3000))).toContain(`The load would need ${n1(out('F11', T1, 4))} N on the tight side and ${n1(out('F11', T2, 4))} N on the slack side. It slips.`);
    expect(stageText(limitInput({ beltSpeedMPerS: 55 }))).toMatch(/^The belt is drawn slack\. At 55 m\/s/);
    expect(stageText(limitInput(V_BELT))).toMatch(/^The V-belt wraps/);
  });
  it('gives the state, the two tensions and the power', () => {
    expect(metrics()).toEqual([['State', 'on the point of slipping'], ['Tight side', '900.0 N'], ['Slack side', `${n1(out('F1', T2))} N`], ['Power', kw(out('F1', P))]]);
    expect(metrics(loadInput(400, 3000))[0]).toEqual(['State', 'slips']);
    expect(metrics(limitInput({ beltSpeedMPerS: 55 }))).toEqual([['State', 'slower speed needed']]);
  });
  it('calls a tension the belt’s only where the belt carries it, and needed where it slips', () => {
    const names = (p: Parameters<typeof metrics>[0]) => metrics(p).map(([name]) => name);
    expect(names(limitInput())).toEqual(['State', 'Tight side', 'Slack side', 'Power']);
    expect(names(loadInput(T0_PRESET, 3000))).toEqual(['State', 'Tight side', 'Slack side', 'Load']);
    expect(names(loadInput(400, 3000))).toEqual(['State', 'Tight side needed', 'Slack side needed', 'Load']);
    expect(names(loadInput(T0_PRESET, 5000))).toEqual(['State', 'Tight side needed', 'Slack side needed', 'Load']);
    expect(pulleyScene(loadInput(400, 3000)).spans.map((s) => s.text))
      .toEqual([`tight needs ${n1(out('F11', T1, 4))} N`, `slack needs ${n1(out('F11', T2, 4))} N`]);
    expect(pulleyScene(loadInput(T0_PRESET, 3000)).spans[0].text).toBe(`tight ${n1(out('F10', T1, 4))} N`);
  });
});

describe('what answers a guess', () => {
  const speed = (v: number) => ({ speedMPerS: v }), steps = speedSteps();
  it('waits for a guess, or for the learner to have done what it is about', () => {
    for (const id of ['A001', 'A002', 'A003'] as const) {
      expect(revealed(id, false, [])).toBe(false);
      expect(revealed(id, true, [])).toBe(true);
    }
    expect(revealed('A001', false, [{ reachedTightEnd: true }])).toBe(true);
    expect(revealed('A002', false, [{ initialTensionN: presetInitialN(), loadPowerW: 5000 }])).toBe(false);
    expect(revealed('A002', false, [{ initialTensionN: presetInitialN(), loadPowerW: 5000 }, { initialTensionN: 400, loadPowerW: 3000 }])).toBe(true);
    // the third: the power has been seen to fall as the speed went up, whatever the hold mark does
    expect(revealed('A003', false, [speed(steps[0]!)])).toBe(false);
    expect(revealed('A003', false, [speed(steps[5]!), { held: true }])).toBe(false);
    expect(revealed('A003', false, [speed(steps[6]!)])).toBe(false);
    // 40 m/s carries more than the starting 9.42 m/s, so the jump there shows only a rise; 30 then 40 shows the fall
    expect(revealed('A003', false, [speed(steps[8]!)])).toBe(false);
    expect(revealed('A003', false, [speed(steps[6]!), speed(steps[8]!)])).toBe(true);
    expect(revealed('A003', false, [speed(steps[11]!)])).toBe(true);
  });
  it('keeps the sentence about the best speed back, and the initial tension there', () => {
    const fast = limitInput({ beltSpeedMPerS: 40 });
    expect(stateSentences(fast)).toHaveLength(2);
    expect(labSentences('A003', fast, false)).toEqual([stateSentences(fast)[0]]);
    expect(labSentences('A003', fast, true)).toEqual(stateSentences(fast));
    expect(startLines('A003', false)[0]).not.toContain('best speed');
    expect(startLines('A003')[0]).toContain('at the best speed');
  });
  it('gives the graph one point for each speed tried, and none where the belt cannot run', () => {
    expect(speedPoints([])).toEqual([]);
    expect(speedPoints([40, 9.42477796076938, 40, 55]).map((q) => [q.speedMPerS, q.powerKW.toFixed(2)]))
      .toEqual([[9.42477796076938, (out('F1', P) / 1000).toFixed(2)], [40, (out('F3', P, 7) / 1000).toFixed(2)]]);
  });
});

describe('the activities', () => {
  const t0 = () => presetInitialN();
  it('complete as SSOT 3.3 says', () => {
    expect(explored('A001', [{}])).toBe(false);
    expect(explored('A001', [{ reachedTightEnd: true }])).toBe(true);
    expect(explored('A002', [{ initialTensionN: t0(), loadPowerW: 5000 }])).toBe(false);
    expect(explored('A002', [{ initialTensionN: t0(), loadPowerW: 5000 }, { initialTensionN: 400, loadPowerW: 2500 }])).toBe(false);
    expect(explored('A002', [{ initialTensionN: t0(), loadPowerW: 5000 }, { initialTensionN: 400, loadPowerW: 3000 }])).toBe(true);
    expect(explored('A003', [{ speedMPerS: 29 }, { held: true }])).toBe(false);
    expect(explored('A003', [{ speedMPerS: 30 }])).toBe(false);
    expect(explored('A003', [{ speedMPerS: 30 }, { held: true }])).toBe(true);
    expect(observation('A001', [])).toBe('');
    expect(observation('A001', [{ reachedTightEnd: true }])).toBe(foundSentence('A001'));
  });
  it('say what was found, from the reference’s numbers', () => {
    expect(foundSentence('A001')).toBe(`Each bit of wrap multiplies the grip. Over ${deg(out('F1', 'governingWrapRad'))}° the gripping tension can grow ${out('F1', R).toFixed(2)} times, and no more.`);
    expect(foundSentence('A002')).toBe(`At ${n1(T0_PRESET)} N of initial tension the belt slips at ${kw(out('F10', 'slipPowerW'))}. Slackened to 400 N it slips at ${kw(out('F11', 'slipPowerW'))}.`);
    expect(foundSentence('A003')).toBe(`With its tight side kept at 900 N, the belt carries most, ${kw(out('F2', PB))}, at ${out('F2', VB).toFixed(2)} m/s. Faster than that, its own mass uses up the tension.`);
  });
  it('offer a guess, steps and lines', () => {
    for (const id of ['A001', 'A002', 'A003'] as const) {
      expect(ACTIVITIES[id].guess.options.length).toBeGreaterThan(1);
      expect(ACTIVITIES[id].steps.length).toBeGreaterThan(2);
      expect(observeLines(id).length).toBeGreaterThan(1);
      expect(moreLines(id).length).toBeGreaterThan(1);
      expect(startLines(id).length).toBeGreaterThan(0);
    }
    // The belt holds at 4.50 kW and slips at 5.00 kW at the preset setting; at 400 N it holds at 2.50 kW and slips at 3.00 kW.
    expect(out('F10', 'wrapNeededRad', 7)).toBeLessThan(out('F1', 'governingWrapRad'));
    expect(observeLines('A002')).toEqual([`At ${n1(T0_PRESET)} N of initial tension (approximate) the belt holds up to 4.50 kW and slips at 5.00 kW.`, 'At 400 N it holds up to 2.50 kW and slips at 3.00 kW.']);
  });
  it('table of the tension round the wrap: the reference’s samples', () => {
    const rows = wrapRows(), at = samples(1);
    expect(rows).toHaveLength(at.length + 1);
    at.forEach((s, i) => {
      expect(rows[i]![0]).toBe(`${Math.round(s.atPsiRad! / DEG)}°`);
      expect(rows[i]![1]).toBe(`${n1(s.value as number)} N`);
    });
    expect(rows[at.length]!.slice(0, 2)).toEqual([`${deg(out('F1', 'governingWrapRad'))}°`, '900.0 N']);
    expect(rows[at.length]![3]).toBe(n3(out('F1', R)));
  });
  it('table of the load steps at the two settings', () => {
    expect(loadHeaders()[1]).toBe(`At ${n1(T0_PRESET)} N: tight / slack`);
    // the shared table keys its columns by their headings, so no two are alike
    expect(new Set(loadHeaders()).size).toBe(loadHeaders().length);
    const rows = loadRows();
    expect(rows).toHaveLength(LOAD_STEPS_W.length);
    // F10 and F11 hold the steps 0, 1, 2, 2.5 … 5 kW.
    rows.forEach((row, i) => {
      expect(row[1]).toBe(`${n1(out('F10', T1, i))}\u00a0/ ${n1(out('F10', T2, i))}\u00a0N`);
      expect(row[3]).toBe(`${n1(out('F11', T1, i))}\u00a0/ ${n1(out('F11', T2, i))}\u00a0N`);
      expect(row[2]).toBe(i < 8 ? 'holds' : 'slips');
      expect(row[4]).toBe(i < 4 ? 'holds' : 'slips');
    });
  });
  it('table of the speed steps', () => {
    const rows = speedRows();
    expect(SPEED_HEADERS).toHaveLength(2);
    expect(rows).toHaveLength(12);
    expect(rows[1]![1]).toBe(kw(out('F1', P)));
    // 5, 15, 20 … 50 m/s are the cases of F3.
    casesOf('F3').slice(1).forEach((_, i) => expect(rows[i + 2]![1]).toBe(watts(out('F3', P, i + 1))));
    expect(rows[0]![1]).toBe(watts(out('F3', P, 0)));
    expect(rows[11]![1]).toBe('the belt’s own mass is over the limit');
  });
  it('keep the fixed values of the second and third activities in words', () => {
    const wraps = `wraps ${deg(out('F1', 'governingWrapRad'))}° (small pulley) and ${deg(inputOfCase('F1', 'wrapDrivenRad') as number)}° (large pulley)`;
    expect(keptLine('A001')).toBeNull();
    expect(keptLine('A002')).toBe(`Kept the same: μ = 0.30; ${wraps}; belt 0.35 kg per metre; tension limit 900 N; belt speed 9.42 m/s.`);
    expect(keptLine('A003')).toBe(`Kept the same: μ = 0.30; ${wraps}; belt 0.35 kg per metre; tension limit 900 N.`);
  });
  it('every number in the lab’s lines is one of the reference’s', () => {
    const allowed = [...pool(['F1', 'F2', 'F3', 'F4', 'F10', 'F11', 'F13', 'F28', 'F32'], ['a001', 'c5']), ...LOAD_STEPS_W.map((w) => w / 1000), 0, 1, 2, 3, 40, 90, 400, 900];
    const texts = (['A001', 'A002', 'A003'] as const).flatMap((id) => [...startLines(id), keptLine(id) ?? '', ...observeLines(id), ...moreLines(id), foundSentence(id), ...ACTIVITIES[id].steps, ACTIVITIES[id].instruction]);
    expect(strangers([...texts, ...wrapRows().flat(), ...loadRows().flat(), ...speedRows().flat()], allowed)).toEqual([]);
  });
});

describe('the marker’s exact entry', () => {
  const at = (text: string) => markerEntry(text);
  it('takes an angle on the arc, in degrees', () => {
    expect(at('0')).toEqual({ psiRad: 0 });
    expect(at('90')).toEqual({ psiRad: 90 * DEG });
    expect(at(' 45,5 ')).toEqual({ psiRad: 45.5 * DEG });
  });
  it('takes what prints as the whole wrap for the tight end', () => {
    const wrap = out('F1', 'governingWrapRad');
    const full = at(deg(wrap));
    expect('psiRad' in full ? full.psiRad : null).toBeCloseTo(wrap, 12);
  });
  it('gives the model’s sentence for a point off the arc or no number', () => {
    for (const text of ['-1', '166', '400']) expect(at(text)).toEqual({ error: "That point is not on the belt's arc." });
    for (const text of ['', 'abc', '9 0']) expect(at(text)).toEqual({ error: 'Enter a number for the angle round the wrap.' });
  });
});

describe('the belt drawn only where the marker has been', () => {
  it('is thick up to the angle, with the model’s tension at its end, and a line past it', () => {
    const half = out('F1', 'governingWrapRad') / 2, parts = arcParts(PRESET, half);
    const end = parts.thick.at(-1)!;
    expect(end.psiRad).toBe(half);
    expect(end.thickness).toBeCloseTo(thickness(marker(half).tensionN), 9);
    expect(parts.plain[0]).toBe(end);
    expect(parts.plain.at(-1)!.psiRad).toBeCloseTo(out('F1', 'governingWrapRad'), 12);
    expect(parts.thick.every((a) => a.psiRad <= half)).toBe(true);
  });
  it('is all line at the slack end, all thick at the tight end, and all line where no tension is given', () => {
    expect(arcParts(PRESET, 0).thick).toEqual([]);
    expect(arcParts(PRESET, out('F1', 'governingWrapRad')).plain).toEqual([]);
    expect(arcParts(loadInput(T0_PRESET, 3000), 2).thick).toEqual([]);
  });
});

describe('the pulley', () => {
  const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
  const dot = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - o.x) * (b.x - a.x) + (a.y - o.y) * (b.y - a.y);

  it('grows the belt from the slack tension to the tight tension round the wrap', () => {
    const s = pulleyScene();
    expect(s.wrapRad).toBeCloseTo(out('F1', 'governingWrapRad'), 12);
    expect(s.arc[0]!.tensionN).toBeCloseTo(out('F1', T2), 9);
    expect(s.arc.at(-1)!.tensionN).toBeCloseTo(900, 9);
    for (const a of s.arc) {
      expect(dist(a, s.centre)).toBeCloseTo(PULLEY_STAGE.radius, 9);
      expect(a.thickness).toBeCloseTo(thickness(a.tensionN!), 9);
    }
    expect(s.key).toEqual({ label: `${KEY_FORCE_N} N`, thickness: KEY_FORCE_N * PULLEY_STAGE.unitsPerN });
    expect(s.needed).toBeNull();
  });
  it('draws the straight parts from the ends of the arc along the tangents, the tight one above', () => {
    const { spans, arc, centre } = pulleyScene();
    expect([spans[0].label, spans[1].label]).toEqual(['tight', 'slack']);
    expect(spans[0].from).toMatchObject({ x: arc.at(-1)!.x, y: arc.at(-1)!.y });
    expect(spans[1].from).toMatchObject({ x: arc[0]!.x, y: arc[0]!.y });
    for (const s of spans) expect(dot(centre, s.from, s.to)).toBeCloseTo(0, 6);
    expect(spans[0].from.y).toBeLessThan(centre.y);
    expect(spans[1].from.y).toBeGreaterThan(centre.y);
    expect(spans.map((s) => s.text)).toEqual(['tight 900.0 N', `slack ${n1(out('F1', T2))} N`]);
  });
  it('shades the wrap the load needs, and gives no tension along a belt that is not at its limit', () => {
    const s = pulleyScene(loadInput(T0_PRESET, 3000));
    expect(s.needed!.endRad).toBeCloseTo(out('F10', 'wrapNeededRad', 4), 9);
    expect(s.arc.every((a) => a.tensionN === null && a.thickness === null)).toBe(true);
    expect(pulleyScene(loadInput(400, 3000)).needed).toBeNull();
    expect(pulleyScene(limitInput({ beltSpeedMPerS: 55 })).spans.map((x) => x.thickness)).toEqual([null, null]);
  });
  it('labels the marker with the tension at its angle', () => {
    const at = samples(1)[3]!;
    expect(at.atPsiRad).toBeCloseTo(MARKER_STOP_DEG * DEG, 12);
    expect(marker(MARKER_STOP_DEG * DEG).label).toBe(`${n1(at.value as number)} N at 90°`);
    expect(observeLines('A001')[0]).toContain(`${n1(at.value as number)} N at 90°`);
  });
});

describe('the short piece, the drive and the V-groove', () => {
  it('has the reference’s forces, which do not cancel', () => {
    const { forces: f, arrows, note } = pieceScene();
    expect(f.rimPushN).toBeCloseTo(L('c1.rimPush'), 9);
    expect(f.frictionLimitN).toBeCloseTo(L('c1.frictionLimit'), 9);
    expect(f.inwardPullN).toBeCloseTo(L('c1.inwardPull'), 9);
    expect(f.alongPullN).toBeCloseTo(L('c1.alongPull'), 9);
    expect(arrows.map((a) => a.outN).reduce((x, y) => x + y)).toBeCloseTo(-L('c1.remainder'), 9);
    expect(arrows.map((a) => a.alongN).reduce((x, y) => x + y)).toBeCloseTo(0, 3);
    expect(note).toContain(`${L('c1.remainder').toFixed(2)} N less than the inward pull`);
  });
  it('lays the drive out with the straight parts touching both pulleys', () => {
    const s = driveScene();
    expect(s.driven.x - s.driver.x).toBe(DRIVE.centreDistanceMm * DRIVE.unitsPerMm);
    expect(s.driver.radius).toBe((DRIVE.driverDiameterMm / 2) * DRIVE.unitsPerMm);
    expect([s.driver.wrap, s.driven.wrap]).toEqual([`${deg(inputOfCase('F1', 'wrapDriverRad') as number)}°`, `${deg(inputOfCase('F1', 'wrapDrivenRad') as number)}°`]);
    for (const [span, a, b] of [[s.tight, s.driven, s.driver], [s.slack, s.driver, s.driven]] as const) {
      const along = [span.to.x - span.from.x, span.to.y - span.from.y];
      expect((span.from.x - a.x) * along[0]! + (span.from.y - a.y) * along[1]!).toBeCloseTo(0, 6);
      expect((span.to.x - b.x) * along[0]! + (span.to.y - b.y) * along[1]!).toBeCloseTo(0, 6);
    }
    expect(s.tight.from.y).toBeLessThan(s.driver.y);
    expect(s.slack.from.y).toBeGreaterThan(s.driver.y);
  });
  it('splits each tension and shows what each wrap can hold', () => {
    const { bars, caption } = splitBars();
    expect(bars[0].grippingN).toBeCloseTo(L('c4.grippingTight'), 9);
    expect(bars[1].grippingN).toBeCloseTo(L('c4.grippingSlack'), 9);
    expect(bars.map((b) => b.totalN.toFixed(1))).toEqual(['900.0', n1(out('F1', T2))]);
    expect(bars[0].centrifugalN).toBeCloseTo(out('F1', 'centrifugalTensionN'), 9);
    expect(caption).toBe(`gripping ratio ${n3(out('F1', 'grippingRatio'))}`);
    expect(wrapLabels()).toEqual([`holds ${n3(out('F1', R))}`, `holds ${n3(out('F6', R))}`]);
    expect(degrees(PRESET_BELT.wrapDrivenRad!)).toBe(deg(inputOfCase('F1', 'wrapDrivenRad') as number));
  });
  it('cuts the V-belt: the two side pushes give the flat belt’s push', () => {
    const g = grooveScene();
    expect(g.flankPushN).toBeCloseTo(L('c1.flankPush'), 9);
    expect(2 * g.flankPushN * Math.sin(g.halfAngleRad)).toBeCloseTo(L('c1.rimPush'), 9);
  });
});

describe('the graph, the range line and the figures', () => {
  it('plots the power against speed with the best and no-power speeds', () => {
    const plot = powerPlot();
    expect(plot.peak.speedMPerS).toBeCloseTo(out('F2', VB), 9);
    expect(plot.peak.powerKW).toBeCloseTo(out('F2', PB) / 1000, 9);
    expect(plot.zero.speedMPerS).toBeCloseTo(out('F2', V0), 9);
    expect(plot.current!.powerKW).toBeCloseTo(out('F1', P) / 1000, 9);
    expect(plot.curve).toHaveLength(101);
    for (const i of [10, 37, 60, 90]) {
      const v = (out('F2', V0) * i) / 100;
      expect(plot.curve[i]!.speedMPerS).toBeCloseTo(v, 9);
      expect(plot.curve[i]!.powerKW).toBeCloseTo(((900 - 0.35 * v * v) * (1 - 1 / out('F1', R)) * v) / 1000, 9);
    }
    expect(plot.hold).toBeNull();
    expect(powerPlot(55, 4000).current).toBeNull();
    expect(powerPlot(55, 4000).hold).toEqual({ powerKW: 4, label: 'greatest found 4.00 kW' });
  });
  it('marks the range of initial tension that holds 3 kW', () => {
    const line = rangeLine();
    expect(line.holds.fromN).toBeCloseTo(out('F13', 'leastInitialTensionN'), 9);
    expect(line.holds.toN).toBeCloseTo(out('F13', 'mostInitialTensionN'), 9);
    expect(line.marks.map((m) => m.label)).toEqual(['400 N', `${n1(T0_PRESET)} N`]);
  });
  it('every worked problem’s figure exists, and every figure has a title and a text alternative', () => {
    const texts = figureTexts();
    for (const p of solved) if (p.figure) expect(texts[p.figure], p.id).toBeDefined();
    for (const [key, f] of Object.entries(texts)) {
      expect(f.title.length, key).toBeGreaterThan(0);
      expect(f.alt.length, key).toBeGreaterThan(0);
    }
  });
  it('the links open the lab from the three worked problems', () => {
    expect(LAB_LINKS.map((l) => l.problemId)).toEqual(solved.filter((p) => p.kind === 'worked').map((p) => p.id));
    for (const l of LAB_LINKS) expect(l.to).toBe('/lab/F06/experiment');
  });
});
