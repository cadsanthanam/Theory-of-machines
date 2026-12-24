// F06 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is an unmeasured planning figure [New], to be replaced by a measured one (SSOT 1.1, 5.5-F28).
export const metadata = {
  id:"F06",title:"Belt tension and power",family:"Friction and drives",slug:"belt-tension-power",
  prerequisites:["F01","F05"],
  objectives:[{id:"LO1",title:"Explain why the tension ratio grows with the angle of wrap, use (T_1 − T_c)/(T_2 − T_c) = e^(μθ) at the point of slipping only, say which pulley slips first, and say whether a given pair of tensions is below the limit, at it, or impossible"},{id:"LO2",title:"Calculate the power a belt can carry from its tension limit, speed, wrap and mass per metre, and the number of belts a load needs"},{id:"LO3",title:"Use the initial tension to decide whether a belt slips at a given load, find the range of initial tension at which a load holds within the tension limit, and find the belt speed that gives the most power and the speed at which none can be sent"},{id:"LO4",title:"Compare a V-belt with a flat belt using the effective coefficient μ / sin β"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["belt tension","belt power","flat belt","V-belt","angle of wrap","tight side","slack side","centrifugal tension","initial tension","belt friction","belt slip"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
