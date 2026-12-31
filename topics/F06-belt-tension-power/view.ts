// F06 presentation: display units, rounding, labels, the sentences of the lab and the numbers and drawing geometry of the screens
// (SSOT 2.5, 2.6, 2.8, 3.3 and 4; the wording of draft/content.md). No physics here: every result comes from model.ts. What is
// written in this file is layout, the given data of the lab's steps, and arithmetic on the model's outputs for showing them.
// No React and no drawing: stage B draws from these numbers.
import { F06_DEFAULT_INPUT, flankPushN, pieceForces, query, solveBeltTension, wrapRatio } from './model';
import type { F06Data, F06Input, F06Sample, PieceForces, SlipState } from './model';
import type { Outcome, Run } from '../../src/shared/scientific-run';
import { parseNumber } from '../../src/shared/learning/grade';

export const DEG = Math.PI / 180;

// ---------------------------------------------------------------- rounding (SSOT 2.5)

/** A number with a true minus sign and never a minus zero. */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return x < 0 && Number(s) !== 0 ? `−${s}` : s;
}
export const trim = (s: string): string => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
/** A force in N: one decimal below 1000 N, the whole newton from there. */
export const force = (x_N: number): string => fig(x_N, Math.abs(x_N) >= 999.95 ? 0 : 1);
export const kilowatts = (p_W: number): string => fig(p_W / 1000, 2);
/** A power: whole watts below 1000 W, kilowatts to two decimals from there. */
export const power = (p_W: number): string => (Math.abs(p_W) >= 999.5 ? `${kilowatts(p_W)} kW` : `${fig(p_W, 0)} W`);
export const speed = (v: number): string => fig(v, 2);
/** A speed the learner chose, without idle zeros. */
export const speedStep = (v: number): string => trim(speed(v));
export const ratio = (r: number): string => fig(r, 3);
export const percent = (p: number): string => fig(p, 1);
export const degrees = (rad: number): string => fig(rad / DEG, 1);
/** A given quantity, as it was given. */
export const given = (x: number): string => trim(fig(x, 2));

// ---------------------------------------------------------------- the cases

export type Belt = Pick<F06Input,
  'section' | 'grooveAngleRad' | 'frictionCoefficient' | 'wrapDriverRad' | 'wrapDrivenRad' | 'beltMassPerMetre' | 'beltSpeedMPerS'>;

export const PRESET: F06Input = F06_DEFAULT_INPUT;
export const PRESET_BELT: Belt = {
  section: PRESET.section, frictionCoefficient: PRESET.frictionCoefficient, wrapDriverRad: PRESET.wrapDriverRad,
  wrapDrivenRad: PRESET.wrapDrivenRad!, beltMassPerMetre: PRESET.beltMassPerMetre, beltSpeedMPerS: PRESET.beltSpeedMPerS,
};
/** The tension limit of the lab's drive, a given number. */
export const LIMIT_N = 900;
/** The groove of the lab's V-belt. */
export const GROOVE_DEG = 40;
export const V_BELT = { section: 'v-belt', grooveAngleRad: GROOVE_DEG * DEG } as const;

export const limitInput = (change: Partial<Belt> = {}, tensionLimitN: number = LIMIT_N): F06Input =>
  ({ ...PRESET_BELT, ...change, given: 'tension-limit', tensionLimitN });
export const loadInput = (initialTensionN: number, loadPowerW: number, change: Partial<Belt> = {}, tensionLimitN?: number): F06Input =>
  ({ ...PRESET_BELT, ...change, given: 'initial-tension', initialTensionN, loadPowerW, ...(tensionLimitN === undefined ? {} : { tensionLimitN }) });
export const pairInput = (tightTensionN: number, slackTensionN: number, change: Partial<Belt> = {}): F06Input =>
  ({ ...PRESET_BELT, ...change, given: 'tension-pair', tightTensionN, slackTensionN });
export const requiredInput = (loadPowerW: number, change: Partial<Belt> = {}, tensionLimitN?: number): F06Input =>
  ({ ...PRESET_BELT, ...change, given: 'power-required', loadPowerW, ...(tensionLimitN === undefined ? {} : { tensionLimitN }) });

/** The outputs of a case the model accepts. */
export function dataOf(p: F06Input = PRESET): F06Data {
  const r = solveBeltTension(p);
  if (r.status !== 'valid') throw new Error('F06 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
const runOf = (p: F06Input): Run<F06Input, F06Data> => ({ input: { parametersSI: p }, result: solveBeltTension(p) }) as unknown as Run<F06Input, F06Data>;
export function sampleOf(p: F06Input, psiRad: number): F06Sample {
  const q = query(runOf(p), psiRad);
  if (q.status !== 'valid') throw new Error('F06 view: ' + (q.diagnostics[0]?.message ?? q.status));
  return q.data;
}

// ---------------------------------------------------------------- the state sentences (SSOT 2.6; the manuscript's list)

export const BADGES: Readonly<Record<SlipState, string>> = {
  holding: 'holds', 'on-the-point-of-slipping': 'on the point of slipping', slipping: 'slips', 'no-grip': 'cannot grip',
};
export const NO_GRIP_SENTENCE = 'With no friction or no wrap the belt cannot grip.';
/** A belt at rest with no initial tension. The manuscript has no sentence for it. */
export const NO_TENSION_SENTENCE = 'With no initial tension the belt cannot grip.';

/** The belt that would have to carry more than its limit just to go round: the model's state, in the manuscript's words. */
export function overLimitSentence(p: F06Input): string {
  const r = solveBeltTension(p);
  if (r.status !== 'infeasible' || r.diagnostics[0]?.code !== 'f06.centrifugal-over-limit' || p.given !== 'tension-limit')
    throw new Error('F06 view: this case is not over the limit from its own mass.');
  return `At ${speedStep(p.beltSpeedMPerS)} m/s the belt's own mass would need ${force(r.data!.centrifugalTensionN!)} N, more than the ${given(p.tensionLimitN)} N allowed. Run it slower.`;
}

const holdsSentence = (d: F06Data): string =>
  `The belt holds. The gripping tensions are in the ratio ${ratio(d.grippingRatio!)}; this wrap allows up to ${ratio(d.limitingRatio)}.`;
const onPointSentence = (d: F06Data): string => `The belt is on the point of slipping: the ratio ${ratio(d.limitingRatio)} has reached its limit.`;

/** What the lab says about a case. A case it cannot use gets the model's sentence. */
export function stateSentences(p: F06Input = PRESET): readonly string[] {
  const r = solveBeltTension(p);
  if (r.status !== 'valid') {
    return [r.diagnostics[0]?.code === 'f06.centrifugal-over-limit' ? overLimitSentence(p) : r.diagnostics[0]!.message];
  }
  const d = r.data, v = p.beltSpeedMPerS, tc = d.centrifugalTensionN;
  if (d.slipState === 'no-grip') {
    if (d.limitingRatio === 1) return [NO_GRIP_SENTENCE];
    if (tc === 0) return [NO_TENSION_SENTENCE];
    return [`At ${speedStep(v)} m/s the belt's own mass takes ${force(tc)} N of tension, more than the ${force(d.initialTensionN!)} N it was set to. It cannot grip at all.`];
  }
  if (p.given === 'tension-limit') {
    if (d.limitingRatio === 1) return [NO_GRIP_SENTENCE];
    if (d.speedState === 'no-power-speed')
      return [`At ${speed(d.noPowerSpeedMPerS!)} m/s the belt's own mass takes all ${given(p.tensionLimitN)} N. It can carry nothing.`];
    const first = `With the tight side at ${given(p.tensionLimitN)} N the belt is on the point of slipping. The slack side is ${force(d.slackTensionN!)} N and the belt carries ${power(d.powerW!)}.`;
    if (d.speedState === 'at-best')
      return [first, `This is the best speed: the belt carries the most, ${power(d.bestPowerW!)}, when a third of the tension limit goes into carrying its own mass.`];
    if (d.speedState === 'above-best')
      return [first, `Faster than ${speed(d.bestSpeedMPerS!)} m/s the belt carries less: its own mass uses up more of the tension.`];
    return [first];
  }
  if (p.given === 'power-required') {
    if (p.tensionLimitN === undefined) return [onPointSentence(d)];
    const lo = force(d.leastInitialTensionN!), hi = force(d.mostInitialTensionN!);
    if (d.budgetFeasible === true) return [`A ${power(p.loadPowerW)} load holds for any initial tension from ${lo} N to ${hi} N.`];
    const belts = d.beltsNeeded === undefined ? '' : ` Use ${d.beltsNeeded} belts.`;
    return [`No initial tension works: below ${lo} N the belt slips, and above ${hi} N its tight side passes ${given(p.tensionLimitN)} N.${belts}`];
  }
  if (d.slipState === 'slipping') {
    if (p.given === 'initial-tension') return [`The belt slips. At this initial tension it can carry only ${power(d.slipPowerW!)}.`];
    // SSOT 5.5-F31: with the slack side at or below T_c there is no gripping ratio to quote.
    if (d.grippingRatio === undefined)
      return [`These tensions cannot happen: the slack side is not above the ${force(tc)} N that carries the belt round the curve. The belt would slip first.`];
    return [`These tensions cannot happen on this wrap: they need a ratio of ${ratio(d.grippingRatio)}, more than the ${ratio(d.limitingRatio)} the wrap allows. The belt would slip first.`];
  }
  const state = d.slipState === 'holding' ? holdsSentence(d) : onPointSentence(d);
  if (p.given === 'initial-tension' && d.tightWithinLimit === false)
    return [state, `The belt holds, but its tight side carries ${force(d.tightTensionN!)} N, more than the ${given(p.tensionLimitN!)} N allowed.`];
  return [state];
}

/** In More, for a case at its limit. */
export function massLeftOutSentence(p: F06Input = PRESET): string {
  const d = dataOf(p);
  return `With the belt's mass left out you would get ${power(d.powerMassIgnoredW!)}, ${percent(d.massErrorPercent!)} % too much.`;
}

// ---------------------------------------------------------------- the stage as text (SSOT 4)

export const ENTRY_TEXT = 'The small pulley with the belt wrapped round it. The tight side is drawn thicker and labelled tight; the other side is labelled slack. Nothing moves and no values are shown yet.';

const pulleyWords = (d: F06Data): string => (d.governingPulley === 'equal' ? 'each pulley' : d.governingPulley === 'driven' ? 'the driven pulley' : 'the small pulley');

export function stageText(p: F06Input = PRESET): string {
  const r = solveBeltTension(p);
  if (r.status !== 'valid') return `${p.section === 'v-belt' ? 'The V-belt' : 'The belt'} is drawn slack. ${stateSentences(p)[0]}`;
  const d = r.data, name = p.section === 'v-belt' ? 'The V-belt' : 'The belt';
  const head = `${name} wraps ${degrees(d.governingWrapRad)}° of ${pulleyWords(d)}.`;
  if (d.tightTensionN === undefined) return `${head} ${stateSentences(p).join(' ')}`;
  const sides = `Its tight side carries ${force(d.tightTensionN)} N and its slack side ${force(d.slackTensionN!)} N.`;
  if (d.slipState === 'slipping') return `${head} The load would need ${force(d.tightTensionN)} N on the tight side and ${force(d.slackTensionN!)} N on the slack side. It slips.`;
  return `${head} ${sides} It ${d.slipState === 'holding' ? 'holds' : 'is on the point of slipping'} and carries ${power(d.powerW!)}.`;
}

/** The numbers beside the stage. */
export function metrics(p: F06Input = PRESET): readonly (readonly [string, string])[] {
  const r = solveBeltTension(p);
  if (r.status !== 'valid') return [['State', 'slower speed needed']];
  const d = r.data;
  const rows: (readonly [string, string])[] = [['State', BADGES[d.slipState!]]];
  if (d.tightTensionN !== undefined) {
    // A belt that slips does not carry these tensions: they are what the load would need.
    const needed = d.slipState === 'slipping' ? ' needed' : '';
    rows.push([`Tight side${needed}`, `${force(d.tightTensionN)} N`], [`Slack side${needed}`, `${force(d.slackTensionN!)} N`]);
    rows.push([p.given === 'tension-limit' ? 'Power' : 'Load', power(d.powerW!)]);
  }
  return rows;
}

// ---------------------------------------------------------------- the three activities (SSOT 3.3; the manuscript's Experiment)

export type ActivityId = 'A001' | 'A002' | 'A003';
export interface Activity {
  readonly id: ActivityId;
  /** The label of the selector. */
  readonly title: string;
  readonly heading: string;
  readonly instruction: string;
  /** Offered before the first action; never marked. */
  readonly guess: { readonly question: string; readonly options: readonly string[] };
  readonly steps: readonly string[];
}

/** The power steps of the second activity, W. */
export const LOAD_STEPS_W = [0, 1000, 2000, 2500, 3000, 3500, 4000, 4500, 5000] as const;
/** The second initial tension of the second activity, N; the first is the preset's. */
export const SLACKENED_N = 400;
export const presetInitialN = (): number => dataOf().initialTensionN!;
export const settings = (): readonly number[] => [presetInitialN(), SLACKENED_N];
/** The speed steps of the third activity, m/s. */
export const speedSteps = (): readonly number[] => [5, PRESET.beltSpeedMPerS, 15, 20, 25, 29, 30, 35, 40, 45, 50, 55];
/** A load written as in the steps: "0", "1.00". */
export const loadWords = (w: number): string => (w === 0 ? '0' : kilowatts(w));

export const ACTIVITIES: Readonly<Record<ActivityId, Activity>> = {
  A001: {
    id: 'A001', title: 'Follow the tension', heading: 'Follow the tension round the pulley',
    instruction: 'Move the marker along the belt from the slack side to the tight side.',
    guess: { question: 'Half way round the wrap, is the tension half way between the two ends?', options: ['Yes', 'No, less than half way', 'No, more than half way'] },
    steps: [
      'Drag the marker, or step it, from the slack end towards the tight end.',
      'Read the tension at the marker and watch the belt grow thicker.',
      'Go all the way to the tight end.',
    ],
  },
  A002: {
    id: 'A002', title: 'Load the belt', heading: 'Load the belt',
    instruction: 'Raise the load until the belt slips. Then slacken the belt and try again.',
    guess: { question: 'With less initial tension, will the belt slip at a larger load, a smaller load or the same?', options: ['Larger', 'Smaller', 'The same'] },
    steps: [
      'Step the load: 0, 1.00, 2.00, 2.50, 3.00, 3.50, 4.00, 4.50, 5.00 kW.',
      'Read the two tensions and the state at each step, until the belt slips.',
      'Choose the initial tension 400 N and step the load again.',
    ],
  },
  A003: {
    id: 'A003', title: 'Run it faster', heading: 'Run it faster',
    instruction: 'Raise the belt speed and find where the belt carries the most power.',
    guess: { question: 'As the speed goes up, what does the power do?', options: ['It only rises', 'It rises, then falls', 'It only falls'] },
    steps: [
      'Step the belt speed: 5, 9.42, 15, 20, 25, 29, 30, 35, 40, 45, 50, 55 m/s.',
      'Watch the point move on the graph. The hold mark keeps the greatest power found.',
      'Go on to the fastest speed, 55 m/s.',
    ],
  },
};

/** What the learner has done: the marker at the tight end, a load at a setting, a speed, or the hold mark set. */
export interface Tried {
  readonly reachedTightEnd?: boolean;
  readonly initialTensionN?: number;
  readonly loadPowerW?: number;
  readonly speedMPerS?: number;
  readonly held?: boolean;
}

/** Whether what was tried completes the activity (SSOT 3.3). */
export function explored(id: ActivityId, tried: readonly Tried[]): boolean {
  if (id === 'A001') return tried.some((t) => t.reachedTightEnd === true);
  if (id === 'A002') {
    return settings().every((t0) => tried.some((t) => t.initialTensionN === t0 && t.loadPowerW !== undefined
      && dataOf(loadInput(t0, t.loadPowerW)).slipState === 'slipping'));
  }
  const best = dataOf().bestSpeedMPerS!;
  return tried.some((t) => t.speedMPerS !== undefined && t.speedMPerS > best) && tried.some((t) => t.held === true);
}

/** The power at a speed step with the tight side at its limit; none where the belt's own mass is over the limit. */
const powerAtSpeedW = (v: number): number => {
  const r = solveBeltTension(limitInput({ beltSpeedMPerS: v }));
  return r.status === 'valid' ? r.data.powerW! : 0;
};
/**
 * Whether what answers the activity's guess may be shown: after a guess, or after the learner has done what the guess is about.
 * For the first two activities that is completing them; for the third, having seen the power fall as the speed went up.
 */
export function revealed(id: ActivityId, guessed: boolean, tried: readonly Tried[]): boolean {
  if (guessed) return true;
  if (id !== 'A003') return explored(id, tried);
  const speeds = [PRESET.beltSpeedMPerS, ...tried.flatMap((t) => (t.speedMPerS === undefined ? [] : [t.speedMPerS]))];
  return speeds.some((slower) => speeds.some((faster) => faster > slower && powerAtSpeedW(faster) < powerAtSpeedW(slower)));
}
/** The state sentences as the lab prints them: the sentence about the best speed waits, as the peak of the graph does. */
export function labSentences(id: ActivityId, p: F06Input, show: boolean): readonly string[] {
  const all = stateSentences(p);
  return id === 'A003' && !show ? all.slice(0, 1) : all;
}
/** The speeds tried, as points of the graph; a speed the belt cannot run at gives no point. */
export function speedPoints(speeds: readonly number[]) {
  return [...new Set(speeds)].sort((a, b) => a - b).flatMap((v) => {
    const r = solveBeltTension(limitInput({ beltSpeedMPerS: v }));
    return r.status === 'valid' ? [{ speedMPerS: v, powerKW: r.data.powerW! / 1000, label: `${power(r.data.powerW!)} at ${speedStep(v)} m/s` }] : [];
  });
}

/** The "What you found" sentence of an activity. */
export function foundSentence(id: ActivityId): string {
  const d = dataOf();
  if (id === 'A001') return `Each bit of wrap multiplies the grip. Over ${degrees(d.governingWrapRad)}° the gripping tension can grow ${fig(d.limitingRatio, 2)} times, and no more.`;
  if (id === 'A002') {
    const [first, second] = settings().map((t0) => dataOf(loadInput(t0, 0)).slipPowerW!) as [number, number];
    return `At ${force(presetInitialN())} N of initial tension the belt slips at ${power(first)}. Slackened to ${SLACKENED_N} N it slips at ${power(second)}.`;
  }
  return `With its tight side kept at ${LIMIT_N} N, the belt carries most, ${power(d.bestPowerW!)}, at ${speed(d.bestSpeedMPerS!)} m/s. Faster than that, its own mass uses up the tension.`;
}
/** The sentence once the activity has been explored, or an empty string. */
export const observation = (id: ActivityId, tried: readonly Tried[]): string => (explored(id, tried) ? foundSentence(id) : '');

const holdsUpTo = (t0: number): readonly [holds_W: number, slips_W: number] => {
  const i = LOAD_STEPS_W.findIndex((w) => dataOf(loadInput(t0, w)).slipState === 'slipping');
  if (i < 1) throw new Error('F06 view: the load steps do not show both holding and slipping.');
  return [LOAD_STEPS_W[i - 1]!, LOAD_STEPS_W[i]!];
};
const powerAt = (v: number): string => power(dataOf(limitInput({ beltSpeedMPerS: v })).powerW!);

/** "What to observe" of each activity. */
export function observeLines(id: ActivityId): readonly string[] {
  if (id === 'A001') {
    const d = dataOf();
    return [
      `With the flat belt: ${force(d.slackTensionN!)} N at the slack end, ${force(sampleOf(PRESET, MARKER_STOP_DEG * DEG).tensionN)} N at ${MARKER_STOP_DEG}°, ${force(d.tightTensionN!)} N at the tight end.`,
      'The growth is faster near the tight end: each bit of wrap multiplies.',
    ];
  }
  if (id === 'A002') {
    const [t0, t1] = settings() as [number, number], [a, b] = holdsUpTo(t0), [c, e] = holdsUpTo(t1);
    return [
      `At ${force(t0)} N of initial tension (approximate) the belt holds up to ${power(a)} and slips at ${power(b)}.`,
      `At ${t1} N it holds up to ${power(c)} and slips at ${power(e)}.`,
    ];
  }
  const [s5, s942, , s20, , s29, s30, , s40, , s50, s55] = speedSteps() as number[];
  const list = (vs: readonly number[]) => vs.map((v) => `${powerAt(v)} at ${speedStep(v)} m/s`).join(', ') + '.';
  return [
    list([s5!, s942!, s20!]),
    list([s29!, s30!, s40!, s50!]),
    `At ${speedStep(s55!)} m/s the belt is drawn slack, with the sentence: “${overLimitSentence(limitInput({ beltSpeedMPerS: s55! }))}”`,
  ];
}

// Tables

export const WRAP_HEADERS = ['Angle from the slack end', 'Tension', 'Gripping tension', 'Times the slack end’s gripping tension'] as const;
export const TABLE_ANGLES_DEG = [0, 30, 60, 90, 120, 150] as const;
export function wrapRows(): readonly (readonly string[])[] {
  const start = sampleOf(PRESET, 0).grippingTensionN;
  return [...TABLE_ANGLES_DEG.map((deg) => deg * DEG), dataOf().governingWrapRad].map((psi) => {
    const s = sampleOf(PRESET, psi);
    return [`${trim(degrees(psi))}°`, `${force(s.tensionN)} N`, `${force(s.grippingTensionN)} N`, ratio(s.grippingTensionN / start)];
  });
}
export const loadHeaders = (): readonly string[] =>
  ['Load', `At ${force(presetInitialN())} N: tight / slack`, `State at ${force(presetInitialN())} N`, `At ${SLACKENED_N} N: tight / slack`, `State at ${SLACKENED_N} N`];
/** When the belt slips, the tensions are those the load would need. A narrow table breaks a pair only after its stroke. */
export function loadRows(): readonly (readonly string[])[] {
  return LOAD_STEPS_W.map((w) => [`${loadWords(w)} kW`, ...settings().flatMap((t0) => {
    const d = dataOf(loadInput(t0, w));
    return [`${force(d.tightTensionN!)}\u00a0/ ${force(d.slackTensionN!)}\u00a0N`, BADGES[d.slipState!]];
  })]);
}
export const SPEED_HEADERS = ['Belt speed', 'Power with the tight side at its limit'] as const;
export function speedRows(): readonly (readonly string[])[] {
  return speedSteps().map((v) => {
    const r = solveBeltTension(limitInput({ beltSpeedMPerS: v }));
    return [`${speedStep(v)} m/s`, r.status === 'valid' ? power(r.data.powerW!) : 'the belt’s own mass is over the limit'];
  });
}

/** The angle of the first activity's extra stop, which the marker's equal steps do not reach, in degrees. */
export const MARKER_STOP_DEG = 90;

/** The line or lines that open each activity. What answers the third guess is left out until it may be shown. */
export function startLines(id: ActivityId, show = true): readonly string[] {
  const d = dataOf();
  if (id === 'A001') {
    return [`The small pulley with the belt at its limit: μ = ${fig(PRESET.frictionCoefficient, 2)}, wrap ${degrees(d.governingWrapRad)}°, ${fig(PRESET.beltMassPerMetre, 2)} kg/m, limit ${LIMIT_N} N, belt at ${speed(PRESET.beltSpeedMPerS)} m/s. The marker is at the slack end.`];
  }
  if (id === 'A002') return [`The same drive with no load and an initial tension of ${force(presetInitialN())} N (approximate).`];
  const best = dataOf(limitInput({ beltSpeedMPerS: d.bestSpeedMPerS! }));
  return [`You start at ${speed(PRESET.beltSpeedMPerS)} m/s with the tight side at ${LIMIT_N} N. At every speed the initial tension (approximate) is set again, so that the tight side is at ${LIMIT_N} N when the belt is about to slip: ${force(presetInitialN())} N at ${speed(PRESET.beltSpeedMPerS)} m/s${show ? `, ${force(best.initialTensionN!)} N at the best speed` : ''}.`];
}

/** What the second and third activities keep the same, the values the drawing does not print (SSOT 4). */
export function keptLine(id: ActivityId): string | null {
  if (id === 'A001') return null;
  const belt = `μ = ${fig(PRESET.frictionCoefficient, 2)}; wraps ${degrees(PRESET.wrapDriverRad)}° (small pulley) and ${degrees(PRESET.wrapDrivenRad!)}° (large pulley); belt ${fig(PRESET.beltMassPerMetre, 2)} kg per metre; tension limit ${LIMIT_N} N`;
  return `Kept the same: ${belt}${id === 'A002' ? `; belt speed ${speed(PRESET.beltSpeedMPerS)} m/s` : ''}.`;
}

/** The load the second activity's More quotes, W. */
export const MORE_LOAD_W = 3000;
/** The text of "More". */
export function moreLines(id: ActivityId): readonly string[] {
  const d = dataOf();
  if (id === 'A001') {
    const vee = dataOf(limitInput(V_BELT));
    return [
      'The short piece and its three forces, as in Idea 1.',
      `At the point of slipping: (T₁ − T_c)/(T₂ − T_c) = e^(μθ) and T = T_c + (T₂ − T_c) e^(μψ), with T_c = ${force(d.centrifugalTensionN)} N.`,
      `Choose the V-belt with a ${GROOVE_DEG}° groove: the limiting ratio becomes ${ratio(vee.limitingRatio)}, the slack side ${force(vee.slackTensionN!)} N and the power ${power(vee.powerW!)}.`,
    ];
  }
  if (id === 'A002') {
    const loaded = dataOf(loadInput(presetInitialN(), MORE_LOAD_W)), range = dataOf(requiredInput(MORE_LOAD_W, {}, LIMIT_N));
    const load = `${trim(kilowatts(MORE_LOAD_W))} kW`;
    return [
      `At ${load} and ${force(presetInitialN())} N of initial tension (approximate) the gripping tensions are in the ratio ${ratio(loaded.grippingRatio!)}, against a limiting ratio of ${ratio(loaded.limitingRatio)}. Only ${degrees(loaded.wrapNeededRad!)}° of the ${degrees(loaded.governingWrapRad)}° of wrap is needed.`,
      `A ${load} load holds, without passing ${LIMIT_N} N, for any initial tension from ${force(range.leastInitialTensionN!)} N to ${force(range.mostInitialTensionN!)} N (approximate).`,
      'When the belt slips, the tensions shown are those the load would need.',
    ];
  }
  return [
    `At the best speed T_c = Tₘₐₓ/3 = ${force(dataOf(limitInput({ beltSpeedMPerS: d.bestSpeedMPerS! })).centrifugalTensionN)} N.`,
    `No power at ${speed(d.noPowerSpeedMPerS!)} m/s, where T_c = Tₘₐₓ.`,
    `The best speed comes from the formula v = √(Tₘₐₓ/(3m)), ${speed(d.bestSpeedMPerS!)} m/s.`,
    'The graph’s points are also listed in a table.',
  ];
}

// ---------------------------------------------------------------- drawing geometry (SSOT 4). Screen units, y downwards.

/** The key bar drawn beside the pulley: a piece of belt as thick as the belt is drawn where the tension is this. */
export const KEY_FORCE_N = 500;
/** The bar of the arrows on the short piece, N. */
export const SCALE_FORCE_N = 10;
export const PULLEY_STAGE = { width: 480, height: 360, centreX: 170, centreY: 180, radius: 100, spanEndX: 450, unitsPerN: 0.03 } as const;
/** The query cursor moves in this many steps over the wrap (SSOT 2.8). */
export const CURSOR_STEPS = 100;
export const thickness = (tensionN: number): number => tensionN * PULLEY_STAGE.unitsPerN;

export interface Point { readonly x: number; readonly y: number }
export interface Span { readonly from: Point; readonly to: Point; readonly thickness: number | null; readonly label: 'tight' | 'slack'; readonly text: string }
/** A point of the belt on the pulley. `thickness` is null where the model gives no tension there. */
export interface ArcPoint extends Point { readonly psiRad: number; readonly tensionN: number | null; readonly thickness: number | null }

/**
 * The governing pulley with the belt round it. The other pulley lies to the right and the driver turns anticlockwise, so the
 * tight side is the upper one. Angles round the wrap are measured from the slack end, at the lower side.
 */
export function pulleyScene(p: F06Input = PRESET) {
  const r = solveBeltTension(p), d = r.data as F06Data, theta = d.governingWrapRad;
  const { centreX, centreY, radius, spanEndX } = PULLEY_STAGE;
  const gamma = (Math.PI - theta) / 2;
  /** The direction of the belt's point from the centre, anticlockwise from the line to the other pulley. */
  const direction = (psi: number): number => 1.5 * Math.PI - gamma - psi;
  const at = (psi: number): Point => ({ x: centreX + radius * Math.cos(direction(psi)), y: centreY - radius * Math.sin(direction(psi)) });
  /** The end of a straight span, along the tangent at an end of the arc. */
  const away = (from: Point, upward: 1 | -1): Point => ({ x: spanEndX, y: from.y - upward * (spanEndX - from.x) * Math.tan(gamma) });
  const full = r.status === 'valid' && d.slipState === 'on-the-point-of-slipping' && d.tightTensionN !== undefined;
  const arc: ArcPoint[] = Array.from({ length: CURSOR_STEPS + 1 }, (_, i) => {
    const psi = (theta * i) / CURSOR_STEPS, tensionN = full ? sampleOf(p, psi).tensionN : null;
    return { psiRad: psi, ...at(psi), tensionN, thickness: tensionN === null ? null : thickness(tensionN) };
  });
  const span = (label: 'tight' | 'slack', psi: number, tensionN: number | undefined, upward: 1 | -1): Span => {
    const from = at(psi);
    return {
      from, to: away(from, upward), label,
      thickness: tensionN === undefined ? null : thickness(tensionN),
      text: tensionN === undefined ? label : `${label}${d.slipState === 'slipping' ? ' needs' : ''} ${force(tensionN)} N`,
    };
  };
  const needed = d.wrapNeededRad;
  return {
    centre: { x: centreX, y: centreY }, radius, wrapRad: theta, arc,
    spans: [span('tight', theta, d.tightTensionN, 1), span('slack', 0, d.slackTensionN, -1)] as const,
    /** The wrap the load needs, shaded from the slack end. */
    needed: needed === undefined || d.slipState !== 'holding' ? null : {
      endRad: needed, label: 'wrap the load needs',
      points: Array.from({ length: CURSOR_STEPS + 1 }, (_, i) => at((needed * i) / CURSOR_STEPS)),
    },
    key: { label: `${KEY_FORCE_N} N`, thickness: thickness(KEY_FORCE_N) },
    point: at,
  };
}

/**
 * The arc of the belt split at an angle from the slack end: up to it the belt is drawn as thick as its tension, past it only as a
 * line. An arc the model gives no tension for is a line all the way.
 */
export function arcParts(p: F06Input, toRad: number): { readonly thick: readonly ArcPoint[]; readonly plain: readonly ArcPoint[] } {
  const scene = pulleyScene(p), { arc, wrapRad } = scene;
  if (arc[0]!.thickness === null || !(toRad > 0)) return { thick: [], plain: arc };
  if (toRad >= wrapRad - 1e-9) return { thick: arc, plain: [] };
  const tensionN = sampleOf(p, toRad).tensionN, tip: ArcPoint = { psiRad: toRad, ...scene.point(toRad), tensionN, thickness: thickness(tensionN) };
  return { thick: [...arc.filter((a) => a.psiRad < toRad - 1e-9), tip], plain: [tip, ...arc.filter((a) => a.psiRad > toRad + 1e-9)] };
}

/**
 * The marker's angle typed in degrees from the slack end (SSOT 2.8). A value that prints as the whole wrap is the tight end. A
 * value the model refuses gets the model's sentence.
 */
export function markerEntry(text: string, p: F06Input = PRESET): { readonly psiRad: number } | { readonly error: string } {
  const wrapRad = dataOf(p).governingWrapRad, typed = parseNumber(text) ?? Number.NaN;
  const psiRad = Math.abs(typed - wrapRad / DEG) < 0.05 ? wrapRad : typed * DEG;
  const q = query(runOf(p), psiRad);
  return q.status === 'valid' ? { psiRad } : { error: q.diagnostics[0]!.message };
}

/** The marker on the belt at an angle from the slack end. */
export function marker(psiRad: number, p: F06Input = PRESET) {
  const s = sampleOf(p, psiRad);
  return { ...pulleyScene(p).point(psiRad), psiRad, tensionN: s.tensionN, label: `${force(s.tensionN)} N at ${trim(degrees(psiRad))}°` };
}

export const PIECE_WIDTH_DEG = 1;
export const PIECE_CENTRE_DEG = 90;
export const PIECE_STAGE = { unitsPerN: 12 } as const;
/** An arrow in the piece's own frame: `along` towards the tight end, `out` away from the centre of the pulley; N. */
export interface PieceArrow { readonly label: string; readonly alongN: number; readonly outN: number }

/** The forces on the short piece of the preset belt, all to one scale. */
export function pieceScene() {
  const out: Outcome<PieceForces> = pieceForces(runOf(PRESET), PIECE_CENTRE_DEG * DEG, PIECE_WIDTH_DEG * DEG);
  if (out.status !== 'valid') throw new Error('F06 view: ' + (out.diagnostics[0]?.message ?? out.status));
  const f = out.data;
  const arrows: readonly PieceArrow[] = [
    { label: 'pull of the belt', alongN: f.alongPullN, outN: -f.inwardPullN },
    { label: 'dN', alongN: 0, outN: f.rimPushN },
    { label: 'dF', alongN: -f.frictionLimitN, outN: 0 },
  ];
  return {
    forces: f, arrows,
    ends: { slack: 'T', tight: 'T + dT' },
    scaleBar: { label: `${SCALE_FORCE_N} N`, length: SCALE_FORCE_N * PIECE_STAGE.unitsPerN },
    note: `These three do not cancel. The push is ${fig(f.remainderN, 2)} N less than the inward pull. That remainder turns the moving piece round the circle.`,
  };
}

/** The drive of Figure 1, from the given sizes of the Belt geometry drive; the lean of the straight parts from the wraps. */
export const DRIVE = { driverDiameterMm: 200, drivenDiameterMm: 500, centreDistanceMm: 1200, unitsPerMm: 0.25 } as const;
export function driveScene() {
  const gamma = (Math.PI - PRESET.wrapDriverRad) / 2, { unitsPerMm } = DRIVE;
  const r1 = (DRIVE.driverDiameterMm / 2) * unitsPerMm, r2 = (DRIVE.drivenDiameterMm / 2) * unitsPerMm;
  const x1 = r1 + 20, x2 = x1 + DRIVE.centreDistanceMm * unitsPerMm, y = r2 + 20;
  const on = (x: number, r: number, side: 1 | -1): Point => ({ x: x - r * Math.sin(gamma), y: y - side * r * Math.cos(gamma) });
  return {
    driver: { x: x1, y, radius: r1, label: 'driver', turns: 'anticlockwise', wrap: `${degrees(PRESET.wrapDriverRad)}°` },
    driven: { x: x2, y, radius: r2, label: 'driven', wrap: `${degrees(PRESET.wrapDrivenRad!)}°` },
    tight: { from: on(x2, r2, 1), to: on(x1, r1, 1), label: 'tight' },
    slack: { from: on(x1, r1, -1), to: on(x2, r2, -1), label: 'slack' },
  };
}

/** The two tensions as bars, each split into what carries the belt round the curve and what grips. */
export function splitBars(p: F06Input = PRESET) {
  const d = dataOf(p), tc = d.centrifugalTensionN;
  const bar = (name: string, total: number, grippingN: number) => ({
    label: `${name} ${force(total)} N`, totalN: total, centrifugalN: tc, grippingN,
    centrifugalLabel: `T_c = ${force(tc)} N`, grippingLabel: `gripping ${force(grippingN)} N`,
  });
  return {
    bars: [bar('tight', d.tightTensionN!, d.tightGrippingTensionN!), bar('slack', d.slackTensionN!, d.slackGrippingTensionN!)] as const,
    caption: `gripping ratio ${ratio(d.grippingRatio!)}`,
  };
}

/** Power against belt speed with the tight side kept at its limit: the model's curve in kW. */
export const PLOT = { maxSpeedMPerS: 55, maxPowerKW: 12, xLabel: 'belt speed (m/s)', yLabel: 'power (kW)' } as const;
export function powerPlot(speedMPerS: number = PRESET.beltSpeedMPerS, heldW: number | null = null) {
  const d = dataOf(), r = solveBeltTension(limitInput({ beltSpeedMPerS: speedMPerS }));
  const now = r.status === 'valid' ? r.data.powerW! : null;
  return {
    curve: d.powerCurve!.map((q) => ({ speedMPerS: q.beltSpeedMPerS, powerKW: q.powerW / 1000 })),
    current: now === null ? null : { speedMPerS, powerKW: now / 1000, label: `${power(now)} at ${speedStep(speedMPerS)} m/s` },
    peak: { speedMPerS: d.bestSpeedMPerS!, powerKW: d.bestPowerW! / 1000, label: `${power(d.bestPowerW!)} at ${speed(d.bestSpeedMPerS!)} m/s` },
    zero: { speedMPerS: d.noPowerSpeedMPerS!, powerKW: 0, label: `no power at ${speed(d.noPowerSpeedMPerS!)} m/s` },
    hold: heldW === null ? null : { powerKW: heldW / 1000, label: `greatest found ${power(heldW)}` },
  };
}

/** The line of initial tension of the third worked problem. */
export const RANGE_LINE = { fromN: 400, toN: 900, loadW: 3000 } as const;
export function rangeLine() {
  const d = dataOf(requiredInput(RANGE_LINE.loadW, {}, LIMIT_N)), load = `${trim(kilowatts(RANGE_LINE.loadW))} kW`;
  return {
    fromN: RANGE_LINE.fromN, toN: RANGE_LINE.toN,
    holds: { fromN: d.leastInitialTensionN!, toN: d.mostInitialTensionN!, label: `holds ${load}` },
    marks: [{ atN: SLACKENED_N, label: `${SLACKENED_N} N` }, { atN: presetInitialN(), label: `${force(presetInitialN())} N` }],
  };
}

/** A cut across the V-belt in its groove: the two pushes of the sides that give the outward push of the flat belt's short piece. */
export function grooveScene() {
  const push = pieceScene().forces.rimPushN, each = flankPushN(push, V_BELT.grooveAngleRad);
  return {
    halfAngleRad: V_BELT.grooveAngleRad / 2, angleLabel: 'β', grooveLabel: '2β', flankPushN: each, outwardPushN: push,
    flankLabel: `${fig(each, 2)} N`, outwardLabel: `${fig(push, 2)} N`,
  };
}

/** The two wraps of the open drive and what each pulley can hold. */
export function wrapLabels(): readonly [driver: string, driven: string] {
  const holds = (wrapRad: number) => {
    const r = wrapRatio({ frictionCoefficient: PRESET.frictionCoefficient, wrapRad });
    if (r.status !== 'valid') throw new Error('F06 view: ' + r.code);
    return `holds ${ratio(r.limitingRatio)}`;
  };
  return [holds(PRESET.wrapDriverRad), holds(PRESET.wrapDrivenRad!)];
}

// ---------------------------------------------------------------- the figures of the written sections and worked problems

export interface FigureText { readonly title: string; readonly alt: string; readonly labels?: readonly string[] }

/** Stage B draws each figure from the scene functions above; `alt` is its text alternative. */
export function figureTexts(): Readonly<Record<string, FigureText>> {
  const d = dataOf(), piece = pieceScene().forces, groove = grooveScene();
  const vee = dataOf(limitInput(V_BELT)), [small, large] = wrapLabels();
  const slack = force(d.slackTensionN!), tight = force(d.tightTensionN!), wrap = degrees(d.governingWrapRad);
  const at90 = force(sampleOf(PRESET, 90 * DEG).tensionN), wide = degrees(PRESET.wrapDrivenRad!);
  const driven = dataOf(limitInput({ wrapDriverRad: PRESET.wrapDrivenRad!, wrapDrivenRad: PRESET.wrapDrivenRad! }));
  const tc = force(d.centrifugalTensionN), peak = `${power(d.bestPowerW!)} at ${speed(d.bestSpeedMPerS!)} m/s`;
  const none = speed(d.noPowerSpeedMPerS!), now = power(d.powerW!), v = speed(PRESET.beltSpeedMPerS);
  const pull = force(d.rimPullN!), range = rangeLine(), bars = splitBars();
  const lo = force(range.holds.fromN), hi = force(range.holds.toN), load = `${trim(kilowatts(RANGE_LINE.loadW))} kW`;
  return {
    drive: {
      title: 'The loaded drive',
      alt: 'A small motor pulley turns anticlockwise and drives a large pulley through an open belt. The upper part of the belt, running onto the motor pulley, is tight. The lower part is slack.',
      labels: ['driver', 'driven', 'anticlockwise', 'tight', 'slack'],
    },
    piece: {
      title: 'One short piece',
      alt: `A short piece of belt. It is pulled at both ends, a little harder at the tight end. Together the two end pulls give ${fig(piece.inwardPullN, 2)} N inwards and ${fig(piece.alongPullN, 2)} N towards the tight end. The pulley pushes outwards with ${fig(piece.rimPushN, 2)} N, and friction of ${fig(piece.frictionLimitN, 2)} N acts towards the slack end. The ${fig(piece.remainderN, 2)} N left over inwards turns the moving piece round the circle.`,
      labels: ['T', 'T + dT', 'pull of the belt', 'dN', 'dF', `${SCALE_FORCE_N} N`],
    },
    tension: {
      title: 'Tension round the wrap',
      alt: `The belt round the pulley, getting thicker from the slack end to the tight end: ${slack} N at 0°, ${at90} N at 90°, ${tight} N at ${wrap}°.`,
      labels: ['slack', 'tight', `${at90} N`, `${KEY_FORCE_N} N`],
    },
    wraps: {
      title: 'The two wraps',
      alt: `The small pulley is wrapped ${wrap}° and can hold a ratio of ${ratio(d.limitingRatio)}. The large pulley is wrapped ${wide}° and could hold ${ratio(driven.limitingRatio)}. The friction is the same on both.`,
      labels: [`${wrap}°`, small, `${wide}°`, large],
    },
    split: {
      title: 'Two tensions, split',
      alt: `Two bars. The tight side is ${tight} N and the slack side ${slack} N. In each, ${tc} N carries the belt round the curve; the rest, ${force(bars.bars[0].grippingN)} N and ${force(bars.bars[1].grippingN)} N, grips, in the ratio ${ratio(d.grippingRatio!)}.`,
      labels: [bars.bars[0].label, bars.bars[1].label, bars.bars[0].centrifugalLabel, bars.caption],
    },
    speed: {
      title: 'Power against speed',
      alt: `With the tight side kept at ${LIMIT_N} N, the power rises from zero, reaches ${peak}, then falls to zero at ${none} m/s. At ${v} m/s it is ${now}.`,
      labels: [peak, `no power at ${none} m/s`, PLOT.xLabel, PLOT.yLabel],
    },
    vee: {
      title: 'A V-belt in its groove',
      alt: `A V-belt in its groove. Each side pushes it with ${groove.flankLabel} at a slant; together they give the same outward push of ${groove.outwardLabel} as a flat belt would get, so friction on the two sides is larger.`,
      labels: [groove.flankLabel, groove.outwardLabel, groove.angleLabel],
    },
    p001: {
      title: 'The pulley at its limit',
      alt: `The small pulley, wrapped ${wrap}°. The tight side carries ${tight} N and the slack side ${slack} N, a rim pull of ${pull} N.`,
      labels: [`tight ${tight} N`, `slack ${slack} N`, `rim pull ${pull} N`],
    },
    p002: {
      title: 'One flat belt and one V-belt',
      alt: `The flat belt's power rises to ${peak} and falls to zero at ${none} m/s. At ${v} m/s the flat belt carries ${now} and the V-belt ${power(vee.powerW!)}.`,
      labels: [peak, `no power at ${none} m/s`, `flat belt ${now}`, `V-belt ${power(vee.powerW!)}`],
    },
    p002pulley: {
      title: 'The pulley of this problem',
      alt: 'The small pulley with the flat belt wrapped round it. The tight side is drawn thicker than the slack side, and the belt gets thicker round the wrap.',
      labels: ['tight', 'slack'],
    },
    p005pulley: {
      title: 'The pulley of this problem',
      alt: 'The small pulley with the belt under the load of part (a). The tight side is drawn thicker than the slack side. Round the pulley the belt is a dashed line: its tension there is given only at the point of slipping. The shaded sector is the wrap this load needs.',
      labels: ['tight', 'slack'],
    },
    p005: {
      title: 'The range of initial tension',
      alt: `A line of initial tension from ${RANGE_LINE.fromN} to ${RANGE_LINE.toN} N. A ${load} load holds from ${lo} N to ${hi} N. The setting ${force(presetInitialN())} N is inside this range and ${SLACKENED_N} N is below it.`,
      labels: [range.holds.label, ...range.marks.map((m) => m.label)],
    },
  };
}

/** The worked problems that open the lab at a case. */
export const LAB_LINKS: readonly {
  readonly problemId: string; readonly to: string; readonly label: string; readonly activity: ActivityId; readonly note: string;
  /** The load step the second activity starts at. */
  readonly loadW?: number;
}[] = [
  { problemId: 'F06-P001', to: '/lab/F06/experiment', label: 'Open this case in the lab', activity: 'A001', note: '' },
  { problemId: 'F06-P002', to: '/lab/F06/experiment', label: 'Open this case in the lab', activity: 'A003', note: '' },
  { problemId: 'F06-P005', to: '/lab/F06/experiment', label: 'Open this case in the lab', activity: 'A002', note: '', loadW: RANGE_LINE.loadW },
];
