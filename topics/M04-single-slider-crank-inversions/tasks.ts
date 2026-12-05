// M04 P2-R: typed formative response and prescribed case inventory.
// The pinned SSOT and B06 keys are the authority; no generated answers or mastery credit.
import {canonicalJson,immutableJson} from '../../src/shared/scientific-run';
import {radians} from './model';
import type {Parameters,Mode,PositionRun,Event} from './model';
export type Field={label:string;expected:number|string;unit?:'mm'|'deg'|'count';options?:readonly string[]};
export type Selector={qRad:number}|{kind:string;index:number};
export type Case={label:string;parameters:Parameters;selector:Selector;status:'valid'|'infeasible'|'underdetermined'};
const n=(label:string,expected:number,unit:'mm'|'deg'|'count'='mm'):Field=>({label,expected,unit});
const c=(label:string,expected:string,options:readonly string[]):Field=>({label,expected,options});
const links=['L1','L2','L3','L4'];
const pairs=['R12','R23','R34','P41'];
const yn=['Yes','No'];
const end=['Root meeting','Regular dead centre'];
const pairFields=()=>[c('Pair at O','R12',pairs),c('Pair at A','R23',pairs),c('Pair at B','R34',pairs),c('Sliding pair','P41',pairs)];
const coords=(pin:string,x:number,y:number)=>[n(pin+' x',x),n(pin+' y',y)];
export const problemFields:Readonly<Record<string,readonly Field[]>>=immutableJson({
 'M04-P001':[c('Held body','L1',links),...pairFields(),n('Ordinary mobility',1,'count')],
 'M04-P002':[c('Held body','L4',links),c('Translating body','L1',links),...pairFields()],
 'M04-P003':[n('Position at 0°',200),n('Position at 180°',100),n('Stroke',100)],
 'M04-P004':[n('Signed position',95.39392014),n('Stroke',60)],
 'M04-P005':[n('Signed position',119.58260743),n('Stroke',83.00035158)],
 'M04-P006':[n('Positive-root position',125.85568389),n('Negative-root position',-73.89415966),n('Stroke',61.37028646)],
 'M04-P007':[n('Relative travel',141.42135624),...coords('B',0,141.42135624)],
 'M04-P008':[n('Relative travel',73.80831520),...coords('B',-36.90415760,63.91987597)],
 'M04-P009':[n('OB',158.11388301),n('Guide angle',-18.43494882,'deg'),n('Relative stroke',100)],
 'M04-P010':[n('OB',108.16653826),n('Guide angle',-13.89788625,'deg')],
 'M04-P011':[...['L2','L4','L3','L1'].map((v,i)=>c('Panel '+(i+1)+' held body',v,links)),...pairFields(),c('Panels with stationary B','2 and 3',['1 and 4','2 and 3','All four']),c('Can relative sliding change there?','Yes',yn)],
 'M04-P012':[n('Position at 0°',-120),n('Position at 180°',-240),n('Stroke',120),c('0° classification','Regular dead centre',end),c('180° classification','Regular dead centre',end)],
 'M04-P013':[n('Position at 90°',-119.58260743),n('Minimum position',-157.16233646),n('Angle of minimum',169.19307712514,'deg'),n('Maximum position',-74.16198487),n('Angle of maximum',337.97568716296,'deg'),n('Stroke',83.00035158)],
 'M04-P014':[n('OB',200),c('Fixed pins','A and B',['O and A','A and B','O and B']),c('Guide motion','Swings',['Turns fully','Swings'])],
 'M04-P015':[c('Stationary body','L4',links),c('Translating body','L1',links),...coords('O',-124.40306509,0)],
 'M04-P016':[c('(a) Guide motion','Turns fully',['Swings','Turns fully']),n('(a) OB',116.61903790),n('(b) Relative travel',83.68057951),...coords('(b) B',-72.46950765960,41.84028975531)],
 'M04-P017':[c('Assembly at 90°?','No',yn),n('First root-meeting angle',36.869897645844,'deg'),n('Position at meeting',80),c('Why does position exist?','Rod circle touches the guide',['Rod circle misses the guide','Rod circle touches the guide','Crank stops']),c('Regular full cycle?','No',yn)],
 'M04-P018':[n('OB',0),c('Guide direction','Not determined',['0°','180°','Not determined']),c('Regular full cycle?','No',yn)],
 'M04-P019':[
 c('(a) At 90°','Isolated tangent',['Two distinct roots','Isolated tangent','No assembly']),c('(a) Reason','Minimum separation equals rod length',['Rod exceeds maximum separation','Minimum separation equals rod length','Minimum separation exceeds rod length']),c('(a) Regular full turn?','No',yn),
 c('(b) Assembly over a turn','No angle assembles',['Some angles assemble','No angle assembles','All angles assemble']),c('(b) Reason','Minimum separation exceeds rod length',['Minimum separation equals rod length','Minimum separation exceeds rod length','Maximum separation below rod length']),c('(b) Roots meet?','No',yn),c('(b) Regular full turn?','No',yn),
 c('(c) Guide direction','Not determined',['Horizontal','Vertical','Not determined']),c('(c) Reason','O and B coincide',['A and B coincide','O and B coincide','The rod reaches the guide']),c('(c) Regular full turn?','No',yn),
 c('(d) At 0°','Roots meet',['No assembly','Roots meet','Two distinct roots']),c('(d) At 270°','No assembly',['Roots meet','Two distinct roots','No assembly']),c('(d) Whole turn','Partial feasible cycle',['Isolated pose','Partial feasible cycle','No angle assembles','Regular full turn']),c('(d) Reason','Separation equals rod length at 0° and exceeds it at 270°',['Rod is longer than both separations','Separation equals rod length at 0° and exceeds it at 270°','Both separations are zero'])],
 'M04-P020':[n('Relative travel',141.42135624),...coords('O',-141.42135624,0),...coords('A',-141.42135624,50),n('Stroke',100)],
 'M04-P021':[n('Relative travel',84.85281374),...coords('O',-84.85281374,0),...coords('A',-84.85281374,30),n('Stroke',60)]
});
export const activityFields:Readonly<Record<string,readonly Field[]>>=immutableJson({
 'M04-A001':[...['L1','L2','L3','L4'].map((v,i)=>c('Configuration '+(i+1)+' held body',v,links)),...pairFields(),c('What remains unchanged?','Connections and relative travel',['Input angle in every frame','Connections and relative travel','World coordinates']),c('A stationary pin means the whole body is stationary','No',yn)],
 'M04-A002':[...['0°','180°','90°','270°'].map((v,i)=>n('Centered '+v,[200,100,141.42135624,141.42135624][i]!)),n('Centered stroke',100),n('Offset 90°',148.66068747319),n('Offset 270°',126.88577540450),n('Offset outer position',197.73719933285),n('Offset inner position',95.39392014169),n('Offset stroke',102.34327919116),c('What changed?','Vertical separation',['Rod length','Vertical separation','Crank length']),c('Offset extrema occur at','Collinear positions',['Quadratures always','Collinear positions'])],
 'M04-A003':[c('Rod-fixed L4 marker','Turns about B',['Remains fixed','Turns about B']),c('Slider-fixed L4 marker','Remains fixed',['Turns about B','Remains fixed']),c('Slider-fixed translating body','L1',links),c('Stationary B prevents relative sliding','No',yn),c('Why does the floor-frame path differ?','Ground frame changes',['Lengths change','Ground frame changes','All angles are equal'])],
 'M04-A004':[c('First meeting','Valid position; roots coincide',['No assembly','Valid position; roots coincide','Two distinct roots']),c('90° frame case','No assembly',['Regular dead centre','No assembly','Roots meet']),c('Rod coincidence','Guide direction not determined',['Guide direction is zero','Guide direction not determined']),c('Positive projection always means positive x','No',yn)]
});
function cfg(label:string,mode:Mode,r:number,l:number,e:number,branch:1|-1,selector:Selector,status:Case['status']='valid'):Case{return {label,parameters:{mode,r,l,e,branch},selector,status};}
const q=(deg:number):Selector=>({qRad:radians(deg)});
const ev=(kind:string,index=0):Selector=>({kind,index});
const centered=(label:string,mode:Mode,r:number,l:number,deg:number,branch:1|-1=1)=>cfg(label,mode,r,l,0,branch,q(deg));
const regular=(deg:number)=>centered(deg+'°','frame',.05,.15,deg);
const partial=(label:string,selector:Selector,branch:1|-1=1,status:Case['status']='valid')=>cfg(label,'frame',.1,.06,0,branch,selector,status);
const equalRod=(r:number)=>cfg('Coincident anchors','rod',r,r,0,1,q(0),'underdetermined');
export const activityCases:Readonly<Record<string,readonly Case[]>>=immutableJson({
 'M04-A001':[cfg('Frame at 60°','frame',.05,.15,0,1,{qRad:1.0471975511965976}),cfg('Crank at 300°','crank',.05,.15,0,1,{qRad:5.235987755982989}),cfg('Rod comparison','rod',.05,.15,0,1,{qRad:4.481632976514967}),cfg('Slider at 60°','slider',.05,.15,0,1,{qRad:1.0471975511965976})],
 'M04-A002':[...([0,180,90,270].map(regular)),cfg('Raised guide at 90°','frame',.05,.15,.03,1,q(90)),cfg('Raised guide at 270°','frame',.05,.15,.03,1,q(270)),cfg('Outer dead centre','frame',.05,.15,.03,1,ev('stroke-max')),cfg('Inner dead centre','frame',.05,.15,.03,1,ev('stroke-min'))],
 'M04-A003':(['crank','rod','slider'] as const).flatMap(mode=>[90,180].map(deg=>centered(mode+' at '+deg+'°',mode,.05,.15,deg))),
 'M04-A004':[partial('First root meeting',ev('branch-meeting')),partial('90°',q(90),1,'infeasible'),partial('180°, positive root',q(180)),partial('180°, negative root',q(180),-1),equalRod(.06)]
});
export const problemCases:Readonly<Record<string,readonly Case[]>>=immutableJson({
 'M04-P001':[regular(0)],'M04-P002':[centered('Pump at 60°','slider',.05,.15,60)],'M04-P003':[regular(0),regular(180)],
 'M04-P004':[centered('90°','frame',.03,.10,90)],'M04-P005':[cfg('90°','frame',.04,.12,.03,1,q(90)),cfg('Outer dead centre','frame',.04,.12,.03,1,ev('stroke-max')),cfg('Inner dead centre','frame',.04,.12,.03,1,ev('stroke-min'))],
 'M04-P006':[cfg('Positive root','frame',.03,.10,.02,1,q(30)),cfg('Negative root','frame',.03,.10,.02,-1,q(30))],
 'M04-P007':[centered('90°','crank',.05,.15,90)],'M04-P008':[centered('120°','crank',.04,.10,120)],'M04-P009':[centered('90°','rod',.05,.15,90)],'M04-P010':[centered('60°','rod',.03,.12,60)],
 'M04-P011':[cfg('Panel 1','crank',.04,.12,0,1,{qRad:5.497787143782138}),cfg('Panel 2','slider',.04,.12,0,1,{qRad:.7853981633974483}),cfg('Panel 3','rod',.04,.12,0,1,{qRad:4.16493194181745}),cfg('Panel 4','frame',.04,.12,0,1,{qRad:.7853981633974483})],
 'M04-P012':[centered('0°','frame',.06,.18,0,-1),centered('180°','frame',.06,.18,180,-1)],
 'M04-P013':[cfg('90°','frame',.04,.12,.03,-1,q(90)),cfg('Minimum','frame',.04,.12,.03,-1,ev('stroke-min')),cfg('Maximum','frame',.04,.12,.03,-1,ev('stroke-max'))],
 'M04-P014':[centered('180°','rod',.05,.15,180)],'M04-P015':[centered('60°','slider',.04,.11,60)],
 'M04-P016':[centered('Part (a)','rod',.10,.06,90),centered('Part (b)','crank',.04,.12,150)],
 'M04-P017':[partial('90°',q(90),1,'infeasible'),partial('First meeting',ev('branch-meeting'))],'M04-P018':[equalRod(.06)],
 'M04-P019':[cfg('Part (a)','frame',.03125,.046875,.078125,1,q(90)),cfg('Part (b)','frame',.03125,.046875,.079,1,q(90),'infeasible'),equalRod(.0625),cfg('Part (d), 0°','frame',.09375,.046875,.046875,1,q(0)),cfg('Part (d), 270°','frame',.09375,.046875,.046875,1,q(270),'infeasible')],
 'M04-P020':[centered('90°','slider',.05,.15,90)],'M04-P021':[centered('90°','slider',.03,.09,90)]
});
export function checkFields(fields:readonly Field[],responses:readonly string[]):boolean[]{
 return fields.map((f,i)=>{const s=responses[i];if(typeof s!=='string'||!s.trim()||s.length>100)return false;if(typeof f.expected==='string')return s===f.expected;
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s.trim()))return false;
  const v=Number(s);return Number.isFinite(v)&&Math.abs(v-f.expected)<=(f.unit==='count'?0:.1);});
}
export function completeFields(fields:readonly Field[],responses:readonly string[]):boolean{return responses.length===fields.length&&checkFields(fields,responses).every(Boolean);}
export function caseCursor(run:PositionRun,c:Case):{qRad:number;eventId:string|null}|null{
 if(canonicalJson(run.input.parametersSI)!==canonicalJson(c.parameters))return null;
 const d=run.result.status==='valid'||run.result.status==='event-limited'?run.result.data:null;
 if('qRad' in c.selector){const v=c.selector.qRad;return {qRad:v,eventId:d?.events.find(e=>e.qRad===v)?.id??null};}
 const sel=c.selector;
 const matches=d?.events.filter((e:Event)=>e.kinds.includes(sel.kind))??[];
 const e=matches[sel.index];return e?{qRad:e.qRad,eventId:e.id}:null;
}

// Stable objective IDs, including the practice and worked variants.
export const objectiveOf:Readonly<Record<string,string>>=immutableJson(Object.fromEntries([
 ['LO1',[1,2,11]],['LO2',[3,4,5,6,12,13]],['LO3',[7,8,9,10,14,15,16,20,21]],['LO4',[17,18,19]]
].flatMap(([lo,ids])=>(ids as number[]).map(id=>['M04-P'+String(id).padStart(3,'0'),lo as string]))));
