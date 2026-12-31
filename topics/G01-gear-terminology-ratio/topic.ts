// G01 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G01",title:"Gear terminology and ratio",family:"Gears",slug:"gear-terminology-ratio",
  prerequisites:["M01"],
  objectives:[{id:"LO1",title:"Name the pitch, base, tip and root circles and the pitch point, and calculate the pitch diameter, circular pitch and base pitch"},{id:"LO2",title:"Calculate ω2/ω1 with its sign and the speed of the driven gear, for an external and an internal pair"},{id:"LO3",title:"Calculate the centre distance, and decide whether two gears can mesh"},{id:"LO4",title:"Choose whole tooth counts for a given ratio and centre distance, or show that none exist"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["gears","spur gear","gear ratio","velocity ratio","module","pitch circle","centre distance","internal gear","ring gear"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
