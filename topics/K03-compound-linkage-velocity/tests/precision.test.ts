import { expect, it } from 'vitest';
import { velocitiesAt } from '../model';
import reference from './reference.json';

// Open for the owner: topic SSOT 5.1 fixture K03-F19 (preset, 30 degrees, ω = -π rad/s, motor reversed) expects every velocity to change sign;
// the K03 velocity model accepts only a positive crank speed and refuses it (K07 passes the size and applies the sign itself). This pins the
// current behaviour; it does not settle which is right.
it('K03-F19 (motor reversed, ω = -π rad/s at 30 degrees): the model returns invalid-input, not the sign-changed velocities of topic SSOT 5.1 (open for the owner)', () => {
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
