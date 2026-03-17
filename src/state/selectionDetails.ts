import type { AppIndex } from "../domain/privado/types";
import type { SelectedItemType } from "../domain/query/queryState";

export type SelectionDetail = {
  title: string;
  lines: string[];
};

export function describeSelection(
  index: AppIndex,
  type: SelectedItemType | null,
  id: string | null
): SelectionDetail | null {
  if (!type || !id) {
    return null;
  }

  if (type === "source") {
    const source = index.sourceTypesById[id];
    const occurrenceCount = Object.values(index.sourceOccurrencesById).filter(
      (entry) => entry.sourceId === id
    ).length;
    const endpointCount = Object.values(index.endpointOccurrencesById).filter(
      (entry) => entry.sourceId === id
    ).length;
    return source
      ? {
          title: source.name,
          lines: [
            `Source ID: ${source.id}`,
            `Category: ${source.category ?? "unknown"}`,
            `Sensitivity: ${source.sensitivity ?? "unknown"}`,
            `Source occurrences: ${occurrenceCount}`,
            `Endpoint occurrences: ${endpointCount}`
          ]
        }
      : null;
  }

  if (type === "source-occurrence") {
    const occurrence = index.sourceOccurrencesById[id];
    const relatedPaths = Object.values(index.flowPathsById).filter(
      (path) => path.sourceId === occurrence?.sourceId
    ).length;
    return occurrence
      ? {
          title: `${index.sourceTypesById[occurrence.sourceId]?.name ?? occurrence.sourceId} occurrence`,
          lines: [
            `Source ID: ${occurrence.sourceId}`,
            `File: ${occurrence.evidence.filePath}`,
            `Line: ${occurrence.evidence.line ?? "unknown"}`,
            `Column: ${occurrence.evidence.column ?? "unknown"}`,
            `Related flow paths: ${relatedPaths}`,
            `Excerpt: ${occurrence.evidence.excerpt ?? "no excerpt"}`
          ]
        }
      : null;
  }

  if (type === "endpoint") {
    const endpoint = index.endpointOccurrencesById[id];
    const relatedFlows = Object.values(index.flowPathsById).filter(
      (path) =>
        path.sourceId === endpoint?.sourceId &&
        (endpoint?.endpoint ? path.endpointSet.includes(endpoint.endpoint) : false)
    ).length;
    return endpoint
      ? {
          title: endpoint.endpoint ?? endpoint.evidence.filePath,
          lines: [
            `Collection: ${endpoint.collectionId}`,
            `Source ID: ${endpoint.sourceId}`,
            `File: ${endpoint.evidence.filePath}`,
            `Line: ${endpoint.evidence.line ?? "unknown"}`,
            `Related flow paths: ${relatedFlows}`,
            `Excerpt: ${endpoint.evidence.excerpt ?? "no excerpt"}`
          ]
        }
      : null;
  }

  if (type === "endpoint-occurrence") {
    const endpoint = index.endpointOccurrencesById[id];
    return endpoint
      ? {
          title: endpoint.endpoint ?? endpoint.evidence.filePath,
          lines: [
            `Collection: ${endpoint.collectionId}`,
            `Source ID: ${endpoint.sourceId}`,
            `File: ${endpoint.evidence.filePath}`,
            `Line: ${endpoint.evidence.line ?? "unknown"}`,
            `Excerpt: ${endpoint.evidence.excerpt ?? "no excerpt"}`
          ]
        }
      : null;
  }

  if (type === "flow-path") {
    const path = index.flowPathsById[id];
    const firstFile = path?.stepIds
      .map((stepId) => index.flowStepsById[stepId]?.evidence.filePath)
      .find((value): value is string => typeof value === "string");
    return path
      ? {
          title: `${path.sourceId} -> ${path.sinkId}`,
          lines: [
            `Sink type: ${path.sinkType}`,
            `Steps: ${path.stepIds.length}`,
            `Modules: ${path.moduleSet.join(", ") || "none"}`,
            `Endpoints: ${path.endpointSet.join(", ") || "none"}`,
            `First file: ${firstFile ?? "unknown"}`
          ]
        }
      : null;
  }

  if (type === "file") {
    const file = index.fileSummariesByPath[id];
    return file
      ? {
          title: file.filePath,
          lines: [
            `Module: ${file.module ?? "unknown"}`,
            `Source ids: ${file.sourceIds.join(", ") || "none"}`,
            `Sink ids: ${file.sinkIds.join(", ") || "none"}`,
            `Source occurrences: ${file.sourceOccurrenceIds.length}`,
            `Sink occurrences: ${file.sinkOccurrenceIds.length}`,
            `Endpoint occurrences: ${file.endpointOccurrenceIds.length}`,
            `Flow steps: ${file.flowStepIds.length}`
          ]
        }
      : null;
  }

  if (type === "flow-step") {
    const step = index.flowStepsById[id];
    const path = step ? index.flowPathsById[step.flowPathId] : null;
    return step
      ? {
          title: step.evidence.filePath,
          lines: [
            `Role: ${step.inferredRole}`,
            `Line: ${step.evidence.line ?? "unknown"}`,
            `Column: ${step.evidence.column ?? "unknown"}`,
            `Flow path: ${path ? `${path.sourceId} -> ${path.sinkId}` : "unknown"}`,
            `Excerpt: ${step.evidence.excerpt ?? "no excerpt"}`,
            `Sample: ${step.evidence.sample ?? "no sample"}`
          ]
        }
      : null;
  }

  if (type === "sink") {
    const sink = index.sinkTypesById[id];
    const occurrenceCount = Object.values(index.sinkOccurrencesById).filter(
      (entry) => entry.sinkId === id
    ).length;
    const pathCount = Object.values(index.flowPathsById).filter((entry) => entry.sinkId === id).length;
    return sink
      ? {
          title: sink.name,
          lines: [
            `Sink ID: ${sink.id}`,
            `Sink type: ${sink.sinkType}`,
            `Category: ${sink.category ?? "unknown"}`,
            `Sink occurrences: ${occurrenceCount}`,
            `Flow paths: ${pathCount}`
          ]
        }
      : null;
  }

  if (type === "sink-occurrence") {
    const occurrence = index.sinkOccurrencesById[id];
    const sink = occurrence ? index.sinkTypesById[occurrence.sinkId] : null;
    return occurrence
      ? {
          title: `${sink?.name ?? occurrence.sinkId} occurrence`,
          lines: [
            `Sink ID: ${occurrence.sinkId}`,
            `Sink type: ${sink?.sinkType ?? "unknown"}`,
            `File: ${occurrence.evidence.filePath}`,
            `Line: ${occurrence.evidence.line ?? "unknown"}`,
            `Column: ${occurrence.evidence.column ?? "unknown"}`,
            `Excerpt: ${occurrence.evidence.excerpt ?? "no excerpt"}`
          ]
        }
      : null;
  }

  return null;
}
