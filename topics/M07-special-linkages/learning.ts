import {admitted,sameCase} from './session';
import type {Capture,Case} from './session';
import {query} from './model';
import type {SpecialRun,Pose} from './model';
import type {Problem,Target} from './lesson-types';
export const CONTENT_VERSION='0.4.0-editorial-draft';
export function targetMatches(target:Target,capture:Capture,equalComparison:boolean):boolean{
 if(target.equalComparison!==equalComparison||!sameCase(target.case,{parameters:capture.run.input.parametersSI,q:capture.cursorSI})||!admitted(capture.run.result))return false;
 return target.diagnosticOnly?capture.query.status==='underdetermined':admitted(capture.query);
}
function quantity(pose:Pose,key:string):number|null{
 const n=pose.quantities[key];if(n)return n.status==='valid'?n.valueSI:null;
 const [anchor,axis]=key.split('.');if(anchor&&axis&&(axis==='x'||axis==='y'))return pose.anchors[anchor]?.[axis==='x'?0:1]??null;
 return null;
}
export type Check = {kind:'blocked'|'incomplete'|'correct'|'incorrect';message:string;fieldResults:boolean[];formative:true};
export function grade(problem:Problem,values:readonly string[],run:SpecialRun|null,cursor:number):Check{
 const result=(kind:Check['kind'],message:string,fieldResults:boolean[]=[]):Check=>({kind,message,fieldResults,formative:true});
 const current:Case|undefined=run?{parameters:run.input.parametersSI,q:cursor}:undefined;
 if(!run||!current||!sameCase(problem.case,current)||!admitted(run.result))return result('blocked','The exact problem case is not available.');
 if(run.result.status==='valid'&&run.result.data.mode==='W'&&run.result.data.samplingNotice&&problem.fields.some(f=>f.key==='E'||f.key==='S'))return result('blocked','The sampled maximum needs further resolution.');
 const pose=query(run,cursor);if(pose.status!=='valid')return result('blocked','The problem does not have a valid regular result.');
 if(values.length!==problem.fields.length+problem.choices.length||values.some(v=>typeof v!=='string'||!v.trim()||v.length>200))return result('incomplete','Complete each response before checking.');
 const numeric=problem.fields.map((field,i)=>{
  const text=values[i]!.trim();if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text))return false;
  const actual=Number(text)*field.toSI,expected=quantity(pose.data,field.key);
  return expected!==null&&Number.isFinite(actual)&&Math.abs(actual-expected)<=field.toleranceSI&&(!field.sign||expected===0||Math.sign(actual)===Math.sign(expected));
 });
 const choices=problem.choices.map((choice,i)=>values[problem.fields.length+i]===choice.correct),all=[...numeric,...choices];
 return result(all.every(Boolean)?'correct':'incorrect',all.every(Boolean)?'Correct. Your calculation and selections agree with the ideal geometry.':'Check the units, signs and reasoning. Use a hint and try again.',all);
}
