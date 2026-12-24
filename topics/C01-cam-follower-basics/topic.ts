// C01 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5).
export const metadata = {
  id:"C01",title:"Cam/follower basics",family:"Cams",slug:"cam-follower-basics",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Describe any follower in three independent words: how it moves (slides or swings), what touches the cam (knife edge, roller or flat face) and, for a sliding follower, where its line lies (in line, or offset by a stated distance to a stated side)"},{id:"LO2",title:"On a drawing, name the trace point, base circle, prime circle, pitch curve and cam profile, and calculate base, prime and pitch-circle radii of a disc cam (prime radius = base radius + roller radius)"},{id:"LO3",title:"Explain, with one cam and three followers, that the follower's motion is set by the path of its trace point (the pitch curve) and not by the cam's edge alone; and find the lift and the cam angle of the rise from one turn, in line and offset"}],
  difficulty:"introductory",estimatedMinutes:1,synonyms:["cam","follower","disc cam","base circle","prime circle","pitch curve","trace point"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
