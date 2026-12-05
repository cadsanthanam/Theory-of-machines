// Pure presentation/learner-response helpers; never used to calculate mobility.
import {anchorsA} from './label-anchors-a';
import {anchorsB} from './label-anchors-b';
import {anchorsC} from './label-anchors-c';
import {caseArtwork,assetUrls,teachingArtwork} from './artwork';
import type {Field} from './lesson';
import type {Response} from './answers';
export interface Marker {kind:'body'|'joint';id:string;label:string;x:number;y:number}
export const anchors:Readonly<Record<string,readonly Marker[]>>=Object.freeze({...anchorsA,...anchorsB,...anchorsC});
// Field is a grouped union; narrow by kind at runtime, never by a guessed answer.
export function selectionFields(fields:readonly Field[]):Field[]{return fields.filter(f=>['body','joint','bodies','joints'].includes(f.kind));}
export function matchesKind(field:Field,kind:Marker['kind']):boolean{return kind==='body'?field.kind==='body'||field.kind==='bodies':field.kind==='joint'||field.kind==='joints';}
export function selectLabel(caseId:string,field:Field,response:Response,kind:Marker['kind'],id:string):Response{
 const a=caseArtwork(caseId);
 const valid=kind==='body'?Object.values(a.bodyLabels).map(String):Object.values(a.jointLabels);
 if(!matchesKind(field,kind)||!valid.includes(id))return response;
 const previous=response[field.key];
 if(field.kind==='bodies'||field.kind==='joints'){
  const current=Array.isArray(previous)?previous:[];
  return {...response,[field.key]:current.includes(id)?current.filter(x=>x!==id):[...current,id]};
 }
 return {...response,[field.key]:previous===id?'':id};
}
export function selected(response:Response,field:Field|undefined,id:string):boolean{
 if(!field)return false;const v=response[field.key];return Array.isArray(v)?v.includes(id):v===id;
}
export function allowFigure(file:string,role:'teaching'|'prompt'|'solution'):boolean{
 if(!Object.hasOwn(assetUrls,file))return false;
 if(role==='prompt')return !Object.hasOwn(teachingArtwork,file);
 if(role==='teaching')return Object.hasOwn(teachingArtwork,file)||['m02-f01.svg','m02-f02.svg','m02-f06.svg'].includes(file);
 return true;
}
