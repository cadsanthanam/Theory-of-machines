// C04 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5).
export const metadata = {
  id:"C04",title:"Oscillating roller cam",family:"Cams",slug:"oscillating-roller-cam",
  prerequisites:["C01","C02"],
  objectives:[{id:"LO1",title:"From the pivot distance, arm length and prime radius find the arm's starting direction; from a swing find where the roller's centre is, how far it is from the cam centre and how far it has travelled along its arc; and give the arm's angular velocity and acceleration at a declared cam speed"},{id:"LO2",title:"Build the pitch curve by carrying the pivot round its circle against the rotation and striking the arm's arc at each station; move in by the roller radius along the normal for the cam; and say from the pitch curve's smallest convex radius whether the roller can follow"},{id:"LO3",title:"Calculate the pressure angle of the swinging roller (between the push on the roller and the way its centre can move, at right angles to the arm) at a stated cam angle; read where it is largest; compare rise with return and one direction of turning with the other; and give its value on a dwell"},{id:"LO4",title:"Set out a swing sequence that meets a stated arc travel and a stated limit on pressure angle, by checking offered swings or stroke angles"}],
  difficulty:"intermediate",estimatedMinutes:1,synonyms:["swinging follower","oscillating follower","rocker arm","roller follower","pitch curve","pressure angle"],modelDependencies:[{topicId:"C02",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
