// C02 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5).
export const metadata = {
  id:"C02",title:"Follower motion laws",family:"Cams",slug:"follower-motion-laws",
  prerequisites:["C01"],
  objectives:[{id:"LO1",title:"Read a displacement diagram (lift, angle of rise, dwells, angle of return) and turn any cam angle into a time at a stated cam speed, in rev/min or rad/s"},{id:"LO2",title:"For a named law on a rise or a return, calculate the displacement, velocity and acceleration at a stated cam angle, with signs, and the largest velocity and acceleration of the stroke"},{id:"LO3",title:"Say where a program has a jump in velocity, in acceleration or in jerk, how big the jump is, and what it means for the next quantity up (a jump in velocity makes the acceleration not a finite number; a jump in acceleration makes the jerk not a finite number)"},{id:"LO4",title:"Rank the four laws for one stroke by largest velocity and largest acceleration from their shape factors, say which have no jump, and say how the peaks change with cam speed and stroke angle"}],
  difficulty:"intermediate",estimatedMinutes:1,synonyms:["motion law","displacement diagram","simple harmonic motion","cycloidal motion","uniform acceleration","jerk"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
