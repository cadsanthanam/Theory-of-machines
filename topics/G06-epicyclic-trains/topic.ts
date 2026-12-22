// G06 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G06",title:"Epicyclic trains",family:"Gears",slug:"epicyclic-trains",
  prerequisites:["G01","G05"],
  objectives:[{id:"LO1",title:"Check that sun, planet and ring fit together, and find the speed of any member with the three-row table"},{id:"LO2",title:"Predict for each held member whether the output is slower, faster or reversed"},{id:"LO3",title:"Solve a train with a double planet, and recognise a locked train, a missing condition and conditions that contradict each other"},{id:"LO4",title:"Find the output torque and the holding torque of an ideal train with one member held (draft objective)"}],
  difficulty:"intermediate",estimatedMinutes:60,synonyms:["epicyclic gear","planetary gear","sun and planet","ring gear","annulus","arm","carrier","tabular method","Willis equation","differential","holding torque"],modelDependencies:[{topicId:"G01",apiVersion:"0.1.0"},{topicId:"G05",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
