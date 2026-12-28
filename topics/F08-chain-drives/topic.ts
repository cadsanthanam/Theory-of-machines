// F08 manifest. Preview-only draft built from the draft topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"F08",title:"Chain drives",family:"Friction and drives",slug:"chain-drives",
  prerequisites:["G01"],
  objectives:[{id:"LO1",title:"Find the pitch-circle diameter of a sprocket from the chain pitch and the number of teeth, and the speed ratio of a chain drive and the driven speed from the tooth numbers, with the sense of rotation"},{id:"LO2",title:"Explain how the pin that carries a chain moves it as the sprocket turns, and calculate the speed of the chain and the movement of its straight part"},{id:"LO3",title:"Choose the number of teeth on a sprocket to meet a stated requirement; estimate a chain's length in whole links and the centre distance that suits it"}],
  difficulty:"introductory",estimatedMinutes:45,synonyms:["chain drive","sprocket","roller chain","chordal action","polygonal action","chain length","pitch circle","speed variation"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
