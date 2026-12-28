// Every answer, margin, common slip and printed number of content.ts and lesson.ts against ../draft/fixtures.json, which the
// independent reference wrote without the model. A number that the fixtures do not hold must be given data of the case, or arithmetic
// on given data that this file works out itself; anything else fails.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll, markNumber, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { ASSESSMENT_NOTE, BOARD_SLIDE_DEG, CASES, MARGINS, CLOSE_FORCES, SMALL_PUSH, MARKING_NOTE, METHODS, METHODS_INTRO, PROBLEM_FIGURES, SIZES_NOTE, WAYS_OF_FIVE, items, solved } from '../content';
import { ACTIVITIES, figureTexts, hiddenSettings, moreLines, observation } from '../view';
import type { F01Problem } from '../content';
import { glossary, lesson, neighbours } from '../lesson';
import { metadata } from '../topic';
import { DEGREES, fixtureSlip, inputOfCase, lessonValue, out, pool, strangers, strings, word } from './reference';

const G = 9.81;
const all = [...solved, ...items];
const byId = (id: string): F01Problem => all.find((p) => p.id === id)!;

// SSOT 3.6: the fixed part and the part of the value of each margin.
const FORCE = [0.05, 0.01], RATE = [0.005, 0.01], ANGLE = [0.05, 0.002], COEFFICIENT = [0.0005, 0.005], CLOSE = [0.05, 0.003], SMALL = [0.2, 0.01];

interface Num { readonly value: number; readonly decimals: number; readonly margin: readonly number[]; readonly slips?: readonly number[] }
type Ref = Readonly<Record<string, Num | string>>;
const n = (value: number, margin: readonly number[], slips: readonly number[] = [], decimals = margin === RATE ? 2 : 1): Num => ({ value: Math.abs(value), decimals, margin, ...(slips.length ? { slips: slips.map(Math.abs) } : {}) });
const family = (state: string) => (state === 'held' ? 'held' : state.startsWith('sliding') ? 'sliding' : 'about to slip');
const way = (signed: number) => (signed > 0 ? 'up the slope' : 'down the slope');
const angle = (rad: number, decimals: number, slips: readonly number[] = []): Num => n(rad * DEGREES, ANGLE, slips, decimals);
const L = lessonValue;

/** Every field of every problem, from the fixtures. A string is the right option of a choice. */
const REFERENCE: Readonly<Record<string, Ref>> = {
  'F01-P001': {
    state: family(word('F14', 'state')), a: n(out('F14', 'accelerationMPerS2'), RATE), adir: way(out('F14', 'accelerationMPerS2')), v: n(out('F14', 'speedAtRunEndMPerS'), RATE),
    Fhold: n(out('F14', 'effortLimitDownN'), FORCE), Fup: n(out('F14', 'effortStartUpN'), FORCE),
  },
  'F01-P002': {
    state: family(word('F15', 'state')), Frope: n(out('F15', 'effortStartUpN', 1), FORCE), Nrope: n(out('F15', 'normalAtStartUpN', 1), FORCE),
    Falong: n(out('F15', 'effortStartUpN'), FORCE), Fhor: n(out('F15', 'horizontalStartUpN'), FORCE), Fmin: n(out('F15', 'leastEffortStartUpN'), FORCE),
    // the least pull is along the friction angle
    thmin: angle(out('F15', 'frictionAngleRad'), 2), Fdown: n(out('F15', 'effortLimitDownN'), SMALL),
  },
  'F01-P003': {
    mu: n(inputOfCase('F16', 'muStatic'), COEFFICIENT, [], 3), Ff: n(out('F16', 'frictionN'), FORCE), lim: n(out('F16', 'frictionLimitN'), FORCE),
    heavier: word('F16', 'state', 2) === 'impending-down' && word('F16', 'state', 3) === 'impending-down' ? `at ${BOARD_SLIDE_DEG}°, the same angle` : '',
  },
  'F01-P004': {
    holdAlong: n(out('F17', 'effortLimitDownN'), FORCE, [L('p004.weightAlong'), out('F17', 'effortStartUpN')]),
    upAlong: n(out('F17', 'effortStartUpN'), FORCE, [L('p004.weightAlong'), out('F17', 'effortLimitDownN')]),
    holdHor: n(out('F17', 'horizontalLimitDownN'), FORCE, [L('p004.slipTanMinusMu'), out('F17', 'effortLimitDownN')]),
    upHor: n(out('F17', 'horizontalStartUpN'), FORCE, [L('p004.slipTanPlusMu'), out('F17', 'effortStartUpN')]),
  },
  'F01-P005': {
    state20: family(word('F18', 'state', 1)), Ff20: n(out('F18', 'frictionN', 1), FORCE, [out('F18', 'frictionLimitN'), out('F18', 'frictionNeededN'), L('p005.slipNeedPlus20')]),
    dir20: way(out('F18', 'frictionN', 1)), state90: family(word('F18', 'state', 2)),
    Ff90: n(out('F18', 'frictionN', 2), FORCE, [out('F18', 'frictionLimitN'), L('p005.need90')]), dir90: way(out('F18', 'frictionN', 2)),
    a90: n(out('F18', 'accelerationMPerS2', 2), RATE, [L('p005.slipAccelerationMuStatic'), L('p005.slipAccelerationFrictionAdded'), L('p005.slipAccelerationNoFriction')]),
    adir90: way(out('F18', 'accelerationMPerS2', 2)), v90: n(out('F18', 'speedAtRunEndMPerS', 2), RATE, [out('F18', 'accelerationMPerS2', 2)]),
    Fstart: n(out('F18', 'effortStartUpN'), FORCE, [out('F18', 'frictionNeededN'), L('p005.need90')]),
  },
  'F01-P006': {
    Frope: n(out('F19', 'effortStartUpN'), FORCE, [L('p006.slipNormalWCos'), out('F19', 'effortStartUpN', 1)]),
    Nrope: n(out('F19', 'normalAtStartUpN'), FORCE, [L('p006.weightAcross')]),
    Fmin: n(out('F19', 'leastEffortStartUpN'), CLOSE, [out('F19', 'effortStartUpN', 1)]),
    thmin: angle(out('F19', 'frictionAngleRad'), 2, [CASES.P006.slopeDeg, CASES.P006.ropeDeg]),
    Falong: n(out('F19', 'effortStartUpN', 1), CLOSE, [L('p006.weightAlong')]),
  },
  'F01-P007': {
    steepest: angle(out('F20', 'frictionAngleRad'), 1, [L('p007.slipRadians')]), state: family(word('F20', 'state')),
    Ff: n(out('F20', 'frictionN'), FORCE, [out('F20', 'frictionLimitN')]), lim: n(out('F20', 'frictionLimitN'), FORCE, [L('p007.slipMuWeight')]),
  },
  'F01-P101': {
    state: family(word('F21', 'state')),
    Ff: n(out('F21', 'frictionN'), FORCE, [out('F21', 'frictionLimitN'), fixtureSlip('F21', 'mu_k N'), fixtureSlip('F21', 'W sin(alpha)'), L('p101.slipNeedPlus50')]),
    dir: way(out('F21', 'frictionN')), state2: family(word('F21', 'state', 1)),
  },
  'F01-P102': {
    state: family(word('F22', 'state')),
    Ff: n(out('F22', 'frictionN'), FORCE, [fixtureSlip('F22', 'friction with N taken as W cos(alpha)'), out('F22', 'frictionLimitN'), out('F22', 'frictionNeededN')]),
    dir: way(out('F22', 'frictionN')),
    a: n(out('F22', 'accelerationMPerS2'), RATE, [fixtureSlip('F22', 'acceleration with N taken as W cos(alpha)'), fixtureSlip('F22', 'acceleration with mu_s N')]),
    adir: way(out('F22', 'accelerationMPerS2')),
  },
  'F01-P103': {
    Fhold: n(out('F23', 'effortLimitDownN'), FORCE, [L('p103.weightAlong'), L('p103.slipSwappedHold'), out('F23', 'effortStartUpN')]),
    Fup: n(out('F23', 'effortStartUpN'), FORCE, [L('p103.weightAlong'), L('p103.slipSwappedStart'), out('F23', 'effortLimitDownN')]),
  },
  'F01-P104': {
    Fup: n(out('F24', 'horizontalStartUpN'), FORCE, [fixtureSlip('F24', 'W (tan(alpha) + mu_s)'), out('F24', 'effortStartUpN')]),
    Fhold: n(out('F24', 'horizontalLimitDownN'), FORCE, [fixtureSlip('F24', 'W (tan(alpha) - mu_s)'), out('F24', 'effortLimitDownN')]),
  },
  'F01-P105': {
    best: '(b) a rope at 20° above the ramp',
    F35: n(out('F25', 'effortStartUpN', 2), FORCE, [out('F25', 'effortStartUpN'), L('p105.slipNormalWCos35')]),
    Fmin: n(out('F25', 'leastEffortStartUpN'), FORCE, [out('F25', 'effortStartUpN')]),
    thmin: angle(out('F25', 'leastEffortAngleRad'), 1, [CASES.P105.slopeDeg, 20]),
  },
  'F01-P106': {
    steepest: angle(out('F26', 'frictionAngleRad'), 1, [L('p106.slipRadians')]),
    stays: word('F26', 'state') === 'sliding-down' ? 'does not stay: it slides' : '',
  },
};

/** The net force of Practice 2 as its line shows it: 90 N less the two values printed beside it, to three decimals. */
const to3 = (x: number) => Number(Math.abs(x).toFixed(3));
const NET_90 = 90 - to3(out('F18', 'frictionNeededN')) - to3(out('F18', 'frictionN', 2));

/** The numbers each problem may print: its fixtures, its lesson values, its given data and the arithmetic on that data. */
const tanDeg = (x: number) => Math.atan(x) * DEGREES;
const ALLOWED: Readonly<Record<string, readonly number[]>> = {
  'F01-P001': [...pool(['F14', 'F2', 'F3'], ['p001', 'c7']), 40, G, 40 * G, 20, 0.3, 0.25, 2, 0],
  'F01-P002': [...pool(['F15'], ['p002']), 60, G, 12, 0.25, 25, 0, -12],
  'F01-P003': [...pool(['F16']), 25, 8, 16, 15, G, 8 * G, (100 * out('F16', 'frictionN')) / out('F16', 'frictionLimitN')],
  'F01-P004': [...pool(['F17'], ['p004']), 25, 25 * G, 35, 0.4],
  'F01-P005': [...pool(['F18'], ['p005']), NET_90, 15, G, 15 * G, 10, 0.35, 0.3, 20, 90, 1.5],
  'F01-P006': [...pool(['F19'], ['p006']), 35, G, 35 * G, 10, 0.15, 30],
  'F01-P007': [...pool(['F20'], ['p007']), 0.62, 2.5, 30, G, 2.5 * G],
  'F01-P101': [...pool(['F21'], ['p101']), 30, G, 30 * G, 25, 0.55, 0.45, 50, 20, 0.5, 98.1],
  'F01-P102': [...pool(['F22'], ['p102']), 12, G, 12 * G, 8, 0.4, 0.32, 80, 30],
  'F01-P103': [...pool(['F23'], ['p103']), 50, G, 50 * G, 30, 0.2],
  'F01-P104': [...pool(['F24'], ['p104']), 20, G, 20 * G, 25, 0.3, tanDeg(0.3)],
  'F01-P105': [...pool(['F25'], ['p105']), 45, G, 45 * G, 15, 0.36, 20, 35],
  'F01-P106': [...pool(['F26'], ['p106']), 0.45, 26],
};

const numberFields = (p: F01Problem) => p.fields.filter((f): f is NumberField => f.kind === 'number');
const choiceFields = (p: F01Problem) => p.fields.filter((f): f is ChoiceField => f.kind === 'choice');
const slipsOf = (p: F01Problem, id: string) => {
  const advice = p.advice?.[id];
  return advice && 'slips' in advice ? advice.slips : [];
};

describe('F01 problems against the reference', () => {
  it('has three worked examples, four practice problems and two questions for each objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'worked', 'worked', 'practice', 'practice', 'practice', 'practice']);
    expect(items.map((p) => [p.kind, p.lo])).toEqual([['item', 'LO1'], ['item', 'LO1'], ['item', 'LO2'], ['item', 'LO2'], ['item', 'LO3'], ['item', 'LO3']]);
    expect(all.map((p) => p.id)).toEqual(Object.keys(REFERENCE));
  });
  for (const [id, ref] of Object.entries(REFERENCE)) it(`${id}: answers, margins and common slips`, () => {
    const p = byId(id);
    expect(p.fields.map((f) => f.id)).toEqual(Object.keys(ref));
    for (const f of numberFields(p)) {
      const want = ref[f.id] as Num, [fixed, part] = want.margin;
      expect(Math.abs(f.expected - want.value), `${f.id}: ${f.expected} and ${want.value}`).toBeLessThanOrEqual(1e-9 * (1 + want.value));
      expect(f.decimals, f.id).toBe(want.decimals);
      expect(tolerance(f), f.id).toBeCloseTo(fixed! + part! * want.value, 9);
      const got = slipsOf(p, f.id).map((s) => s.value).sort((a, b) => a - b), slips = [...(want.slips ?? [])].sort((a, b) => a - b);
      expect(got.length, `${f.id} slips`).toBe(slips.length);
      got.forEach((value, i) => expect(Math.abs(value - slips[i]!), `${f.id} slip ${value} and ${slips[i]}`).toBeLessThanOrEqual(1e-9 * (1 + slips[i]!)));
    }
    for (const f of choiceFields(p)) expect(f.options[f.answer], f.id).toBe(ref[f.id]);
  });
  it('writes the margins of SSOT 3.6', () => {
    expect([MARGINS.force, MARGINS.rate, MARGINS.angle, MARGINS.coefficient, CLOSE_FORCES, SMALL_PUSH].map((m) => [m.fixed, m.part])).toEqual([FORCE, RATE, ANGLE, COEFFICIENT, CLOSE, SMALL]);
    const marked = [FORCE, RATE, ANGLE, COEFFICIENT, CLOSE, SMALL].flatMap(([fixed, part]) => [fixed!, 100 * part!]);
    expect(strangers([MARKING_NOTE], [...marked, 2, 3])).toEqual([]);
    expect(strangers([ASSESSMENT_NOTE], marked)).toEqual([]);
    expect(strangers([METHODS_INTRO, SIZES_NOTE, ...strings(METHODS, [])], [1, 2, 3, 4])).toEqual([]);
  });
  it('prints a subtraction of the net force that repeats from the figures on the line', () => {
    expect(byId('F01-P005').methods![0]!.steps[5]).toBe('Net force up the slope: 90 − 25.552 − 43.474 = 20.974 N. So a = 20.974 / 15 = 1.40 m/s² up the slope.');
  });
  it('takes the least of the four ways of the fifth question from the same four forces as the fixtures', () => {
    [0, 1, 2, 3].forEach((i) => expect(WAYS_OF_FIVE()[i]).toBeCloseTo(out('F25', 'effortStartUpN', i), 9));
  });
});

describe('every number in the problem texts', () => {
  for (const p of all) it(p.id, () => {
    const { id: _id, fields, advice, figure: _figure, ...rest } = p;
    void _id; void _figure;
    const texts = [...strings(rest), ...fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(advice ?? {}, [])];
    expect(strangers(texts, ALLOWED[p.id]!)).toEqual([]);
  });
  it('the figures of the worked examples show given data only', () => {
    expect(strangers(strings(PROBLEM_FIGURES.p001), [40, 20, 0.3, 0.25])).toEqual([]);
    expect(strangers(strings(PROBLEM_FIGURES.p002), [60, 12, 25, 0.25])).toEqual([]);
    expect(strangers(strings(PROBLEM_FIGURES.p003), [25, 15, 8])).toEqual([]);
  });
});

describe('every number of the written sections', () => {
  const { overview, concepts, recap, symbols, scope } = lesson;
  it('Overview, with the study time of the topic', () => {
    expect(strangers(strings(overview), [...pool(['F6']), 40, 0.3, 0.25, 15, 2, metadata.estimatedMinutes])).toEqual([]);
    // The shared Overview prints the study time from the manifest; the lesson text does not repeat it.
    expect(overview.paragraphs.join(' ')).not.toMatch(/minutes/);
    // The shared page lists the outcomes from the manifest and prints the note straight under the guess, so neither is said here.
    expect(overview.paragraphs.join(' ')).not.toContain('By the end of this topic');
    expect(overview.guessNote).toBe('Write your guess down. The experiment will show you.');
    // Nothing else on the Overview settles the guess: not the heading, a paragraph, the figure, the scope, the refresher or an outcome.
    expect(overview.guess).toMatch(/Can the friction on the crate point down the slope\?$/);
    const rest = [overview.question, ...overview.paragraphs, lesson.scope, ...overview.prior.map((p) => p.text), ...strings(figureTexts().loadingRamp), ...metadata.objectives.map((o) => o.title)];
    expect(rest.join(' ')).not.toMatch(/down the slope|down the ramp|against (the|your) push/i);
  });
  it('symbols, scope, word list and neighbours', () => {
    expect(strangers([...strings(symbols), scope, ...strings(glossary), ...strings(neighbours)], [G, 0])).toEqual([]);
  });
  const CONCEPTS: Readonly<Record<string, readonly number[]>> = {
    forces: [...pool(['F6', 'F14'], ['c1']), 40, G, 15, 20, 240, 30],
    needed: [...pool(['F6', 'F7', 'F11']), 0.3, 10, 15],
    direction: [...pool(['F12', 'F9', 'F14']), 20, 200, 50],
    states: [...pool(['F14', 'F2']), 0.25, 20],
    'friction-angle': [...pool(['F6', 'F8', 'F34']), 0.3, 15, 20],
    'angled-forces': [...pool(['F2', 'F3', 'F14']), 20, 0, 1],
    sliding: [...pool(['F14', 'F11', 'F40'], ['c7']), 40, 20, 25, 2],
  };
  it('has the seven ideas in order', () => { expect(concepts.map((c) => c.id)).toEqual(Object.keys(CONCEPTS)); });
  for (const c of concepts) it(`idea: ${c.title}`, () => {
    const { id: _id, figure: _figure, ...rest } = c;
    void _id; void _figure;
    expect(strangers(strings(rest), CONCEPTS[c.id]!)).toEqual([]);
  });
  it('Recap', () => {
    expect(strangers(strings(recap), [...pool(['F8']), 0.3, 0, 2, 90])).toEqual([]);
  });
});

describe('marking', () => {
  const typed = (f: NumberField | ChoiceField) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer));
  for (const p of all) it(p.id, () => {
    const right = p.fields.map(typed);
    expect(markAll(right, p.fields).allRight).toBe(true);
    if (p.kind === 'worked') return;
    for (const [i, f] of p.fields.entries()) {
      const advice = p.advice?.[f.id];
      expect(advice, f.id).toBeDefined();
      const reply = (value: string) => {
        const values = right.map((v, k) => (k === i ? value : v));
        return adviceFor(p, values, markAll(values, p.fields));
      };
      if (f.kind === 'choice') {
        expect((advice as readonly string[]).length, f.id).toBe(f.options.length);
        f.options.forEach((_, o) => {
          if (o === f.answer) return;
          expect((advice as readonly string[])[o], `${f.id} option ${o}`).not.toBe('');
          expect(reply(String(o))).toContain((advice as readonly string[])[o]!);
        });
        continue;
      }
      const slips = slipsOf(p, f.id);
      for (const s of slips) {
        // each slip, typed to the digits of the answer, is marked wrong and draws its own sentence
        const value = s.value.toFixed(f.decimals);
        expect(markNumber(value, f), `${f.id} ${value}`).toBe('wrong');
        expect(reply(value), `${f.id} ${value}`).toContain(s.says);
      }
      // no two slips are close enough for one typed number to fit both
      for (const [a, s] of slips.entries()) for (const t of slips.slice(a + 1)) expect(Math.abs(s.value - t.value), `${f.id}`).toBeGreaterThan(2 * tolerance(f));
    }
  });
  it('asks two hints of every practice problem and question', () => {
    for (const p of all.filter((x) => x.kind !== 'worked')) {
      expect(p.hints).toHaveLength(2);
      expect(p.hint).toBe(p.hints!.join(' '));
    }
  });
});

describe('words', () => {
  const learner = [
    ...strings(lesson), ...strings(glossary), ...strings(neighbours), ...strings(PROBLEM_FIGURES), ...strings(figureTexts()), ...strings(METHODS, []),
    METHODS_INTRO, SIZES_NOTE, MARKING_NOTE, ASSESSMENT_NOTE, ...all.flatMap((p) => strings({ ...p, advice: p.advice ?? {} })),
    ...Object.values(ACTIVITIES).flatMap((a) => [a.title, a.goal, a.instruction, a.endOfRange, a.guess.question, ...a.guess.options, a.handle.label, observation(a.id), ...moreLines(a.id), ...hiddenSettings(a.id).flat()]),
  ];
  it('keeps an underscore only where Unicode has no subscript letter', () => {
    // There is a subscript u and a subscript m, i and n; there is none for f or d, so F_f, F_d and F_need stay.
    expect([...new Set(learner.flatMap((text) => text.match(/\w+_\w+/g) ?? []))].sort()).toEqual(['F_d', 'F_f', 'F_need']);
  });
  it('calls the cards by their headings', () => {
    for (const text of learner) expect(text).not.toMatch(/worked problem|practice problem \d|practice problems \d/i);
  });
  it('has no word that belongs to the code, and a recap question for every objective', () => {
    const texts = [...strings(lesson), ...all.flatMap((p) => strings({ ...p, advice: p.advice ?? {} })), ...strings(glossary), ...strings(PROBLEM_FIGURES)];
    for (const text of texts) expect(text).not.toMatch(/undefined|NaN|infeasible|invalid|impending-|sliding-|\$\{|−0(\.0+)?\b/);
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(['LO1', 'LO2', 'LO3']);
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
  it('starts only the right reply of a quick check with "Right."', () => {
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, i) => expect(r.startsWith('Right.'), r).toBe(i === c.check!.answer));
    }
  });
});
