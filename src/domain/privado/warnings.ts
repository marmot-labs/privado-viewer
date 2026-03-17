import type { PrivadoScan } from "./schema";

const SUPPORTED_SINK_TYPES = new Set([
  "storages",
  "third_parties",
  "leakages",
  "internal_apis",
  "miscellaneous",
  "unknown"
]);

export type ParseWarningCode =
  | "missing_optional_section"
  | "unsupported_sink_type"
  | "empty_flow_groups"
  | "null_heavy_metadata";

export type ParseWarning = {
  code: ParseWarningCode;
  message: string;
};

export function collectWarnings(
  rawInput: Record<string, unknown>,
  scan: PrivadoScan
): ParseWarning[] {
  const warnings: ParseWarning[] = [];

  for (const section of ["sinkProcessing", "collections", "probableSinks", "violations"]) {
    if (!(section in rawInput)) {
      warnings.push({
        code: "missing_optional_section",
        message: `Optional section '${section}' is missing from this scan.`
      });
    }
  }

  const unsupportedTypes = Array.from(
    new Set(
      scan.sinks
        .map((sink) => sink.sinkType)
        .filter(
          (sinkType): sinkType is string =>
            typeof sinkType === "string" && !SUPPORTED_SINK_TYPES.has(sinkType)
        )
    )
  );

  if (unsupportedTypes.length > 0) {
    warnings.push({
      code: "unsupported_sink_type",
      message: `Unsupported sink types found: ${unsupportedTypes.join(", ")}.`
    });
  }

  if (hasOnlyEmptyFlowGroups(scan.dataFlow)) {
    warnings.push({
      code: "empty_flow_groups",
      message: "The scan contains no populated flow groups in dataFlow."
    });
  }

  const metadataFields = [
    scan.localScanPath,
    scan.privadoCLIVersion,
    scan.privadoCoreVersion,
    scan.privadoMainVersion,
    scan.privadoLanguageEngineVersion,
    scan.gitMetadata?.branchName,
    scan.gitMetadata?.commitId,
    scan.gitMetadata?.remoteUrl
  ];

  const nullLikeCount = metadataFields.filter(
    (value) => value === null || value === undefined || value === ""
  ).length;

  if (nullLikeCount >= 4) {
    warnings.push({
      code: "null_heavy_metadata",
      message: "Scan metadata is sparse; some fields needed for later analysis are missing."
    });
  }

  return warnings;
}

function hasOnlyEmptyFlowGroups(dataFlow: PrivadoScan["dataFlow"]) {
  const values = Object.values(dataFlow);

  if (values.length === 0) {
    return true;
  }

  return values.every((value) => isEmptyStructure(value));
}

function isEmptyStructure(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (value && typeof value === "object") {
    const entries = Object.values(value as Record<string, unknown>);

    if (entries.length === 0) {
      return true;
    }

    return entries.every((entry) => isEmptyStructure(entry));
  }

  return false;
}
