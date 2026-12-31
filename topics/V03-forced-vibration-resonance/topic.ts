// V03 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V03",title:"Forced vibration and resonance",family:"Dynamics and vibrations",slug:"forced-vibration-resonance",
  prerequisites:["V01","V02"],
  objectives:[{id:"LO1",title:"Find how far the mass swings and how far behind the force it is, from the mass, spring, damper, force and forcing speed"},{id:"LO2",title:"Describe how the swing and the lag change from very slow forcing to very fast forcing"},{id:"LO3",title:"Find at which forcing speed the swing is largest and how large it is, and say when there is no peak at all"},{id:"LO4",title:"Tell the starting motion from the steady motion, estimate how long the start takes to die away, and say what happens with no damper at the natural frequency"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["forced vibration","resonance","magnification factor","phase lag","frequency response"],modelDependencies:[{topicId:"V01",apiVersion:"0.1.0"},{topicId:"V02",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
