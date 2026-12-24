// F05 manifest. Preview-only draft from the topic specification (revision 0.3); not reviewed, not faculty-approved.
// estimatedMinutes is a placeholder that the manifest shape requires. It is not an estimate and must not be shown (SSOT 1.1, 5.5-F15).
export const metadata = {
  id:"F05",title:"Belt geometry and speed ratio",family:"Friction and drives",slug:"belt-geometry-speed-ratio",
  prerequisites:["G01"],
  objectives:[{id:"LO1",title:"Find the speed and the sense of rotation of the driven pulley of an open or a crossed drive from the pulley diameters, with and without belt thickness and a stated slip"},{id:"LO2",title:"Find the angle of wrap on each pulley of an open and of a crossed drive, and say which pulley has the smaller wrap"},{id:"LO3",title:"Calculate the exact belt length of an open and of a crossed drive, and say how far the short formula is from it"},{id:"LO4",title:"Find the centre distance for a belt of given length, approximately by the short formula and exactly by correcting it, and recognise when no centre distance exists because the pulleys would touch"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["belt drive","flat belt","open belt","crossed belt","pulley","speed ratio","velocity ratio","belt length","angle of wrap","belt slip","centre distance"],modelDependencies:[],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
