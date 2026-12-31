// D01 manifest. Preview-only draft: built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D01",title:"Slider-crank forces and torque",family:"Dynamics and vibrations",slug:"slider-crank-forces-torque",
  prerequisites:["M04","K02","K06"],
  objectives:[{id:"LO1",title:"Find the inertia force and the piston effort, with their signs, from the gas load, the reciprocating mass, the crank speed and the crank angle, for a horizontal or an upright engine"},{id:"LO2",title:"Split the piston effort into the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each one acts on"},{id:"LO3",title:"Find the crank torque two ways (crank-pin effort × crank radius, and piston effort × piston travel per radian) and show that they agree; tell driving from resisting torque"},{id:"LO4",title:"Find the crank speed at which the piston effort reverses at a stated angle, and say why there is no such speed at some angles"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["piston effort","crank effort","crank torque","side thrust","gas force","inertia force","engine forces"],modelDependencies:[{topicId:"M04",apiVersion:"0.1.0"},{topicId:"K02",apiVersion:"0.2.0"},{topicId:"K06",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
