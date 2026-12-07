export const metadata = {
 id:'M07',title:'Special linkages',family:'Mechanisms',slug:'special-linkages',
 prerequisites:['M02','M03'],refresherPrerequisites:['M02','M03'],
 objectives:[{id:'LO1',title:'Calculate signed path deviation and sampled error'},{id:'LO2',title:'Explain exact straight-line motion by inversion'},{id:'LO3',title:'Calculate the signed ideal toggle force ratio'},{id:'LO4',title:'Calculate ideal steering angles and common turning centre'}],
 difficulty:'intermediate',estimatedMinutes:60,synonyms:['Watt linkage','Peaucellier–Lipkin linkage','toggle','Ackermann steering'],
 modelDependencies:[{topicId:'M03',apiVersion:'1.3.0-draft'}],modelApiVersion:'0.1.0-draft',contentVersion:'0.4.0-editorial-draft',status:'draft',
 sections:['intro','concepts','experiment','solve','assessment','summary'],workspaceLayout:'simulation-first',visualizationPolicy:'2d-only'
} as const;
export const load=()=>import('./Lab');
export const loadNotebookEvidence=()=>import('./evidence');
