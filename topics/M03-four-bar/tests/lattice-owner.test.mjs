// Topic-only candidate regression suite; full pinned-toolchain execution pending.
import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createFourBarRun,fourBarSnapshot,fourBarModel,verifyFourBarRun} from '../model.ts';
import {TAU,contains} from '../domain.ts';

const fixtures=JSON.parse(readFileSync(new URL('../draft/fixtures.json',import.meta.url),'utf8'));
const settings=(lengthsSI=[.055,.025,.060,.040],branch=1)=>({lengthsSI,groundIndex:1,inputIndex:2,branch,couplerU:.5,couplerV:0});
const close=(a,b,atol,rtol=1e-8)=>expect(Math.abs(a-b)).toBeLessThanOrEqual(atol+rtol*Math.abs(b));
function eventCoordinate(domain,kind,selection){
  const e=domain.events.find(x=>x.kind===kind&&(selection==='seam'?x.thetaRad===0:selection==='pi'?x.thetaRad===Math.PI:x.thetaRad>0&&x.thetaRad<Math.PI));
  expect(e).toBeDefined();
  return e.thetaRad;
}
function checkPose(query,params){
  if(!query.data)return;
  const d=query.data;
  expect(d.phiRad).toBeGreaterThanOrEqual(-Math.PI);
  expect(d.phiRad).toBeLessThan(Math.PI);
  expect(d.psiRad).toBeGreaterThanOrEqual(-Math.PI);
  expect(d.psiRad).toBeLessThan(Math.PI);
  expect(d.closureResidualM).toBeLessThanOrEqual(1e-9*Math.max(...params.lengthsSI));
  if(query.status==='valid'){
    expect(Math.sign(d.signedMuRad)).toBe(params.branch);
    const AB=[d.B[0]-d.A[0],d.B[1]-d.A[1]],DB=[d.B[0]-d.D[0],d.B[1]-d.D[1]];
    const cross=AB[0]*DB[1]-AB[1]*DB[0],dot=AB[0]*DB[0]+AB[1]*DB[1];
    close(d.muRad,Math.atan2(Math.abs(cross),dot),1e-9);
    close(d.acuteMuRad,Math.min(d.muRad,Math.PI-d.muRad),1e-9);
    close(d.P[0],d.A[0]+params.couplerU*AB[0]-params.couplerV*AB[1],1e-10);
    close(d.P[1],d.A[1]+params.couplerU*AB[1]+params.couplerV*AB[0],1e-10);
  }else if(query.status==='event-limited'){
    expect([0,Math.PI]).toContain(d.muRad);
    expect(d.signedMuRad).toBe(d.muRad);
  }
}
describe('M03 lattice current and historical scientific records',()=>{
  it('retains exact fixture inventories',()=>{
    expect(fixtures.currentCases).toHaveLength(61);
    expect(fixtures.historical.records).toHaveLength(24);
  });
  for(const f of fixtures.currentCases)it(f.id,async()=>{
    const run=await createFourBarRun(f.snapshot),e=f.expected;
    expect(run.result.status).toBe(e.runStatus);
    if(!run.result.data){expect(e.runStatus).toBe('infeasible');return;}
    expect(run.result.data.classification).toBe(e.classification);
    const theta=f.coordinate.kind==='coordinate'?f.coordinate.thetaRad:eventCoordinate(run.result.data.domain,f.coordinate.eventKind,f.coordinate.selection);
    const q=fourBarModel.query(run,theta);
    expect(q.status).toBe(e.query.status);
    if(!['valid','event-limited'].includes(q.status))expect(q.data).toBeUndefined();
    checkPose(q,run.input.parametersSI);
  });
  for(const f of fixtures.historical.records)it(f.id,async()=>{
    const e=f.expected;
    if(e.runStatus==='invalid-input'){expect(fourBarModel.validate(f.input).ok).toBe(false);return;}
    const run=await createFourBarRun(fourBarSnapshot(f.input));
    expect(run.result.status).toBe(e.runStatus);
    if(!run.result.data)return;
    expect(run.result.data.classification).toBe(e.classification);
    const theta=e.query?.status==='event-limited'&&f.thetaRad!==0&&f.thetaRad!==Math.PI?
      eventCoordinate(run.result.data.domain,e.domain.events.find(x=>Math.abs(x.theta-f.thetaRad)<1e-8).kind,'first-half'):f.thetaRad;
    const q=fourBarModel.query(run,theta);
    expect(q.status).toBe(e.query.status);
    checkPose(q,run.input.parametersSI);
  });
});
describe('M03 owner identity and adversaries',()=>{
  it('rejects an off-grid length and unknown field',()=>{
    expect(fourBarModel.validate(settings([.0555,.025,.06,.04])).ok).toBe(false);
    expect(fourBarModel.validate({...settings(),unexpected:true}).ok).toBe(false);
  });
  it('requires regenerated immutable admission for cloned records',async()=>{
    const r=await createFourBarRun(fourBarSnapshot(settings()));
    const clone=JSON.parse(JSON.stringify(r));
    expect(fourBarModel.query(clone,0).status).toBe('invalid-input');
    const regenerated=await verifyFourBarRun(clone);
    expect(regenerated.runId).toBe(r.runId);
    expect(fourBarModel.query(regenerated,0).status).toBe('valid');
    await expect(verifyFourBarRun({...clone,runId:'0'.repeat(64)})).rejects.toThrow();
  });
  it('keeps cursor separate and checks the seam',async()=>{
    const r=await createFourBarRun(fourBarSnapshot(settings()));
    const a=fourBarModel.query(r,0),b=fourBarModel.query(r,TAU);
    expect(a.status).toBe('valid');expect(b.status).toBe('valid');
    expect(a.data.B).toEqual(b.data.B);expect(a.data.P).toEqual(b.data.P);
    expect(fourBarModel.query(r,TAU+1).status).toBe('invalid-input');
  });
  it('does not supply a pose at coincident centres',async()=>{
    const r=await createFourBarRun(fourBarSnapshot(settings([.06,.06,.04,.04])));
    const q=fourBarModel.query(r,0);
    expect(q.status).toBe('underdetermined');expect(q.data).toBeUndefined();
    expect(r.result.data.domain.regularIntervals.some(x=>contains(x,0))).toBe(false);
  });
});
