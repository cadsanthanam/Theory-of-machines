// M06 manifest. Preview-only draft: "Trace the path" for the elliptical trammel, Scotch yoke and Oldham coupling, not faculty-approved.
export const metadata = {
  id:"M06",title:"Double-slider inversions",family:"Mechanisms",slug:"double-slider-inversions",
  prerequisites:["M01","M02"],
  objectives:[{id:"LO1",title:"Predict the path traced by a point on an elliptical trammel"},{id:"LO2",title:"Explain how a Scotch yoke and an Oldham coupling convert or carry motion"}],
  difficulty:"intermediate",estimatedMinutes:40,synonyms:["elliptical trammel","scotch yoke","oldham coupling","double slider","ellipse"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
