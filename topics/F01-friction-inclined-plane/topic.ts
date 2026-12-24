// F01 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5-F30).
export const metadata = {
  id:"F01",title:"Friction and inclined plane",family:"Friction and drives",slug:"friction-inclined-plane",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Decide whether a block on a plane is held, on the point of slipping, or sliding, and give the size and direction of the friction force in each case (and the acceleration when it slides)"},{id:"LO2",title:"Find the force that starts a block up the plane and the force that just holds it, for a force along the plane, at an angle to it, or horizontal"},{id:"LO3",title:"Use the friction angle to state the steepest slope a block stays on and the direction of pull that needs the least force"}],
  difficulty:"introductory",estimatedMinutes:45,synonyms:["friction","inclined plane","ramp","static friction","sliding friction","friction angle","angle of repose"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
