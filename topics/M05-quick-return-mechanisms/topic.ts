export const metadata={
 id:'M05',title:'Quick-return mechanisms',family:'Mechanisms',slug:'quick-return-mechanisms',
 prerequisites:['M01','M02','M04'],
 objectives:[{id:'LO1',title:'Identify links and distinguish slot motion'},{id:'LO2',title:'Determine actual stroke and timing'},{id:'LO3',title:'Select dimensions for a target ratio'}],
 difficulty:'intermediate',estimatedMinutes:50,synonyms:['shaper','Whitworth','crank and slotted lever','quick return'],
 ownedModels:[{"modelId":"M05-CSL","version":"0.1.0"},{"modelId":"M05-WH","version":"0.1.0"}],modelDependencies:[],modelApiVersion:'0.1.0',contentVersion:'0.1.0-editorial-draft',status:'draft',
 sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only'
} as const;
export const load=()=>import('./Lab');
export const loadNotebookEvidence=()=>import('./evidence');
