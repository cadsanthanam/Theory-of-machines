// D07 manifest. Preview-only draft built from the draft topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D07",title:"Rotating mass balance: one plane",family:"Dynamics and vibrations",slug:"rotating-mass-balance-one-plane",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Find the unbalance of several masses in one plane, its size and its angle, by adding their m r as vectors, both by components and by drawing the polygon to scale"},{id:"LO2",title:"Find the balance mass at a given radius, or the radius for a given mass, and the angle where it goes (added opposite the unbalance, or removed on the heavy side), and check that the polygon closes"},{id:"LO3",title:"Find the force of the disc on its bearings at a given speed, and predict how it changes when the speed changes"},{id:"LO4",title:"Explain why a disc balanced in this way rests in any position on level knife edges, and find the turning moment gravity gives an unbalanced disc and where it comes to rest"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["balancing","rotor balancing","unbalance","static balance","balance mass","correction mass","single-plane balancing","knife-edge test"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
