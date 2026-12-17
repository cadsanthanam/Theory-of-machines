// M03 manifest. Preview-only draft: the "Turn the crank / Fix a different link / Change a length" experiment, not faculty-approved.
export const metadata = {
  id:"M03",title:"Four-bar chain and inversions",family:"Mechanisms",slug:"four-bar",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Explain how four links transmit motion"},{id:"LO2",title:"Show how link lengths and the fixed link decide which links turn fully"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["four bar","grashof","inversions","crank rocker","double crank"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
