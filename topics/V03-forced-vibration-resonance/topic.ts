// V03 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V03",title:"Forced vibration and resonance",family:"Dynamics and vibrations",slug:"forced-vibration-resonance",
  prerequisites:["V01","V02"],
  objectives:[{id:"LO1",title:"Find the steady amplitude and the phase lag for a harmonic force, from m, k, c, F₀ and the forcing frequency, by way of r and ζ"},{id:"LO2",title:"Describe the three parts of the response curve (slow forcing, forcing near the natural frequency, fast forcing) and how the lag passes from 0 through 90° to 180°"},{id:"LO3",title:"Find where the amplitude is largest and how large, tell that place from the natural frequency and from the damped frequency, and say when there is no peak at all"},{id:"LO4",title:"Tell the starting motion from the steady motion, estimate how long the start takes to die away, and say what happens with no damper at the matching speed"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["forced vibration","resonance","magnification factor","phase lag","frequency response"],modelDependencies:[{topicId:"V01",apiVersion:"0.1.0"},{topicId:"V02",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
