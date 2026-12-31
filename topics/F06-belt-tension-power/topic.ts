// F06 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is an unmeasured planning figure [New], to be replaced by a measured one (SSOT 1.1, 5.5-F28).
export const metadata = {
  id:"F06",title:"Belt tension and power",family:"Friction and drives",slug:"belt-tension-power",
  prerequisites:["F01","F05"],
  objectives:[{id:"LO1",title:"Explain why more wrap gives more grip, use the tension ratio at the point of slipping only, say which pulley slips first, and say whether a pair of tensions is possible"},{id:"LO2",title:"Find the power a belt can carry from its tension limit, speed, wrap and mass, and how many belts a load needs"},{id:"LO3",title:"Use the initial tension to say whether a belt slips, find the range of initial tension that works, and see how the speed of the belt changes the power"},{id:"LO4",title:"Compare a V-belt with a flat belt"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["belt tension","belt power","flat belt","V-belt","angle of wrap","tight side","slack side","centrifugal tension","initial tension","belt friction","belt slip"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
