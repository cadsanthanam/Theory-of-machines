import {it,expect} from 'vitest';
import {caseQuery,readCaseQuery,CASE_LIMIT} from '../case-link';
import {dyadSnapshot} from '../model';
import {beginConstruction,addChord,setMidpoint,setPerpendicular,selectOffsetCenter,drawCircle} from '../construction';
import {fitDrawing,worldToStage,stageToWorld,transformFrame,STAGE} from '../drawing-frame';
import type {Dyad2} from '../model';
it('exact link round trip preserves full SI, omits cursor and rejects extra or oversized payloads',()=>{
 const s=dyadSnapshot({pointsSI:[[.00000000000000013,.02],[.07,.02]],offsetSI:-.03123456789012345},'M08-dyad2-exact');
 const q=caseQuery(s);expect(q.length).toBeLessThanOrEqual(CASE_LIMIT+1);expect(readCaseQuery(q)).toEqual(s);
 expect(()=>readCaseQuery(q+'&case={}')).toThrow();expect(()=>readCaseQuery(q+'&x=1')).toThrow();
 expect(()=>readCaseQuery('?case='+('a'.repeat(CASE_LIMIT)))).toThrow();expect(()=>caseQuery({...s,cursorSI:0})).toThrow();
});
it('frame uses visible geometry only and a single equal-aspect transform for comparison',()=>{
 const a:Dyad2={pointsSI:[[0,0],[.06,0]],offsetSI:.04},b:Dyad2={...a,offsetSI:-.04};
 const bare=beginConstruction(a),hidden=beginConstruction(b);
 expect(fitDrawing([{parameters:a,construction:bare}])).toEqual(fitDrawing([{parameters:b,construction:hidden}]));
 const make=(p:Dyad2)=>drawCircle(selectOffsetCenter(setPerpendicular(setMidpoint(addChord(beginConstruction(p),p,0,1),p,0),p,0),p,p.offsetSI),p,0);
 const f=fitDrawing([{parameters:a,construction:make(a)},{parameters:b,construction:make(b)}]);
 expect(worldToStage(a.pointsSI[0],f)).toEqual(worldToStage(b.pointsSI[0],f));
 expect(worldToStage([0,0],f)[0]+f.scale*.01).toBeCloseTo(worldToStage([.01,0],f)[0],12);
 expect(worldToStage([0,0],f)[1]-f.scale*.01).toBeCloseTo(worldToStage([0,.01],f)[1],12);
 const z=transformFrame(f,16,[.01,-.02]),point=[.023456,-.054321] as const;
 const back=stageToWorld(worldToStage(point,z),z);expect(back[0]).toBeCloseTo(point[0],14);expect(back[1]).toBeCloseTo(point[1],14);
 for(const p of [a,b]){const c=make(p),circle=c.circle!;for(const q of [[circle.center[0]-circle.radiusM,circle.center[1]-circle.radiusM],[circle.center[0]+circle.radiusM,circle.center[1]+circle.radiusM]] as const){const at=worldToStage(q,f);expect(at[0]).toBeGreaterThanOrEqual(STAGE.left);expect(at[0]).toBeLessThanOrEqual(STAGE.right);expect(at[1]).toBeGreaterThanOrEqual(STAGE.top);expect(at[1]).toBeLessThanOrEqual(STAGE.bottom);}}
});
