// D02 manifest. Preview-only draft: built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D02",title:"Turning moment and energy",family:"Dynamics and vibrations",slug:"turning-moment-energy",
  prerequisites:["D01"],
  objectives:[{id:"LO1",title:"Find the work done in one cycle and the mean torque of a given torque curve, for a cycle of one turn or two"},{id:"LO2",title:"Find where the torque curve crosses the load line, and say at each crossing whether the stored energy is at a high or a low"},{id:"LO3",title:"Find the fluctuation of energy and its coefficient, by integration and by a running total of areas, with the area scale in radians"},{id:"LO4",title:"Say when a steady fluctuation does not exist, and why"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["turning moment diagram","torque diagram","crank effort diagram","fluctuation of energy","mean torque"],modelDependencies:[{topicId:"D01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"plot-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
