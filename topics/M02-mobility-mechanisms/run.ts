import {createRun} from '../../src/shared/scientific-run';
import type {Run} from '../../src/shared/scientific-run';
import {mobilityModel,validateSnapshot,snapshot} from './model';
import type {Parameters,MobilityResult} from './model';
export type MobilityRun=Run<Parameters,MobilityResult>;
export const buildRun=(input:unknown)=>createRun(input,validateSnapshot,mobilityModel.solve);
export const runCase=(caseId:string)=>buildRun(snapshot(caseId));
