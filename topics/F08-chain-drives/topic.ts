// F08 manifest. Preview-only draft built from the draft topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"F08",title:"Chain drives",family:"Friction and drives",slug:"chain-drives",
  prerequisites:["G01"],
  objectives:[{id:"LO1",title:"Find the pitch-circle diameter of a sprocket from the chain pitch and the number of teeth, and the speed ratio of a chain drive and the driven speed from the tooth numbers, with the sense of rotation"},{id:"LO2",title:"Explain why the chain's speed ripples even though the sprocket turns steadily, and calculate the greatest, least and mean chain speed, the rise and fall of the strand and how often the speed ripples"},{id:"LO3",title:"Compare the ripple for different numbers of teeth and choose the least number of teeth for a ripple below a stated figure; estimate a chain's length in whole links and the centre distance that suits it"}],
  difficulty:"introductory",estimatedMinutes:45,synonyms:["chain drive","sprocket","roller chain","chordal action","polygonal action","chain length","pitch circle","speed variation"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
