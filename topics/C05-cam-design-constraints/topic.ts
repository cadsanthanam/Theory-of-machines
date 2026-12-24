// C05 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5).
export const metadata = {
  id:"C05",title:"Cam design constraints",family:"Cams",slug:"cam-design-constraints",
  prerequisites:["C02","C03","C04"],
  objectives:[{id:"LO1",title:"Read the largest pressure angle of each stroke against a stated limit, and bring an over-limit stroke under it by a larger base circle, an offset, a longer stroke, another roller or another law, saying what each change costs"},{id:"LO2",title:"Test a cam for undercutting: compare the pitch curve's smallest convex radius with the roller radius (the cam's radius there is their difference), name the pointed and undercut cases, use the nose formula ρ = r²/(r − s″), and for a flat face check that Rb + s + s″ stays positive"},{id:"LO3",title:"Find the least base circle that meets a pressure-angle limit and the least that avoids undercutting, say which rule governs, and give the answer as a whole millimetre"},{id:"LO4",title:"Compare laws by peak velocity, acceleration and jerk, choose one with no step in acceleration, and state its price in pressure angle and pitch radius"}],
  difficulty:"advanced",estimatedMinutes:1,synonyms:["pressure angle limit","undercutting","base circle size","cam design","roller radius","radius of curvature"],modelDependencies:[{topicId:"C02",apiVersion:"0.1.0"},{topicId:"C03",apiVersion:"0.1.0"},{topicId:"C04",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
