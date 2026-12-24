// D08 manifest. Preview-only draft built from the draft topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D08",title:"Rotating mass balance: two planes",family:"Dynamics and vibrations",slug:"rotating-mass-balance-two-planes",
  prerequisites:["D07"],
  objectives:[{id:"LO1",title:"Tell from the table of m r and m r × arm, or from the force and couple polygons, whether a shaft is unbalanced, balanced at rest only, or fully balanced"},{id:"LO2",title:"Find the two correction masses and their angles in two chosen planes, taking moments about one of them, with masses between or outside the planes, by components and by drawing the couple polygon and then the force polygon"},{id:"LO3",title:"Find the force of the shaft on each of its two bearings at a given speed, before and after correction"},{id:"LO4",title:"Explain why a correction in one plane leaves the shaft shaking, and why two correction planes at the same place cannot work"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["balancing","rotor balancing","two-plane balancing","dynamic balance","couple polygon","unbalance","balance mass","bearing reactions"],modelDependencies:[{topicId:"D07",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
