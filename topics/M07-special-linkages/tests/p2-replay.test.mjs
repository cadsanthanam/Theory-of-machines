import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import * as model from '../model';
import {replay} from './p2-reference.mjs';
const j=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8'));
describe('P2-R complete pinned scientific replay',()=>{
 it('all current fixtures, owner windows, exact guard union and adversaries',async()=>{const report=await replay(model,j);expect(report.failures).toEqual([]);expect(report.cases).toBe(38);expect(report.wattWindows).toBe(72);expect(report.eventSides).toBe(630);expect(report.stress).toBe(36);expect(report.nearestGuards).toBe(70);expect(report.peaucellierGrids).toBe(210);},120000);
 it('rejects malformed and out-of-window coordinates',async()=>{for(const p of [{crankSI:.059},{crankSI:.1001},{crankSI:.1,extra:0},{linkSI:NaN},{trackSI:.7,wheelbaseSI:0,turnSide:'left'},{rockerSI:.101,shape:'W1',halfWindowRad:10*model.DEG}])expect(model.specialModel.validate(p).ok).toBe(false);const w=await model.createSpecialRun(model.snapshot({rockerSI:.1,shape:'W1',halfWindowRad:10*model.DEG}));expect(model.query(w,11*model.DEG).status).toBe('invalid-input');expect(model.query(w,NaN).status).toBe('invalid-input');});
 it('adaptive path respects invalid gaps and bounded vertices',async()=>{const r=await model.createSpecialRun(model.snapshot({crankSI:.13}));const p=model.displayPolyline(r,model.sampleRun(r),pose=>pose.quantities.e?.status==='valid'?pose.anchors.Q:null,1000);expect(p.segments).toHaveLength(2);expect(p.vertices).toBeLessThanOrEqual(8192);});
});
