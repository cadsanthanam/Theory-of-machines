// D11 manifest. Preview-only draft built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D11",title:"Governors",family:"Dynamics and vibrations",slug:"governors",
  prerequisites:["M01","F01"],
  objectives:[{id:"LO1",title:"Find the equilibrium speed of a Watt and a Porter governor at a given ball radius, and the range and sensitiveness over its travel"},{id:"LO2",title:"Find the speeds at which sleeve friction lets the sleeve start to rise and to fall at a given radius, and the dead band between them"},{id:"LO3",title:"Find the spring forces and stiffness that make a Hartnell governor run at two stated speeds at two radii, and say whether a given spring setting is stable, isochronous or unstable"},{id:"LO4",title:"Say how a governor differs from a flywheel, and choose the right one for a described speed problem"}],
  difficulty:"advanced",estimatedMinutes:50,synonyms:["governor","centrifugal governor","Watt governor","Porter governor","Hartnell governor","sensitiveness","isochronism","speed regulation"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
