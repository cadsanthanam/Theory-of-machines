// F07 manifest. Preview-only draft from the topic specification (revision 0.5); not reviewed, not faculty-approved.
// estimatedMinutes is an unmeasured planning figure [New], to be replaced by a measured one (SSOT 1.1, 5.5-F20).
export const metadata = {
  id:"F07",title:"Brakes and dynamometers",family:"Friction and drives",slug:"brakes-dynamometers",
  prerequisites:["F01","F06"],
  objectives:[{id:"LO1",title:"For a single block brake, say which way friction acts on the block and on the drum for each direction of rotation, and calculate the braking torque, the force at the lever and the heat rate"},{id:"LO2",title:"Say when friction helps the lever (the brake is self-energising) and find the condition at which the brake grips by itself (self-locking)"},{id:"LO3",title:"For a simple band brake, find the tight end from the direction of rotation, and calculate the tensions, the braking torque and the pull on the lever"},{id:"LO4",title:"Calculate the torque and the power absorbed by a rope-brake dynamometer from its two readings and the speed, and say what the readings tell about the rope's grip"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["brakes","block brake","shoe brake","band brake","rope brake","dynamometer","braking torque","self-energising brake","self-locking","brake power"],modelDependencies:[{topicId:"F06",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
