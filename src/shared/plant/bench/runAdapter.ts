// Common shape of a topic's run adapter (master S2) and what the bench export reads from it (master E2).
// Model-neutral: a topic passes in its own model calls; no equation, range or tolerance of any topic is written here.
import { createRun, immutableJson } from '../../scientific-run';
import type { Diagnostic, Failure, Model, Outcome, Run, Snapshot } from '../../scientific-run';
import { exact } from '../../notebook-codec';

export interface Field {
  readonly label: string;
  readonly unitSI: string;
}
export interface ParameterField extends Field {
  /** The model takes this length in millimetres, so `recordedMetres` applies to it. */
  readonly inMillimetres?: true;
}
/** Every parameter of these runs is one number in SI units (a branch is +1 or -1 with unit 1). */
export type Parameters = Readonly<Record<string, number>>;
export interface Coordinate extends Field {
  readonly minSI: number;
  readonly maxSI: number;
  /** A bound may be missed by one rounding step, because positions are found by subtraction (0.3 - 0.25 is just under 0.05). */
  readonly roundedBounds?: true;
}
/** A solver setting with the only value this model version supports. Any other value is refused, never ignored. */
export interface Setting extends Field {
  readonly value: string | number;
}
/** The declared versions of the models of other topics that a model calls. The generator refuses a declaration that is not the owner's own version. */
export type Upstream = readonly { readonly topicId: string; readonly apiVersion: string }[];
const upstreamSettings = (upstream: Upstream): Record<string, Setting> =>
  Object.fromEntries(upstream.map((u) => ['model' + u.topicId, { label: 'version of the ' + u.topicId + ' model used', unitSI: '', value: u.apiVersion }]));
export type SweepDomain = {
  coordinate: string;
  unitSI: string;
  intervals: { minSI: number; maxSI: number; includeMin: boolean; includeMax: boolean }[];
  events: { atSI: number; kind: string }[];
  periodic: boolean;
};

/** Raised before any hash or solve; carries the contract's status and no partial result. */
export class RunRefusal extends Error {
  constructor(
    readonly status: Failure,
    readonly diagnostics: Diagnostic[],
  ) {
    super(diagnostics[0]?.message ?? 'The run was refused.');
  }
}

/**
 * One rule for every length a model takes in millimetres: 15 significant digits. The snapshot keeps the metres rounded to
 * them, and the model gets the same digits moved three places. So the run records what the model received, and two lengths
 * that reach the model as one number (0.043 m and the next double above it) give one run ID.
 */
export const recordedMetres = (metres: number): number => Number(metres.toExponential(14));
export function millimetres(metres: number): number {
  const [digits, power] = metres.toExponential(14).split('e');
  return Number(digits + 'e' + (Number(power) + 3));
}

/** An independent frozen copy with every bit kept (canonical JSON would turn -0 into 0). */
export function frozenCopy<T>(value: T): T {
  const freeze = (v: unknown): void => {
    if (v === null || typeof v !== 'object') return;
    Object.values(v).forEach(freeze);
    Object.freeze(v);
  };
  const copy = structuredClone(value);
  freeze(copy);
  return copy;
}

/** A model output that already carries one of the contract's statuses, repackaged with nothing changed. */
export function outcomeOf<Q extends { readonly status: 'valid' | Failure; readonly message?: string }>(
  output: Q,
  sentences: Partial<Record<Failure, string>> = {},
): Outcome<Q> {
  if (output.status === 'valid') return { status: 'valid', data: frozenCopy(output), diagnostics: [] };
  const status: Failure = output.status,
    message = output.message ?? sentences[status] ?? 'The model gives no result here.',
    diagnostics = [{ code: status, message, fields: [] }];
  const partial = status !== 'invalid-input' && Object.keys(output).some((k) => k !== 'status' && k !== 'message');
  return { status, ...(partial ? { data: frozenCopy(output) as Partial<Q> } : {}), diagnostics };
}

/** The whole range of the coordinate, for a mechanism that has a pose everywhere in it. */
export const wholeRange = (c: Coordinate, periodic: boolean): Outcome<SweepDomain> => ({
  status: 'valid',
  data: {
    coordinate: c.label,
    unitSI: c.unitSI,
    intervals: [{ minSI: c.minSI, maxSI: c.maxSI, includeMin: true, includeMax: true }],
    events: [],
    periodic,
  },
  diagnostics: [],
});

/** The same, with the model's own answer for the whole mechanism beside the range. */
export const wholeRangeWith = <R>(c: Coordinate, periodic: boolean, results: R): Outcome<SweepDomain & { readonly results: R }> => {
  const range = wholeRange(c, periodic);
  return { status: 'valid', data: { ...(range.data as SweepDomain), results }, diagnostics: range.diagnostics };
};

/** The reachable intervals and events that the owner of the positions (M03) reports, repackaged. */
export function rangeFromPositions(
  c: Coordinate,
  run: {
    readonly status: 'valid' | 'event-limited' | 'infeasible' | 'invalid-input';
    readonly reason?: string;
    readonly domain?: {
      readonly intervals: readonly (readonly [number, number])[];
      readonly events: readonly { readonly theta: number; readonly kind: string }[];
      readonly fullAngularCoverage: boolean;
    };
  },
): Outcome<SweepDomain> {
  if ((run.status !== 'valid' && run.status !== 'event-limited') || !run.domain) {
    const status = run.status === 'invalid-input' ? 'invalid-input' : 'infeasible';
    return { status, diagnostics: [{ code: status, message: run.reason ?? 'The mechanism has no position.', fields: ['parametersSI'] }] };
  }
  return {
    status: run.status,
    data: {
      coordinate: c.label,
      unitSI: c.unitSI,
      intervals: run.domain.intervals.map(([minSI, maxSI]) => ({ minSI, maxSI, includeMin: true, includeMax: true })),
      events: run.domain.events.map((e) => ({ atSI: e.theta, kind: e.kind })),
      periodic: run.domain.fullAngularCoverage,
    },
    diagnostics: [],
  };
}

interface Identity<P, O> {
  readonly topicId: string;
  readonly modelId: string;
  readonly modelVersion: string;
  readonly conventionId: string;
  readonly solver: Readonly<Record<string, Setting>>;
  /** Recorded with the solver settings, so a changed upstream model cannot keep an old run ID. */
  readonly upstream: Upstream;
  readonly solve: (p: P) => Outcome<O>;
}
interface Definition<P extends Parameters, O> extends Identity<P, O> {
  readonly parameters: { readonly [K in keyof P]: ParameterField };
  /** The model's own reason to refuse these finite numbers, or null. */
  readonly refuse: (p: P) => string | null;
}
/** For a model whose input is not a flat list of numbers (the joints of a mechanism, or lengths kept in cyclic order). */
interface StructuredDefinition<P, O> extends Identity<P, O> {
  readonly parameters: { readonly [K in keyof P]: Field };
  /** The model's strict check of plain JSON values: the parameters as they are to be recorded, or its diagnostics. */
  readonly read: (raw: unknown) => { ok: true; value: P } | { ok: false; diagnostics: Diagnostic[] };
}
interface Sweep<P, Q> {
  readonly coordinate: Coordinate;
  readonly at: (p: P, coordinateSI: number) => Outcome<Q>;
}
const SCHEMA_VERSION = 1;
const SNAPSHOT_KEYS = ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId', 'parametersSI', 'solverConfig'];
const refusal = (status: Failure, code: string, message: string, fields: string[]) =>
  new RunRefusal(status, [{ code, message, fields }]);

export type BenchRun = Run<Parameters, unknown>;
/** What the bench export needs from a topic: units for the headers and one captured run of the case on screen. */
export interface RunSource<R = BenchRun> {
  readonly parameters: Readonly<Record<string, Field>>;
  readonly solver: Readonly<Record<string, Setting>>;
  /** Null for a static model, which has no coordinate to sweep. */
  readonly coordinate: Coordinate | null;
  readonly capture: () => Promise<R>;
}

/** Finite JSON values only, as an independent frozen copy. */
function plainJson(raw: unknown): unknown {
  try {
    return immutableJson(raw);
  } catch {
    throw refusal('invalid-input', 'not-finite-json', 'Every input must be a finite number.', ['parametersSI']);
  }
}
function adapterBase<P extends Parameters, O>(d: Definition<P, O>) {
  const keys = Object.keys(d.parameters),
    lengths = keys.filter((k) => (d.parameters as Record<string, ParameterField>)[k]!.inMillimetres);
  return adapterCore<P, O>(d, d.parameters, (raw) => {
    let p = plainJson(raw);
    if (!exact(p, keys)) throw refusal('invalid-input', 'input-names', 'An input is missing or is not known to this model.', ['parametersSI']);
    const wrong = keys.filter((k) => typeof (p as Record<string, unknown>)[k] !== 'number');
    if (wrong.length) throw refusal('invalid-input', 'not-a-number', 'Every input must be a finite number.', wrong);
    if (lengths.length) p = immutableJson({ ...p, ...Object.fromEntries(lengths.map((k) => [k, recordedMetres((p as Record<string, number>)[k]!)])) });
    const reason = d.refuse(p as unknown as P);
    if (reason !== null) throw refusal('invalid-input', 'outside-model-range', reason, ['parametersSI']);
    return p as unknown as P;
  });
}
function structuredBase<P, O>(d: StructuredDefinition<P, O>) {
  return adapterCore<P, O>(d, d.parameters, (raw) => {
    const read = d.read(plainJson(raw));
    if (!read.ok) throw new RunRefusal('invalid-input', read.diagnostics);
    return immutableJson(read.value);
  });
}
/** Identity, version and settings checks, refusals and hashing, the same for every adapter. `parametersOf` refuses with a RunRefusal. */
function adapterCore<P, O>(d: Identity<P, O>, parameters: Readonly<Record<string, Field>>, parametersOf: (raw: unknown) => P) {
  const solver = { ...d.solver, ...upstreamSettings(d.upstream) },
    solverConfig = Object.fromEntries(Object.entries(solver).map(([k, s]) => [k, s.value]));
  function validateSnapshot(raw: unknown): Snapshot<P> {
    if (!exact(raw, SNAPSHOT_KEYS)) throw refusal('unsupported', 'snapshot-shape', 'This is not a run of this model.', ['input']);
    const other = (['topicId', 'modelId', 'modelVersion', 'conventionId'] as const).filter((k) => raw[k] !== d[k]);
    if (other.length || raw.schemaVersion !== SCHEMA_VERSION)
      throw refusal('unsupported', 'other-model', 'This run belongs to another model or model version.', other.length ? other : ['schemaVersion']);
    const config = raw.solverConfig;
    const settings = Object.keys(solverConfig);
    if (!exact(config, settings) || settings.some((k) => config[k] !== solverConfig[k]))
      throw refusal('unsupported', 'solver-setting', 'This model version does not support these solver settings.', ['solverConfig']);
    return snapshotOf(parametersOf(raw.parametersSI));
  }
  const snapshotOf = (parametersSI: P): Snapshot<P> =>
    immutableJson({
      topicId: d.topicId,
      modelId: d.modelId,
      modelVersion: d.modelVersion,
      schemaVersion: SCHEMA_VERSION,
      conventionId: d.conventionId,
      parametersSI,
      solverConfig,
    });
  const failed = (error: unknown): { status: Failure; diagnostics: Diagnostic[] } => {
    if (error instanceof RunRefusal) return { status: error.status, diagnostics: error.diagnostics };
    throw error;
  };
  const model = {
    validate(raw: unknown): { ok: true; value: P } | { ok: false; diagnostics: Diagnostic[] } {
      try {
        return { ok: true, value: parametersOf(raw) };
      } catch (error) {
        return { ok: false, diagnostics: failed(error).diagnostics };
      }
    },
    solve(input: Snapshot<P>): Outcome<O> {
      try {
        return d.solve(validateSnapshot(input).parametersSI);
      } catch (error) {
        return failed(error);
      }
    },
  };
  /** Refuses bad input with a RunRefusal before anything is hashed or solved. */
  const run = async (parametersSI: P): Promise<Run<P, O>> =>
    createRun(snapshotOf(parametersOf(parametersSI)), validateSnapshot, model.solve);
  return {
    model,
    validateSnapshot,
    failed,
    run,
    snapshot: (parametersSI: P) => snapshotOf(parametersOf(parametersSI)),
    source: (parametersSI: P, coordinate: Coordinate | null): RunSource<Run<P, O>> => ({
      parameters,
      solver,
      coordinate,
      capture: () => run(parametersSI),
    }),
  };
}

type Base<P, O> = ReturnType<typeof adapterCore<P, O>>;
function staticAdapter<P, O>(base: Base<P, O>) {
  const model: Extract<Model<P, O, never>, { kind: 'static' }> = { kind: 'static', ...base.model };
  return {
    model,
    run: base.run,
    snapshot: base.snapshot,
    validateSnapshot: base.validateSnapshot,
    source: (p: P) => base.source(p, null),
  };
}

function sweptAdapter<P, O, Q>(base: Base<P, O>, d: Sweep<P, Q>) {
  const { coordinate } = d;
  const model: Extract<Model<P, O, Q>, { kind: 'swept' }> = {
    kind: 'swept',
    ...base.model,
    query(run, coordinateSI) {
      const { result } = run;
      if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
      // The value is passed on unchanged.
      const slack = coordinate.roundedBounds ? 8 * Number.EPSILON * Math.max(1, Math.abs(coordinate.maxSI)) : 0;
      if (!Number.isFinite(coordinateSI) || coordinateSI < coordinate.minSI - slack || coordinateSI > coordinate.maxSI + slack)
        return {
          status: 'invalid-input',
          diagnostics: [
            {
              code: 'outside-coordinate-range',
              message: `The ${coordinate.label} must be from ${coordinate.minSI} to ${coordinate.maxSI} ${coordinate.unitSI}.`,
              fields: ['coordinateSI'],
            },
          ],
        };
      try {
        return d.at(base.validateSnapshot(run.input).parametersSI, coordinateSI);
      } catch (error) {
        return base.failed(error);
      }
    },
  };
  return {
    model,
    run: base.run,
    snapshot: base.snapshot,
    validateSnapshot: base.validateSnapshot,
    source: (p: P) => base.source(p, coordinate),
  };
}

export const defineStaticRun = <P extends Parameters, O>(d: Definition<P, O>) => staticAdapter(adapterBase(d));
export const defineSweptRun = <P extends Parameters, O, Q>(d: Definition<P, O> & Sweep<P, Q>) => sweptAdapter(adapterBase(d), d);
export const defineStructuredStaticRun = <P, O>(d: StructuredDefinition<P, O>) => staticAdapter(structuredBase(d));
export const defineStructuredSweptRun = <P, O, Q>(d: StructuredDefinition<P, O> & Sweep<P, Q>) => sweptAdapter(structuredBase(d), d);
