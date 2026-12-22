// M04 manifest. Preview-only draft: the in-line, frame-fixed slider-crank (six written sections and the Plant visit engine station), not faculty-approved.
export const metadata = {
  id:"M04",title:"Single-slider crank inversions",family:"Mechanisms",slug:"single-slider-crank-inversions",
  prerequisites:["M01","M02"],
  objectives:[{id:"LO1",title:"Explain how a turning crank drives a sliding piston"},{id:"LO2",title:"Find the stroke and the dead centres of a slider-crank"}],
  difficulty:"intermediate",estimatedMinutes:40,synonyms:["slider crank","piston","engine","stroke","dead centre","reciprocating"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
