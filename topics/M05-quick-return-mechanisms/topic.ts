// M05 manifest. Preview-only draft: shaper pilot (chapter SSOT AM-11), not faculty-approved.
// Prerequisites M02 and M04 are not in the preview build yet, so they are listed as refreshers.
export const metadata = {
  id:"M05",title:"Quick-return mechanisms",family:"Mechanisms",slug:"quick-return-mechanisms",
  prerequisites:["M02","M04"],refresherPrerequisites:["M02","M04"],
  objectives:[{id:"LO1",title:"Explain why the cutting stroke takes longer than the return"},{id:"LO2",title:"Relate crank radius to the time ratio"}],
  difficulty:"intermediate",estimatedMinutes:30,synonyms:["shaper","whitworth","crank and slotted lever"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
