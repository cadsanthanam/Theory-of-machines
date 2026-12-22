// K02 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (watch the piston's speed, collect the arrows, build the triangle); not faculty-approved.
export const metadata = {
  id:"K02",title:"Slider-crank velocity",family:"Kinematics",slug:"slider-crank-velocity",
  prerequisites:["M04","K01"],
  objectives:[{id:"LO1",title:"Build the velocity triangle of a slider-crank and read the piston speed and the rod's turning speed from it"},{id:"LO2",title:"Say where the piston's speed is zero and where it is greatest, and why the greatest is neither at mid-stroke nor exactly at the quarter turn"},{id:"LO3",title:"Calculate the piston speed from the formula for a given crank angle and speed in rev/min"},{id:"LO4",title:"Calculate the rubbing speed at a pin from its radius and the relative angular speed of the two links it joins"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["piston speed","slider velocity","slider crank velocity","velocity triangle slider"],modelDependencies:[{topicId:"M04",apiVersion:"0.1.0"}],modelApiVersion:"0.2.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
