// K01 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (see the arrows, collect the arrows, build the triangle); not faculty-approved.
export const metadata = {
  id:"K01",title:"Relative velocity: four-bar",family:"Kinematics",slug:"relative-velocity-four-bar",
  prerequisites:["M03"],
  objectives:[{id:"LO1",title:"State the direction and size of the velocity of a point on a link that turns about a fixed pivot"},{id:"LO2",title:"Build the velocity triangle of a four-bar and read the speeds from it"},{id:"LO3",title:"Explain that doubling the crank speed doubles every velocity and keeps the triangle's shape"},{id:"LO4",title:"Find the velocity of a point on the rod from the velocity image"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["velocity triangle","relative velocity","velocity polygon","four bar velocity"],modelDependencies:[{topicId:"M03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
