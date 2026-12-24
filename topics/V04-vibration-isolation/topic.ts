// V04 manifest. Preview-only draft from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"V04",title:"Vibration isolation",family:"Dynamics and vibrations",slug:"vibration-isolation",
  prerequisites:["V03"],
  objectives:[{id:"LO1",title:"Find the transmissibility and the force passed to the floor for a machine on spring and damper mounts at a given running speed"},{id:"LO2",title:"State that mounts reduce the force only when the machine runs faster than 1.41 times the natural frequency on its mounts, at any damping, and that above that speed more damping passes more force"},{id:"LO3",title:"Choose a mount stiffness, or a static deflection, that gives a required reduction at a given running speed"},{id:"LO4",title:"For a moving support, find the absolute motion of the mounted mass and, separately, the stretch of the mount"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["vibration isolation","transmissibility","anti-vibration mounts","base excitation","machine mounts"],modelDependencies:[{topicId:"V01",apiVersion:"0.1.0"},{topicId:"V03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
