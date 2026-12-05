import {canonicalJson} from '../../src/shared/scientific-run';
import {snapshot,validateSnapshot} from './model';
export function encodeCase(caseId:string):string{
 const bytes=new TextEncoder().encode(canonicalJson(snapshot(caseId)));
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decodeCase(encoded:unknown):string{
 if(typeof encoded!=='string'||encoded.length<1||encoded.length>2048||!/^[A-Za-z0-9_-]+$/.test(encoded))throw Error('Invalid case link.');
 const binary=atob(encoded.replaceAll('-','+').replaceAll('_','/'));
 const bytes=Uint8Array.from(binary,x=>x.charCodeAt(0)),text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 const input=validateSnapshot(JSON.parse(text));if(encodeCase(input.parametersSI.caseId)!==encoded)throw Error('Noncanonical case link.');
 return input.parametersSI.caseId;
}
