export const metadata = {
  id:'M03',title:'Four-bar chain and inversions',family:'Mechanisms',slug:'four-bar',
  prerequisites:['M01','M02'],refresherPrerequisites:['M01','M02'],
  objectives:[{id:'LO1',title:'Identify links, joints and ordinary mobility'},{id:'LO2',title:'Test closure and classify inversions'},{id:'LO3',title:'Interpret reachability and assembly'},{id:'LO4',title:'Interpret transmission angle and coupler path'}],
  difficulty:'introductory',estimatedMinutes:57,synonyms:['four-bar linkage','Grashof','crank-rocker','coupler curve'],
  ownedModels:[{"modelId":"M03-planar-four-bar-exact","version":"1.3.0-draft"}],modelDependencies:[],modelApiVersion:'1.3.0-draft',contentVersion:'0.9.0-draft',status:'draft',
  sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only'
} as const;
export const load=()=>import('./Lab');
export const loadNotebookEvidence=()=>import('./evidence');
