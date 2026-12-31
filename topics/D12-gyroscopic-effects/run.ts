// D12 run adapters (master S2; topic SSOT 2.6). They call the D12 models and repackage the answers; they solve nothing.
import { defineStructuredStaticRun, defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { MAX_TIME_S, STAND_CONVENTION_ID, VEHICLE_CONVENTION_ID, queryWheel, solveVehicle, solveWheel, validateVehicle, validateWheel } from './model';
import type { VehicleInput, WheelInput } from './model';
import { metadata } from './topic';

const field = (label: string, unitSI: string) => ({ label, unitSI });
const shared = { topicId: metadata.id, modelVersion: metadata.modelApiVersion, upstream: metadata.modelDependencies, solver: { method: { label: 'method', unitSI: '', value: 'closed form' } } };
const VEHICLE = {
  rotorMassKg: field('mass of the rotor', 'kg'), radiusOfGyrationM: field('radius of gyration', 'm'), spinRateRadPerS: field('spin speed', 'rad/s'), spinSense: field('spin arrow: +1 forward, -1 backward', '1'),
  precessionRateRadPerS: field('rate at which the axis is turned', 'rad/s'), precessionAxis: field('axis of the turn', ''), bearingSpanM: field('distance between the bearings', 'm'),
};
const WHEEL = {
  wheelMassKg: field('mass of the wheel', 'kg'), radiusOfGyrationM: field('radius of gyration', 'm'), pivotDistanceM: field('distance from the pivot to the wheel', 'm'),
  spinRateRadPerS: field('spin speed', 'rad/s'), spinSense: field('spin arrow: +1 away from the pivot, -1 toward it', '1'),
};

export const vehicleRun = defineStructuredStaticRun<VehicleInput, ReturnType<typeof solveVehicle> extends { data?: infer O } ? O : never>({
  ...shared, modelId: 'd12-gyro-vehicle', conventionId: VEHICLE_CONVENTION_ID, parameters: VEHICLE, read: validateVehicle, solve: solveVehicle,
});
export const wheelRun = defineStructuredSweptRun({
  ...shared, modelId: 'd12-precessing-wheel', conventionId: STAND_CONVENTION_ID, parameters: WHEEL, read: validateWheel, solve: (p: WheelInput) => solveWheel(p),
  coordinate: { label: 'time after release', unitSI: 's', minSI: 0, maxSI: MAX_TIME_S }, at: (p: WheelInput, timeS: number) => queryWheel(p, timeS),
});
