// V05 manifest. Preview-only draft built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V05",title:"Two-DOF vibration",family:"Dynamics and vibrations",slug:"two-dof-vibration",
  prerequisites:["V01","V02","V03"],
  objectives:[{id:"LO1",title:"Write the two equations of motion of two masses joined by springs, and find the two natural frequencies from the frequency equation"},{id:"LO2",title:"Find the shape that goes with each frequency, say which is in step and which opposite, and locate the node"},{id:"LO3",title:"Write a free motion as the sum of the two modes, and explain the passing of the swing from one mass to the other"},{id:"LO4",title:"Explain how a tuned absorber holds a machine still at one speed, find its spring and mass, and name the two new resonances it brings"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["two degrees of freedom","coupled masses","mode shapes","node","tuned absorber","dynamic vibration absorber","two rotors"],modelDependencies:[{topicId:"V01",apiVersion:"0.1.0"},{topicId:"V03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
