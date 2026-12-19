// K05 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (a steady crank still accelerates, two parts at the rocker end, build the acceleration diagram); not faculty-approved.
export const metadata = {
  id:"K05",title:"Four-bar acceleration",family:"Kinematics",slug:"four-bar-acceleration",
  prerequisites:["M03","K01"],
  objectives:[{id:"LO1",title:"State the two parts of the acceleration of a point on a turning link: toward the pivot, ω² r, and along the path, α r"},{id:"LO2",title:"Show with a case that a point can have no speed and still accelerate, and can have steady speed and still accelerate"},{id:"LO3",title:"Build the acceleration diagram of a four-bar and read the turning accelerations of the coupler and the rocker"},{id:"LO4",title:"Explain that at a steady input speed every acceleration grows with the square of that speed"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["acceleration diagram","four bar acceleration","centripetal acceleration","tangential acceleration"],modelDependencies:[{topicId:"K01",apiVersion:"0.1.0"},{topicId:"M03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
