import {readTechnicalProposal} from './p4a-r2-technical-policy.mjs';
const p=readTechnicalProposal();
console.log(JSON.stringify({status:'technical-source-pins-verified',sourceCommit:p.pinnedSourceCommit,sourceTree:p.pinnedSourceTree,unitFiles:p.topics.reduce((n,t)=>n+t.unitSpecs.length,0),admission:'BLOCKED — no rights or runtime admission'},null,2));
