import type { AppIndex, FlowPath, SinkTypeKind, SourceType } from "../privado/types";
import type { QueryState } from "./queryState";

export function getSourceList(index: AppIndex, query: QueryState) {
  const flows = Object.values(index.flowPathsById);
  const endpoints = Object.values(index.endpointOccurrencesById);
  const occurrences = Object.values(index.sourceOccurrencesById);

  return Object.values(index.sourceTypesById)
    .map((source) => {
      const sourceOccurrences = occurrences.filter((entry) => entry.sourceId === source.id);
      const sourceEndpoints = endpoints.filter((entry) => entry.sourceId === source.id);
      const sourceFlows = flows.filter((entry) => entry.sourceId === source.id);
      const fileSet = new Set<string>();

      sourceOccurrences.forEach((entry) => fileSet.add(entry.evidence.filePath));
      sourceEndpoints.forEach((entry) => fileSet.add(entry.evidence.filePath));
      sourceFlows.forEach((entry) => {
        entry.stepIds.forEach((stepId) => fileSet.add(index.flowStepsById[stepId]?.evidence.filePath ?? "(unknown file)"));
      });

      return {
        source,
        sourceOccurrenceCount: sourceOccurrences.length,
        endpointOccurrenceCount: sourceEndpoints.length,
        storagePathCount: sourceFlows.filter((entry) => entry.sinkType === "storages").length,
        thirdPartyPathCount: sourceFlows.filter((entry) => entry.sinkType === "third_parties").length,
        leakagePathCount: sourceFlows.filter((entry) => entry.sinkType === "leakages").length,
        fileCount: fileSet.size,
        modules: unique(
          [
            ...sourceOccurrences.map((entry) => entry.evidence.module),
            ...sourceEndpoints.map((entry) => entry.evidence.module),
            ...sourceFlows.flatMap((entry) => entry.moduleSet)
          ].filter(isString)
        ),
        endpoints: unique(sourceEndpoints.map((entry) => entry.endpoint).filter(isString)),
        files: Array.from(fileSet)
      };
    })
    .filter((entry) => matchesSourceQuery(entry.source, entry, query));
}

export function getFlowPaths(index: AppIndex, query: QueryState) {
  return Object.values(index.flowPathsById).filter((path) => matchesFlowPath(index, path, query));
}

export function getFileSummaries(index: AppIndex, query: QueryState) {
  return Object.values(index.fileSummariesByPath).filter((summary) => {
    if (query.modules.length > 0 && !matchesStringFilter(summary.module, query.modules)) {
      return false;
    }

    if (
      query.filePathSubstring &&
      !summary.filePath.toLowerCase().includes(query.filePathSubstring.toLowerCase())
    ) {
      return false;
    }

    if (query.sourceIds.length > 0 && !summary.sourceIds.some((id) => query.sourceIds.includes(id))) {
      return false;
    }

    if (query.sinkIds.length > 0 && !summary.sinkIds.some((id) => query.sinkIds.includes(id))) {
      return false;
    }

    return true;
  });
}

export function getSummaryCounts(index: AppIndex, query: QueryState) {
  const sourceList = getSourceList(index, query);
  const flowPaths = getFlowPaths(index, query);
  const fileSummaries = getFileSummaries(index, query);

  return {
    sourceTypes: sourceList.length,
    sinkTypes: Object.keys(index.sinkTypesById).length,
    sourceOccurrences: Object.values(index.sourceOccurrencesById).filter((entry) =>
      sourceList.some((source) => source.source.id === entry.sourceId)
    ).length,
    endpointOccurrences: Object.values(index.endpointOccurrencesById).filter((entry) =>
      sourceList.some((source) => source.source.id === entry.sourceId)
    ).length,
    flowPaths: flowPaths.length,
    files: fileSummaries.length
  };
}

function matchesSourceQuery(
  source: SourceType,
  entry: {
    thirdPartyPathCount: number;
    leakagePathCount: number;
    endpointOccurrenceCount: number;
    modules: string[];
    endpoints: string[];
    files: string[];
  },
  query: QueryState
) {
  if (query.sourceIds.length > 0 && !query.sourceIds.includes(source.id)) {
    return false;
  }

  if (query.categories.length > 0 && !matchesStringFilter(source.category, query.categories)) {
    return false;
  }

  if (
    query.sensitivities.length > 0 &&
    !matchesStringFilter(source.sensitivity, query.sensitivities)
  ) {
    return false;
  }

  if (query.modules.length > 0 && !entry.modules.some((module) => query.modules.includes(module))) {
    return false;
  }

  if (
    query.filePathSubstring &&
    !entry.files.some((file) => file.toLowerCase().includes(query.filePathSubstring.toLowerCase()))
  ) {
    return false;
  }

  if (query.endpoints.length > 0 && !entry.endpoints.some((endpoint) => query.endpoints.includes(endpoint))) {
    return false;
  }

  if (
    query.endpointSubstring &&
    !entry.endpoints.some((endpoint) =>
      endpoint.toLowerCase().includes(query.endpointSubstring.toLowerCase())
    )
  ) {
    return false;
  }

  if (query.hasThirdPartyFlow === true && entry.thirdPartyPathCount === 0) {
    return false;
  }

  if (query.hasLeakageFlow === true && entry.leakagePathCount === 0) {
    return false;
  }

  if (query.hasEndpointExposure === true && entry.endpointOccurrenceCount === 0) {
    return false;
  }

  return true;
}

function matchesFlowPath(index: AppIndex, path: FlowPath, query: QueryState) {
  const source = index.sourceTypesById[path.sourceId];

  if (query.sourceIds.length > 0 && !query.sourceIds.includes(path.sourceId)) {
    return false;
  }

  if (query.sinkIds.length > 0 && !query.sinkIds.includes(path.sinkId)) {
    return false;
  }

  if (query.sinkTypes.length > 0 && !query.sinkTypes.includes(path.sinkType)) {
    return false;
  }

  if (query.categories.length > 0 && !matchesStringFilter(source?.category ?? null, query.categories)) {
    return false;
  }

  if (
    query.sensitivities.length > 0 &&
    !matchesStringFilter(source?.sensitivity ?? null, query.sensitivities)
  ) {
    return false;
  }

  if (query.modules.length > 0 && !path.moduleSet.some((module) => query.modules.includes(module))) {
    return false;
  }

  if (query.endpoints.length > 0 && !path.endpointSet.some((endpoint) => query.endpoints.includes(endpoint))) {
    return false;
  }

  if (
    query.endpointSubstring &&
    !path.endpointSet.some((endpoint) =>
      endpoint.toLowerCase().includes(query.endpointSubstring.toLowerCase())
    )
  ) {
    return false;
  }

  if (
    query.filePathSubstring &&
    !path.stepIds.some((stepId) =>
      index.flowStepsById[stepId]?.evidence.filePath
        .toLowerCase()
        .includes(query.filePathSubstring.toLowerCase())
    )
  ) {
    return false;
  }

  if (query.hasThirdPartyFlow === true && path.sinkType !== "third_parties") {
    return false;
  }

  if (query.hasLeakageFlow === true && path.sinkType !== "leakages") {
    return false;
  }

  if (query.hasEndpointExposure === true && path.endpointSet.length === 0) {
    return false;
  }

  return true;
}

function matchesStringFilter(value: string | null, filters: string[]) {
  return typeof value === "string" && filters.includes(value);
}

function unique(values: string[]) {
  return Array.from(new Set(values));
}

function isString(value: string | null): value is string {
  return typeof value === "string" && value.length > 0;
}
