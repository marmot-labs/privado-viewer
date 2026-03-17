import type { AppIndex } from "../privado/types";
import type { QueryState } from "../query/queryState";
import { getFlowPaths } from "../query/selectors";

export type FlowExplorerProjection = {
  rows: Array<{
    id: string;
    sourceId: string;
    sourceName: string;
    sinkId: string;
    sinkName: string;
    sinkType: string;
    moduleCoverage: string;
    endpointPresence: string;
    pathCount: number;
  }>;
  selected: null | {
    id: string;
    sourceId: string;
    sourceName: string;
    sinkId: string;
    sinkName: string;
    sinkType: string;
    endpointPresence: string;
    moduleCoverage: string;
    apiUrls: string[];
    dbLabel: string;
    steps: Array<{
      id: string;
      filePath: string;
      line: number | null;
      column: number | null;
      role: string;
      excerpt: string | null;
      sample: string | null;
    }>;
  };
};

export function buildFlowExplorerProjection(
  index: AppIndex,
  query: QueryState,
  selectedFlowPathId: string | null
): FlowExplorerProjection {
  const flows = getFlowPaths(index, query);
  const rows = flows.map((path) => ({
    id: path.id,
    sourceId: path.sourceId,
    sourceName: index.sourceTypesById[path.sourceId]?.name ?? path.sourceId,
    sinkId: path.sinkId,
    sinkName: index.sinkTypesById[path.sinkId]?.name ?? path.sinkId,
    sinkType: path.sinkType,
    moduleCoverage: path.moduleSet.join(", ") || "unknown",
    endpointPresence: path.endpointSet.join(", ") || "none",
    pathCount: 1
  }));
  const selectedId = selectedFlowPathId && rows.some((row) => row.id === selectedFlowPathId) ? selectedFlowPathId : rows[0]?.id;
  const selectedPath = selectedId ? index.flowPathsById[selectedId] : null;

  if (!selectedPath) {
    return { rows, selected: null };
  }

  return {
    rows,
    selected: {
      id: selectedPath.id,
      sourceId: selectedPath.sourceId,
      sourceName: index.sourceTypesById[selectedPath.sourceId]?.name ?? selectedPath.sourceId,
      sinkId: selectedPath.sinkId,
      sinkName: index.sinkTypesById[selectedPath.sinkId]?.name ?? selectedPath.sinkId,
      sinkType: selectedPath.sinkType,
      endpointPresence: selectedPath.endpointSet.join(", ") || "none",
      moduleCoverage: selectedPath.moduleSet.join(", ") || "unknown",
      apiUrls: selectedPath.apiUrls,
      dbLabel: selectedPath.dbDetails
        ? [
            selectedPath.dbDetails.dbVendor,
            selectedPath.dbDetails.dbName,
            selectedPath.dbDetails.dbOperation
          ]
            .filter((value): value is string => typeof value === "string" && value.length > 0)
            .join(" / ")
        : "none",
      steps: selectedPath.stepIds
        .map((stepId) => index.flowStepsById[stepId])
        .filter(Boolean)
        .sort((left, right) => left.order - right.order)
        .map((step) => ({
          id: step.id,
          filePath: step.evidence.filePath,
          line: step.evidence.line,
          column: step.evidence.column,
          role: step.inferredRole,
          excerpt: step.evidence.excerpt,
          sample: step.evidence.sample
        }))
    }
  };
}
