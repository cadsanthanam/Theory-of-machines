// P0 isolated draft candidate; not registered for preview or release.
export const metadata = {
 id:"M04",title:"Single-slider crank inversions",family:"Mechanisms",slug:"single-slider-crank-inversions",
 prerequisites:["M01","M02"],objectives:[
  {id:"LO1",title:"Identify the four inversions and persistent joint pairs"},
  {id:"LO2",title:"Calculate signed positions and stroke"},
  {id:"LO3",title:"Distinguish relative sliding from absolute motion"},
  {id:"LO4",title:"Recognize assembly limits and indeterminate orientations"}
 ],difficulty:"introductory",estimatedMinutes:90,synonyms:["slider crank","RRRP chain","offset slider crank"],
 ownedModels:[{"modelId":"m04-rrrp-position","version":"0.1.0"}],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0-editorial-draft",status:"draft",
 sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load=()=>import('./Lab');
export const loadNotebookEvidence=()=>import('./evidence');
