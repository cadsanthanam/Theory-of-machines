// V02 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V02",title:"Free damped vibration",family:"Dynamics and vibrations",slug:"free-damped-vibration",
  prerequisites:["V01"],
  objectives:[{id:"LO1",title:"Find the critical damping coefficient and the damping ratio, say which of the three kinds of motion you have, and find the damped frequency and period"},{id:"LO2",title:"Work out the damping of a real system from two tops of its trace"},{id:"LO3",title:"Say how high each top of a lightly damped motion will be, and how many swings it takes to fall to a given fraction"},{id:"LO4",title:"Compare how a light, a critical and a heavy damper bring the mass back to rest, and say which of them swing past the centre"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["damping","damped vibration","damping ratio","critical damping","logarithmic decrement"],modelDependencies:[{topicId:"V01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
