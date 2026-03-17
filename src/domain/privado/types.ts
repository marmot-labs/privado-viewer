export type SinkTypeKind =
  | "storages"
  | "third_parties"
  | "leakages"
  | "internal_apis"
  | "miscellaneous"
  | "unknown";

export type SourceType = {
  id: string;
  name: string;
  category: string | null;
  sensitivity: string | null;
};

export type SinkType = {
  id: string;
  name: string;
  sinkType: SinkTypeKind;
  category: string | null;
};

export type EvidenceRef = {
  filePath: string;
  line: number | null;
  column: number | null;
  sample: string | null;
  excerpt: string | null;
  argumentsText: string | null;
  module: string | null;
};

export type SourceOccurrence = {
  id: string;
  sourceId: string;
  evidence: EvidenceRef;
};

export type SinkOccurrence = {
  id: string;
  sinkId: string;
  evidence: EvidenceRef;
};

export type EndpointOccurrence = {
  id: string;
  collectionId: string;
  endpoint: string | null;
  sourceId: string;
  evidence: EvidenceRef;
};

export type FlowStep = {
  id: string;
  order: number;
  flowPathId: string;
  evidence: EvidenceRef;
  inferredRole: "source" | "intermediate" | "endpoint" | "sink";
};

export type FlowPath = {
  id: string;
  sourceId: string;
  sinkId: string;
  sinkType: SinkTypeKind;
  apiUrls: string[];
  dbDetails: {
    dbName: string | null;
    dbVendor: string | null;
    dbLocation: string | null;
    dbOperation: string | null;
    configFile: string | null;
    schema: string | null;
  } | null;
  stepIds: string[];
  moduleSet: string[];
  endpointSet: string[];
};

export type FileSummary = {
  filePath: string;
  module: string | null;
  sourceOccurrenceIds: string[];
  sinkOccurrenceIds: string[];
  endpointOccurrenceIds: string[];
  flowStepIds: string[];
  sourceIds: string[];
  sinkIds: string[];
};

export type AppIndex = {
  sourceTypesById: Record<string, SourceType>;
  sinkTypesById: Record<string, SinkType>;
  sourceOccurrencesById: Record<string, SourceOccurrence>;
  sinkOccurrencesById: Record<string, SinkOccurrence>;
  endpointOccurrencesById: Record<string, EndpointOccurrence>;
  flowStepsById: Record<string, FlowStep>;
  flowPathsById: Record<string, FlowPath>;
  fileSummariesByPath: Record<string, FileSummary>;
  probableSinks: string[];
};
