import type { AppIndex } from "../privado/types";
import type { QueryState } from "../query/queryState";

export type EndpointsProjection = {
  rows: Array<{
    id: string;
    endpoint: string;
    filePath: string;
    line: number | null;
    module: string | null;
    sourceCount: number;
    sourceCategories: string[];
  }>;
  selected: null | {
    id: string;
    endpoint: string;
    collectionId: string;
    sourceId: string;
    filePath: string;
    module: string | null;
    line: number | null;
    sample: string | null;
    excerpt: string | null;
    sources: Array<{
      id: string;
      name: string;
      category: string | null;
      sensitivity: string | null;
    }>;
    relatedFlows: Array<{
      id: string;
      sinkId: string;
      sinkType: string;
    }>;
  };
};

export function buildEndpointsProjection(
  index: AppIndex,
  query: QueryState,
  selectedEndpointId: string | null
): EndpointsProjection {
  const rows = Object.values(index.endpointOccurrencesById)
    .filter((entry) => matchesEndpointQuery(index, entry.id, query))
    .filter((entry) => matchesEndpointSearch(index, entry.id, query.endpointSearchText))
    .map((entry) => ({
      id: entry.id,
      endpoint: entry.endpoint ?? "(unknown endpoint)",
      filePath: entry.evidence.filePath,
      line: entry.evidence.line,
      module: entry.evidence.module,
      sourceCount: 1,
      sourceCategories: unique(
        [index.sourceTypesById[entry.sourceId]?.category].filter(
          (value): value is string => typeof value === "string" && value.length > 0
        )
      )
    }))
    .sort((left, right) => left.endpoint.localeCompare(right.endpoint));

  const selectedId = selectedEndpointId && rows.some((row) => row.id === selectedEndpointId) ? selectedEndpointId : rows[0]?.id;
  const selectedOccurrence = selectedId ? index.endpointOccurrencesById[selectedId] : null;

  if (!selectedOccurrence) {
    return { rows, selected: null };
  }

  const relatedOccurrences = Object.values(index.endpointOccurrencesById).filter(
    (entry) =>
      entry.endpoint === selectedOccurrence.endpoint &&
      entry.evidence.filePath === selectedOccurrence.evidence.filePath
  );
  const relatedSourceIds = unique(relatedOccurrences.map((entry) => entry.sourceId));
  const relatedFlows = Object.values(index.flowPathsById).filter(
    (path) =>
      relatedSourceIds.includes(path.sourceId) &&
      (selectedOccurrence.endpoint ? path.endpointSet.includes(selectedOccurrence.endpoint) : false)
  );

  return {
    rows,
    selected: {
      id: selectedOccurrence.id,
      endpoint: selectedOccurrence.endpoint ?? "(unknown endpoint)",
      collectionId: selectedOccurrence.collectionId,
      sourceId: selectedOccurrence.sourceId,
      filePath: selectedOccurrence.evidence.filePath,
      module: selectedOccurrence.evidence.module,
      line: selectedOccurrence.evidence.line,
      sample: selectedOccurrence.evidence.sample,
      excerpt: selectedOccurrence.evidence.excerpt,
      sources: relatedSourceIds.map((sourceId) => ({
        id: sourceId,
        name: index.sourceTypesById[sourceId]?.name ?? sourceId,
        category: index.sourceTypesById[sourceId]?.category ?? null,
        sensitivity: index.sourceTypesById[sourceId]?.sensitivity ?? null
      })),
      relatedFlows: relatedFlows.map((flow) => ({
        id: flow.id,
        sinkId: flow.sinkId,
        sinkType: flow.sinkType
      }))
    }
  };
}

function matchesEndpointQuery(index: AppIndex, endpointId: string, query: QueryState) {
  const entry = index.endpointOccurrencesById[endpointId];

  if (!entry) {
    return false;
  }

  if (query.sourceIds.length > 0 && !query.sourceIds.includes(entry.sourceId)) {
    return false;
  }

  if (
    query.modules.length > 0 &&
    (!entry.evidence.module || !query.modules.includes(entry.evidence.module))
  ) {
    return false;
  }

  if (query.endpointSubstring) {
    const endpoint = entry.endpoint ?? "";
    if (!endpoint.toLowerCase().includes(query.endpointSubstring.toLowerCase())) {
      return false;
    }
  }

  const source = index.sourceTypesById[entry.sourceId];

  if (query.categories.length > 0 && !matchesStringFilter(source?.category ?? null, query.categories)) {
    return false;
  }

  if (
    query.sensitivities.length > 0 &&
    !matchesStringFilter(source?.sensitivity ?? null, query.sensitivities)
  ) {
    return false;
  }

  return true;
}

function matchesEndpointSearch(index: AppIndex, endpointId: string, searchText: string) {
  const query = searchText.trim().toLowerCase();
  const entry = index.endpointOccurrencesById[endpointId];

  if (!query || !entry) {
    return true;
  }

  const source = index.sourceTypesById[entry.sourceId];

  return [
    entry.endpoint,
    entry.evidence.filePath,
    entry.evidence.module,
    entry.evidence.excerpt,
    entry.evidence.sample,
    entry.sourceId,
    source?.name,
    source?.category,
    source?.sensitivity
  ].some((value) => typeof value === "string" && value.toLowerCase().includes(query));
}

function matchesStringFilter(value: string | null, filters: string[]) {
  return typeof value === "string" && filters.includes(value);
}

function unique(values: string[]) {
  return Array.from(new Set(values));
}
