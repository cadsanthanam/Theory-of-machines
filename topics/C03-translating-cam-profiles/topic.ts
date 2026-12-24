// C03 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5).
export const metadata = {
  id:"C03",title:"Translating cam profiles",family:"Cams",slug:"translating-cam-profiles",
  prerequisites:["C01","C02"],
  objectives:[{id:"LO1",title:"Build the pitch curve of an in-line or offset translating follower by holding the cam still, carrying the follower round against the rotation and stepping off the displacement at each station, and give a station point's distance from the cam centre"},{id:"LO2",title:"Get the cam from the pitch curve: the pitch curve itself for a knife edge, the curve touching every roller circle for a roller, the curve touching every face line for a flat face; and calculate where the cam touches a roller"},{id:"LO3",title:"Calculate the pressure angle of a knife-edge or roller follower at a stated cam angle, in line or offset; read where it is largest; say what moving the follower line does to each stroke"},{id:"LO4",title:"For a flat face, find how far the touching point moves to each side of the follower's line and the least face width; and decide from Rb + s + s″ whether a flat face can follow the cam at all"}],
  difficulty:"intermediate",estimatedMinutes:1,synonyms:["cam profile","roller follower","flat-faced follower","offset follower","pressure angle","pitch curve"],modelDependencies:[{topicId:"C02",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
