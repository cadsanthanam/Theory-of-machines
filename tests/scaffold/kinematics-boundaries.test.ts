// Master A3 for the Chapter 2 topics, as far as this file checks it: in the .ts and .tsx files of K01 to K07 outside each topic's tests folder, every module
// named by an import, an export-from or a dynamic import that lies in another topic must be that topic's model, and that topic must be in the importer's
// modelDependencies. The files are read as text; nothing is resolved or followed. Tests are outside the rule (a topic specification may name an owner as a
// cross-check in tests only). This is a narrow regression test for the Chapter 2 topics, not a boundary checker for the repository.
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
import { SINGULAR_RELATIVE as SINGULAR_K04 } from '../../topics/K04-instantaneous-centres/model';

const TOPICS = [k01, k02, k03, k04, k05, k06, k07];
/** Every .ts and .tsx file of a topic directory, at any depth, outside its tests folder. */
function sources(dir: string, top = true): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (top && e.name === 'tests' ? [] : sources(join(dir, e.name), false)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
}
/** Every module a file names in an import, an export-from or a dynamic import. */
const specifiers = (text: string): string[] => [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\1/g)].map((m) => m[2]!);

describe('Chapter 2 topic imports (master A3)', () => {
  for (const topic of TOPICS) {
    const dir = join('topics', `${topic.id}-${topic.slug}`), files = sources(dir);
    const declared = new Set<string>(topic.modelDependencies.map((d) => d.topicId));
    it(`${topic.id}: outside its tests, every import that names another topic is a declared owner's model`, () => {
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
  it('the four-bar and shaper rig files import only the arrow kit beside them, so no model and no topic', () => {
    for (const name of ['FourBarRig.tsx', 'ShaperRig.tsx'])
      expect(specifiers(readFileSync(join('src/shared/kinematics', name), 'utf8'))).toEqual(['./ArrowKit', './arrows']);
  });
});

// K04 consumes K01 in tests only (topic specifications of K01 and K04), so it holds its own copy of this threshold. Its engine velocities are checked in
// kinematics-centre-velocities.test.ts.
it('K04 holds the same dependent-closure threshold as the four-bar velocity layer', () => { expect(SINGULAR_K04).toBe(SINGULAR_K01); });
