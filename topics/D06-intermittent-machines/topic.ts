// D06 manifest. Preview-only draft: built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D06",title:"Intermittent machines",family:"Dynamics and vibrations",slug:"intermittent-machines",
  prerequisites:["D02","D03"],
  objectives:[{id:"LO1",title:"Find the energy of one operation from the force and the distance, or take it as given"},{id:"LO2",title:"Find the motor power from the energy per operation and the cycle time, and the motor's share of the energy during the operation"},{id:"LO3",title:"Find the energy the flywheel gives during the operation, and the inertia for an allowed fall of speed"},{id:"LO4",title:"Find the speed after the operation and the time to recharge, and recognise a flywheel or a motor too small for the duty"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["punching press","riveting machine","shearing machine","press flywheel","duty cycle"],modelDependencies:[{topicId:"D02",apiVersion:"0.1.0"},{topicId:"D03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"plot-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
