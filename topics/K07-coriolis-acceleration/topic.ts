// K07 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (which way it points, where the 2 comes from, find it in the shaper); not faculty-approved.
export const metadata = {
  id:"K07",title:"Coriolis acceleration",family:"Kinematics",slug:"coriolis-acceleration",
  prerequisites:["K03","K05"],
  objectives:[{id:"LO1",title:"Say when a Coriolis part exists (a point sliding along a link that is turning) and when it is zero"},{id:"LO2",title:"Give its size, 2 ω s, and its direction: the sliding velocity turned through a quarter turn in the sense of ω"},{id:"LO3",title:"Write the acceleration of a sliding point as four parts and their sum and complete the acceleration diagram of the crank and slotted lever"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["coriolis","coriolis component","sliding on a rotating link","rotating slot acceleration"],modelDependencies:[{topicId:"K03",apiVersion:"0.1.0"},{topicId:"M05",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
