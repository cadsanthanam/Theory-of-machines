// G03 manifest. Preview-only draft built from the Gears chapter plan (draft 0.2, 22 December 2026); not reviewed, not faculty-approved.
export const metadata = {
  id:"G03",title:"Contact path and sliding",family:"Gears",slug:"contact-path-sliding",
  prerequisites:["G01","G02"],
  objectives:[{id:"LO1",title:"Calculate the path of approach, the path of recess, the path of contact and the arc of contact of two gears"},{id:"LO2",title:"Calculate the contact ratio, and say how many pairs of teeth touch and for how much of the time"},{id:"LO3",title:"Calculate how fast the teeth slide at a point of contact, and find the point where they do not slide"},{id:"LO4",title:"Predict how the contact ratio changes with tooth height, pressure angle and number of teeth"}],
  difficulty:"intermediate",estimatedMinutes:50,synonyms:["path of contact","arc of contact","contact ratio","path of approach","path of recess","sliding velocity","sliding speed","angle of action","pairs of teeth in contact"],modelDependencies:[{topicId:"G01",apiVersion:"0.1.0"},{topicId:"G02",apiVersion:"0.1.0"}],modelApiVersion:"0.1.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only"
} as const;
export const load = () => import("./Lab");
