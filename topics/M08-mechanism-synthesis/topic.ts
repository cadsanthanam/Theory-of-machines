// Static candidate only. Conditional guide lesson has no runtime model dependency.
export const metadata={
 id:"M08",title:"Mechanism synthesis",family:"Mechanisms",slug:"mechanism-synthesis",
 prerequisites:[],objectives:[{id:"LO1",title:"Distinguish design requirements"},{id:"LO2",title:"Construct and calculate fixed pivots"},{id:"LO3",title:"Synthesize two fixed pivots (supplementary)"},{id:"LO4",title:"Judge ordered motion and design limits (supplementary)"}],
 difficulty:"intermediate",estimatedMinutes:55,synonyms:["mechanism synthesis","pivot construction","perpendicular bisector"],ownedModels:[{"modelId":"M08-dyad2-exact","version":"0.4-draft"},{"modelId":"M08-dyad3-exact","version":"0.4-draft"}],modelDependencies:[],contentVersion:"0.4-b04-revised-draft",status:"draft",
 sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"construction-first",visualizationPolicy:"2d-only"
} as const;
export const load=()=>import('./Lab');
export const loadNotebookEvidence=()=>import('./evidence');
