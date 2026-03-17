import type { FindingsProjection } from "../screens/findings";
import type { DataTypesProjection } from "../screens/dataTypes";
import type { EndpointsProjection } from "../screens/endpoints";
import type { FilesProjection } from "../screens/files";
import type { FlowExplorerProjection } from "../screens/flowExplorer";
import type { OverviewProjection } from "../screens/overview";
import type { ScreenId } from "../query/queryState";

export function buildCsvExport(input:
  | { screen: "overview"; projection: OverviewProjection }
  | { screen: "data-types"; projection: DataTypesProjection }
  | { screen: "endpoints"; projection: EndpointsProjection }
  | { screen: "flow-explorer"; projection: FlowExplorerProjection }
  | { screen: "files"; projection: FilesProjection }
  | { screen: "findings"; projection: FindingsProjection }) {
  switch (input.screen) {
    case "overview":
      return toCsv(
        ["kind", "primary", "secondary", "value"],
        [
          ...input.projection.topSources.map((row) => ["top-source", row.id, row.name, String(row.count)]),
          ...input.projection.topSinks.map((row) => ["top-sink", row.id, row.sinkType, String(row.pathCount)]),
          ...input.projection.topFiles.map((row) => ["top-file", row.filePath, row.module ?? "unknown", String(row.evidenceCount)])
        ]
      );
    case "data-types":
      return toCsv(
        [
          "sourceId",
          "name",
          "category",
          "sensitivity",
          "sourceOccurrences",
          "endpointOccurrences",
          "storagePaths",
          "thirdPartyPaths",
          "leakagePaths",
          "fileCount"
        ],
        input.projection.rows.map((row) => [
          row.id,
          row.name,
          row.category ?? "",
          row.sensitivity ?? "",
          String(row.sourceOccurrenceCount),
          String(row.endpointOccurrenceCount),
          String(row.storagePathCount),
          String(row.thirdPartyPathCount),
          String(row.leakagePathCount),
          String(row.fileCount)
        ])
      );
    case "endpoints":
      return toCsv(
        ["endpoint", "filePath", "line", "module", "sourceCount", "sourceCategories"],
        input.projection.rows.map((row) => [
          row.endpoint,
          row.filePath,
          String(row.line ?? ""),
          row.module ?? "",
          String(row.sourceCount),
          row.sourceCategories.join("|")
        ])
      );
    case "flow-explorer":
      return toCsv(
        ["sourceId", "sourceName", "sinkId", "sinkName", "sinkType", "moduleCoverage", "endpointPresence"],
        input.projection.rows.map((row) => [
          row.sourceId,
          row.sourceName,
          row.sinkId,
          row.sinkName,
          row.sinkType,
          row.moduleCoverage,
          row.endpointPresence
        ])
      );
    case "files":
      return toCsv(
        ["filePath", "module", "sourceOccurrences", "sinkOccurrences", "endpointOccurrences", "flowSteps", "uniqueSources", "uniqueSinks"],
        input.projection.rows.map((row) => [
          row.filePath,
          row.module ?? "",
          String(row.sourceOccurrenceCount),
          String(row.sinkOccurrenceCount),
          String(row.endpointOccurrenceCount),
          String(row.flowStepCount),
          String(row.uniqueSourceCount),
          String(row.uniqueSinkCount)
        ])
      );
    case "findings":
      return toCsv(
        ["recordType", "sourceId", "sinkId", "endpoint", "filePath", "line", "module", "matchedField", "sample"],
        input.projection.rows.map((row) => [
          row.recordType,
          row.sourceId ?? "",
          row.sinkId ?? "",
          row.endpoint ?? "",
          row.filePath,
          String(row.line ?? ""),
          row.module ?? "",
          row.matchedField ?? "",
          row.sample ?? row.excerpt ?? ""
        ])
      );
  }
}

export function buildJsonExport(input:
  | { screen: "overview"; projection: OverviewProjection }
  | { screen: "data-types"; projection: DataTypesProjection }
  | { screen: "endpoints"; projection: EndpointsProjection }
  | { screen: "flow-explorer"; projection: FlowExplorerProjection }
  | { screen: "files"; projection: FilesProjection }
  | { screen: "findings"; projection: FindingsProjection }) {
  switch (input.screen) {
    case "overview":
      return JSON.stringify(input.projection, null, 2);
    case "data-types":
      return JSON.stringify(input.projection.selected ?? input.projection.rows, null, 2);
    case "endpoints":
      return JSON.stringify(input.projection.selected ?? input.projection.rows, null, 2);
    case "flow-explorer":
      return JSON.stringify(input.projection.selected ?? input.projection.rows, null, 2);
    case "files":
      return JSON.stringify(input.projection.selected ?? input.projection.rows, null, 2);
    case "findings":
      return JSON.stringify(input.projection.rows, null, 2);
  }
}

export function buildExportFileName(screen: ScreenId, format: "csv" | "json") {
  return `privado-viewer-${screen}.${format}`;
}

function toCsv(headers: string[], rows: string[][]) {
  return [headers, ...rows]
    .map((row) => row.map((cell) => quoteCsvValue(cell)).join(","))
    .join("\n");
}

function quoteCsvValue(value: string) {
  const normalized = value.replace(/"/g, "\"\"");
  return `"${normalized}"`;
}
