// M02 manifest. Preview-only draft: the "How many hands?" and "Count it" experiment, not faculty-approved.
export const metadata = {
  id:"M02",title:"Mobility and mechanisms",family:"Mechanisms",slug:"mobility-mechanisms",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Count links and joints correctly, including the frame and shared pins"},{id:"LO2",title:"Find the nominal mobility and explain what the number means"}],
  difficulty:"introductory",estimatedMinutes:40,synonyms:["degrees of freedom","grubler","kutzbach","mobility"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
