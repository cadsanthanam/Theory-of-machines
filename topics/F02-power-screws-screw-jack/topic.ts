// F02 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5-F18).
export const metadata = {
  id:"F02",title:"Power screws and screw jack",family:"Friction and drives",slug:"power-screws-screw-jack",
  prerequisites:["M01","F01"],
  objectives:[{id:"LO1",title:"Find the lead of a thread from its pitch and number of starts, the mean diameter of a square thread from its outside diameter and pitch, and the lead angle; and describe one turn of the thread as a ramp"},{id:"LO2",title:"Calculate the torque to raise and to lower a load on a square thread, say whether lowering means turning the screw down or holding it back, add the collar's friction, and find the force on the handle"},{id:"LO3",title:"Decide whether a screw holds its load, runs back, or is on the edge, for the thread alone and for the whole jack with its collar; calculate the efficiency; and use the lead angle of best efficiency to explain why a screw that holds its load is less than 50 % efficient"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["power screw","screw jack","square thread","lead angle","self-locking screw","overhauling screw","collar friction","screw efficiency"],modelDependencies:[{topicId:"F01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
