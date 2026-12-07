export interface CandidateFile {path:string;blob:string}
export interface CandidateSpec extends CandidateFile {titles:string[]}
export interface CandidateTopic {id:string;directory:string;commit:string;scope:string;rightsDecision:{status:'cleared-for-local-review';approvedBy:string;record:string};files:CandidateFile[];browserSpecs:CandidateSpec[];unitSpecs:CandidateSpec[]}
export interface CandidateScope {schema:'tomm-local-candidate';version:2;purpose:'local-review-only';topics:CandidateTopic[]}
export const SCOPE_PATH:string;
export function readCandidateScope(root?:string):CandidateScope;
export function candidateAssetHashes(scope:CandidateScope,root?:string):Set<string>;
export function assertTopicModule(scope:CandidateScope,root:string,id:string):void;
export function sha256(bytes:Uint8Array|string):string;
