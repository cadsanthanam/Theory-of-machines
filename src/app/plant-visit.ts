import { hasPlantVisit,plantPath,topicPath } from './course-view';

// The visit follows the chapter's eight proposed stations (chapter SSOT PV1, PV8). A station is offered only where a topic
// declares a Plant visit in its manifest (master U1); every other station is listed as coming, never presented as available.
export interface PlantStation { readonly number:number; readonly title:string; readonly topicId?:string }
export const plantStations:readonly PlantStation[]=[
  {number:1,title:'Assembly line',topicId:'M01'},
  {number:2,title:'Fixture bay',topicId:'M02'},
  {number:3,title:'Locomotive shed and beam engine house',topicId:'M03'},
  {number:4,title:'Engine and pump house',topicId:'M04'},
  {number:5,title:'Machine shop',topicId:'M05'},
  {number:6,title:'Drive line and drawing office',topicId:'M06'},
  {number:7,title:'Vehicle bay and fixture shop',topicId:'M07'},
  {number:8,title:'Design office',topicId:'M08'},
];
export const plantMapPath='/plant';
export const stationPath=(s:PlantStation)=>s.topicId?plantPath(s.topicId):undefined;
export const isAvailable=(s:PlantStation)=>hasPlantVisit(s.topicId);
export const availableStations=()=>plantStations.filter(isAvailable);
/** First available station, where the visit starts. Undefined when the build offers no station. */
export const firstStationPath=()=>{const s=availableStations()[0];return s?stationPath(s):undefined;};

/** Topics whose Solved problems section is written. Every other topic's section still says "Draft: not written yet". Kept truthful by tests/scaffold/plant-visit.test.ts, which reads each topic's Lab.tsx. */
export const writtenSolve:readonly string[]=['M01','M02','M03','M04','M05','M06','M07','M08'];
export interface StationExit { readonly label:string; readonly path:string }
/** Where a station's primary Next goes (audit A-17): the topic's Solved problems where they are written, else the next available station, else the station map.
 * Never a page that says "not written yet". Interim until the written sections exist (phase 5 of docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md). */
export function stationExit(topicId:string):StationExit{
  if(writtenSolve.includes(topicId))return {label:'Next: Solved problems',path:topicPath(topicId,'solve')};
  const open=availableStations(),i=open.findIndex(s=>s.topicId===topicId),next=i>=0?open[i+1]:undefined,path=next&&stationPath(next);
  return next&&path?{label:`Next: Station ${next.number}`,path}:{label:'Back to all stations',path:plantMapPath};
}
