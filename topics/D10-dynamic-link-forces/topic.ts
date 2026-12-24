// D10 manifest. Preview-only draft: built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D10",title:"Dynamic link forces",family:"Dynamics and vibrations",slug:"dynamic-link-forces",
  prerequisites:["M03","K01","K05"],
  objectives:[{id:"LO1",title:"Find the inertia force (−m a_G, acting at the mass centre) and the inertia couple (−I_G α) of each moving link from the accelerations of the four-bar linkage"},{id:"LO2",title:"Draw the free-body diagram of each link and solve for the four pin forces and the driving torque at one crank angle, taking the rocker first"},{id:"LO3",title:"Check the driving torque by a power balance, and find it in the slow-turning limit by virtual work"},{id:"LO4",title:"Predict how the driving torque and the pin forces change with speed, and how the driving torque changes over one turn"}],
  difficulty:"advanced",estimatedMinutes:50,synonyms:["inverse dynamics","joint reactions","inertia force","inertia couple","free-body diagram","pin forces"],modelDependencies:[{topicId:"M03",apiVersion:"0.1.0"},{topicId:"K01",apiVersion:"0.1.0"},{topicId:"K05",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
