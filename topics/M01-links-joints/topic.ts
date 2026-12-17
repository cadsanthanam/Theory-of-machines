export const metadata = {
  id:"M01",title:"Links, joints and constrained motion",family:"Mechanisms",slug:"links-joints",
  prerequisites:[],objectives:[{id:"LO1",title:"Identify links and chains"},{id:"LO2",title:"Classify joint freedoms"},{id:"LO3",title:"Explain constraints and contact"},{id:"LO4",title:"Compare screw and cylindrical motion"}],
  difficulty:"introductory",estimatedMinutes:75,synonyms:["kinematic pairs","degrees of freedom"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.2.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");

export const loadNotebookEvidence = () => import('./evidence');
