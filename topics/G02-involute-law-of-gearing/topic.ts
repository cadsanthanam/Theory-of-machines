// G02 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G02",title:"Involute and law of gearing",family:"Gears",slug:"involute-law-of-gearing",
  prerequisites:["G01"],
  objectives:[{id:"LO1",title:"Draw an involute from its base circle with a taut string, and calculate a point on it from its roll angle or its radius"},{id:"LO2",title:"State the law of gearing, and find the pitch point, the line of action and the stretch where real teeth touch"},{id:"LO3",title:"Explain why ω2/ω1 stays the same when the shafts move apart, and calculate the new pressure angle and the new length of contact"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["involute","law of gearing","pitch point","line of action","pressure angle","base circle","common normal","centre distance","tooth profile"],modelDependencies:[{topicId:"G01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
