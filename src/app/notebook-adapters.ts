// Only registry-eligible topic modules may validate or display current notebook evidence.
// Never add a direct import of draft topic code to the common application.
import {topicRegistry} from '../topic-registry';
import {plain,parseBackup,validateRecord} from '../shared/notebook-codec';
import type {NotebookPresentation,ReviewRecord} from '../shared/notebook-codec';
import {mergeValidatedRecords} from '../shared/review-notebook';
type EvidenceModule={inspectNotebookRecord:(record:ReviewRecord)=>Promise<NotebookPresentation>};
type TopicModule={loadNotebookEvidence?:()=>Promise<EvidenceModule>};
export async function inspectRecord(record:ReviewRecord):Promise<NotebookPresentation>{
  record=validateRecord(record);
  const data=record.data;
  if(!plain(data))throw Error('Invalid record data.');
  const entry=topicRegistry.find(x=>typeof data.topicId==='string'?x.metadata.id===data.topicId:x.metadata.title===record.topic);
  if(!entry||entry.metadata.title!==record.topic)throw Error('This topic is not available in this build.');
  const manifest=await entry.load() as TopicModule;
  if(!manifest.loadNotebookEvidence)throw Error('This topic does not yet support notebook validation.');
  return (await manifest.loadNotebookEvidence()).inspectNotebookRecord(record);
}
export async function importNotebook(file:File):Promise<number>{
  if(file.size>5*1024*1024)throw Error('Import exceeds 5 MiB.');
  const records=parseBackup(await file.text());
  // Validate the entire input before opening the write transaction.
  for(const record of records)await inspectRecord(record);
  return mergeValidatedRecords(records);
}
