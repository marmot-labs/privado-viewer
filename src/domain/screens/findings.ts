import type { AppIndex, FlowPath, FlowStep } from "../privado/types";
import type { QueryState, RecordType, SelectedItemRef } from "../query/queryState";

export type FindingMatchedField =
  | "source-id"
  | "sink-id"
  | "endpoint"
  | "file-path"
  | "source-name"
  | "sink-name"
  | "excerpt"
  | "sample"
  | null;

export type FindingRow = {
  id: string;
  recordType: RecordType;
  sourceId: string | null;
  sinkId: string | null;
  endpoint: string | null;
  filePath: string;
  line: number | null;
  module: string | null;
  sample: string | null;
  excerpt: string | null;
  label: string;
  matchedField: FindingMatchedField;
};

export type FindingsProjection = {
  rows: FindingRow[];
  selected: FindingRow | null;
  emptyState: null | {
    title: string;
    body: string;
  };
};

export function buildFindingsProjection(
  index: AppIndex,
  query: QueryState,
  selectedItem: SelectedItemRef | null
): FindingsProjection {
  const baseRows = [
    ...buildSourceOccurrenceRows(index),
    ...buildSinkOccurrenceRows(index),
    ...buildEndpointOccurrenceRows(index),
    ...buildFlowPathRows(index),
    ...buildFlowStepRows(index)
  ];

  const filteredByData = baseRows.filter((row) => matchesSharedQuery(index, row, query));
  const rows = filteredByData
    .map((row) => applySearchMatch(index, row, query.findingsSearchText))
    .filter((row): row is FindingRow => row !== null)
    .sort(compareFindingRows);
  const selected =
    rows.find((row) => row.id === selectedItem?.id && row.recordType === selectedItem?.type) ?? rows[0] ?? null;

  if (baseRows.length === 0) {
    return {
      rows,
      selected,
      emptyState: {
        title: "No findings data in this scan",
        body: "This scan does not contain occurrence or flow records for the Findings browser."
      }
    };
  }

  if (rows.length === 0) {
    return {
      rows,
      selected,
      emptyState: {
        title: "No findings match the current filters",
        body: "Try clearing the record-type filter, search text, source filter, or module filter to broaden the result set."
      }
    };
  }

  return { rows, selected, emptyState: null };
}

function buildSourceOccurrenceRows(index: AppIndex): FindingRow[] {
  return Object.values(index.sourceOccurrencesById).map((entry) => ({
    id: entry.id,
    recordType: "source-occurrence",
    sourceId: entry.sourceId,
    sinkId: null,
    endpoint: null,
    filePath: entry.evidence.filePath,
    line: entry.evidence.line,
    module: entry.evidence.module,
    sample: entry.evidence.sample,
    excerpt: entry.evidence.excerpt,
    label: index.sourceTypesById[entry.sourceId]?.name ?? entry.sourceId,
    matchedField: null
  }));
}

function buildSinkOccurrenceRows(index: AppIndex): FindingRow[] {
  return Object.values(index.sinkOccurrencesById).map((entry) => ({
    id: entry.id,
    recordType: "sink-occurrence",
    sourceId: null,
    sinkId: entry.sinkId,
    endpoint: null,
    filePath: entry.evidence.filePath,
    line: entry.evidence.line,
    module: entry.evidence.module,
    sample: entry.evidence.sample,
    excerpt: entry.evidence.excerpt,
    label: index.sinkTypesById[entry.sinkId]?.name ?? entry.sinkId,
    matchedField: null
  }));
}

function buildEndpointOccurrenceRows(index: AppIndex): FindingRow[] {
  return Object.values(index.endpointOccurrencesById).map((entry) => ({
    id: entry.id,
    recordType: "endpoint-occurrence",
    sourceId: entry.sourceId,
    sinkId: null,
    endpoint: entry.endpoint,
    filePath: entry.evidence.filePath,
    line: entry.evidence.line,
    module: entry.evidence.module,
    sample: entry.evidence.sample,
    excerpt: entry.evidence.excerpt,
    label: entry.endpoint ?? entry.evidence.filePath,
    matchedField: null
  }));
}

function buildFlowPathRows(index: AppIndex): FindingRow[] {
  return Object.values(index.flowPathsById).map((path) => {
    const firstStep = path.stepIds.map((stepId) => index.flowStepsById[stepId]).find(Boolean);
    return {
      id: path.id,
      recordType: "flow-path",
      sourceId: path.sourceId,
      sinkId: path.sinkId,
      endpoint: path.endpointSet[0] ?? null,
      filePath: firstStep?.evidence.filePath ?? "(unknown file)",
      line: firstStep?.evidence.line ?? null,
      module: path.moduleSet[0] ?? null,
      sample: null,
      excerpt: `${path.sourceId} -> ${path.sinkId}`,
      label: `${path.sourceId} -> ${path.sinkId}`,
      matchedField: null
    };
  });
}

function buildFlowStepRows(index: AppIndex): FindingRow[] {
  return Object.values(index.flowStepsById).map((step) => {
    const path = index.flowPathsById[step.flowPathId];
    return {
      id: step.id,
      recordType: "flow-step",
      sourceId: path?.sourceId ?? null,
      sinkId: path?.sinkId ?? null,
      endpoint: path?.endpointSet[0] ?? null,
      filePath: step.evidence.filePath,
      line: step.evidence.line,
      module: step.evidence.module,
      sample: step.evidence.sample,
      excerpt: step.evidence.excerpt,
      label: step.evidence.filePath,
      matchedField: null
    };
  });
}

function matchesSharedQuery(index: AppIndex, row: FindingRow, query: QueryState) {
  if (query.recordTypes.length > 0 && !query.recordTypes.includes(row.recordType)) {
    return false;
  }

  if (query.sourceIds.length > 0 && (!row.sourceId || !query.sourceIds.includes(row.sourceId))) {
    return false;
  }

  if (query.sinkIds.length > 0 && (!row.sinkId || !query.sinkIds.includes(row.sinkId))) {
    return false;
  }

  if (
    query.modules.length > 0 &&
    (!row.module || !query.modules.includes(row.module))
  ) {
    return false;
  }

  if (
    query.filePathSubstring &&
    !row.filePath.toLowerCase().includes(query.filePathSubstring.toLowerCase())
  ) {
    return false;
  }

  if (query.endpoints.length > 0 && (!row.endpoint || !query.endpoints.includes(row.endpoint))) {
    return false;
  }

  if (
    query.endpointSubstring &&
    !(row.endpoint ?? "").toLowerCase().includes(query.endpointSubstring.toLowerCase())
  ) {
    return false;
  }

  if (query.categories.length > 0 && row.sourceId) {
    const source = index.sourceTypesById[row.sourceId];
    if (!source?.category || !query.categories.includes(source.category)) {
      return false;
    }
  }

  if (query.sensitivities.length > 0 && row.sourceId) {
    const source = index.sourceTypesById[row.sourceId];
    if (!source?.sensitivity || !query.sensitivities.includes(source.sensitivity)) {
      return false;
    }
  }

  return true;
}

function applySearchMatch(index: AppIndex, row: FindingRow, searchText: string): FindingRow | null {
  const query = searchText.trim().toLowerCase();

  if (!query) {
    return row;
  }

  const sourceName = row.sourceId ? index.sourceTypesById[row.sourceId]?.name ?? null : null;
  const sinkName = row.sinkId ? index.sinkTypesById[row.sinkId]?.name ?? null : null;
  const matchField =
    bestMatch([
      { value: row.sourceId, field: "source-id" },
      { value: row.sinkId, field: "sink-id" },
      { value: row.endpoint, field: "endpoint" },
      { value: row.filePath, field: "file-path" },
      { value: sourceName, field: "source-name" },
      { value: sinkName, field: "sink-name" },
      { value: row.excerpt, field: "excerpt" },
      { value: row.sample, field: "sample" }
    ], query);

  return matchField ? { ...row, matchedField: matchField } : null;
}

function bestMatch(
  candidates: Array<{ value: string | null; field: Exclude<FindingMatchedField, null> }>,
  query: string
): Exclude<FindingMatchedField, null> | null {
  for (const candidate of candidates) {
    if (typeof candidate.value === "string" && candidate.value.toLowerCase().includes(query)) {
      return candidate.field;
    }
  }

  return null;
}

function compareFindingRows(left: FindingRow, right: FindingRow) {
  if (left.recordType !== right.recordType) {
    return left.recordType.localeCompare(right.recordType);
  }

  if (left.filePath !== right.filePath) {
    return left.filePath.localeCompare(right.filePath);
  }

  return (left.line ?? 0) - (right.line ?? 0) || left.id.localeCompare(right.id);
}
