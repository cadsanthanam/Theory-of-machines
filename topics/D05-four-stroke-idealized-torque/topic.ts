// D05 manifest. Preview-only draft built from the topic specification; not reviewed, not faculty-approved.
export const metadata = {
  id:"D05",title:"Four-stroke idealized torque",family:"Dynamics and vibrations",slug:"four-stroke-idealized-torque",
  prerequisites:["D01","D02","D03"],
  objectives:[{id:"LO1",title:"Place the four strokes on a 720° axis and give the sign of the work done on the crank in each, including from a steady gas load and the piston's direction of travel"},{id:"LO2",title:"Find the net work per cycle and the mean torque (net work divided by 4π), and say why the mean is far below the peak"},{id:"LO3",title:"Find the power from the net work per cycle and the speed (one working stroke in two turns), and the reverse; give the power its sign when the cycle does not pay"},{id:"LO4",title:"Find the fluctuation of energy of the cycle and the flywheel it calls for"}],
  difficulty:"intermediate",estimatedMinutes:40,synonyms:["four-stroke cycle","stroke work","turning moment","engine power","cycle work","720 degree diagram","flywheel"],modelDependencies:[{topicId:"D01",apiVersion:"0.1.0"},{topicId:"D02",apiVersion:"0.1.0"},{topicId:"D03",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"plot-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
