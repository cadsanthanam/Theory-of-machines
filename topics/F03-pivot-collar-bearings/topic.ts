// F03 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5-F14).
export const metadata = {
  id:"F03",title:"Pivot and collar bearings",family:"Friction and drives",slug:"pivot-collar-bearings",
  prerequisites:["F01"],
  objectives:[{id:"LO1",title:"Say what the uniform-pressure and the uniform-wear assumptions each assume and when each is used; find the pressure on the face under each; and say why uniform wear gives a pressure without limit at the centre of a solid face"},{id:"LO2",title:"Calculate the friction radius, the friction torque and the power lost in a flat pivot, a flat collar (one or several) and a conical pivot, under a named assumption"},{id:"LO3",title:"Compare the two assumptions for the same bearing, say which gives more torque and by how much, and explain why the two meet as the ring gets narrower and differ most for a solid face"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["pivot bearing","collar bearing","thrust collar","conical pivot","friction radius","uniform pressure","uniform wear"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
