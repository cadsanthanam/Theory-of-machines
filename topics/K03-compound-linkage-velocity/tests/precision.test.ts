import { expect, it } from 'vitest';
import { velocitiesAt } from '../model';
import reference from './reference.json';

it('keeps the positive input speed contract for the velocity model', () => {
  expect(velocitiesAt(reference.cases[0]!.rig, Math.PI / 6, -Math.PI).status).toBe('invalid-input');
});

for (const { rig, degrees, omega, expected } of reference.cases) {
  it(
    'matches independent position derivatives at ' +
      degrees +
      '° for ' +
      rig.rMm +
      ' mm at ' +
      omega +
      ' rad/s',
    () => {
      const got = velocitiesAt(rig, (degrees * Math.PI) / 180, omega);
      expect(got.status).toBe('valid');
      const radius = rig.rMm / 1000;
      const w = Math.abs(omega);
      for (const [field, wanted] of Object.entries(expected)) {
        const actual = got[field as keyof typeof expected];
        const scale = ['B', 'P', 'R'].includes(field)
          ? radius
          : ['e', 't'].includes(field)
            ? 1
            : field === 'alphaL'
              ? w * w
              : field.startsWith('omega')
                ? w
                : ['s', 'along', 'across', 'vP', 'vB', 'vR'].includes(field)
                  ? radius * w
                  : radius * w * w;
        const values = [actual].flat();
        expect(values, field).toHaveLength([wanted].flat().length);
        [wanted]
          .flat()
          .forEach((v, j) => expect(Math.abs(values[j]! - v), field).toBeLessThanOrEqual(scale * 1e-9));
      }
    },
  );
}
