import type { Case } from './session';
export type Block = {kind:'heading';level:2|3|4;text:string}|{kind:'paragraph'|'equation';text:string}|{kind:'list';ordered:boolean;items:string[]}|{kind:'table';headers:string[];rows:string[][]}|{kind:'figure';file:string;alt:string};
export type ContentBlock = {id:string;role:'learner'|'reveal-only';blocks:Block[]};
export type NumericField = {key:string;label:string;unit:string;toSI:number;toleranceSI:number;sign:boolean};
export type ChoiceField = {key:string;label:string;options:string[];correct:string};
export type Problem = {id:string;objective:string;kind:'worked'|'practice'|'assessment';version:string;variant:'fixed';caseId:string;case:Case;fields:NumericField[];choices:ChoiceField[];questionBlock:string;hintsBlock:string;solutionBlock:string};
export type Target = {caseId:string;case:Case;diagnosticOnly:boolean;equalComparison:boolean;label:string};
export type Activity = {id:string;objective:string;title:string;block:string;feedback:string;targets:Target[];blockedComparison:boolean};
