import { describe,expect,it } from 'vitest';
import { readFileSync,readdirSync } from 'node:fs';
import { availableStations,firstStationPath,plantMapPath,plantStations,stationExit,stationPath,writtenSolve } from '../../src/app/plant-visit';
describe('plant visit stations',()=>{
  it('lists the eight proposed stations in chapter order',()=>{
    expect(plantStations.map(s=>s.number)).toEqual([1,2,3,4,5,6,7,8]);
  });
  it('offers a station only where a topic declares one (preview M01 to M08, production none)',()=>{
    const preview=process.env.TOMM_BUILD_MODE==='preview';
    expect(availableStations().map(s=>s.topicId)).toEqual(preview?['M01','M02','M03','M04','M05','M06','M07','M08']:[]);
    expect(firstStationPath()).toBe(preview?'/lab/M01/experiment?sub=plant':undefined);
    expect(stationPath(plantStations[0]!)).toBe('/lab/M01/experiment?sub=plant');
    expect(stationPath(plantStations[7]!)).toBe('/lab/M08/experiment?sub=plant');
  });
  it('a station\'s Next never leads to a section that is not written yet (audit A-17)',()=>{
    const preview=process.env.TOMM_BUILD_MODE==='preview';
    // The list of written Solved problems is checked against the topic folders: a Lab.tsx that still says "not written yet" must not be on it, and M01 (written) must be.
    const dirs=readdirSync('topics').filter(d=>/^M0[1-8]-/.test(d));
    expect(dirs).toHaveLength(8);
    for(const dir of dirs){
      const id=dir.slice(0,3),unwritten=readFileSync(`topics/${dir}/Lab.tsx`,'utf8').includes('not written yet');
      expect(writtenSolve.includes(id),`${id} Solved problems written`).toBe(!unwritten);
    }
    expect(stationExit('M01')).toEqual({label:'Next: Solved problems',path:'/lab/M01/solve'});
    expect(stationExit('M02')).toEqual({label:'Next: Solved problems',path:'/lab/M02/solve'});
    expect(stationExit('M03')).toEqual({label:'Next: Solved problems',path:'/lab/M03/solve'});
    expect(stationExit('M04')).toEqual({label:'Next: Solved problems',path:'/lab/M04/solve'});
    expect(stationExit('M05')).toEqual({label:'Next: Solved problems',path:'/lab/M05/solve'});
    expect(stationExit('M06')).toEqual({label:'Next: Solved problems',path:'/lab/M06/solve'});
    for(const [id,n] of [['M07',8]] as const){
      // In preview the next station is open; in production no station is offered, so the exit falls back to the map.
      expect(stationExit(id)).toEqual(preview?{label:`Next: Station ${n}`,path:`/lab/M0${n}/experiment?sub=plant`}:{label:'Back to all stations',path:plantMapPath});
    }
    expect(stationExit('M08')).toEqual({label:'Next: Solved problems',path:'/lab/M08/solve'});
    // Every exit is one of three kinds: a written Solved problems page, a station, or the station map.
    for(const s of plantStations){
      const id=s.topicId!,path=stationExit(id).path;
      expect(path===plantMapPath||path.endsWith('?sub=plant')||(writtenSolve.includes(id)&&path===`/lab/${id}/solve`),`${id} exit ${path}`).toBe(true);
    }
  });
});
