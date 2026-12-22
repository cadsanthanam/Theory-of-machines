// K03 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (split the pin's speed, pass it on, cut and return); not faculty-approved.
export const metadata = {
  id:"K03",title:"Compound linkage velocity",family:"Kinematics",slug:"compound-linkage-velocity",
  prerequisites:["M05","K01","K02"],
  objectives:[{id:"LO1",title:"Carry velocity through a six-link mechanism in the right order: start at the driving link, and move on only to a point whose velocity can be fixed by two known directions"},{id:"LO2",title:"At a block sliding in a slot, split the pin's velocity into a part along the slot and a part across it, which turns the slotted link"},{id:"LO3",title:"Find the ram's velocity at a given crank angle and compare the greatest cutting and return speeds"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["quick return velocity","shaper velocity","slotted lever velocity","ram velocity"],modelDependencies:[{topicId:"M05",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
