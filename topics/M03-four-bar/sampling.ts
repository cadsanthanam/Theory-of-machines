// Sample the owner, not a second position solver. Preserve separated regular components.
import {fourBarModel} from './model';
import type {FourBarRun,FourBarQuery} from './model';
import type {Outcome} from '../../src/shared/scientific-run';
import {TAU,contains} from './domain';
import {degree} from './session';
export type Sample={thetaRad:number;query:Outcome<FourBarQuery>;component:number|null};
const bits=new DataView(new ArrayBuffer(8));
function adjacent(t:number,dir:1|-1){bits.setFloat64(0,t);bits.setBigUint64(0,bits.getBigUint64(0)+BigInt(dir));return bits.getFloat64(0);}
export function sampleRun(run:FourBarRun,step:1|.5|.25=1):Sample[]{
  if(![1,.5,.25].includes(step))throw Error('Unsupported sampling grid');
  if(run.result.status!=='valid'&&run.result.status!=='event-limited')return [];
  const d=run.result.data.domain,events=d.events.flatMap(e=>e.thetaRad===0?[0,TAU]:[e.thetaRad]);
  const coordinates=new Set<number>();
  for(let i=0;i<=360/step;i++){
    const t=i===360/step?TAU:i*step*degree;
    coordinates.add(events.find(e=>Math.abs(e-t)<=1e-12&&t!==0&&t!==TAU)??t);
  }
  for(const e of events)coordinates.add(e);
  for(const [a,b] of d.candidateIntervals){
    coordinates.add(a);coordinates.add(b);
    const cut=[a,...events.filter(e=>e>a&&e<b),b];
    for(let i=1;i<cut.length;i++)coordinates.add((cut[i-1]!+cut[i]!)/2);
  }
  for(const i of d.regularIntervals){coordinates.add(i.startRad);coordinates.add(i.endRad);coordinates.add((i.startRad+i.endRad)/2);if(i.startRad>0)coordinates.add(adjacent(i.startRad,-1));if(i.endRad<TAU)coordinates.add(adjacent(i.endRad,1));}
  if(coordinates.size>(step===1?400:1500))throw Error('Sampling cap exceeded');
  return [...coordinates].sort((a,b)=>a-b).map(thetaRad=>{
    const query=fourBarModel.query(run,thetaRad),component=d.regularIntervals.findIndex(i=>contains(i,thetaRad));
    return {thetaRad,query,component:query.status==='valid'&&component>=0?component:null};
  });
}
export function regularSegments(rows:readonly Sample[]):Sample[][]{
  const segments:Sample[][]=[];let previous:Sample|undefined;
  for(const row of rows){
    if(row.component===null){previous=undefined;continue;}
    if(!previous||previous.component!==row.component)segments.push([]);
    segments[segments.length-1]!.push(row);previous=row;
  }
  return segments;
}
