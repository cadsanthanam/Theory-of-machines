import { describe,expect,it } from 'vitest';
import { availableStations,firstStationPath,plantStations,stationPath } from '../../src/app/plant-visit';
describe('plant visit stations',()=>{
  it('lists the eight proposed stations in chapter order',()=>{
    expect(plantStations.map(s=>s.number)).toEqual([1,2,3,4,5,6,7,8]);
  });
  it('offers a station only where a topic declares one (preview M01 to M07, production none)',()=>{
    const preview=process.env.TOMM_BUILD_MODE==='preview';
    expect(availableStations().map(s=>s.topicId)).toEqual(preview?['M01','M02','M03','M04','M05','M06','M07']:[]);
    expect(firstStationPath()).toBe(preview?'/lab/M01/experiment?sub=plant':undefined);
    expect(stationPath(plantStations[0]!)).toBe('/lab/M01/experiment?sub=plant');
    expect(stationPath(plantStations[7]!)).toBeUndefined(); // station 8 has no topic yet
  });
});
