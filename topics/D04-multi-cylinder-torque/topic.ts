// D04 manifest. Preview-only draft built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D04",title:"Multi-cylinder torque",family:"Dynamics and vibrations",slug:"multi-cylinder-torque",
  prerequisites:["D05","D02","D01"],
  objectives:[{id:"LO1",title:"Build the combined torque curve of several cylinders by shifting one cylinder's curve by each firing delay and adding, on one declared cycle"},{id:"LO2",title:"Find the firing delays for evenly spaced cylinders (the cycle divided by the number of cylinders) and from a given firing order, and say why the order does not change the combined curve"},{id:"LO3",title:"Compare the fluctuation of energy of one and of several cylinders on an equal basis, the same work per cycle, and explain which waves of the curve survive even spacing"},{id:"LO4",title:"Explain what uneven spacing costs, including cylinders that fire together"}],
  difficulty:"intermediate",estimatedMinutes:40,synonyms:["multi-cylinder engine","firing order","firing interval","combined torque","cylinder phasing","turning moment","torque ripple"],modelDependencies:[{topicId:"D02",apiVersion:"0.1.0"},{topicId:"D05",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"plot-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
