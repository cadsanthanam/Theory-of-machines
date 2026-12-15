import { z } from 'zod';

export const sections = ['intro','concepts','experiment','solve','assessment','summary'] as const;
export type SectionId = typeof sections[number];
export const families = ['Mechanisms','Kinematics','Gears','Cams','Friction and drives','Dynamics and vibrations'] as const;
export type Family = typeof families[number];
export const topicIdSchema = z.string().regex(/^[MKGCFDV][0-9]{2}$/);
export const catalogueEntrySchema = z.object({id:topicIdSchema,title:z.string().min(1),family:z.enum(families)}).strict();
export type CatalogueEntry = z.infer<typeof catalogueEntrySchema>;

export function familyOf(id:string):Family {
  topicIdSchema.parse(id);
  switch(id[0]){
    case 'M':return 'Mechanisms';
    case 'K':return 'Kinematics';
    case 'G':return 'Gears';
    case 'C':return 'Cams';
    case 'F':return 'Friction and drives';
    case 'D':case 'V':return 'Dynamics and vibrations';
    default:throw new Error('Unknown topic family');
  }
}
const version = z.string().regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
export const topicMetadataSchema = catalogueEntrySchema.extend({
  slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  prerequisites:z.array(topicIdSchema),
  refresherPrerequisites:z.array(topicIdSchema).optional(),
  objectives:z.array(z.object({id:z.string().regex(/^LO[1-4]$/),title:z.string().min(1)}).strict()).min(2).max(4),
  difficulty:z.enum(['introductory','intermediate','advanced']),
  estimatedMinutes:z.number().int().positive(),
  synonyms:z.array(z.string().min(1)),
  modelDependencies:z.array(z.object({topicId:topicIdSchema,apiVersion:version}).strict()),
  modelApiVersion:version.optional(),
  contentVersion:version,
  status:z.enum(['draft','ready','release-enabled']),
  sections:z.tuple([z.literal('intro'),z.literal('concepts'),z.literal('experiment'),z.literal('solve'),z.literal('assessment'),z.literal('summary')]),
  workspaceLayout:z.enum(['simulation-first','construction-first','plot-first','calculation-first']),
  visualizationPolicy:z.enum(['2d-only','2d-primary','3d-primary']),
  // Optional Plant visit surface (master L1, U1, U7). Declared only where a chapter SSOT approves a station.
  plantVisit:z.object({visualizationPolicy:z.literal('3d-primary')}).strict().optional()
}).strict();
export type TopicMetadata = z.infer<typeof topicMetadataSchema>;
export interface TopicRegistryEntry {
  readonly metadata: TopicMetadata;
  readonly load: () => Promise<unknown>;
}
