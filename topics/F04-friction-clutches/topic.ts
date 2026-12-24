// F04 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5-F14).
export const metadata = {
  id:"F04",title:"Friction clutches",family:"Friction and drives",slug:"friction-clutches",
  prerequisites:["F01","F03"],
  objectives:[{id:"LO1",title:"Count the pairs of rubbing faces in a single-plate or multi-plate clutch by the rule n_p = n₁ + n₂ − 1, and explain why every pair carries the full spring force"},{id:"LO2",title:"Calculate the torque a plate clutch can carry under a named assumption, say whether it holds, is on the point of slipping or slips at a demanded torque, find the spring force for a wanted torque and the power at a speed, and size a clutch within a pressure limit"},{id:"LO3",title:"Calculate the torque of a cone clutch and the normal force on its face, and explain the gain from the cone's half-angle"},{id:"LO4",title:"Calculate how long a clutch slips, the speed at which the two sides meet and the energy turned to heat, with both sides free or with the engine holding its speed"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["clutch","friction clutch","plate clutch","single-plate clutch","multi-plate clutch","cone clutch","clutch slip"],modelDependencies:[{topicId:"F03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
