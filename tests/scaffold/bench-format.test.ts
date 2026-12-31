import { expect, it } from 'vitest';
import { acc } from '../../src/shared/plant/bench/spec';

// KV7: accelerations on the bench are printed to three significant figures, trailing zeros kept, whole numbers from 1000 up.
it.each([[3, '3.00 m/s²'], [12, '12.0 m/s²'], [-2, '2.00 m/s²'], [5.2784, '5.28 m/s²'], [0.36944, '0.369 m/s²'], [240, '240 m/s²'], [999.4, '999 m/s²'], [999.6, '1000 m/s²'], [1975.06, '1975 m/s²'], [0, '0 m/s²'], [1e-12, '0 m/s²']])('acc(%f) is %s', (v, text) => expect(acc(v)).toBe(text));
