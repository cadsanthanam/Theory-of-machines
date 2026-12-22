// M03 Plant station, "Beam engine house": the teaching loop as pure state and sentences (guess, test, explain, what did you learn).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. Every angle comes from model.ts
// (a four-bar with the frame fixed and the crank as input); this file only decides what the station asks, accepts and says.
// Kinematics only (chapter SSOT PV14). DRAFT: the link-to-machine mapping (OI-02), the 40 and 60 mm cranks (OI-06) and the hero machine (OI-11) are
// proposals, not sourced data. Only 30, 60, 70, 80 mm (chapter SSOT M03, Grashof check 30 + 80 < 60 + 70) is a source value.
import { domainOf, queryAt, roles, runOf, turnsFully } from './model';
import type { Classification, FourBarInput, Run } from './model';

export const DEG = Math.PI / 180;
/** Frame (fixed, between the crank shaft O and the beam pivot D), rod (coupler AB) and beam (rocker DB), in mm. */
export const FRAME_MM = 80, ROD_MM = 60, BEAM_MM = 70;
export const START_CRANK = 30, START_DEG = 60;
/** 30 mm: source (chapter SSOT M03). 40 mm: proposal, still turns. 60 mm: proposal, beyond the Grashof limit (OI-06). */
export const CRANKS = [30, 40, 60] as const;
export type CrankMm = (typeof CRANKS)[number];
export const isCrank = (n: number): n is CrankMm => (CRANKS as readonly number[]).includes(n);
/** The crank length where crank + frame equals rod + beam: the borderline (change point). Not shown as a motion here (a pause at the change point is not taught in this station). */
export const BORDERLINE_MM = ROD_MM + BEAM_MM - FRAME_MM;
export const inputOf = (crankMm: number): FourBarInput => ({ lengthsMm: [crankMm, ROD_MM, BEAM_MM, FRAME_MM], groundIndex: 4, inputIndex: 1, branch: -1, couplerU: 0.5, couplerV: 0 });
/** Everything that depends only on the crank length is worked out once per length: Play redraws every frame and must not resample the model each time. */
const memo = <T>(fn: (crankMm: number) => T): ((crankMm: number) => T) => { const seen = new Map<number, T>(); return (c: number) => { if (!seen.has(c)) seen.set(c, fn(c)); return seen.get(c) as T; }; };
export const runFor: (crankMm: number) => Run = memo(crankMm => runOf(inputOf(crankMm)));

export type Guess = 'round' | 'part';
export const GUESSES: readonly Guess[] = ['round', 'part'];
export const guessLabel = (g: Guess): string => (g === 'round' ? 'All the way round' : 'Only part of the way');

export const arrive = 'Turn the crank and watch the beam.';
export const caveat = 'Ideal rigid parts and frictionless pins. A draft: the link lengths other than the 30 mm crank case are proposals, and this is not a measured engine.';

// ---- reachable crank angles, from the model ----
/** Where the crank can go from a given angle: the whole circle, or one arc [from, to] in degrees with to - from < 360 (to may exceed 360). */
export type Arc = { readonly full: true } | { readonly full: false; readonly from: number; readonly to: number };
const EDGE_INSET = 0.01; // degrees kept off an exact limit, where the model has no pose
export const arcOf: (crankMm: number) => Arc = memo(arcOfUncached);
function arcOfUncached(crankMm: number): Arc {
  const run = runFor(crankMm);
  if (turnsFully(run)) return { full: true };
  const iv = (run.domain?.intervals ?? []).map(([a, b]) => [a / DEG, b / DEG] as const);
  if (iv.length === 0) return { full: false, from: START_DEG, to: START_DEG };
  const first = iv[0]!, last = iv[iv.length - 1]!;
  // 0 and 360 are the same angle: an interval that ends at 360 continues in the one that starts at 0.
  if (iv.length > 1 && first[0] < 1e-9 && Math.abs(last[1] - 360) < 1e-9) return { full: false, from: last[0] + EDGE_INSET, to: first[1] + 360 - EDGE_INSET };
  return { full: false, from: first[0] + EDGE_INSET, to: first[1] - EDGE_INSET };
}
const wrap = (d: number) => ((d % 360) + 360) % 360;
/** The nearest angle the crank can stand at for this crank length (used when the crank length changes under the current angle). */
export function reachableDeg(crankMm: number, deg: number): number {
  const arc = arcOf(crankMm);
  if (arc.full) return wrap(deg);
  const d = wrap(deg), cand = [d, d + 360].filter(x => x >= arc.from && x <= arc.to);
  if (cand[0] !== undefined) return wrap(cand[0]);
  const edges = [arc.from, arc.to];
  return wrap(edges.reduce((best, e) => (Math.abs(wrap(e - d + 180) - 180) < Math.abs(wrap(best - d + 180) - 180) ? e : best)));
}

// ---- numbers from the model ----
/** Beam direction in degrees in the frame's own axes (frame pivot D at (frame, 0), crank shaft O at the origin), or null when there is no pose. */
export function beamDeg(crankMm: number, deg: number): number | null {
  const q = queryAt(inputOf(crankMm), wrap(deg) * DEG);
  if (!q.B || (q.status !== 'valid' && q.status !== 'event-limited')) return null;
  const { g } = roles(inputOf(crankMm));
  return Math.atan2(q.B[1], q.B[0] - g) / DEG;
}
/** Beam direction exactly AT a limit of the crank's arc, in closed form. There the rod and the beam lie in one line through the crank pin A and the beam pivot D, so the beam
 * points from D straight at A (or straight away from it when the rod is the longer of the two and they are folded). The model has no pose exactly at a limit, and the beam moves
 * with a square-root law there, so the 0.01 degree inset alone would lose about 0.44 degrees of beam at each end (audit A-05). */
export function limitBeamDeg(crankMm: number, limitDeg: number): number {
  const ax = crankMm * Math.cos(limitDeg * DEG), ay = crankMm * Math.sin(limitDeg * DEG), dist = Math.hypot(FRAME_MM - ax, ay);
  const folded = Math.abs(dist - Math.abs(BEAM_MM - ROD_MM)) < Math.abs(dist - (BEAM_MM + ROD_MM)), away = folded && ROD_MM > BEAM_MM;
  return away ? Math.atan2(-ay, FRAME_MM - ax) / DEG : Math.atan2(ay, ax - FRAME_MM) / DEG;
}
/** The range the beam sweeps over every reachable crank angle, and how big it is. Sampled from the model at 0.25 degrees, plus the two exact limit poses of a crank that cannot
 * turn fully. The angles are measured from the first pose and unwrapped, so a beam that crosses the 180 degree line of atan2 (the 60 mm crank) still gives its real swing, not a near-full circle. */
export const beamRange: (crankMm: number) => { min: number; max: number; swing: number } = memo(beamRangeUncached);
function beamRangeUncached(crankMm: number): { min: number; max: number; swing: number } {
  const arc = arcOf(crankMm), from = arc.full ? 0 : arc.from, to = arc.full ? 360 : arc.to;
  let ref: number | null = null, lo = Infinity, hi = -Infinity;
  const samples = Math.ceil((to - from) / 0.25);
  for (let i = 0; i <= samples; i++) { // evenly spaced, the last one exactly at the end of the range (the beam moves fastest there)
    const b = beamDeg(crankMm, from + ((to - from) * i) / samples);
    if (b === null) continue;
    ref ??= b;
    const d = ((b - ref + 540) % 360) - 180; // signed difference from the first pose, -180 to 180
    lo = Math.min(lo, d); hi = Math.max(hi, d);
  }
  if (!arc.full && ref !== null) for (const limit of [arc.from - EDGE_INSET, arc.to + EDGE_INSET]) { // the exact ends of the arc, which the samples stop just short of
    const d = ((limitBeamDeg(crankMm, limit) - ref + 540) % 360) - 180;
    lo = Math.min(lo, d); hi = Math.max(hi, d);
  }
  return { min: (ref ?? 0) + lo, max: (ref ?? 0) + hi, swing: hi - lo };
}
export const swingDeg = (crankMm: number): number => Math.round(beamRange(crankMm).swing);
/** How far a crank that cannot turn fully does swing, in degrees. */
export const crankSwingDeg = (crankMm: number): number => { const a = arcOf(crankMm); return a.full ? 360 : Math.round(a.to - a.from + 2 * EDGE_INSET); };
/** Is the crank standing at a limit of its range: the lower end or the upper end of its arc? Always null for a crank that turns fully. Independent of the test record. */
export function limitAt(crankMm: number, deg: number): 'low' | 'high' | null {
  const arc = arcOf(crankMm);
  if (arc.full) return null;
  const near = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180) < 1e-6;
  return near(deg, arc.from) ? 'low' : near(deg, arc.to) ? 'high' : null;
}
export const turnsAll = (crankMm: number): boolean => arcOf(crankMm).full;

// ---- the poses kept on show inside Show the rule (plan item P2-3) ----
/** One end pose: the crank angle in degrees and what is in line there. A crank that turns fully has the two ends of the beam's swing (crank and rod in one line, stretched
 * out or folded over each other); a crank that cannot has its two stops (rod and beam in one line). */
export interface EndPose { readonly deg: number; readonly kind: 'stretched' | 'folded' | 'stop' }
/** The crank angle at which crank and rod lie in one line with the rod pin B at distance `reach` from the crank shaft (rod + crank stretched, |rod - crank| folded).
 * Triangle O, B, D with sides reach, beam, frame gives the direction of B; of the two mirror directions the model's own branch decides (the one where its pose is in line). */
function inLineDeg(crankMm: number, reach: number, folded: boolean): number {
  const phi = Math.acos((reach * reach + FRAME_MM * FRAME_MM - BEAM_MM * BEAM_MM) / (2 * FRAME_MM * reach)) / DEG;
  const back = folded && ROD_MM > crankMm ? 180 : 0; // folded with the longer rod: the crank points away from B
  const off = (deg: number): number => { // how far from in line the model's pose is: |OA x AB| / (|OA| |AB|)
    const q = queryAt(inputOf(crankMm), wrap(deg) * DEG);
    return q.A && q.B ? Math.abs(q.A[0] * (q.B[1] - q.A[1]) - q.A[1] * (q.B[0] - q.A[0])) / (crankMm * ROD_MM) : Infinity;
  };
  const cands = [wrap(back + phi), wrap(back - phi)] as const;
  return off(cands[0]) <= off(cands[1]) ? cands[0] : cands[1];
}
export const endPoses: (crankMm: number) => readonly EndPose[] = memo(endPosesUncached);
function endPosesUncached(crankMm: number): readonly EndPose[] {
  if (!arcOf(crankMm).full) {
    // The exact limits, straight from the model's domain (not the inset ends of arcOf): there the model gives the pose with rod and beam in one line.
    const iv = runFor(crankMm).domain?.intervals ?? [], first = iv[0], last = iv[iv.length - 1];
    if (!first || !last) return [];
    const joined = iv.length > 1 && first[0] < 1e-9 && Math.abs(last[1] - 2 * Math.PI) < 1e-9; // 0 and 360 are the same angle (as in arcOf)
    return [joined ? last[0] : first[0], first[1]].map(theta => ({ deg: theta / DEG, kind: 'stop' as const }));
  }
  return [{ deg: inLineDeg(crankMm, ROD_MM + crankMm, false), kind: 'stretched' }, { deg: inLineDeg(crankMm, Math.abs(ROD_MM - crankMm), true), kind: 'folded' }];
}
/** The sentence for the faint poses and the amber arc at the beam's end. Positions only (PV14). */
export function endsLine(crank: CrankMm): string {
  const where = turnsAll(crank)
    ? 'The faint engine stands at the two ends of the beam\u2019s swing. At both, the crank and the rod are in one line: stretched out at one end, folded over each other at the other.'
    : 'The faint engine stands at the two stops. At both, the rod and the beam are in one line, so the crank can go no further.';
  return `${where} The amber arc at the beam\u2019s end is the path of the rod pin B: ${swingDeg(crank)}° of swing.`;
}

// ---- state ----
const BINS = 12; // the circle in 30 degree positions: a turning crank is "tested" when it has stood in every one
export interface CrankRecord {
  /** The learner's optional guess; null when none was made. Never marked right or wrong in colour or score. */
  readonly guess: Guess | null;
  /** Bit mask of the 30 degree positions the crank has stood in (bit n = n * 30 to n * 30 + 30 degrees). */
  readonly seen: number;
  /** Bit mask of the limits the crank has run up against: 1 = the lower end of its arc, 2 = the upper end. */
  readonly stops: number;
}
export interface StationSnapshot {
  readonly crank: CrankMm;
  /** The crank angle in degrees, 0 to 360, from the frame line OD towards the rod pin. */
  readonly deg: number;
  readonly records: Readonly<Record<CrankMm, CrankRecord>>;
  /** Show the rule: the reachable arc of the crank pin in the scene and the arithmetic below. Display only. */
  readonly rule: boolean;
}
const bit = (deg: number) => 1 << (Math.floor(wrap(deg) / 30) % BINS);
const blank: CrankRecord = { guess: null, seen: bit(START_DEG), stops: 0 };
export const startSnapshot: StationSnapshot = { crank: START_CRANK, deg: START_DEG, records: { 30: blank, 40: blank, 60: blank }, rule: false };

/** Positions the crank can ever stand in, as a bit mask, from the model arc. */
export const reachableMask: (crankMm: number) => number = memo(reachableMaskUncached);
function reachableMaskUncached(crankMm: number): number {
  const arc = arcOf(crankMm);
  if (arc.full) return (1 << BINS) - 1;
  let m = 0;
  for (let a = arc.from; a <= arc.to; a += 0.5) m |= bit(a);
  return m | bit(arc.to);
}
const stopsNeeded = (crankMm: number): number => (arcOf(crankMm).full ? 0 : 3);
export const isTested = (rec: CrankRecord, crank: CrankMm): boolean => (rec.seen & reachableMask(crank)) === reachableMask(crank) && (rec.stops & stopsNeeded(crank)) === stopsNeeded(crank);
export const testedCount = (s: StationSnapshot): number => CRANKS.filter(c => isTested(s.records[c], c)).length;
export const allTested = (s: StationSnapshot): boolean => testedCount(s) === CRANKS.length;
const popcount = (n: number): number => { let c = 0; for (let x = n; x; x >>= 1) c += x & 1; return c; };
export const positionsSeen = (rec: CrankRecord): number => popcount(rec.seen);
export const stopsSeen = (rec: CrankRecord): number => popcount(rec.stops);

// ---- state changes: each returns a patch for the store ----
/** Choose a crank length. The angle stays where it is if the new crank can stand there, else moves to its nearest reachable angle. */
export function chooseCrank(s: StationSnapshot, crank: CrankMm): Partial<StationSnapshot> {
  if (crank === s.crank) return {};
  const deg = reachableDeg(crank, s.deg), rec = s.records[crank];
  const seen = rec.seen | bit(deg);
  return { crank, deg, records: seen === rec.seen ? s.records : { ...s.records, [crank]: { ...rec, seen } } };
}
/** An optional guess, allowed until the test is done. Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: Guess): Partial<StationSnapshot> {
  const rec = s.records[s.crank];
  if (isTested(rec, s.crank)) return {};
  return { records: { ...s.records, [s.crank]: { ...rec, guess: rec.guess === guess ? null : guess } } };
}
/** Turn the crank towards an angle, the way a real crank moves: by the short way, never across a limit. A request beyond a limit stops AT the limit and records it. */
export function turnTo(s: StationSnapshot, degrees: number): Partial<StationSnapshot> {
  const rec = s.records[s.crank], arc = arcOf(s.crank);
  const delta = ((wrap(degrees) - s.deg + 540) % 360) - 180; // signed short way, -180 to 180
  let at = s.deg, stops = rec.stops, target = s.deg + delta;
  if (!arc.full) {
    const c = [s.deg, s.deg + 360].find(x => x >= arc.from - 1e-6 && x <= arc.to + 1e-6) ?? arc.from; // where the crank stands on the arc
    at = c; target = c + delta;
    if (target < arc.from) { target = arc.from; stops |= 1; }
    if (target > arc.to) { target = arc.to; stops |= 2; }
  }
  const moved = target - at, deg = wrap(target);
  let seen = rec.seen | bit(deg);
  // A turn of up to a quarter circle is one continuous motion: every position on the way was passed. A bigger jump counts only where it lands.
  if (Math.abs(moved) <= 90) { const n = Math.ceil(Math.abs(moved) / 5); for (let i = 1; i < n; i++) seen |= bit(at + (moved * i) / n); }
  if (Math.abs(deg - s.deg) < 1e-9 && seen === rec.seen && stops === rec.stops) return {};
  return { deg, records: seen === rec.seen && stops === rec.stops ? s.records : { ...s.records, [s.crank]: { ...rec, seen, stops } } };
}
export const toggleRule = (s: StationSnapshot): Partial<StationSnapshot> => ({ rule: !s.rule });

// ---- sentences, all from the model ----
/** The question the station asks for each crank. The two what-ifs say what changed, so the guess is about that change. */
export function question(crank: CrankMm): string {
  return crank === START_CRANK ? 'With a 30 mm crank, will it turn all the way round?' : `A ${crank} mm crank now. Will it turn all the way round?`;
}
export const foundText = (rec: CrankRecord): string => `Positions seen: ${positionsSeen(rec)}${rec.stops ? `, stops reached: ${stopsSeen(rec)}` : ''}`;
export function headline(crank: CrankMm): string {
  return turnsAll(crank)
    ? `The ${crank} mm crank turned all the way round, and the beam rocked through ${swingDeg(crank)}°.`
    : `The ${crank} mm crank could only swing ${crankSwingDeg(crank)}° and stopped where the rod and beam line up. Neither it nor the beam turns all the way round.`;
}
/** Whether the guess matched, in plain words. Empty when no guess was made. Neutral in tone: a miss is information, not a failure. */
export function guessLine(rec: CrankRecord, crank: CrankMm): string {
  if (rec.guess === null) return '';
  const said = rec.guess === 'round' ? 'all the way round' : 'only part of the way';
  const matched = (rec.guess === 'round') === turnsAll(crank);
  return matched ? `You guessed ${said}: that matches.` : `You guessed ${said}; it ${turnsAll(crank) ? 'turned all the way round' : 'stopped part of the way'}. Show the rule explains why.`;
}
/** How the beam swing differs from the start crank. Empty for the start crank, and when either crank cannot turn fully. */
export function compareLine(crank: CrankMm): string {
  if (crank === START_CRANK || !turnsAll(crank) || !turnsAll(START_CRANK)) return '';
  const d = swingDeg(crank) - swingDeg(START_CRANK);
  return `Compared with the ${START_CRANK} mm crank: the beam swings ${Math.abs(d)}° ${d >= 0 ? 'more' : 'less'}.`;
}
/** The outcome line after the test. Empty before the test is done. */
export function outcome(s: StationSnapshot): string {
  if (!isTested(s.records[s.crank], s.crank)) return '';
  return [headline(s.crank), guessLine(s.records[s.crank], s.crank), compareLine(s.crank)].filter(Boolean).join(' ');
}
/** The one line of arithmetic behind the answer, for the rule on request: shortest + longest against the other two (Grashof), from the lengths in use. */
export function equation(crank: CrankMm): string {
  const sorted = [crank, ROD_MM, BEAM_MM, FRAME_MM].sort((a, b) => a - b);
  const [s0, s1, s2, s3] = sorted as [number, number, number, number], sl = s0 + s3, pq = s1 + s2, less = sl < pq;
  const verdict = less ? 'so the shortest link, the crank next to the frame, can turn all the way round' : sl === pq ? 'the borderline' : 'so no link can turn all the way round';
  return `shortest + longest = ${s0} + ${s3} = ${sl} mm; other two = ${s1} + ${s2} = ${pq} mm; ${sl} ${less ? '<' : sl === pq ? '=' : '>'} ${pq}, ${verdict}`;
}
/** The engineering name of the rule, said once on the station, after the everyday words (working convention C1-01 of 22 December 2026, for faculty review). */
export const ruleName = 'The check of the lengths is the shortest-plus-longest rule. Its engineering name is Grashof\u2019s rule.';
/** What a linkage is called, for the learner: the everyday words first where the engineering name is not used by every book (working convention C1-17). */
export const chainName = (c: Classification): string => (c === 'non-Grashof' ? 'all links rock (triple-rocker)' : c === 'change-point' ? 'the links can all line up (change point)' : c);
/** What did you learn: shown when all three cranks are tested. Draft wording of the chapter's M03 take-away `[New]`, limited to what this station shows. */
export function learned(s: StationSnapshot): string {
  if (!allTested(s)) return '';
  const parts = CRANKS.map(c => (turnsAll(c) ? `${c} mm turned all the way round (beam ${swingDeg(c)}°)` : `${c} mm swung only ${crankSwingDeg(c)}° and stopped`));
  return `You found: ${parts.join('; ')}. The link lengths decide it: when shortest + longest is less than the other two together, the shortest link can turn all the way round relative to the two links joined to it; when it is more, no link can. On this engine the ${FRAME_MM} mm frame is the longest link and no link is shorter than the crank, so the check is crank + ${FRAME_MM} against ${ROD_MM} + ${BEAM_MM}. The borderline is a ${BORDERLINE_MM} mm crank (${BORDERLINE_MM} + ${FRAME_MM} = ${ROD_MM} + ${BEAM_MM}), not shown.`;
}
/** How far the learner is. */
export const progressText = (s: StationSnapshot): string => `Cranks tested: ${testedCount(s)} of ${CRANKS.length}`;
export const titleFor = (crank: CrankMm): string => `${crank} mm crank`;
/** Used by tests: the classification the model gives each crank. */
export const classificationOf = (crank: CrankMm): Classification => runFor(crank).classification;
export const domainDeg = (crank: CrankMm): readonly (readonly [number, number])[] => (domainOf(roles(inputOf(crank))).intervals).map(([a, b]) => [a / DEG, b / DEG] as const);
