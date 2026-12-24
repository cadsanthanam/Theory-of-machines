// D09 manifest. Preview-only draft built from the draft topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D09",title:"Reciprocating mass balance",family:"Dynamics and vibrations",slug:"reciprocating-mass-balance",
  prerequisites:["M04","K06","D07","D01","D08"],
  objectives:[{id:"LO1",title:"Split the shaking force of one cylinder into its primary (once a turn) and secondary (twice a turn) parts, and say how far the two together are from the exact force"},{id:"LO2",title:"Choose a counterweight share and find the force left along and across the line of stroke, the largest left in any direction, and what the counterweight does not touch"},{id:"LO3",title:"Find the primary and secondary forces and couples of an in-line engine from its crank angles and cylinder spacing, say which are balanced, and compare an engine before and after its cranks are rearranged"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["engine balancing","shaking force","primary and secondary forces","primary and secondary couples","partial balancing","counterweight","in-line engine balance"],modelDependencies:[{topicId:"D01",apiVersion:"0.1.0"},{topicId:"K06",apiVersion:"0.1.0"},{topicId:"D07",apiVersion:"0.1.0"},{topicId:"D08",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
