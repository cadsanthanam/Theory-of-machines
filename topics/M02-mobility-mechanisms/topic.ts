export const metadata = {
 id:"M02",title:"Mobility and mechanisms",family:"Mechanisms",slug:"mobility-mechanisms",
 prerequisites:["M01"],objectives:[{id:"LO1",title:"Identify rigid links and physical joint locations"},{id:"LO2",title:"Convert common pins to binary equivalents"},{id:"LO3",title:"Calculate signed nominal planar mobility"},{id:"LO4",title:"Interpret exceptional constraints and configurations"}],
 difficulty:"introductory",estimatedMinutes:50,synonyms:["planar mobility","Kutzbach criterion","Grübler criterion","multiple joints"],ownedModels:[{"modelId":"planar-mobility-count","version":"0.2.0-draft"}],modelDependencies:[],modelApiVersion:"0.2.0-draft",contentVersion:"0.5.0-editorial-draft",status:"draft",
 sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"calculation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
export const loadNotebookEvidence = () => import("./evidence");
