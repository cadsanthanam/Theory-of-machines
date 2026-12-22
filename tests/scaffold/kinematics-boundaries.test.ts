// Master A3 for the Chapter 2 topics: a topic imports another topic only through that topic's model, and only when its manifest declares the owner.
// Tests are outside this rule (a topic specification may name an owner as a cross-check in tests only). The second half holds K04 to the two
// owners it no longer imports: K04 consumes K01 and K02 in tests only (topic specifications of K01, K02 and K04).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metadata as k01 } from '../../topics/K01-relative-velocity-four-bar/topic';
import { metadata as k02 } from '../../topics/K02-slider-crank-velocity/topic';
import { metadata as k03 } from '../../topics/K03-compound-linkage-velocity/topic';
import { metadata as k04 } from '../../topics/K04-instantaneous-centres/topic';
import { metadata as k05 } from '../../topics/K05-four-bar-acceleration/topic';
import { metadata as k06 } from '../../topics/K06-slider-crank-acceleration/topic';
import { metadata as k07 } from '../../topics/K07-coriolis-acceleration/topic';
import { SINGULAR_RELATIVE as SINGULAR_K01 } from '../../topics/K01-relative-velocity-four-bar/model';
import { velocitiesAt as sliderVelocities } from '../../topics/K02-slider-crank-velocity/model';
import { SINGULAR_RELATIVE as SINGULAR_K04, engineCentres, engineVelocities } from '../../topics/K04-instantaneous-centres/model';
import { ENGINE } from '../../topics/K04-instantaneous-centres/view';

const TOPICS = [k01, k02, k03, k04, k05, k06, k07];
const SKIP = new Set(['tests', 'reference', 'draft', 'assets']);
function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (SKIP.has(e.name) ? [] : sources(join(dir, e.name))) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
}
/** Every module a file names in an import, an export-from or a dynamic import. */
const specifiers = (text: string): string[] => [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\1/g)].map((m) => m[2]!);

describe('Chapter 2 topic imports (master A3)', () => {
  for (const topic of TOPICS) {
    const dir = join('topics', `${topic.id}-${topic.slug}`), files = sources(dir);
    const declared = new Set<string>(topic.modelDependencies.map((d) => d.topicId));
    it(`${topic.id} reaches other topics only through a declared owner's model`, () => {
      expect(files.length).toBeGreaterThan(3);
      const found: string[] = [];
      for (const file of files) for (const spec of specifiers(readFileSync(file, 'utf8'))) {
        const other = /^(?:\.\.\/)+([A-Z]\d{2})-[^/]+\/(.+)$/.exec(spec);
        if (/(^|\/)topics\//.test(spec)) found.push(`${file}: ${spec} (path through topics/)`);
        if (!other) continue;
        if (other[2] !== 'model') found.push(`${file}: ${spec} (not a model)`);
        else if (!declared.has(other[1]!)) found.push(`${file}: ${spec} (${other[1]} is not declared in topic.ts)`);
      }
      expect(found).toEqual([]);
    });
  }
  it('the scan reads the import forms the topics use', () => {
    expect(specifiers("import { a } from '../K01-x/model';\nimport type { B } from \"../K02-y/view\";\nexport { c } from '../K03-z/Rig';\nconst d = () => import('../K04-w/Lab');\nimport './lesson.css';"))
      .toEqual(['../K01-x/model', '../K02-y/view', '../K03-z/Rig', '../K04-w/Lab', './lesson.css']);
  });
  it('the shared rigs import nothing outside src/shared', () => {
    for (const name of ['FourBarRig.tsx', 'ShaperRig.tsx'])
      for (const spec of specifiers(readFileSync(join('src/shared/kinematics', name), 'utf8'))) expect(spec.startsWith('./')).toBe(true);
  });
});

describe('K04 holds its own copies of what it no longer imports', () => {
  it('the dependent-closure threshold equals the four-bar velocity layer', () => { expect(SINGULAR_K04).toBe(SINGULAR_K01); });
  it('the pin and piston velocities from the centres equal the slider-crank velocity layer at 3600 crank positions', () => {
    const scale = (ENGINE.r / 1000) * ENGINE.omega, tol = 1e-9 * scale + 1e-12;
    let checked = 0;
    for (let i = 0; i < 3600; i++) {
      const theta = (2 * Math.PI * i) / 3600, own = engineVelocities(engineCentres(ENGINE.r, ENGINE.l, theta, ENGINE.omega), ENGINE.omega), ref = sliderVelocities(ENGINE.r, ENGINE.l, theta, ENGINE.omega);
      expect(ref.status).toBe('valid');
      expect(own).not.toBeNull();
      for (const [p, q] of [[own!.vA, ref.vA!], [own!.vB, ref.vB!]] as const) { expect(Math.abs(p[0] - q[0])).toBeLessThanOrEqual(tol); expect(Math.abs(p[1] - q[1])).toBeLessThanOrEqual(tol); }
      checked++;
    }
    expect(checked).toBe(3600);
  });
  it('a reversed crank reverses both velocities', () => {
    const theta = Math.PI / 3, fwd = engineVelocities(engineCentres(ENGINE.r, ENGINE.l, theta, 100), 100)!, back = engineVelocities(engineCentres(ENGINE.r, ENGINE.l, theta, -100), -100)!, ref = sliderVelocities(ENGINE.r, ENGINE.l, theta, -100);
    expect(back.vA[0]).toBe(-fwd.vA[0]); expect(back.vA[1]).toBe(-fwd.vA[1]); expect(back.vB[0]).toBe(-fwd.vB[0]);
    expect(back.vB[0]).toBeCloseTo(ref.vB![0], 9);
  });
  it('no velocities where the centres are not found', () => {
    expect(engineVelocities(engineCentres(ENGINE.r, ENGINE.l, 1, 0), 0)).toBeNull();
    expect(engineVelocities(engineCentres(150, 140, 1, 100), 100)).toBeNull();
  });
});
