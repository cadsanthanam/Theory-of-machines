import { hasPlantVisit,plantPath } from './course-view';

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
