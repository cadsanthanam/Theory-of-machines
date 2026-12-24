// V02 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V02",title:"Free damped vibration",family:"Dynamics and vibrations",slug:"free-damped-vibration",
  prerequisites:["V01"],
  objectives:[{id:"LO1",title:"Find the critical damping coefficient and the damping ratio, say which of the three regimes a system is in, and find the damped frequency and period"},{id:"LO2",title:"Find the logarithmic decrement from two measured tops, and from it the damping ratio (exact and short form) and the damping coefficient"},{id:"LO3",title:"Predict the tops of an under-damped motion: the ratio of one to the next, the height of the n-th, and the number of swings to fall to a stated fraction"},{id:"LO4",title:"Compare how the three regimes return to rest, and explain why critical damping is the least damping that returns the mass without a swing past the centre"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["damping","damped vibration","damping ratio","critical damping","logarithmic decrement"],modelDependencies:[{topicId:"V01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
