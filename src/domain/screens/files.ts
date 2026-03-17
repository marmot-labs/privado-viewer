import type { AppIndex } from "../privado/types";
import type { QueryState } from "../query/queryState";
import { getFileSummaries } from "../query/selectors";

export type FilesProjection = {
  rows: Array<{
    id: string;
    filePath: string;
    module: string | null;
    sourceOccurrenceCount: number;
    sinkOccurrenceCount: number;
    endpointOccurrenceCount: number;
    flowStepCount: number;
    uniqueSourceCount: number;
    uniqueSinkCount: number;
  }>;
  selected: null | {
    id: string;
    filePath: string;
    module: string | null;
    summary: Array<{ label: string; value: string }>;
    sourceOccurrences: Array<{ id: string; sourceId: string; line: number | null; excerpt: string | null }>;
    sinkOccurrences: Array<{ id: string; sinkId: string; line: number | null; excerpt: string | null }>;
    endpointOccurrences: Array<{ id: string; endpoint: string | null; line: number | null; excerpt: string | null }>;
    flowSteps: Array<{
      id: string;
      role: string;
      line: number | null;
      excerpt: string | null;
      flowPathId: string | null;
    }>;
  };
};

export function buildFilesProjection(
  index: AppIndex,
  query: QueryState,
  selectedFilePath: string | null
): FilesProjection {
  const summaries = getFileSummaries(index, query)
    .filter((file) => matchesFileSearch(file, query.fileSearchText))
    .map((file) => ({
      id: file.filePath,
      filePath: file.filePath,
      module: file.module,
      sourceOccurrenceCount: file.sourceOccurrenceIds.length,
      sinkOccurrenceCount: file.sinkOccurrenceIds.length,
      endpointOccurrenceCount: file.endpointOccurrenceIds.length,
      flowStepCount: file.flowStepIds.length,
      uniqueSourceCount: file.sourceIds.length,
      uniqueSinkCount: file.sinkIds.length
    }))
    .sort((left, right) => {
      const leftCount =
        left.sourceOccurrenceCount + left.sinkOccurrenceCount + left.endpointOccurrenceCount + left.flowStepCount;
      const rightCount =
        right.sourceOccurrenceCount + right.sinkOccurrenceCount + right.endpointOccurrenceCount + right.flowStepCount;
      return rightCount - leftCount || left.filePath.localeCompare(right.filePath);
    });

  const selectedId = selectedFilePath && summaries.some((row) => row.id === selectedFilePath) ? selectedFilePath : summaries[0]?.id;
  const selectedSummary = selectedId ? index.fileSummariesByPath[selectedId] : null;

  if (!selectedSummary) {
    return { rows: summaries, selected: null };
  }

  return {
    rows: summaries,
    selected: {
      id: selectedSummary.filePath,
      filePath: selectedSummary.filePath,
      module: selectedSummary.module,
      summary: [
        { label: "Source Occurrences", value: String(selectedSummary.sourceOccurrenceIds.length) },
        { label: "Sink Occurrences", value: String(selectedSummary.sinkOccurrenceIds.length) },
        { label: "Endpoint Occurrences", value: String(selectedSummary.endpointOccurrenceIds.length) },
        { label: "Flow Steps", value: String(selectedSummary.flowStepIds.length) }
      ],
      sourceOccurrences: selectedSummary.sourceOccurrenceIds.map((id) => {
        const entry = index.sourceOccurrencesById[id];
        return {
          id,
          sourceId: entry?.sourceId ?? "unknown-source",
          line: entry?.evidence.line ?? null,
          excerpt: entry?.evidence.excerpt ?? null
        };
      }),
      sinkOccurrences: selectedSummary.sinkOccurrenceIds.map((id) => {
        const entry = index.sinkOccurrencesById[id];
        return {
          id,
          sinkId: entry?.sinkId ?? "unknown-sink",
          line: entry?.evidence.line ?? null,
          excerpt: entry?.evidence.excerpt ?? null
        };
      }),
      endpointOccurrences: selectedSummary.endpointOccurrenceIds.map((id) => {
        const entry = index.endpointOccurrencesById[id];
        return {
          id,
          endpoint: entry?.endpoint ?? null,
          line: entry?.evidence.line ?? null,
          excerpt: entry?.evidence.excerpt ?? null
        };
      }),
      flowSteps: selectedSummary.flowStepIds.map((id) => {
        const entry = index.flowStepsById[id];
        return {
          id,
          role: entry?.inferredRole ?? "unknown",
          line: entry?.evidence.line ?? null,
          excerpt: entry?.evidence.excerpt ?? null,
          flowPathId: entry?.flowPathId ?? null
        };
      })
    }
  };
}

function matchesFileSearch(
  file: AppIndex["fileSummariesByPath"][string],
  searchText: string
) {
  const query = searchText.trim().toLowerCase();

  if (!query) {
    return true;
  }

  return [
    file.filePath,
    file.module,
    ...file.sourceIds,
    ...file.sinkIds
  ].some((value) => typeof value === "string" && value.toLowerCase().includes(query));
}
