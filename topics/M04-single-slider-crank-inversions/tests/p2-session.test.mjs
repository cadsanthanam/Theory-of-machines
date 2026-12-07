import {describe,it,expect} from 'vitest';
import {PositionSession,resolveObservation,matchesCase} from '../session.ts';
import {home,radians} from '../model.ts';
import {queryPosition} from '../run.ts';
import {activityCases,activityFields,problemFields,problemCases,objectiveOf,completeFields} from '../tasks.ts';
import {attemptData,guidedData,poseData,inspectNotebookRecord,gridCsv,gridJson} from '../evidence.ts';
import {metadata} from '../topic.ts';
const commit='59e53b0658320aad4fe74b943e684d90d10f8366';
const assistance={hint:false,solution:false,caseOpened:false};
const response=(fields)=>fields.map(f=>String(f.expected));
const record=(kind,note,data)=>({id:'00000000-0000-4000-8000-000000000001',created:'2026-12-05T00:00:00.000Z',topic:metadata.title,kind,note,data});
describe('M04 P2-R teaching and evidence',()=>{
 it('all 21 problem variants require every field with exact qualitative and numeric tolerance checks',async()=>{
  expect(Object.keys(problemFields)).toHaveLength(21);
  for(const [id,fields] of Object.entries(problemFields)){
   expect(problemCases[id].length).toBeGreaterThan(0);expect(objectiveOf[id]).toMatch(/^LO[1-4]$/);
   const values=response(fields);expect(completeFields(fields,values)).toBe(true);expect(completeFields(fields,values.slice(1))).toBe(false);
   for(let i=0;i<fields.length;i++){const wrong=[...values];wrong[i]=typeof fields[i].expected==='number'?String(fields[i].expected+1):'incorrect';expect(completeFields(fields,wrong),id+' field '+i).toBe(false);}
   const data=attemptData(id,values,assistance,commit),row=record('attempt','Formative response: Correct',data);
   expect((await inspectNotebookRecord(row)).summary).toBe('Correct formative response');
   expect(data.independence).toBe('unverified-formative-only');
   await expect(inspectNotebookRecord({...row,data:{...data,correct:false}})).rejects.toThrow();
   await expect(inspectNotebookRecord({...row,data:{...data,independence:'independent'}})).rejects.toThrow();
  }
 },120000);
 it('all 23 prescribed activity records, including diagnostic-only observations, and notebook revalidation',async()=>{
  const counts=[4,8,6,5];let i=0;
  for(const [id,cases] of Object.entries(activityCases)){
   expect(cases).toHaveLength(counts[i++]);const session=new PositionSession(),observations=[];
   for(const c of cases){expect(await session.load(c.parameters,c)).toBe(true);const o=session.record(c);expect(o?.status).toBe(c.status);expect(o).not.toBeNull();const verified=await resolveObservation(o);expect(verified&&matchesCase(verified.run,verified.observation,c)).toBe(true);
    if(c.status!=='valid')expect(session.record()).toBeNull();observations.push(o);session.invalidate();expect(session.record(c)).toBeNull();}
   const data=guidedData(id,id==='M04-A002'?['Initial','Offset']:['Prediction'],observations,response(activityFields[id]),commit,{...assistance,caseOpened:true});
   const row=record('observation','Formative investigation: Correct',data);expect((await inspectNotebookRecord(row)).summary).toBe('Completed formative investigation');
   await expect(inspectNotebookRecord({...row,data:{...data,captures:observations.slice(1)}})).rejects.toThrow();
   const forged=[...observations];forged[0]={...forged[0],runId:'forged'};
   await expect(inspectNotebookRecord({...row,data:{...data,captures:forged}})).rejects.toThrow();
  }
 },180000);
 it('suppresses stale, dirty, playing and unadmitted results; pauses at exact event; supports undo',async()=>{
  const s=new PositionSession();await s.load(home(),0);
  expect(queryPosition(JSON.parse(JSON.stringify(s.run)),0).status).toBe('invalid-input');
  s.editAngle();expect(s.query).toBeNull();expect(s.record()).toBeNull();s.select(0);expect(s.record()?.status).toBe('valid');
  s.play();expect(s.record()).toBeNull();s.pause();
  const p={mode:'frame',r:.1,l:.06,e:0,branch:1};await s.load(p,radians(35));s.play();s.advance(radians(3));expect(s.playing).toBe(false);expect(s.domain.events.some(e=>e.qRad===s.qRad&&e.kinds.includes('branch-meeting'))).toBe(true);
  s.select(radians(90));expect(s.record()).toBeNull();
  const first=s.load(home(),0),second=s.load(p,0);expect(await first).toBe(false);expect(await second).toBe(true);expect(s.run.input.parametersSI.r).toBe(.1);
  expect(await s.undo()).toBe(true);expect(s.run.input.parametersSI.r).toBe(.05);
 },120000);
 it('compact pose evidence re-solves, and full-grid CSV/JSON export refuses a forged position',async()=>{
  const s=new PositionSession();expect(await s.load(home(),radians(45))).toBe(true);const o=s.record(),data=poseData(o,commit),row=record('observation','Paused position',data);
  const shown=await inspectNotebookRecord(row);expect(shown.summary).toBe('Paused position');expect(shown.csvText).toContain('q_rad');
  expect(gridCsv(s.run).split('\r\n').length).toBeGreaterThan(360);const json=JSON.parse(gridJson(s.run,o,commit));expect(json.capture).toEqual(o);
  const forged={...o,pose:{...o.pose,s:123}};expect(()=>gridJson(s.run,forged,commit)).toThrow();await expect(inspectNotebookRecord({...row,data:{...data,observation:forged}})).rejects.toThrow();
 },120000);
});
