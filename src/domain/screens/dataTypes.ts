import type { AppIndex } from "../privado/types";
import type { QueryState } from "../query/queryState";
import { getFlowPaths, getSourceList } from "../query/selectors";

export type DataTypesProjection = {
  rows: Array<{
    id: string;
    name: string;
    category: string | null;
    sensitivity: string | null;
    sourceOccurrenceCount: number;
    endpointOccurrenceCount: number;
    storagePathCount: number;
    thirdPartyPathCount: number;
    leakagePathCount: number;
    fileCount: number;
  }>;
  selected: null | {
    id: string;
    name: string;
    category: string | null;
    sensitivity: string | null;
    linkedSinks: string[];
    linkedEndpoints: string[];
    files: string[];
    occurrences: Array<{
      id: string;
      filePath: string;
      line: number | null;
      column: number | null;
      excerpt: string | null;
    }>;
    endpoints: Array<{
      id: string;
      endpoint: string | null;
      filePath: string;
      line: number | null;
      excerpt: string | null;
    }>;
    flows: Array<{
      id: string;
      sinkId: string;
      sinkType: string;
      stepCount: number;
      moduleSummary: string;
    }>;
  };
};

export function buildDataTypesProjection(
  index: AppIndex,
  query: QueryState,
  selectedSourceId: string | null
): DataTypesProjection {
  const sourceRows = getSourceList(index, query).filter((entry) => matchesDataTypeSearch(entry, query.dataTypeSearchText));
  const allFlows = getFlowPaths(index, query);
  const selectedSource =
    selectedSourceId && index.sourceTypesById[selectedSourceId]
      ? index.sourceTypesById[selectedSourceId]
      : sourceRows[0]?.source ?? null;

  if (!selectedSource) {
    return { rows: [], selected: null };
  }

  const selectedSourceOccurrences = Object.values(index.sourceOccurrencesById).filter(
    (entry) => entry.sourceId === selectedSource.id
  );
  const selectedEndpoints = Object.values(index.endpointOccurrencesById).filter(
    (entry) => entry.sourceId === selectedSource.id
  );
  const selectedFlows = allFlows.filter((entry) => entry.sourceId === selectedSource.id);

  return {
    rows: sourceRows.map((entry) => ({
      id: entry.source.id,
      name: entry.source.name,
      category: entry.source.category,
      sensitivity: entry.source.sensitivity,
      sourceOccurrenceCount: entry.sourceOccurrenceCount,
      endpointOccurrenceCount: entry.endpointOccurrenceCount,
      storagePathCount: entry.storagePathCount,
      thirdPartyPathCount: entry.thirdPartyPathCount,
      leakagePathCount: entry.leakagePathCount,
      fileCount: entry.fileCount
    })),
    selected: {
      id: selectedSource.id,
      name: selectedSource.name,
      category: selectedSource.category,
      sensitivity: selectedSource.sensitivity,
      linkedSinks: unique(selectedFlows.map((entry) => entry.sinkId)),
      linkedEndpoints: unique(
        selectedEndpoints.map((entry) => entry.endpoint).filter((entry): entry is string => Boolean(entry))
      ),
      files: unique(
        [
          ...selectedSourceOccurrences.map((entry) => entry.evidence.filePath),
          ...selectedEndpoints.map((entry) => entry.evidence.filePath),
          ...selectedFlows.flatMap((entry) =>
            entry.stepIds.map((stepId) => index.flowStepsById[stepId]?.evidence.filePath ?? "(unknown file)")
          )
        ].filter(Boolean)
      ),
      occurrences: selectedSourceOccurrences.map((entry) => ({
        id: entry.id,
        filePath: entry.evidence.filePath,
        line: entry.evidence.line,
        column: entry.evidence.column,
        excerpt: entry.evidence.excerpt
      })),
      endpoints: selectedEndpoints.map((entry) => ({
        id: entry.id,
        endpoint: entry.endpoint,
        filePath: entry.evidence.filePath,
        line: entry.evidence.line,
        excerpt: entry.evidence.excerpt
      })),
      flows: selectedFlows.map((entry) => ({
        id: entry.id,
        sinkId: entry.sinkId,
        sinkType: entry.sinkType,
        stepCount: entry.stepIds.length,
        moduleSummary: entry.moduleSet.join(", ") || "unknown"
      }))
    }
  };
}

function unique(values: string[]) {
  return Array.from(new Set(values));
}

function matchesDataTypeSearch(
  entry: ReturnType<typeof getSourceList>[number],
  searchText: string
) {
  const query = searchText.trim().toLowerCase();

  if (!query) {
    return true;
  }

  return [
    entry.source.id,
    entry.source.name,
    entry.source.category,
    entry.source.sensitivity,
    ...entry.modules,
    ...entry.endpoints,
    ...entry.files
  ].some((value) => typeof value === "string" && value.toLowerCase().includes(query));
}
