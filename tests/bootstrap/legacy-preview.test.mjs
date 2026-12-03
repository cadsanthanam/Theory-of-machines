import { it,expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
const expected={'preview/index.html':'fbc65bfb84c42061442aae4863b4b85ed31910f4','preview/style.css':'d82192e5dab4f6fc1549a4c42aeac1f225e81c89','preview/app.js':'a1cb4a76d46499ca4d487d258ef6a71c038772f9'};
it('preserves frozen visual preview bytes and verifies 24 retained fixture statuses',()=>{
  for(const [path,blob] of Object.entries(expected)){
    const b=readFileSync(path);
    expect(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')).toBe(blob);
  }
  const src=readFileSync('preview/app.js','utf8');
  expect(src).toMatch(/\bapp\(\);\s*$/);
  const ctx=vm.createContext({});
  vm.runInContext(src.replace(/\bapp\(\);\s*$/,''),ctx);
  const cases=JSON.parse(readFileSync('topics/M03-four-bar/tests/fixtures.json','utf8')).fixtures;
  expect(cases.length).toBe(24);
  for(const k of cases){
    const i=k.input,d=ctx.geometry(i.lengthsSI.map(x=>Math.round(x*1000)),i.groundIndex,i.inputIndex);
    const want=k.expected.query?.status??k.expected.runStatus;
    let t=k.thetaRad;
    if(want==='event-limited'){const e=d.events?.find(e=>Math.abs(e.t-t)<1e-12);if(e)t=e.t;}
    const p=ctx.position(d,t,i.branch,i.couplerU,i.couplerV);
    expect(p.status,k.id).toBe(want);
    if(k.expected.query?.B)for(let j=0;j<2;j++)expect(Math.abs(p.B[j]/1000-k.expected.query.B[j]),k.id).toBeLessThanOrEqual(1e-9);
  }
});
