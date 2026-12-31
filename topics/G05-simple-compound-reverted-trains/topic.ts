// G05 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G05",title:"Simple, compound, reverted trains",family:"Gears",slug:"simple-compound-reverted-trains",
  prerequisites:["G01"],
  objectives:[{id:"LO1",title:"Calculate the signed train value and the speed of every shaft of a simple and of a compound train"},{id:"LO2",title:"Explain what an idler changes and what it does not change"},{id:"LO3",title:"State and test the condition for a reverted train, with one module and with two"},{id:"LO4",title:"Choose whole tooth counts within limits for a required train value, or show that none exist"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["gear train","train value","idler","compound train","reverted train","gearbox","coaxial shafts"],modelDependencies:[{topicId:"G01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
