export const metadata={
 id:'M06',title:'Double-slider inversions',family:'Mechanisms',slug:'double-slider-inversions',
 prerequisites:['M01','M02'],objectives:[{id:'LO1',title:'Identify the fixed members and joint pairs'},{id:'LO2',title:'Predict trammel loci and signed motion'},{id:'LO3',title:'Calculate Scotch yoke kinematics'},{id:'LO4',title:'Distinguish coupling body rotation, sliding and centre orbit'}],
 difficulty:'intermediate',estimatedMinutes:65,synonyms:['elliptical trammel','Scotch yoke','Oldham coupling','double slider crank chain'],ownedModels:[{"modelId":"m06-trammel","version":"0.1.0"},{"modelId":"m06-yoke","version":"0.1.0"},{"modelId":"m06-oldham","version":"0.1.0"}],modelDependencies:[],modelApiVersion:'0.1.0',contentVersion:'0.3.1-editorial-draft',status:'draft',sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only'
} as const;
export const load=()=>import('./Lab');
export const loadNotebookEvidence=()=>import('./evidence');
