// K06 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (the piston's acceleration through a turn, the two parts at each stop, the short formula against the exact one); not faculty-approved.
export const metadata = {
  id:"K06",title:"Slider-crank acceleration",family:"Kinematics",slug:"slider-crank-acceleration",
  prerequisites:["M04","K02"],
  objectives:[{id:"LO1",title:"Find the piston's acceleration at a crank angle from the acceleration diagram and from the exact formula"},{id:"LO2",title:"Explain why the acceleration is greatest at the extended stop, and why it is smaller but not zero at the folded stop"},{id:"LO3",title:"Relate zero acceleration to greatest speed"},{id:"LO4",title:"State how far the short formula is from the exact one for a given rod-to-crank ratio"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["piston acceleration","slider acceleration","slider crank acceleration","acceleration diagram slider"],modelDependencies:[{topicId:"K02",apiVersion:"0.1.0"},{topicId:"M04",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
