// G03 run adapter (master S2; topic SSOT 2.6). It calls the G03 model and repackages the answer; it solves nothing.
import { defineSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID } from '../G01-gear-terminology-ratio/model';
import { queryContact, solveContact } from './model';
import type { ContactInput } from './model';
import { metadata } from './topic';

export type ContactPathRunInput = Readonly<{ moduleM: number; teeth1: number; teeth2: number; pressureAngleRad: number; addendumCoefficient1: number; addendumCoefficient2: number; omega1RadS: number }>;
const inputOf = (p: ContactPathRunInput): ContactInput => ({ module_m: p.moduleM, z1: p.teeth1, z2: p.teeth2, pressureAngle_rad: p.pressureAngleRad, addendumCoefficient1: p.addendumCoefficient1, addendumCoefficient2: p.addendumCoefficient2, omega1_rad_s: p.omega1RadS });

export const contactPathRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'contact-path',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    moduleM: { label: 'module', unitSI: 'm' },
    teeth1: { label: 'teeth of the driver', unitSI: '1' },
    teeth2: { label: 'teeth of the driven gear', unitSI: '1' },
    pressureAngleRad: { label: 'pressure angle', unitSI: 'rad' },
    addendumCoefficient1: { label: 'addendum of the driver as a multiple of the module', unitSI: '1' },
    addendumCoefficient2: { label: 'addendum of the driven gear as a multiple of the module', unitSI: '1' },
    omega1RadS: { label: 'speed of the driver, anticlockwise positive', unitSI: 'rad/s' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  // One turn either way holds every contact interval of the model's domain; the interval of a run is its validTurnInterval_rad.
  coordinate: { label: 'turn of the driver from pitch-point contact, in its own direction', unitSI: 'rad', minSI: -2 * Math.PI, maxSI: 2 * Math.PI },
  refuse: (p: ContactPathRunInput) => {
    const r = solveContact(inputOf(p));
    return r.status === 'invalid-input' ? r.diagnostics[0]!.message : null;
  },
  solve: (p) => solveContact(inputOf(p)),
  at: (p, turn) => queryContact(inputOf(p), turn),
});
