import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import * as model from '../model.ts';
import * as domain from '../domain.ts';
import * as session from '../session.ts';
import * as sampling from '../sampling.ts';
import * as lesson from '../lesson.ts';
import * as assessment from '../assessment.ts';
import * as evidence from '../evidence.ts';
import {LatestRunAdmission} from '../../../src/shared/run-admission.ts';
import {fixtureChecks,wattChecks,sessionChecks,learningChecks} from './p2-checks.mjs';
const api={...model,...domain,...session,...sampling,...lesson,...assessment,...evidence,LatestRunAdmission};
const fixtures=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8'));
describe('M03 P2-R owner and runtime contracts',()=>{
 it('compares every current and historical scientific reference record',async()=>{const r=await fixtureChecks(api,fixtures);expect(r.current).toHaveLength(61);expect(r.historical).toHaveLength(24);},60000);
 it('verifies 18 Watt geometries and 72 windows against independent bearings',async()=>{const r=await wattChecks(api);expect(r.geometries).toBe(18);expect(r.poses).toBe(2898);expect(r.windows).toHaveLength(72);},60000);
 it('uses real shared admission, masks stale edits and respects events, seam and sampling',async()=>{expect((await sessionChecks(api)).count).toBeGreaterThan(30);},60000);
 it('checks all primary and alternate answers and re-solves formative evidence without independence claims',async()=>{expect((await learningChecks(api,fixtures)).count).toBeGreaterThan(40);},60000);
});
