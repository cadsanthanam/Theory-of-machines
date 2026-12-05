import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {model,snapshot,home,validateSnapshot} from '../model.ts';
import {runReferences,runHighPrecision} from './p2-reference-probe.mjs';
import {runTopology} from './p2-topology-probe.mjs';
const load=(path)=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const fixture=load('../draft/fixtures.json');
const hp=load('../draft/p2-high-precision-reference.json');
const api={model,snapshot,home,validateSnapshot};
describe('M04 P2-R independently derived references',()=>{
 it('replays F01–F24 all available fields and policy cases',()=>{const r=runReferences(api,fixture,g=>/^F\d+$/.test(g)&&Number(g.slice(1))<=24);expect(r.records).toBe(56);expect(r.failures).toEqual([])},120000);
 it('replays F25–F35 including historical nonassembly and underflow',()=>{const r=runReferences(api,fixture,g=>/^F\d+$/.test(g)&&Number(g.slice(1))>=25);expect(r.records).toBe(64);expect(r.failures).toEqual([])},120000);
 it('replays 21 supplemental records',()=>{const r=runReferences(api,fixture,g=>!/^F\d+$/.test(g));expect(r.records).toBe(21);expect(r.failures).toEqual([])},120000);
 it('encloses 120-digit independent reference poses and exact event aliases',()=>{const r=runHighPrecision(api,hp);expect(r.poseCases).toBe(8);expect(r.fields).toBe(124);expect(r.eventEnclosures).toBe(12);expect(r.failures).toEqual([])},120000);
 it('matches independent interval topology and event classes on 15 cases',()=>{const r=runTopology(api,fixture);expect(r.checks).toBe(245);expect(r.failures).toEqual([])},120000);
});
