// G04 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G04",title:"Interference and minimum teeth",family:"Gears",slug:"interference-minimum-teeth",
  prerequisites:["G01","G02","G03"],
  objectives:[{id:"LO1",title:"Find the two interference points of a pair of gears, and decide by calculation whether a tooth tip reaches past one of them"},{id:"LO2",title:"Calculate the largest addendum that avoids interference"},{id:"LO3",title:"Calculate the smallest number of pinion teeth for a gear ratio and for a rack, and say which question each number answers"},{id:"LO4",title:"Choose a pair of gears that has no interference and keeps continuous contact, and repair a pair that fails"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["interference","undercutting","undercut","minimum number of teeth","interference point","largest addendum","stub teeth","17 teeth","rack cutter"],modelDependencies:[{topicId:"G01",apiVersion:"0.1.0"},{topicId:"G02",apiVersion:"0.1.0"},{topicId:"G03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
