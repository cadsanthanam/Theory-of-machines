// D12 manifest. Preview-only draft built from the topic specification; not reviewed, not faculty-approved.
// The specification says 2d-primary with an optional 3D view; no 3D view is built or approved, so the policy here is 2d-only (SSOT 5.5-F25).
export const metadata = {
  id:"D12",title:"Gyroscopic effects",family:"Dynamics and vibrations",slug:"gyroscopic-effects",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Find the size of the gyroscopic couple, I ω Ω, for a rotor whose spin axis is turned, and the steady precession rate, m g d/(I ω), of a spinning wheel held level at one end"},{id:"LO2",title:"Find the direction of the couple on the rotor from Ω × H, state the couple on the frame as its opposite, and predict how both change when the spin or the turn is reversed"},{id:"LO3",title:"Say, in the vehicle's own words, what a turning or pitching ship or a turning or climbing aircraft does because of its rotor (the bow or nose rises, falls, or swings to port or to starboard)"},{id:"LO4",title:"Find the extra bearing forces that the couple makes on a rotor carried in two bearings, with their directions, and the total load on each bearing with the rotor's weight"}],
  difficulty:"advanced",estimatedMinutes:50,synonyms:["gyroscope","gyroscopic couple","precession","angular momentum","reactive couple","spinning rotor","bearing forces"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
