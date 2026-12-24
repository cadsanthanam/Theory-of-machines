// V01 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V01",title:"Free undamped vibration",family:"Dynamics and vibrations",slug:"free-undamped-vibration",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Find the natural frequency in rad/s and in Hz, and the period, from the mass and the stiffness, from the static deflection, or (for a disc on a shaft) from the inertia and the torsional stiffness"},{id:"LO2",title:"Write the motion that follows a given starting displacement and starting velocity, and state its amplitude and the displacement at a given time"},{id:"LO3",title:"Predict how the period changes when the mass or the stiffness changes, and state that it does not change with the size of the swing"},{id:"LO4",title:"Show that the energy passes between the spring and the mass while their sum stays the same, and find the greatest speed and the speed at a given position from it"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["natural frequency","spring and mass","free vibration","simple harmonic motion","torsional vibration"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
