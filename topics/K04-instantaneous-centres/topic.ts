// K04 manifest. Preview-only draft: Experiment activities 1 to 3 of the topic SSOT (speed from the contact point, construct the rod's instantaneous centre, three centres in one line); not faculty-approved.
export const metadata = {
  id:"K04",title:"Instantaneous centres",family:"Kinematics",slug:"instantaneous-centres",
  prerequisites:["M02","M03","M04","K01"],
  objectives:[{id:"LO1",title:"Find the point of a moving link that has no velocity at this instant from the velocity directions of two of its points, and use speed = angular speed × distance from that point"},{id:"LO2",title:"Count the centres of a mechanism and place those found by inspection"},{id:"LO3",title:"Find the remaining centres of a four-bar and a slider-crank from the three-centres rule"},{id:"LO4",title:"Use the centre shared by two links to get their speed ratio"}],
  difficulty:"intermediate",estimatedMinutes:45,synonyms:["instantaneous centre","centre of rotation","still point","velocity from centres"],modelDependencies:[{topicId:"M03",apiVersion:"0.1.0"},{topicId:"M04",apiVersion:"0.1.0"},{topicId:"M07",apiVersion:"0.1.0"}],modelApiVersion:"0.2.0",contentVersion:"0.1.0",status:"draft",
  sections:["intro","concepts","experiment","solve","assessment","summary"],workspaceLayout:"simulation-first",visualizationPolicy:"2d-only",
  plantVisit:{visualizationPolicy:"3d-primary"}
} as const;
export const load = () => import("./Lab");
export const loadPlant = () => import("./Plant");
