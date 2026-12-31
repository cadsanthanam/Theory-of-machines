// M08 manifest. Preview-only draft: "Find the pivot", not faculty-approved. Only the two-position pivot case is built; guided four-bar synthesis and the third position wait for validated cases (chapter SSOT OI-04).
export const metadata = {
  id:"M08",title:"Mechanism synthesis",family:"Mechanisms",slug:"mechanism-synthesis",
  prerequisites:["M03","M07"],
  objectives:[{id:"LO1",title:"Find the pivot that carries a rigid blade from one set position to another using the centre lines of the two moves"},{id:"LO2",title:"Explain why a rigid body that turns between two set positions has exactly one pivot, and what a peg off the pivot does"}],
  difficulty:"intermediate",estimatedMinutes:30,synonyms:["find the pivot","perpendicular bisector","two position synthesis","centre of rotation","wiper","pole of a displacement"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
