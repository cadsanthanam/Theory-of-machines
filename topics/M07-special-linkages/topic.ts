// M07 manifest. Preview-only draft, not faculty-approved. The toggle clamp is the taught and marked linkage; Watt's straight line and steering are unmarked reading (special.ts). No source is approved (chapter SSOT OI-04).
export const metadata = {
  id:"M07",title:"Special linkages",family:"Mechanisms",slug:"special-linkages",
  prerequisites:["M02","M03"],
  objectives:[{id:"LO1",title:"Predict where in its swing a toggle clamp's jaw moves most for the same turn of the handle"},{id:"LO2",title:"Explain why the jaw barely moves as the links come into line, and what the toggle position is"}],
  difficulty:"intermediate",estimatedMinutes:30,synonyms:["toggle clamp","toggle mechanism","toggle position","dead centre","over centre","hold-down clamp","watt linkage","steering"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
