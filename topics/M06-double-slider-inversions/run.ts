// M06 run adapters (master S2; topic SSOT 2A): the elliptical trammel, the Scotch yoke and the Oldham coupling. They call the M06 model and
// repackage the answer; they solve nothing.
import { defineSweptRun, outcomeOf, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import { locusOf, oldhamAt, oldhamOrbit, trammelAt, TWO_PI, validOldham, validTrammel, validYoke, yokeAt, yokeStroke } from './model';
import type { Locus } from './model';
import { metadata } from './topic';

const shared = {
  topicId: metadata.id,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'M06-xy-ccw-v1',
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
} as const;
const turn = (label: string) => ({ label, unitSI: 'rad', minSI: 0, maxSI: TWO_PI }) as const;
const barAngle = turn('turning angle of the bar'), crankAngle = turn('crank angle'), shaftAngle = turn('shaft angle');
// The model says only that an input is not valid; it gives no reason.
const reason = (valid: boolean) => (valid ? null : 'The inputs are outside the range of the model.');
// Every accepted size turns all the way round.
const wholeTurn = <R>(coordinate: ReturnType<typeof turn>, results: R) => wholeRangeWith(coordinate, true, results);

export type TrammelRunInput = Readonly<{ pointToBM: number; pointToAM: number }>;
const trammel = (p: TrammelRunInput) => ({ a: p.pointToBM, b: p.pointToAM });
export const trammelRun = defineSweptRun({
  ...shared,
  modelId: 'elliptical-trammel-position',
  parameters: {
    pointToBM: { label: 'distance from the tracing point to the slider B on the upright guide (a)', unitSI: 'm' },
    pointToAM: { label: 'distance from the tracing point to the slider A on the level guide (b)', unitSI: 'm' },
  },
  coordinate: barAngle,
  refuse: (p: TrammelRunInput) => reason(validTrammel(trammel(p))),
  solve: (p) => wholeTurn(barAngle, { locus: locusOf(trammel(p)) as Locus }),
  at: (p, q) => outcomeOf(trammelAt(trammel(p), q)),
});

export type YokeRunInput = Readonly<{ crankM: number }>;
export const yokeRun = defineSweptRun({
  ...shared,
  modelId: 'scotch-yoke-position',
  parameters: { crankM: { label: 'crank radius', unitSI: 'm' } },
  coordinate: crankAngle,
  refuse: (p: YokeRunInput) => reason(validYoke({ r: p.crankM })),
  solve: (p) => wholeTurn(crankAngle, { strokeM: yokeStroke({ r: p.crankM }) }),
  at: (p, q) => outcomeOf(yokeAt({ r: p.crankM }, q)),
});

export type OldhamRunInput = Readonly<{ offsetM: number }>;
export const oldhamRun = defineSweptRun({
  ...shared,
  modelId: 'oldham-coupling-position',
  parameters: { offsetM: { label: 'distance between the two shaft axes', unitSI: 'm' } },
  coordinate: shaftAngle,
  refuse: (p: OldhamRunInput) => reason(validOldham({ e: p.offsetM })),
  solve: (p) => wholeTurn(shaftAngle, { orbit: oldhamOrbit({ e: p.offsetM }) }),
  at: (p, q) => outcomeOf(oldhamAt({ e: p.offsetM }, q)),
});
