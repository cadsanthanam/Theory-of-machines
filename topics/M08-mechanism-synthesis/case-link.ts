// Input-only case links; no answer, learner data, score, cursor or remote URL execution.
import {canonicalJson} from '../../src/shared/scientific-run';
import {validateDyadSnapshot} from './model';
import type {DyadSnapshot} from './model';
export const CASE_LIMIT=2048;
export function caseQuery(raw:unknown):string{
 const input=validateDyadSnapshot(raw);
 const encoded=new URLSearchParams({case:canonicalJson(input)}).toString();
 if(encoded.length>CASE_LIMIT)throw Error('Case link exceeds its size limit. Use JSON instead.');
 return '?'+encoded;
}
export function readCaseQuery(search:string):DyadSnapshot|null{
 if(search.length>CASE_LIMIT+1)throw Error('Case link exceeds its size limit.');
 const params=new URLSearchParams(search);
 if(!params.has('case'))return null;
 if(params.getAll('case').length!==1||[...params.keys()].some(k=>k!=='case'))throw Error('Invalid case link.');
 const raw:unknown=JSON.parse(params.get('case')!);
 return validateDyadSnapshot(raw);
}
