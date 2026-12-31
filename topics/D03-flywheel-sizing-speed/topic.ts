// D03 manifest. Preview-only draft: built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D03",title:"Flywheel sizing and speed",family:"Dynamics and vibrations",slug:"flywheel-sizing-speed",
  prerequisites:["D02"],
  objectives:[{id:"LO1",title:"Find the flywheel inertia that keeps the speed within a stated total fluctuation, from the fluctuation of energy and the middle speed; and the reverse"},{id:"LO2",title:"Find the highest and lowest speeds and say where in the cycle each occurs"},{id:"LO3",title:"Tell the exact speed curve from the straight-line estimate, and the middle speed from the time-average speed, and say when the difference matters"},{id:"LO4",title:"Recognise a flywheel too light to carry the cycle, and find where the machine stops"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["flywheel","moment of inertia","coefficient of fluctuation of speed","speed fluctuation","stall"],modelDependencies:[{topicId:"D02",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"plot-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
