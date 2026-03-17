import { z } from "zod";

const nullableString = z.string().nullable().optional();
const nullableNumber = z.number().nullable().optional();

const gitMetadataSchema = z
  .object({
    branchName: nullableString,
    commitId: nullableString,
    remoteUrl: nullableString
  })
  .passthrough()
  .optional();

const sourceSchema = z
  .object({
    id: z.string(),
    name: nullableString,
    category: nullableString,
    sensitivity: nullableString
  })
  .passthrough();

const sinkSchema = z
  .object({
    id: z.string(),
    name: nullableString,
    sinkType: nullableString,
    category: nullableString
  })
  .passthrough();

const evidenceSchema = {
  filePath: nullableString,
  lineNumber: nullableNumber,
  columnNumber: nullableNumber,
  sample: nullableString,
  excerpt: nullableString
};

const processingRecordSchema = z
  .object({
    sourceId: z.string(),
    sourceName: nullableString,
    ...evidenceSchema
  })
  .passthrough();

const sinkProcessingRecordSchema = z
  .object({
    sinkId: z.string(),
    sinkName: nullableString,
    sinkType: nullableString,
    ...evidenceSchema
  })
  .passthrough();

const collectionRecordSchema = z
  .object({
    sourceId: nullableString,
    collectionId: nullableString,
    endpoint: nullableString,
    ...evidenceSchema
  })
  .passthrough();

const violationSchema = z
  .object({
    policyName: nullableString,
    severity: nullableString,
    description: nullableString
  })
  .passthrough();

export const privadoScanSchema = z
  .object({
    repoName: z.string(),
    language: z.string(),
    createdAt: nullableNumber,
    localScanPath: nullableString,
    privadoCLIVersion: nullableString,
    privadoCoreVersion: nullableString,
    privadoMainVersion: nullableString,
    privadoLanguageEngineVersion: nullableString,
    gitMetadata: gitMetadataSchema,
    sources: z.array(sourceSchema),
    sinks: z.array(sinkSchema),
    processing: z.array(processingRecordSchema),
    sinkProcessing: z.array(sinkProcessingRecordSchema).optional().default([]),
    collections: z.array(collectionRecordSchema).optional().default([]),
    dataFlow: z.record(z.string(), z.unknown()),
    probableSinks: z.array(z.string()).optional().default([]),
    violations: z.array(violationSchema).optional().default([])
  })
  .passthrough();

export type PrivadoScan = z.infer<typeof privadoScanSchema>;
