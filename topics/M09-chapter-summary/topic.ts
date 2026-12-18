// M09 manifest. Preview-only draft: the Chapter 1 summary topic (owner request of 18 December 2026), not faculty-approved.
// It summarises M01 to M08 tab by tab and adds no model, asset or scientific content of its own (topic SSOT section 1).
export const metadata = {
  id:"M09",title:"Chapter summary: mechanisms at work",family:"Mechanisms",slug:"chapter-summary",
  prerequisites:["M01","M02","M03","M04","M05","M06","M07","M08"],
  objectives:[{id:"LO1",title:"Recall the key idea and rule of each Chapter 1 topic"},{id:"LO2",title:"Match each machine in the plant to the mechanism idea it shows"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["summary","recap","plant walk","chapter review"],modelDependencies:[],contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
