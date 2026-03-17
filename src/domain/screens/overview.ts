import type { PrivadoScan } from "../privado/schema";
import type { AppIndex } from "../privado/types";
import type { QueryState, ScreenId } from "../query/queryState";
import { getFileSummaries, getFlowPaths, getSourceList } from "../query/selectors";

export type OverviewProjection = {
  metadata: Array<{ label: string; value: string }>;
  metrics: Array<{
    label: string;
    value: string;
    screen: ScreenId;
    patch?: Partial<QueryState>;
  }>;
  topSources: Array<{
    id: string;
    name: string;
    category: string | null;
    sensitivity: string | null;
    count: number;
  }>;
  topSinks: Array<{
    id: string;
    name: string;
    sinkType: string;
    pathCount: number;
  }>;
  topFiles: Array<{
    filePath: string;
    module: string | null;
    evidenceCount: number;
  }>;
  moduleDistribution: Array<{
    module: string;
    evidenceCount: number;
  }>;
  shortcuts: Array<{
    label: string;
    screen: ScreenId;
    patch: Partial<QueryState>;
  }>;
};

export function buildOverviewProjection(
  index: AppIndex,
  scan: PrivadoScan,
  query: QueryState
): OverviewProjection {
  const sources = getSourceList(index, query);
  const files = getFileSummaries(index, query);
  const flows = getFlowPaths(index, query);
  const sinkCounts = new Map<string, number>();
  const moduleCounts = new Map<string, number>();

  flows.forEach((path) => {
    sinkCounts.set(path.sinkId, (sinkCounts.get(path.sinkId) ?? 0) + 1);
  });

  files.forEach((file) => {
    const evidenceCount =
      file.sourceOccurrenceIds.length +
      file.sinkOccurrenceIds.length +
      file.endpointOccurrenceIds.length +
      file.flowStepIds.length;
    const module = file.module ?? "unknown";
    moduleCounts.set(module, (moduleCounts.get(module) ?? 0) + evidenceCount);
  });

  return {
    metadata: [
      { label: "Repo", value: scan.repoName },
      { label: "Language", value: scan.language },
      { label: "Created", value: formatCreatedAt(scan.createdAt) },
      { label: "CLI", value: scan.privadoCLIVersion ?? "unknown" },
      { label: "Commit", value: scan.gitMetadata?.commitId ?? "unknown" },
      { label: "Branch", value: scan.gitMetadata?.branchName ?? "unknown" },
      { label: "Scan Path", value: scan.localScanPath ?? "unknown" }
    ],
    metrics: [
      { label: "Source Types", value: String(sources.length), screen: "data-types" },
      {
        label: "Sink Occurrences",
        value: String(Object.keys(index.sinkOccurrencesById).length),
        screen: "files"
      },
      {
        label: "Endpoints",
        value: String(Object.keys(index.endpointOccurrencesById).length),
        screen: "endpoints"
      },
      {
        label: "Storage Paths",
        value: String(flows.filter((path) => path.sinkType === "storages").length),
        screen: "flow-explorer",
        patch: { sinkTypes: ["storages"] }
      },
      {
        label: "Third-Party Paths",
        value: String(flows.filter((path) => path.sinkType === "third_parties").length),
        screen: "flow-explorer",
        patch: { hasThirdPartyFlow: true }
      },
      {
        label: "Leakage Paths",
        value: String(flows.filter((path) => path.sinkType === "leakages").length),
        screen: "flow-explorer",
        patch: { hasLeakageFlow: true }
      }
    ],
    topSources: [...sources]
      .sort((left, right) => right.sourceOccurrenceCount - left.sourceOccurrenceCount)
      .slice(0, 5)
      .map((entry) => ({
        id: entry.source.id,
        name: entry.source.name,
        category: entry.source.category,
        sensitivity: entry.source.sensitivity,
        count: entry.sourceOccurrenceCount
      })),
    topSinks: Array.from(sinkCounts.entries())
      .map(([sinkId, pathCount]) => ({
        id: sinkId,
        name: index.sinkTypesById[sinkId]?.name ?? sinkId,
        sinkType: index.sinkTypesById[sinkId]?.sinkType ?? "unknown",
        pathCount
      }))
      .sort((left, right) => right.pathCount - left.pathCount)
      .slice(0, 5),
    topFiles: [...files]
      .map((file) => ({
        filePath: file.filePath,
        module: file.module,
        evidenceCount:
          file.sourceOccurrenceIds.length +
          file.sinkOccurrenceIds.length +
          file.endpointOccurrenceIds.length +
          file.flowStepIds.length
      }))
      .sort((left, right) => right.evidenceCount - left.evidenceCount)
      .slice(0, 5),
    moduleDistribution: Array.from(moduleCounts.entries())
      .map(([module, evidenceCount]) => ({ module, evidenceCount }))
      .sort((left, right) => right.evidenceCount - left.evidenceCount),
    shortcuts: [
      {
        label: "What reaches third parties?",
        screen: "flow-explorer",
        patch: { hasThirdPartyFlow: true, hasLeakageFlow: null, sinkTypes: [] }
      },
      {
        label: "What endpoints handle account data?",
        screen: "endpoints",
        patch: { endpointSearchText: "account", endpointSubstring: "account" }
      },
      {
        label: "What leaks to logs?",
        screen: "flow-explorer",
        patch: { hasLeakageFlow: true, hasThirdPartyFlow: null, sinkTypes: [] }
      },
      {
        label: "Show me flows for Account Password",
        screen: "flow-explorer",
        patch: { sourceIds: ["AccountPassword"] }
      }
    ]
  };
}

function formatCreatedAt(value: number | null | undefined) {
  if (typeof value !== "number") {
    return "unknown";
  }

  return new Date(value * 1000).toLocaleString();
}
