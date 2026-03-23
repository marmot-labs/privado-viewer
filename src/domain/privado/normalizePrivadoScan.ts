import type { PrivadoScan } from "./schema";
import type {
  AppIndex,
  EndpointOccurrence,
  EvidenceRef,
  FileSummary,
  FlowPath,
  FlowStep,
  SinkType,
  SinkOccurrence,
  SinkTypeKind,
  SourceOccurrence
} from "./types";

const SINK_TYPE_VALUES: SinkTypeKind[] = [
  "storages",
  "third_parties",
  "leakages",
  "internal_apis",
  "miscellaneous",
  "unknown"
];

export function normalizePrivadoScan(scan: PrivadoScan): AppIndex {
  const sourceTypesById = Object.fromEntries(
    scan.sources.map((source) => [
      source.id,
      {
        id: source.id,
        name: deriveDisplayName(source.id, source.name),
        category: source.category ?? null,
        sensitivity: source.sensitivity ?? null
      }
    ])
  );

  const sinkTypesById: Record<string, SinkType> = {};
  scan.sinks.forEach((sink) => {
    mergeSinkType(sinkTypesById, {
      id: sink.id,
      name: deriveDisplayName(sink.id, sink.name),
      sinkType: normalizeSinkType(sink.sinkType),
      category: sink.category ?? null
    });
  });

  const sourceOccurrencesById: Record<string, SourceOccurrence> = {};
  const sinkOccurrencesById: Record<string, SinkOccurrence> = {};
  const endpointOccurrencesById: Record<string, EndpointOccurrence> = {};

  expandSourceProcessing(scan.processing).forEach((record, index) => {
    const id = `src-occ-${index + 1}`;
    sourceOccurrencesById[id] = {
      id,
      sourceId: record.sourceId,
      evidence: toEvidenceRef(record)
    };
  });

  expandSinkProcessing(scan.sinkProcessing).forEach((record, index) => {
    const id = `sink-occ-${index + 1}`;
    mergeSinkType(sinkTypesById, {
      id: record.sinkId,
      name: deriveDisplayName(record.sinkId, record.sinkName),
      sinkType: normalizeSinkType(record.sinkType),
      category: null
    });
    sinkOccurrencesById[id] = {
      id,
      sinkId: record.sinkId,
      evidence: toEvidenceRef(record)
    };
  });

  expandCollections(scan.collections).forEach((record, index) => {
    const id = `endpoint-occ-${index + 1}`;
    endpointOccurrencesById[id] = {
      id,
      collectionId: record.collectionId ?? `collection-${index + 1}`,
      endpoint: stringOrNull(record.endpoint ?? record.endPoint) ?? null,
      sourceId: record.sourceId ?? "unknown-source",
      evidence: toEvidenceRef(record)
    };
  });

  const { flowPathsById, flowStepsById, inferredSinkTypesById } = flattenDataFlow(scan.dataFlow);
  Object.values(inferredSinkTypesById).forEach((sink) => mergeSinkType(sinkTypesById, sink));
  const fileSummariesByPath = buildFileSummaries({
    sourceOccurrencesById,
    sinkOccurrencesById,
    endpointOccurrencesById,
    flowPathsById,
    flowStepsById
  });

  return {
    sourceTypesById,
    sinkTypesById,
    sourceOccurrencesById,
    sinkOccurrencesById,
    endpointOccurrencesById,
    flowStepsById,
    flowPathsById,
    fileSummariesByPath,
    probableSinks: [...scan.probableSinks]
  };
}

function toEvidenceRef(record: Record<string, unknown>): EvidenceRef {
  const filePath = stringOrNull(record.filePath ?? record.fileName) ?? "(unknown file)";

  return {
    filePath,
    line: numberOrNull(record.lineNumber ?? record.line),
    column: numberOrNull(record.columnNumber ?? record.column),
    sample: stringOrNull(record.sample),
    excerpt: stringOrNull(record.excerpt),
    argumentsText: stringOrNull(record.argumentsText ?? record.arguments),
    module: deriveModule(filePath)
  };
}

function deriveDisplayName(id: string, value: unknown) {
  const name = stringOrNull(value);
  return name && name.trim() !== "" ? name : id;
}

function normalizeSinkType(value: unknown): SinkTypeKind {
  return SINK_TYPE_VALUES.includes(value as SinkTypeKind)
    ? (value as SinkTypeKind)
    : "unknown";
}

function deriveModule(filePath: string | null) {
  if (!filePath || filePath === "(unknown file)") {
    return null;
  }

  const [segment] = filePath.split("/");
  return segment && segment !== filePath ? segment : null;
}

function flattenDataFlow(dataFlow: PrivadoScan["dataFlow"]) {
  const flowPathsById: Record<string, FlowPath> = {};
  const flowStepsById: Record<string, FlowStep> = {};
  const inferredSinkTypesById: Record<string, SinkType> = {};
  let pathCounter = 0;

  walkNode(dataFlow, {}, (candidate, context) => {
    const steps = extractStepList(candidate);

    if (!steps) {
      return;
    }

    pathCounter += 1;
    const pathId = `flow-path-${pathCounter}`;
    const sinkType = normalizeSinkType(candidate.sinkType ?? context.sinkType);
    const sinkId =
      stringOrNull(candidate.sinkId ?? candidate.id ?? candidate.sink ?? context.sinkId) ??
      "unknown-sink";
    const sourceId =
      stringOrNull(candidate.sourceId ?? context.sourceId ?? candidate.source ?? candidate.sourceType) ??
      inferSourceIdFromSteps(steps) ??
      "unknown-source";

    mergeSinkType(inferredSinkTypesById, {
      id: sinkId,
      name: deriveDisplayName(sinkId, candidate.name),
      sinkType,
      category: stringOrNull(candidate.category)
    });

    const normalizedSteps = steps.map((step, index) => {
      const stepId = `${pathId}-step-${index + 1}`;
      const evidence = toEvidenceRef(step);
      const flowStep: FlowStep = {
        id: stepId,
        order: index,
        flowPathId: pathId,
        evidence,
        inferredRole: inferRole(step, index, steps.length)
      };

      flowStepsById[stepId] = flowStep;
      return flowStep;
    });

    flowPathsById[pathId] = {
      id: pathId,
      sourceId,
      sinkId,
      sinkType,
      apiUrls: collectStrings(candidate.apiUrls, candidate.apiUrl, candidate.url, candidate.urls),
      dbDetails: normalizeDbDetails(candidate.dbDetails ?? candidate.databaseDetails ?? candidate),
      stepIds: normalizedSteps.map((step) => step.id),
      moduleSet: unique(normalizedSteps.map((step) => step.evidence.module).filter(isString)),
      endpointSet: unique(
        steps
          .map((step) => stringOrNull(step.endpoint ?? step.endPoint ?? step.route))
          .filter(isString)
      )
    };
  });

  return { flowPathsById, flowStepsById, inferredSinkTypesById };
}

function walkNode(
  node: unknown,
  context: { sinkType?: unknown; sinkId?: unknown; sourceId?: unknown },
  onFlowCandidate: (
    candidate: Record<string, unknown>,
    context: { sinkType?: unknown; sinkId?: unknown; sourceId?: unknown }
  ) => void
) {
  if (Array.isArray(node)) {
    node.forEach((item) => walkNode(item, context, onFlowCandidate));
    return;
  }

  if (!node || typeof node !== "object") {
    return;
  }

  const record = node as Record<string, unknown>;

  if (Array.isArray(record.sinks)) {
    const nextContext = {
      ...context,
      sourceId: stringOrNull(record.sourceId) ?? context.sourceId,
      sinkType: record.sinkType ?? context.sinkType
    };
    record.sinks.forEach((sink) => walkNode(sink, nextContext, onFlowCandidate));
    return;
  }

  if (Array.isArray(record.paths)) {
    record.paths.forEach((pathRecord) => {
      if (!pathRecord || typeof pathRecord !== "object") {
        return;
      }

      onFlowCandidate(
        {
          ...record,
          ...(pathRecord as Record<string, unknown>)
        },
        context
      );
    });
    return;
  }

  if (extractStepList(record)) {
    onFlowCandidate(record, context);
  }

  for (const [key, value] of Object.entries(record)) {
    if (isStepArrayKey(key)) {
      continue;
    }

    const nextContext = {
      sourceId: stringOrNull(record.sourceId) ?? context.sourceId,
      sinkType: isRecognizedSinkTypeKey(key) ? key : context.sinkType,
      sinkId: looksLikeSinkId(key) ? key : context.sinkId
    };

    walkNode(value, nextContext, onFlowCandidate);
  }
}

function extractStepList(record: Record<string, unknown>) {
  for (const key of ["path", "steps", "pathElements", "elements", "nodes"]) {
    const value = record[key];

    if (Array.isArray(value) && value.every((entry) => entry && typeof entry === "object")) {
      return value as Record<string, unknown>[];
    }
  }

  return null;
}

function inferSourceIdFromSteps(steps: Record<string, unknown>[]) {
  for (const step of steps) {
    const sourceId = stringOrNull(step.sourceId ?? step.source);

    if (sourceId) {
      return sourceId;
    }
  }

  return null;
}

function inferRole(step: Record<string, unknown>, index: number, total: number) {
  const explicitRole = stringOrNull(step.inferredRole ?? step.role);

  if (
    explicitRole === "source" ||
    explicitRole === "intermediate" ||
    explicitRole === "endpoint" ||
    explicitRole === "sink"
  ) {
    return explicitRole;
  }

  if (index === 0) {
    return "source";
  }

  if (index === total - 1) {
    return "sink";
  }

  if (stringOrNull(step.endpoint ?? step.endPoint ?? step.route ?? step.method)) {
    return "endpoint";
  }

  return "intermediate";
}

function normalizeDbDetails(value: unknown): FlowPath["dbDetails"] {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const fields = {
    dbName: stringOrNull(record.dbName),
    dbVendor: stringOrNull(record.dbVendor),
    dbLocation: stringOrNull(record.dbLocation),
    dbOperation: stringOrNull(record.dbOperation),
    configFile: stringOrNull(record.configFile),
    schema: stringOrNull(record.schema)
  };

  return Object.values(fields).some((entry) => entry !== null) ? fields : null;
}

function buildFileSummaries(input: {
  sourceOccurrencesById: Record<string, SourceOccurrence>;
  sinkOccurrencesById: Record<string, SinkOccurrence>;
  endpointOccurrencesById: Record<string, EndpointOccurrence>;
  flowPathsById: Record<string, FlowPath>;
  flowStepsById: Record<string, FlowStep>;
}) {
  const summaries = new Map<string, FileSummary>();

  const ensureSummary = (filePath: string, module: string | null) => {
    const existing = summaries.get(filePath);

    if (existing) {
      return existing;
    }

    const summary: FileSummary = {
      filePath,
      module,
      sourceOccurrenceIds: [],
      sinkOccurrenceIds: [],
      endpointOccurrenceIds: [],
      flowStepIds: [],
      sourceIds: [],
      sinkIds: []
    };

    summaries.set(filePath, summary);
    return summary;
  };

  Object.values(input.sourceOccurrencesById).forEach((occurrence) => {
    const summary = ensureSummary(occurrence.evidence.filePath, occurrence.evidence.module);
    summary.sourceOccurrenceIds.push(occurrence.id);
    pushUnique(summary.sourceIds, occurrence.sourceId);
  });

  Object.values(input.sinkOccurrencesById).forEach((occurrence) => {
    const summary = ensureSummary(occurrence.evidence.filePath, occurrence.evidence.module);
    summary.sinkOccurrenceIds.push(occurrence.id);
    pushUnique(summary.sinkIds, occurrence.sinkId);
  });

  Object.values(input.endpointOccurrencesById).forEach((occurrence) => {
    const summary = ensureSummary(occurrence.evidence.filePath, occurrence.evidence.module);
    summary.endpointOccurrenceIds.push(occurrence.id);
    pushUnique(summary.sourceIds, occurrence.sourceId);
  });

  Object.values(input.flowPathsById).forEach((path) => {
    path.stepIds.forEach((stepId) => {
      const step = input.flowStepsById[stepId];

      if (!step) {
        return;
      }

      const summary = ensureSummary(step.evidence.filePath, step.evidence.module);
      summary.flowStepIds.push(step.id);
      pushUnique(summary.sourceIds, path.sourceId);
      pushUnique(summary.sinkIds, path.sinkId);
    });
  });

  return Object.fromEntries(
    Array.from(summaries.entries()).map(([filePath, summary]) => [filePath, summary])
  );
}

function collectStrings(...values: unknown[]) {
  const results: string[] = [];

  values.forEach((value) => {
    if (Array.isArray(value)) {
      value.forEach((entry) => {
        const normalized = stringOrNull(entry);
        if (normalized) {
          results.push(normalized);
        }
      });
      return;
    }

    const normalized = stringOrNull(value);
    if (normalized) {
      results.push(normalized);
    }
  });

  return unique(results);
}

function unique(values: string[]) {
  return Array.from(new Set(values));
}

function pushUnique(values: string[], value: string) {
  if (!values.includes(value)) {
    values.push(value);
  }
}

function mergeSinkType(target: Record<string, SinkType>, candidate: SinkType) {
  const existing = target[candidate.id];

  if (!existing) {
    target[candidate.id] = candidate;
    return;
  }

  target[candidate.id] = {
    id: candidate.id,
    name: existing.name === existing.id ? candidate.name : existing.name,
    sinkType: existing.sinkType === "unknown" ? candidate.sinkType : existing.sinkType,
    category: existing.category ?? candidate.category
  };
}

function stringOrNull(value: unknown) {
  return typeof value === "string" && value !== "" ? value : null;
}

function numberOrNull(value: unknown) {
  return typeof value === "number" ? value : null;
}

function isString(value: string | null): value is string {
  return typeof value === "string" && value.length > 0;
}

function isRecognizedSinkTypeKey(value: string) {
  return SINK_TYPE_VALUES.includes(value as SinkTypeKind);
}

function looksLikeSinkId(value: string) {
  return value.includes(".") || value.includes(":");
}

function isStepArrayKey(key: string) {
  return ["path", "steps", "pathElements", "elements", "nodes", "paths", "sinks"].includes(key);
}

function expandSourceProcessing(records: PrivadoScan["processing"]) {
  const expanded: Array<Record<string, unknown> & { sourceId: string }> = [];

  records.forEach((record) => {
    if (Array.isArray(record.occurrences)) {
      record.occurrences.forEach((occurrence) => {
        if (occurrence && typeof occurrence === "object") {
          expanded.push({
            sourceId: record.sourceId,
            ...(occurrence as Record<string, unknown>)
          });
        }
      });
      return;
    }

    expanded.push(record as Record<string, unknown> & { sourceId: string });
  });

  return expanded;
}

function expandSinkProcessing(records: PrivadoScan["sinkProcessing"]) {
  const expanded: Array<Record<string, unknown> & { sinkId: string }> = [];

  records.forEach((record) => {
    if (Array.isArray(record.occurrences)) {
      record.occurrences.forEach((occurrence) => {
        if (occurrence && typeof occurrence === "object") {
          expanded.push({
            sinkId: record.sinkId,
            ...(occurrence as Record<string, unknown>)
          });
        }
      });
      return;
    }

    expanded.push(record as Record<string, unknown> & { sinkId: string });
  });

  return expanded;
}

function expandCollections(records: PrivadoScan["collections"]) {
  const expanded: Array<Record<string, unknown> & { sourceId?: string | null; collectionId?: string | null }> = [];

  records.forEach((record) => {
    if (Array.isArray(record.collections)) {
      record.collections.forEach((nested) => {
        if (!nested || typeof nested !== "object") {
          return;
        }

        const nestedRecord = nested as Record<string, unknown>;
        if (Array.isArray(nestedRecord.occurrences)) {
          nestedRecord.occurrences.forEach((occurrence) => {
            if (occurrence && typeof occurrence === "object") {
              expanded.push({
                collectionId: stringOrNull(record.collectionId),
                sourceId: stringOrNull(nestedRecord.sourceId),
                ...(occurrence as Record<string, unknown>)
              });
            }
          });
          return;
        }

        expanded.push({
          collectionId: stringOrNull(record.collectionId),
          sourceId: stringOrNull(nestedRecord.sourceId),
          ...nestedRecord
        });
      });
      return;
    }

    expanded.push(record as Record<string, unknown> & { sourceId?: string | null; collectionId?: string | null });
  });

  return expanded;
}
