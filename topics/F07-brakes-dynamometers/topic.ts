// F07 manifest. Preview-only draft from the topic specification (revision 0.5); not reviewed, not faculty-approved.
// estimatedMinutes is an unmeasured planning figure [New], to be replaced by a measured one (SSOT 1.1, 5.5-F20).
export const metadata = {
  id:"F07",title:"Brakes and dynamometers",family:"Friction and drives",slug:"brakes-dynamometers",
  prerequisites:["F01","F06"],
  objectives:[{id:"LO1",title:"Say which way friction acts on a brake block and on the drum, and find the braking torque, the force on the lever and the rate at which heat is made"},{id:"LO2",title:"Say when friction helps the lever, and find when a brake grips by itself"},{id:"LO3",title:"Find which end of a simple band brake is tight, and find the tensions, the braking torque and the pull on the lever"},{id:"LO4",title:"Find the torque and the power taken by a rope brake from its two readings and the speed, and say what the readings tell about the rope's grip"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["brakes","block brake","shoe brake","band brake","rope brake","dynamometer","braking torque","self-energising brake","self-locking","brake power"],modelDependencies:[{topicId:"F06",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
