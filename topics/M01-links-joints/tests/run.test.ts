import {it,expect} from 'vitest';
import {createHash} from 'node:crypto';
import {canonicalJson,immutableJson,snapshotIdentity} from '../../../src/shared/scientific-run';
import {captureJointEvidence,jointModel,jointSnapshot,validateJointSnapshot} from '../run';
import {home,pose,makeCase,jointKeys,bound,switchDrive} from '../model';
import type {JointCase} from '../model';

it('uses UTF-16 canonical key order including integer keys and UTF-8 SHA-256',async()=>{
  const a={z:-0,'2':2,'10':10,é:['μ',true,null],nested:{b:2,a:1}};
  const text='{"10":10,"2":2,"nested":{"a":1,"b":2},"z":0,"é":["μ",true,null]}';
  expect(canonicalJson(a)).toBe(text);
  const expected=createHash('sha256').update(text,'utf8').digest('hex');
  expect(await snapshotIdentity(a)).toBe(expected);
  expect(await snapshotIdentity({nested:{a:1,b:2},é:['μ',true,null],'10':10,'2':2,z:0})).toBe(expected);
});
it('rejects invalid JSON shapes without invoking accessors or silently dropping keys',()=>{
  const cyclic:Record<string,unknown>={};cyclic.self=cyclic;
  const sparse=Array(2);const extra=Object.assign([1],{extra:true});
  let read=false;const accessor={get x(){read=true;return 1;}};
  for(const bad of [undefined,NaN,Infinity,-Infinity,1n,new Date(),new Map(),sparse,extra,cyclic,
    {x:undefined},{x:()=>1},{[Symbol('x')]:1},Object.defineProperty({},'x',{value:1}),accessor])
    expect(()=>canonicalJson(bad)).toThrow();
  expect(read).toBe(false);
  const src={nested:{a:[-0,2]}},copy=immutableJson(src);
  expect(Object.is(copy.nested.a[0],0)).toBe(true);
  expect(Object.isFrozen(copy.nested.a)).toBe(true);
  src.nested.a[1]=99;expect(copy.nested.a[1]).toBe(2);
});
it('keeps cursor separate from run identity and changes identity on physical configuration change',async()=>{
  const a=await captureJointEvidence(makeCase('H',{gRad:Math.PI/2}));
  const b=await captureJointEvidence(makeCase('H',{gRad:Math.PI}));
  expect(a.run.runId).toBe(b.run.runId);
  expect(a.cursorSI).not.toBe(b.cursorSI);
  expect(a.query.data.pM[2]).toBeCloseTo(.003,12);
  expect(b.query.data.pM[2]).toBeCloseTo(.006,12);
  const c=await captureJointEvidence(makeCase('C',{gRad:Math.PI/2,sM:.015}));
  const d=await captureJointEvidence(makeCase('C',{gRad:Math.PI/2,sM:.016}));
  expect(c.run.runId).not.toBe(d.run.runId);
  const e=await captureJointEvidence(switchDrive(makeCase('C',{gRad:Math.PI/2,sM:.015}),'sM'));
  expect(c.run.runId).not.toBe(e.run.runId);
  expect(c.query.data).toEqual(e.query.data);
});
it('matches the existing pose model at all six closed sweep boundaries and rejects invalid queries',async()=>{
  for(const j of jointKeys){
    const h=home(j),b=bound(j,h.drive);
    for(const q of [-b,0,b]){
      const s={...h,q},capture=await captureJointEvidence(s);
      expect(capture.query.data).toEqual(immutableJson(pose(s)));
      expect(Object.isFrozen(capture.run.input.parametersSI.fixedSI)).toBe(true);
      expect(capture.run.result.status).toBe('valid');
      for(const invalid of [NaN,Infinity,b+1e-6,-b-1e-6])
        expect(jointModel.query(capture.run,invalid).status).toBe('invalid-input');
    }
  }
});
it('rejects unknown snapshot metadata, solver fields and invalid model parameters',async()=>{
  const s=jointSnapshot(home('C'));
  for(const bad of [{...s,extra:1},{...s,topicId:'M02'},{...s,modelVersion:'unknown'},
    {...s,schemaVersion:2},{...s,conventionId:'other'},{...s,solverConfig:{anything:true}},
    {...s,parametersSI:{...s.parametersSI,fixedSI:{sM:Infinity}}},
    {...s,parametersSI:{...s.parametersSI,fixedSI:{sM:.041}}}])
    expect(()=>validateJointSnapshot(bad)).toThrow();
  await expect(captureJointEvidence({...home(),q:NaN})).rejects.toThrow();
  const settings:JointCase=makeCase('C',{gRad:.5,sM:.01});
  const pending=captureJointEvidence(settings);settings.q=1;settings.fixedSI.sM=.02;
  const result=await pending;
  expect(result.cursorSI).toBe(.5);
  expect(result.query.data.pM[2]).toBe(.01);
});
it('solves snapshots of model 0.1.0 under their own version, and refuses a joint that version did not have',async()=>{
  const now=jointSnapshot(home('H')),old={...now,modelVersion:'0.1.0'};
  expect(now.modelVersion).toBe('0.2.0');
  expect(validateJointSnapshot(old).modelVersion).toBe('0.1.0');
  expect(await snapshotIdentity(old)).not.toBe(await snapshotIdentity(now));
  const fixed=jointSnapshot(home('F'));
  expect(validateJointSnapshot(fixed).parametersSI).toEqual({joint:'F',drive:null,fixedSI:{}});
  expect(()=>validateJointSnapshot({...fixed,modelVersion:'0.1.0'})).toThrow(/not part of this model version/);
  expect(()=>validateJointSnapshot({...now,modelVersion:'0.3.0'})).toThrow();
});
it('gives a bolted joint one admissible position only',async()=>{
  const capture=await captureJointEvidence(home('F'));
  expect(capture.run.result).toMatchObject({status:'valid',data:{intervals:[{minSI:0,maxSI:0}]}});
  expect(jointModel.query(capture.run,0).status).toBe('valid');
  for(const q of [1e-9,-1e-9])expect(jointModel.query(capture.run,q).status).toBe('invalid-input');
});
