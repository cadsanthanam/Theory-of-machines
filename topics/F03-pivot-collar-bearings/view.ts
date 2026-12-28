// F03 view: turns the model's SI results into the units, rounding, sentences and drawing geometry of the lesson screens.
// Every radius, force, pressure, torque, power, ratio and state comes from model.ts; this file only converts, places, rounds and words them.
// Rounding (topic SSOT 2.5): forces to 0.1 N below 1000 N and to 1 N from there; torques to 0.01 N·m below 100 N·m and to 0.1 N·m
// from there; power to the whole watt below 1000 W and in kW to two decimals from there; pressure in MPa to three decimals; sizes in mm
// to one decimal, and two where the two friction radii are compared; percentages to 0.1, and to 0.01 below 1 %.
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { Run } from '../../src/shared/scientific-run';
import { F03_DEFAULT_INPUT, query, solveRubbingFace } from './model';
import type { Assumption, F03Data, F03Input, F03Sample, Quantity } from './model';

export const DEG = Math.PI / 180;

/** A space between thousands from five figures, as the lesson prints them: "6000", "12 000". */
const grouped = (s: string): string => s.replace(/^(−?)(\d{5,})(?=$|\.)/, (_, sign: string, whole: string) => sign + whole.replace(/\B(?=(\d{3})+$)/g, ' '));
/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return grouped((x < 0 && Number(s) !== 0 ? '−' : '') + s);
}
const trim = (s: string): string => s.replace(/\.0+$/, '');
/** A force in newtons without its unit. */
export const force = (x_N: number): string => fig(x_N, Math.abs(x_N) >= 999.95 ? 0 : 1);
/** A torque in N·m without its unit. */
export const torque = (m_Nm: number): string => fig(m_Nm, Math.abs(m_Nm) >= 99.995 ? 1 : 2);
/** A power with its unit. */
export const power = (p_W: number): string => (Math.abs(p_W) >= 999.5 ? `${fig(p_W / 1000, 2)} kW` : `${fig(p_W, 0)} W`);
/** A pressure in MPa without its unit. */
export const pressure = (p_Pa: number): string => fig(p_Pa / 1e6, 3);
/** A length in millimetres without its unit, to two decimals: the friction radii. */
export const radiusFine = (x_m: number): string => fig(1000 * x_m, 2);
/** A given size in millimetres without its unit, with no ".0": "30", "46.67". */
export const size = (x_m: number): string => trim(fig(1000 * x_m, 2));
/** A percentage difference without its sign. */
export const percent = (x: number): string => fig(x, Math.abs(x) < 0.9995 ? 2 : 1);

// The cases

export const ASSUMPTIONS: readonly Assumption[] = ['uniformPressure', 'uniformWear'];
export const ASSUMPTION_NAMES: Readonly<Record<Assumption, string>> = { uniformPressure: 'Uniform pressure', uniformWear: 'Uniform wear' };
export const FACE_NAMES: Readonly<Record<Assumption, string>> = { uniformPressure: 'new faces', uniformWear: 'run-in faces' };

/** The lesson's collar, which is the lab's: the model's entry values. */
export const RIG = {
  loadN: F03_DEFAULT_INPUT.loadN, innerRadiusM: F03_DEFAULT_INPUT.innerRadiusM, outerRadiusM: F03_DEFAULT_INPUT.outerRadiusM,
  mu: F03_DEFAULT_INPUT.mu, speedRevPerMin: F03_DEFAULT_INPUT.speedRevPerMin,
} as const;

/** A case of the lab: the lesson's collar with another hole, or as a cone. */
export interface Case { readonly innerRadiusM?: number; readonly halfAngleRad?: number }
export function inputOf(c: Case = {}): F03Input {
  const base = { ...RIG, innerRadiusM: c.innerRadiusM ?? RIG.innerRadiusM, collars: 1 };
  return c.halfAngleRad === undefined ? { ...base, face: 'flat' } : { ...base, face: 'conical', halfAngleRad: c.halfAngleRad };
}
const asInput = (c: Case | F03Input): F03Input => ('outerRadiusM' in c ? c : inputOf(c));

/** The model's data for a case. Throws otherwise, so that a bad constant fails a test and never reaches a learner. */
export function dataOf(c: Case | F03Input = {}): F03Data {
  const r = solveRubbingFace(asInput(c));
  if (r.status !== 'valid') throw new Error('F03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The value of an output that must exist. */
export function valueOf(q: Quantity): number {
  if (q.valueSI === null) throw new Error('F03 view: ' + q.reason);
  return q.valueSI;
}
/** The model's query at a radius on the face. */
export function sampleOf(c: Case | F03Input, radiusM: number): F03Sample {
  const p = asInput(c), r = query({ input: { parametersSI: p }, result: solveRubbingFace(p) } as Run<F03Input, F03Data>, radiusM);
  if (r.status !== 'valid') throw new Error('F03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

// State sentences (SSOT 2.6)

const isSolid = (d: F03Data): boolean => d.faceState === 'solid-centre-pressure-unbounded';
const isCone = (p: F03Input): boolean => p.face === 'conical' && p.halfAngleRad! < Math.PI / 2;
/** From this ratio of the inner to the outer radius the ring counts as narrow (SSOT 2.6). */
export const NARROW_FROM = 0.9;

export const REST_SENTENCE = 'The shaft is not turning, so no power is lost. With the same coefficient of friction at rest, these torques are what it takes to start it turning.';
export const SMOOTH_SENTENCE = 'With no friction there is no friction torque under either assumption.';

const bothTorques = (d: F03Data): string =>
  `Uniform pressure: ${torque(d.frictionTorqueNm.uniformPressure)} N·m. Uniform wear: ${torque(d.frictionTorqueNm.uniformWear)} N·m.`;

/** Both torques, and how much more uniform pressure gives. */
export function torquesSentence(c: Case | F03Input = {}): string {
  const d = dataOf(c);
  return `${bothTorques(d)} Uniform pressure gives ${percent(valueOf(d.percentMore))} % more.`;
}
export function coneSentence(c: Case | F03Input): string {
  const p = asInput(c), d = dataOf(p);
  return `The cone presses its faces with ${force(d.normalForceN)} N, more than the ${force(p.loadN)} N load. ${bothTorques(d)}`;
}
/** The sentence of the assumption shown. */
export function pressureSentence(c: Case | F03Input, shown: Assumption): string {
  const d = dataOf(c), rf = radiusFine(d.frictionRadiusM[shown]);
  if (shown === 'uniformPressure') return `New faces press evenly: ${pressure(d.pressurePa.uniformPressure)} MPa everywhere. The friction acts at ${rf} mm.`;
  if (isSolid(d)) return `With no hole, run-in faces would press without limit at the very centre. The load and the torque are still finite: ${torque(d.frictionTorqueNm.uniformWear)} N·m (uniform wear).`;
  return `Run-in faces press hardest at the inner edge: ${pressure(valueOf(d.innerEdgePressurePa.uniformWear))} MPa there, ${pressure(d.outerEdgePressurePa.uniformWear)} MPa at the outer edge. The friction acts at ${rf} mm.`;
}
export const narrowSentence = (c: Case | F03Input): string => `The ring is narrow: the two answers differ by only ${percent(valueOf(dataOf(c).percentMore))} %.`;
export function collarsSentence(c: F03Input): string {
  const d = dataOf(c);
  return `${c.collars} collars share the load: ${pressure(d.pressurePa.uniformPressure)} MPa on each. The total friction torque is the same as with one collar.`;
}
/**
 * The sentences under the stage for a case. `shown` is the assumption chosen on the page; with none, both torques are given, and a face
 * with no hole also says what uniform wear does at its centre.
 */
export function stateSentences(c: Case | F03Input = {}, shown?: Assumption): readonly string[] {
  const p = asInput(c), d = dataOf(p), lines: string[] = [];
  if (p.mu === 0) lines.push(SMOOTH_SENTENCE);
  else {
    if (shown) lines.push(pressureSentence(p, shown));
    else {
      lines.push(isCone(p) ? coneSentence(p) : torquesSentence(p));
      if (isSolid(d)) lines.push(pressureSentence(p, 'uniformWear'));
    }
    if (p.innerRadiusM / p.outerRadiusM >= NARROW_FROM) lines.push(narrowSentence(p));
  }
  if (p.collars > 1) lines.push(collarsSentence(p));
  if (p.speedRevPerMin === 0) lines.push(REST_SENTENCE);
  return lines;
}

// Text alternative and the numbers beside the stage

export const ENTRY_TEXT = 'A ring-shaped face seen along the shaft, with its hole and an arrow for the turning. Nothing is moving and no values are shown yet.';
/** The face of a case in words: its kind and sizes, no result. */
function faceWords(p: F03Input, d: F03Data): string {
  return isCone(p) ? `Cone with a half-angle of ${trim(fig(p.halfAngleRad! / DEG, 1))}°, from ${size(p.innerRadiusM)} to ${size(p.outerRadiusM)} mm.`
    : isSolid(d) ? `Solid face of ${size(p.outerRadiusM)} mm radius.` : `Collar from ${size(p.innerRadiusM)} to ${size(p.outerRadiusM)} mm.`;
}
/**
 * The text alternative of the stage (SSOT 4). `shown` names the assumptions the learner has chosen: the text does not give the values of
 * an assumption before it has been chosen.
 */
export function stageText(c: Case | F03Input = {}, shown: readonly Assumption[] = ASSUMPTIONS): string {
  const p = asInput(c), d = dataOf(p), mm = (x: number) => fig(1000 * x, 1);
  const wear = isSolid(d) ? `no limit at the centre, ${pressure(d.outerEdgePressurePa.uniformWear)} MPa at the outer edge`
    : `${pressure(valueOf(d.innerEdgePressurePa.uniformWear))} MPa at the inner edge, ${pressure(d.outerEdgePressurePa.uniformWear)} MPa at the outer edge`;
  const said: Readonly<Record<Assumption, string>> = {
    uniformPressure: `Uniform pressure: ${pressure(d.pressurePa.uniformPressure)} MPa everywhere, friction radius ${mm(d.frictionRadiusM.uniformPressure)} mm, ${torque(d.frictionTorqueNm.uniformPressure)} N·m.`,
    uniformWear: `Uniform wear: ${wear}, friction radius ${mm(d.frictionRadiusM.uniformWear)} mm, ${torque(d.frictionTorqueNm.uniformWear)} N·m.`,
  };
  const parts = ASSUMPTIONS.filter((a) => shown.includes(a)).map((a) => said[a]);
  return [faceWords(p, d), ...(parts.length ? parts : ['No values are shown yet.'])].join(' ');
}
/** The text alternative of the pressure graph: the curves drawn in full, then those drawn faint for comparison. */
export function stripSummary(c: Case | F03Input = {}, shown: readonly Assumption[] = ASSUMPTIONS, faint: readonly Assumption[] = []): string {
  const p = asInput(c), d = dataOf(p);
  const said: Readonly<Record<Assumption, string>> = {
    uniformPressure: `Uniform pressure is a level line at ${pressure(d.pressurePa.uniformPressure)} MPa.`,
    uniformWear: isSolid(d) ? `Uniform wear is ${pressure(d.outerEdgePressurePa.uniformWear)} MPa at the outer edge and rises without limit towards the centre.`
      : `Uniform wear falls from ${pressure(valueOf(d.innerEdgePressurePa.uniformWear))} MPa at the inner edge to ${pressure(d.outerEdgePressurePa.uniformWear)} MPa at the outer edge.`,
  };
  const compared = ASSUMPTIONS.filter((a) => faint.includes(a)).map((a) => said[a]);
  return ['Pressure against radius.', ...ASSUMPTIONS.filter((a) => shown.includes(a)).map((a) => said[a]), ...(compared.length ? ['Drawn faint, for comparison:', ...compared] : [])].join(' ');
}
/** The compact strip: both torques with their names. */
export function metrics(c: Case | F03Input = {}): readonly (readonly [string, string])[] {
  const d = dataOf(c);
  return ASSUMPTIONS.map((a) => [`${ASSUMPTION_NAMES[a]} (${FACE_NAMES[a]})`, `${torque(d.frictionTorqueNm[a])} N·m`] as const);
}

// The thin ring of the second activity: the load and the torque for each millimetre of its width

export function thinRing(radiusM: number, c: Case | F03Input = {}) {
  const s = sampleOf(c, radiusM);
  const per = (a: Assumption) => ({ loadPerMm_N: s.loadPerRadiusNPerM[a] / 1000, torquePerMm_Nm: s.torquePerRadiusN[a] / 1000 });
  return { radiusM: s.radiusM, uniformPressure: per('uniformPressure'), uniformWear: per('uniformWear') };
}
/** What the thin ring carries and gives for each millimetre of its width, under the assumption chosen. */
export function ringSentence(radiusM: number, shown: Assumption, c: Case | F03Input = {}): string {
  const t = thinRing(radiusM, c)[shown];
  return `${ASSUMPTION_NAMES[shown]} (${FACE_NAMES[shown]}): the ring at ${size(radiusM)} mm carries ${force(t.loadPerMm_N)} N and gives ${torque(t.torquePerMm_Nm)} N·m for each millimetre of its width.`;
}
/** The radii of the table: the edges, two between them and the uniform-pressure friction radius. */
export const ringTableRadii = (): readonly number[] => [0.03, 0.04, dataOf().frictionRadiusM.uniformPressure, 0.05, 0.06];
export const RING_HEADERS = ['Radius', 'New faces: load', 'New faces: torque', 'Run-in faces: load', 'Run-in faces: torque'] as const;
export const ringRows = (): readonly (readonly string[])[] => ringTableRadii().map((r) => {
  const t = thinRing(r);
  return [`${size(r)} mm`, ...ASSUMPTIONS.flatMap((a) => [`${force(t[a].loadPerMm_N)} N`, `${torque(t[a].torquePerMm_Nm)} N·m`])];
});

// The sweep of the third activity

/** The inner radius from no hole to a narrow ring, in steps of 5 mm. */
export const SWEEP_RADII_M: readonly number[] = Array.from({ length: 12 }, (_, i) => (5 * i) / 1000);
export const SWEEP_HEADERS = ['Inner radius', 'Uniform pressure', 'Uniform wear', 'Uniform pressure gives more by'] as const;
export const sweepRows = (halfAngleRad?: number): readonly (readonly string[])[] => SWEEP_RADII_M.map((innerRadiusM) => {
  const d = dataOf(halfAngleRad === undefined ? { innerRadiusM } : { innerRadiusM, halfAngleRad });
  return [`${size(innerRadiusM)} mm`, `${torque(d.frictionTorqueNm.uniformPressure)} N·m`, `${torque(d.frictionTorqueNm.uniformWear)} N·m`, `${percent(valueOf(d.percentMore))} %`];
});
/** The plot of More: the ratio of the two torques against the inner radius over the outer radius, at the same twelve cases. */
export const ratioPoints = (): readonly { readonly k: number; readonly ratio: number }[] =>
  SWEEP_RADII_M.map((innerRadiusM) => ({ k: innerRadiusM / RIG.outerRadiusM, ratio: valueOf(dataOf({ innerRadiusM }).torqueRatio) }));
export const RATIO_HEADERS = ['Inner radius / outer radius', 'Torque ratio, uniform pressure to uniform wear'] as const;
export const ratioRows = (): readonly (readonly string[])[] => ratioPoints().map((p) => [fig(p.k, 3), fig(p.ratio, 3)]);

/** The cones of More in the third activity. */
export const CONE_ANGLES_DEG = [60, 30] as const;
export const coneRows = (innerRadiusM: number = RIG.innerRadiusM) => CONE_ANGLES_DEG.map((deg) => {
  const d = dataOf({ innerRadiusM, halfAngleRad: deg * DEG });
  return { deg, normal: `${force(d.normalForceN)} N`, uniformPressure: `${torque(d.frictionTorqueNm.uniformPressure)} N·m`, uniformWear: `${torque(d.frictionTorqueNm.uniformWear)} N·m` };
});

// The pressure strip (SSOT 2.8, 4)

export const EXPORT_INTERVALS = 100;
/** The fixed top of the pressure scale of each activity, in MPa. */
export const STRIP_TOP_MPA = { A001: 3, A002: 3, A003: 8 } as const;
export interface StripPoint {
  readonly radiusMm: number;
  readonly uniformPressureMPa: number;
  /** Null at the centre of a face with no hole, where uniform wear has no limit. */
  readonly uniformWearMPa: number | null;
}
export function stripPoints(c: Case | F03Input = {}, intervals: number = EXPORT_INTERVALS): readonly StripPoint[] {
  const p = asInput(c), width = p.outerRadiusM - p.innerRadiusM;
  return Array.from({ length: intervals + 1 }, (_, i) => {
    const s = sampleOf(p, p.innerRadiusM + (width * i) / intervals), wear = s.pressurePa.uniformWear.valueSI;
    return { radiusMm: 1000 * s.radiusM, uniformPressureMPa: s.pressurePa.uniformPressure / 1e6, uniformWearMPa: wear === null ? null : wear / 1e6 };
  });
}
/** The label of the uniform-wear curve where it leaves the graph. */
export const NO_LIMIT = 'no limit';
export const STRIP_MARKS_M = [0.03, 0.04, 0.045, 0.05, 0.06] as const;
export const stripMarkLine = (): string =>
  STRIP_MARKS_M.map((r) => `${pressure(valueOf(sampleOf({}, r).pressurePa.uniformWear))} MPa at ${size(r)} mm`).join(', ') + '.';

// The table under the pressure graph (SSOT 4): the curves that are drawn, at radii a learner can read

export const STRIP_TABLE_CAPTION = 'Pressure on the face at radii';
export const STRIP_TABLE_STEP_MM = 5;
/** Every 5 mm from the inner edge to the outer edge, both edges, and the radius of the thin ring where there is one. In mm. */
export function stripTableRadiiMm(c: Case | F03Input = {}, cursorM?: number): readonly number[] {
  const p = asInput(c), tidy = (x: number) => Math.round(x * 1e6) / 1e6;
  const inner = tidy(1000 * p.innerRadiusM), outer = tidy(1000 * p.outerRadiusM), step = STRIP_TABLE_STEP_MM;
  const steps = Array.from({ length: Math.ceil(outer / step) }, (_, i) => i * step).filter((mm) => mm > inner);
  return [...new Set([inner, ...steps, outer, ...(cursorM === undefined ? [] : [tidy(1000 * cursorM)])])].sort((a, b) => a - b);
}
export function stripTable(c: Case | F03Input = {}, drawn: readonly Assumption[] = ASSUMPTIONS, cursorM?: number) {
  const p = asInput(c), curves = ASSUMPTIONS.filter((a) => drawn.includes(a));
  return {
    columns: ['Radius (mm)', ...curves.map((a) => `${ASSUMPTION_NAMES[a]} (MPa)`)],
    rows: stripTableRadiiMm(p, cursorM).map((mm): readonly string[] => {
      const at = sampleOf(p, mm / 1000).pressurePa;
      return [size(mm / 1000), ...curves.map((a) => {
        if (a === 'uniformPressure') return pressure(at.uniformPressure);
        return at.uniformWear.valueSI === null ? NO_LIMIT : pressure(at.uniformWear.valueSI);
      })];
    }),
  };
}

// The three activities of the Experiment

export type ActivityId = 'A001' | 'A002' | 'A003';
export interface Activity {
  readonly id: ActivityId;
  /** The label of the selector. */
  readonly title: string;
  readonly goal: string;
  readonly instruction: string;
  /** Offered before the first action; never marked. */
  readonly guess: { readonly question: string; readonly options: readonly string[] };
  /** The two assumptions are a choice on the page, or both are shown all the time. */
  readonly chooses: boolean;
  /** The slider: the thin ring's radius or the inner radius, in mm. */
  readonly handle: { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number; readonly start: number } | null;
  /** The assumption chosen at the start, or null. */
  readonly startShown: Assumption | null;
}
const HOLE_MM = 1000 * RIG.innerRadiusM, OUTER_MM = 1000 * RIG.outerRadiusM;
export const ACTIVITIES: Readonly<Record<ActivityId, Activity>> = {
  A001: {
    id: 'A001', title: 'See the pressure', goal: 'See how the pressure on the face depends on what is assumed.',
    instruction: 'Switch between new faces and run-in faces.',
    guess: { question: 'Where do run-in faces press harder?', options: ['Near the hole', 'Near the outside', 'The same everywhere'] },
    chooses: true, handle: null, startShown: null,
  },
  A002: {
    id: 'A002', title: 'Where does the torque come from?', goal: 'Find which parts of the face give the friction torque.',
    instruction: 'Slide the thin ring from the inner edge to the outer edge.',
    guess: { question: 'Which thin ring gives more torque?', options: ['The ring near the hole', 'The ring near the outside', 'Both the same'] },
    chooses: true, handle: { label: 'Radius of the thin ring', unit: 'mm', min: HOLE_MM, max: OUTER_MM, step: 1, start: HOLE_MM }, startShown: 'uniformPressure',
  },
  A003: {
    id: 'A003', title: 'Change the hole', goal: 'See how the size of the hole changes the gap between the two answers.',
    instruction: 'Make the hole larger, then close it.',
    guess: { question: 'As the hole gets larger, will the two torques be closer or further apart?', options: ['Closer', 'Further apart'] },
    chooses: false, handle: { label: 'Inner radius', unit: 'mm', min: 0, max: 55, step: 5, start: HOLE_MM }, startShown: null,
  },
};

/** What the learner has done: an assumption shown, and where the thin ring or the hole was. */
export interface Tried { readonly shown?: Assumption; readonly ringRadiusM?: number; readonly innerRadiusM?: number }

export const RING_FOUND = 'A ring near the outside gives more torque: it has a longer arm, and under uniform pressure more area. All the rings together act at the friction radius.';
export const HOLE_FOUND = 'As the ring narrows, the two answers meet. With no hole, uniform pressure gives a third more torque than uniform wear.';

/** The observation of the first activity after a choice. */
export function faceObservation(shown: Assumption): string {
  const d = dataOf();
  if (shown === 'uniformPressure') return `New faces press evenly: ${pressure(d.pressurePa.uniformPressure)} MPa everywhere.`;
  const inner = valueOf(d.innerEdgePressurePa.uniformWear), outer = d.outerEdgePressurePa.uniformWear;
  // "Twice as hard" is true of this collar only, whose outer radius is twice its inner radius.
  if (Math.abs(inner / outer - 2) > 1e-9) throw new Error('F03 view: the inner edge is not pressed twice as hard as the outer edge.');
  return `Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge: ${pressure(inner)} MPa against ${pressure(outer)} MPa.`;
}

/** Whether what was tried shows what the observation says (SSOT 3.3). */
export function explored(id: ActivityId, tried: readonly Tried[]): boolean {
  if (id === 'A001') return ASSUMPTIONS.every((a) => tried.some((t) => t.shown === a));
  if (id === 'A002') {
    const middle = (RIG.innerRadiusM + RIG.outerRadiusM) / 2;
    return ASSUMPTIONS.some((a) => {
      const radii = tried.filter((t) => t.shown === a && t.ringRadiusM !== undefined).map((t) => t.ringRadiusM!);
      return radii.some((r) => r < middle) && radii.some((r) => r > middle);
    });
  }
  return [0, 0.055].every((r) => tried.some((t) => t.innerRadiusM !== undefined && Math.abs(t.innerRadiusM - r) < 1e-9));
}
/** The "What you found" sentence for what was tried, or an empty string while there is nothing to say yet. */
export function observation(id: ActivityId, tried: readonly Tried[]): string {
  const last = tried[tried.length - 1];
  if (!last) return '';
  if (id === 'A001') return last.shown ? faceObservation(last.shown) : '';
  if (!explored(id, tried)) return '';
  return id === 'A002' ? RING_FOUND : HOLE_FOUND;
}

/**
 * Whether what answers the activity's guess may be shown: after a guess, or after the learner has done what the guess is about (chosen
 * run-in faces; had the thin ring on both sides of the middle; made the hole as large as it goes). The guess stays optional.
 */
export function revealed(id: ActivityId, guessed: boolean, tried: readonly Tried[]): boolean {
  if (guessed) return true;
  if (id === 'A001') return tried.some((t) => t.shown === 'uniformWear');
  if (id === 'A002') return explored(id, tried);
  return tried.some((t) => t.innerRadiusM !== undefined && Math.abs(t.innerRadiusM - LARGEST_HOLE_M) < 1e-9);
}
const LARGEST_HOLE_M = ACTIVITIES.A003.handle!.max / 1000;
/** The line beside what is held back, saying when it appears. */
export const WAITING_LINES: Readonly<Record<ActivityId, string>> = {
  A001: 'The curve for run-in faces is added after your guess, or once you choose run-in faces.',
  A002: 'The table of the thin ring appears after your guess, or once you have slid the ring to both sides of the middle.',
  A003: `The tables, the graph and the rule for the ratio of the two torques appear after your guess, or once you have made the hole ${ACTIVITIES.A003.handle!.max} mm.`,
};

// The lines of More

/** The values of the lab's case: what never changes, and the hole and the face as chosen. */
export const rigLines = (c: Case = {}): readonly string[] => {
  const p = inputOf(c);
  return [
    `Load ${force(RIG.loadN)} N`, p.innerRadiusM === 0 ? 'No hole' : `Inner radius ${size(p.innerRadiusM)} mm`, `Outer radius ${size(RIG.outerRadiusM)} mm`,
    `Coefficient of friction ${fig(RIG.mu, 2)}`, `Shaft speed ${fig(RIG.speedRevPerMin, 0)} rev/min`,
    isCone(p) ? `One collar, a cone of half-angle ${trim(fig(p.halfAngleRad! / DEG, 1))}°` : 'One collar, a flat face',
  ];
};
/** What is chosen on the page: the hole, the cone, and the assumptions that have been looked at. */
export interface MoreState extends Case { readonly seen?: readonly Assumption[] }
export const CHOOSE_FIRST = 'Choose an assumption to see its pressures here.';
export function moreLines(id: ActivityId, state: MoreState = {}): readonly string[] {
  const innerRadiusM = state.innerRadiusM ?? RIG.innerRadiusM, seen = state.seen ?? ASSUMPTIONS;
  if (id === 'A001') {
    const d = dataOf({ innerRadiusM }), lines: string[] = [];
    const product = `Under uniform wear, p × r is the same everywhere: ${fig(d.pressureTimesRadiusNPerM.uniformWear / 1000, 2)} N/mm. Divide it by a radius in mm to get the pressure there in MPa.`;
    if (seen.includes('uniformPressure')) lines.push(`Uniform pressure: ${pressure(d.pressurePa.uniformPressure)} MPa at every radius${innerRadiusM === 0 ? ' of the face with no hole' : ''}.`);
    if (seen.includes('uniformWear')) {
      if (innerRadiusM === 0) lines.push(`Uniform wear with no hole: ${pressure(d.outerEdgePressurePa.uniformWear)} MPa at the outer edge, and the curve leaves the graph, labelled “${NO_LIMIT}”.`, product);
      else lines.push(`Uniform wear: ${stripMarkLine()}`, product,
        `“Twice as hard” holds for this ring because ${size(RIG.outerRadiusM)} is twice ${size(RIG.innerRadiusM)}. In general the inner pressure is rₒ / rᵢ times the outer one.`);
    }
    return lines.length ? lines : [CHOOSE_FIRST];
  }
  if (id === 'A002') {
    const d = dataOf();
    const both = (text: (a: Assumption) => string) => ASSUMPTIONS.map((a) => `${text(a)} (${ASSUMPTION_NAMES[a].toLowerCase()})`).join(' and ');
    return [
      `Friction radii: ${both((a) => `${radiusFine(d.frictionRadiusM[a])} mm`)}.`,
      `Friction torques: ${both((a) => `${torque(d.frictionTorqueNm[a])} N·m`)}.`,
      `Power lost: ${both((a) => power(d.powerLostW[a]))}.`,
    ];
  }
  const lines = innerRadiusM === 0 ? ['The centre of a face with no hole: under uniform wear the pressure there has no limit. No highest value is drawn.'] : [];
  if (state.halfAngleRad !== undefined) {
    const d = dataOf({ innerRadiusM, halfAngleRad: state.halfAngleRad }), ring = innerRadiusM === 0 ? 'solid face' : `${size(innerRadiusM)} to ${size(RIG.outerRadiusM)} mm ring`;
    lines.push(`The ${ring} as a cone with half-angle ${trim(fig(state.halfAngleRad / DEG, 1))}°: the faces are pressed with ${force(d.normalForceN)} N, and the torques are ${torque(d.frictionTorqueNm.uniformPressure)} N·m (uniform pressure) and ${torque(d.frictionTorqueNm.uniformWear)} N·m (uniform wear). The difference stays ${percent(valueOf(d.percentMore))} %.`);
  }
  return lines;
}

// Geometry of the stage: the face seen along the shaft, drawn to scale. Stage units are those of the SVG view box, y downward.
// The shaft turns anticlockwise on the screen, so friction on it points clockwise.

export const RING_STAGE = { width: 360, height: 360, centre: [180, 180] as Vec, unitsPerMm: 2.5, turnArrowRadius: 165, frictionArrowLength: 26, frictionArrowCount: 6 } as const;
export const SLIDING_BADGE = 'sliding';
export interface Arrow { readonly from: Vec; readonly to: Vec }
const onCircle = (radius: number, angleRad: number): Vec => [RING_STAGE.centre[0] + radius * Math.cos(angleRad), RING_STAGE.centre[1] - radius * Math.sin(angleRad)];
/** A short arrow at a point of the face, along the circle and against the turning. */
export function frictionArrow(radiusUnits: number, angleRad: number): Arrow {
  const [x, y] = onCircle(radiusUnits, angleRad), h = RING_STAGE.frictionArrowLength / 2, dx = Math.sin(angleRad), dy = Math.cos(angleRad);
  return { from: [x - h * dx, y - h * dy], to: [x + h * dx, y + h * dy] };
}
export function ringScene(c: Case | F03Input = {}, ringRadiusM: number | null = null) {
  const p = asInput(c), d = dataOf(p), u = 1000 * RING_STAGE.unitsPerMm;
  const inner = p.innerRadiusM * u, outer = p.outerRadiusM * u, middle = (inner + outer) / 2;
  return {
    centre: RING_STAGE.centre, inner, outer,
    frictionArrows: Array.from({ length: RING_STAGE.frictionArrowCount }, (_, i) => frictionArrow(middle, (2 * Math.PI * (i + 0.5)) / RING_STAGE.frictionArrowCount)),
    /** The highlighted ring, one millimetre wide. */
    thinRing: ringRadiusM === null ? null : { radius: sampleOf(p, ringRadiusM).radiusM * u, width: RING_STAGE.unitsPerMm },
    frictionRadii: ASSUMPTIONS.map((a) => ({ assumption: a, radius: d.frictionRadiusM[a] * u, label: `${ASSUMPTION_NAMES[a].toLowerCase()}, ${radiusFine(d.frictionRadiusM[a])} mm` })),
    turnArrow: { radius: RING_STAGE.turnArrowRadius, fromDeg: 60, toDeg: 120 },
    labels: { inner: `${size(p.innerRadiusM)} mm`, outer: `${size(p.outerRadiusM)} mm`, load: `${trim(fig(p.loadN / 1000, 2))} kN` },
  };
}

/** The torque strip: a bar for each assumption, its length proportional to the torque for each millimetre of width. */
export const TORQUE_STRIP = { unitsPerNm: 100, scaleNm: 1, label: '1 N·m for each mm of width' } as const;
export function torqueBars(radiusM: number, c: Case | F03Input = {}) {
  const t = thinRing(radiusM, c);
  return ASSUMPTIONS.map((a) => ({ assumption: a, length: t[a].torquePerMm_Nm * TORQUE_STRIP.unitsPerNm, text: `${torque(t[a].torquePerMm_Nm)} N·m` }));
}

/** The load, and on a cone the normal force, are drawn to one scale. */
export const FORCE_SCALE = { forceN: 10000, length: 100, label: '10 kN' } as const;
export const UNITS_PER_N = FORCE_SCALE.length / FORCE_SCALE.forceN;
export const CONE_STAGE = { width: 480, height: 400, centreX: 240, unitsPerMm: 2.5, outerEdgeY: 190, shaftTopY: 130 } as const;
/**
 * A section through the axis of the face as a cone (a flat face at 90°), the tip downward. The total normal force is drawn as two
 * equal dashed arrows, one at the middle of each cut face, each half of it.
 */
export function coneScene(halfAngleRad: number = Math.PI / 2, c: Case | F03Input = { halfAngleRad }) {
  const p = asInput(c), d = dataOf(p), u = 1000 * CONE_STAGE.unitsPerMm, cx = CONE_STAGE.centreX;
  const inner = p.innerRadiusM * u, outer = p.outerRadiusM * u, top = CONE_STAGE.shaftTopY, edge = CONE_STAGE.outerEdgeY;
  const tip = edge + ((outer - inner) * Math.cos(halfAngleRad)) / Math.sin(halfAngleRad);
  const half = (d.normalForceN / 2) * UNITS_PER_N, load = p.loadN * UNITS_PER_N;
  const normal = (side: 1 | -1): Arrow => {
    const to: Vec = [cx + (side * (inner + outer)) / 2, (edge + tip) / 2];
    return { from: [to[0] + side * half * Math.cos(halfAngleRad), to[1] + half * Math.sin(halfAngleRad)], to };
  };
  return {
    shaft: [[cx - outer, top], [cx + outer, top], [cx + outer, edge], [cx + inner, tip], [cx - inner, tip], [cx - outer, edge]] as readonly Vec[],
    faces: ([1, -1] as const).map((side) => ({ from: [cx + side * outer, edge] as Vec, to: [cx + side * inner, tip] as Vec })),
    load: { from: [cx, top - load] as Vec, to: [cx, top] as Vec },
    normals: isCone(p) ? [normal(1), normal(-1)] : [],
    labels: {
      load: `${trim(fig(p.loadN / 1000, 2))} kN`, angle: `β = ${trim(fig(halfAngleRad / DEG, 1))}°`,
      normal: `normal force, ${force(d.normalForceN)} N in all`, scale: FORCE_SCALE.label,
    },
  };
}

// The figures of the written sections and of the worked problems. Stage B draws them from these cases; the sentences are their text
// alternatives.

export interface FigureText { readonly title: string; readonly alt: string; readonly labels?: readonly string[] }

/** The narrow ring of the third figure of rings, inner radius 55 mm. */
export const NARROW_INNER_M = 0.055;
export function figureTexts(): Readonly<Record<string, FigureText>> {
  const d = dataOf(), solid = dataOf({ innerRadiusM: 0 }), narrow = dataOf({ innerRadiusM: NARROW_INNER_M }), cone = dataOf({ halfAngleRad: 60 * DEG });
  const ring40 = thinRing(0.04);
  const inner = size(RIG.innerRadiusM), outer = size(RIG.outerRadiusM), narrowInner = size(NARROW_INNER_M);
  // One of two equal collars: the model run at half the load, whose face is pressed with that half.
  const loadKN = trim(fig(RIG.loadN / 1000, 2)), eachKN = trim(fig(dataOf({ ...inputOf(), loadN: RIG.loadN / 2 }).normalForceN / 1000, 2));
  const up = pressure(d.pressurePa.uniformPressure), wearIn = pressure(valueOf(d.innerEdgePressurePa.uniformWear)), wearOut = pressure(d.outerEdgePressurePa.uniformWear);
  const solidUp = pressure(solid.pressurePa.uniformPressure), solidEdge = pressure(solid.outerEdgePressurePa.uniformWear);
  const rfUp = radiusFine(d.frictionRadiusM.uniformPressure), rfUw = radiusFine(d.frictionRadiusM.uniformWear);
  const more = [solid, d, narrow].map((x) => percent(valueOf(x.percentMore))) as [string, string, string];
  const n60 = force(cone.normalForceN);
  const load = (a: Assumption) => force(ring40[a].loadPerMm_N), turn = (a: Assumption) => torque(ring40[a].torquePerMm_Nm);
  return {
    collarRing: {
      title: 'A collar on a fixed ring',
      alt: `A turning shaft carries a collar that presses with ${loadKN} kN on a fixed ring. Seen along the shaft, the rubbing face is a ring from ${inner} mm to ${outer} mm radius, and friction on it acts round the axis, against the turning.`,
      labels: [`load ${loadKN} kN`, `${inner} mm`, `${outer} mm`, SLIDING_BADGE],
    },
    frictionArrows: {
      title: 'Friction round the face',
      alt: 'Friction arrows round the face. The arrow near the outside has a longer arm than the one near the hole.',
      labels: ['friction', 'arm'],
    },
    pressureStrip: {
      title: 'The pressure strip',
      alt: `Pressure against radius for the collar. Uniform pressure is a level line at ${up} MPa. Uniform wear falls from ${wearIn} MPa at the inner edge to ${wearOut} MPa at the outer edge; the two cross at ${size(d.frictionRadiusM.uniformWear)} mm.`,
      labels: ['uniform pressure', 'uniform wear'],
    },
    thinRing: {
      title: 'One thin ring',
      alt: `A thin ring of the face at 40 mm radius. For each millimetre of its width it carries ${load('uniformPressure')} N and gives ${turn('uniformPressure')} N·m with new faces, and carries ${load('uniformWear')} N and gives ${turn('uniformWear')} N·m with run-in faces.`,
      labels: ['thin ring at radius 40 mm', 'for each mm of width', 'uniform pressure', 'uniform wear', 'Load and torque of the thin ring'],
    },
    frictionRadii: {
      title: 'The two friction radii',
      alt: `The ring with its two friction radii: ${rfUw} mm under uniform wear and ${rfUp} mm under uniform pressure.`,
      labels: [`uniform wear, ${rfUw} mm`, `uniform pressure, ${rfUp} mm`],
    },
    collars: {
      title: 'Collars sharing the load',
      alt: `A shaft with two equal collars. The ${loadKN} kN load is shared, ${eachKN} kN on each.`,
      labels: [`${loadKN} kN`, `${eachKN} kN`],
    },
    solidFace: {
      title: 'A solid face',
      alt: `Pressure on a face with no hole. Uniform pressure is level at ${solidUp} MPa. Uniform wear is ${solidEdge} MPa at the edge and rises without limit towards the centre.`,
      labels: ['uniform pressure', 'uniform wear', NO_LIMIT],
    },
    cone: {
      title: 'A conical face in section',
      alt: `A conical pivot with half-angle 60°. The load is ${loadKN} kN, and the faces press with ${n60} N in all, at right angles to the cone.`,
      labels: [`${loadKN} kN`, 'β = 60°', `normal force, ${n60} N in all`, FORCE_SCALE.label],
    },
    threeRings: {
      title: 'Three rings compared',
      alt: `Three rings. The smaller the hole compared with the outer radius, the larger the gap between the two answers: ${more[0]} % with no hole, ${more[1]} % for the collar, ${more[2]} % for the narrow ring.`,
      labels: [`solid face, ${more[0]} % more`, `${inner} to ${outer} mm, ${more[1]} % more`, `${narrowInner} to ${outer} mm, ${more[2]} % more`, 'uniform pressure', 'uniform wear', NO_LIMIT],
    },
    p001: {
      title: 'The thrust collar of this problem',
      alt: `A ring-shaped rubbing face from ${inner} mm to ${outer} mm radius carrying ${loadKN} kN, with an empty graph of pressure against radius beside it.`,
      labels: [`${inner} mm`, `${outer} mm`, `${loadKN} kN`, 'radius', 'pressure'],
    },
    p002: {
      title: 'The solid pivot of this problem',
      alt: 'A full circular face of 50 mm radius carrying 20 kN, with an empty graph of pressure against radius beside it.',
      labels: ['50 mm', '20 kN', 'radius', 'pressure'],
    },
    p003: {
      title: 'The conical pivot of this problem',
      alt: 'A section of a truncated cone pivot with half-angle 60° and radii 25 mm and 50 mm. The load is 15 kN. The normal force on the face is to be found.',
      labels: ['25 mm', '50 mm', 'β = 60°', '15 kN', 'normal force N = ?'],
    },
  };
}

/** The worked problems that open the lab at a case. The second shows the lesson's collar, not the numbers of the problem, and says so. */
export const LAB_LINKS: readonly { readonly problemId: string; readonly to: string; readonly label: string; readonly activity: ActivityId; readonly innerRadiusM: number; readonly note: string }[] = [
  { problemId: 'F03-P001', to: '/lab/F03/experiment', label: 'Open this case in the lab', activity: 'A002', innerRadiusM: RIG.innerRadiusM, note: '' },
  { problemId: 'F03-P002', to: '/lab/F03/experiment', label: 'See a face with no hole in the lab', activity: 'A001', innerRadiusM: 0, note: "The lab shows the lesson's collar with its hole closed, not the numbers of this problem." },
];
