// G07 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G07",title:"Spatial gear types",family:"Gears",slug:"spatial-gear-types",
  prerequisites:["G01"],
  objectives:[{id:"LO1",title:"Choose the kind of gear from the way two shafts lie, and say why"},{id:"LO2",title:"Calculate ω2/ω1 for a helical pair, and its size for a bevel pair and for a worm and wheel"},{id:"LO3",title:"Calculate one angle for each kind: the helix angle that fits a centre distance, the two pitch cone angles, and the lead angle of a worm"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["helical gear","bevel gear","mitre gear","worm","worm wheel","helix angle","pitch cone","lead angle","skew shafts","crossed shafts"],modelDependencies:[{topicId:"G01",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
